"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  goLive as apiGoLive,
  renewHostToken,
  sendHeartbeat,
  endLiveStream,
} from "@/lib/api/distributorLive";

/*
 * Web-studio equivalent of the mobile app's useLiveStream hook
 * (rukolix-app/screens/live/hook/useLiveStream.js). Same backend flow,
 * same Agora channel profile, same reserved host uid -- so viewers on
 * the app can't tell whether the host is on a phone or in the studio.
 *
 *   preview  -> camera/mic tracks created locally, nothing published
 *   goLive() -> POST go-live (heartbeat: true), join as "host", publish
 *   live     -> heartbeat every 15s; token renewed before expiry
 *   end()    -> POST end, then leave
 *
 * The Agora Web SDK touches `window` at import time, so it is loaded
 * with a dynamic import() from browser-only code paths (see
 * node_modules/next/dist/docs/01-app/02-guides/static-exports.md,
 * "Browser APIs") instead of a top-level import.
 */

const HEARTBEAT_MS = 15000;

let agoraPromise = null;
function loadAgora() {
  if (!agoraPromise) {
    agoraPromise = import("agora-rtc-sdk-ng").then((m) => {
      const AgoraRTC = m.default;
      AgoraRTC.setLogLevel(3); // warnings and errors only
      return AgoraRTC;
    });
  }
  return agoraPromise;
}

export function useHostBroadcast(streamId) {
  const clientRef = useRef(null);
  const micRef = useRef(null);
  const camRef = useRef(null);
  const screenRef = useRef(null);
  const sessionRef = useRef(null);

  // idle | preview | connecting | live | ended | lost | superseded
  const [phase, setPhase] = useState("idle");
  const [cameras, setCameras] = useState([]);
  const [mics, setMics] = useState([]);
  const [cameraId, setCameraId] = useState(null);
  const [micId, setMicId] = useState(null);
  const [localVideoTrack, setLocalVideoTrack] = useState(null);
  const [micMuted, setMicMuted] = useState(false);
  const [camMuted, setCamMuted] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [remoteUsers, setRemoteUsers] = useState([]);
  const [viewerCount, setViewerCount] = useState(0);
  const [peakViewers, setPeakViewers] = useState(0);
  const [startedAt, setStartedAt] = useState(null);
  const [chat, setChat] = useState(null);
  const [uplinkQuality, setUplinkQuality] = useState(0); // 0 unknown, 1 best ... 6 down
  const [reconnecting, setReconnecting] = useState(false);
  const [error, setError] = useState(null);

  const refreshRemoteUsers = useCallback(() => {
    const client = clientRef.current;
    // Snapshot copy: Agora mutates the user objects in place, React needs
    // a new array to re-render.
    setRemoteUsers(client ? client.remoteUsers.filter((u) => u.hasVideo || u.hasAudio).slice() : []);
  }, []);

  /* ------------------------------------------------------------------ */
  /* Preview                                                             */
  /* ------------------------------------------------------------------ */

  const startPreview = useCallback(async () => {
    setError(null);
    try {
      const AgoraRTC = await loadAgora();

      const [mic, cam] = await AgoraRTC.createMicrophoneAndCameraTracks(
        { AEC: true, ANS: true },
        { encoderConfig: "720p_2", optimizationMode: "motion" },
      );
      micRef.current = mic;
      camRef.current = cam;
      setLocalVideoTrack(cam);

      const [camList, micList] = await Promise.all([
        AgoraRTC.getCameras(),
        AgoraRTC.getMicrophones(),
      ]);
      setCameras(camList);
      setMics(micList);
      setCameraId(cam.getMediaStreamTrack()?.getSettings?.().deviceId ?? camList[0]?.deviceId ?? null);
      setMicId(mic.getMediaStreamTrack()?.getSettings?.().deviceId ?? micList[0]?.deviceId ?? null);

      setPhase((p) => (p === "idle" ? "preview" : p));
    } catch (err) {
      console.error("startPreview", err);
      setError(
        err?.code === "PERMISSION_DENIED" || err?.name === "NotAllowedError"
          ? "Camera and microphone access was blocked. Allow it in your browser's site settings, then try again."
          : "Couldn't start your camera or microphone. Check that no other app is using them.",
      );
    }
  }, []);

  // Live mic level meter for the preview/console.
  useEffect(() => {
    if (!micRef.current || phase === "ended") return;
    const id = setInterval(() => {
      const level = micRef.current?.getVolumeLevel?.() ?? 0;
      setMicLevel(micMuted ? 0 : level);
    }, 120);
    return () => clearInterval(id);
  }, [phase, micMuted, localVideoTrack]);

  const switchCamera = useCallback(async (deviceId) => {
    setCameraId(deviceId);
    try {
      await camRef.current?.setDevice(deviceId);
    } catch (err) {
      console.error("switchCamera", err);
      setError("Couldn't switch to that camera.");
    }
  }, []);

  const switchMic = useCallback(async (deviceId) => {
    setMicId(deviceId);
    try {
      await micRef.current?.setDevice(deviceId);
    } catch (err) {
      console.error("switchMic", err);
      setError("Couldn't switch to that microphone.");
    }
  }, []);

  // setMuted keeps the track published, so viewers see a frozen/black
  // frame or silence rather than the host dropping out of the channel.
  const toggleMic = useCallback(async () => {
    if (!micRef.current) return;
    const next = !micMuted;
    await micRef.current.setMuted(next);
    setMicMuted(next);
  }, [micMuted]);

  const toggleCamera = useCallback(async () => {
    if (!camRef.current) return;
    const next = !camMuted;
    await camRef.current.setMuted(next);
    setCamMuted(next);
  }, [camMuted]);

  /* ------------------------------------------------------------------ */
  /* Screen share (replaces the camera as the published video track --   */
  /* one Agora client publishes one video track)                          */
  /* ------------------------------------------------------------------ */

  const stopScreenShare = useCallback(async () => {
    const client = clientRef.current;
    const screen = screenRef.current;
    if (!screen) return;
    screenRef.current = null;
    try {
      if (client) {
        await client.unpublish(screen);
        if (camRef.current) await client.publish(camRef.current);
      }
    } catch (err) {
      console.error("stopScreenShare", err);
    }
    screen.close();
    setScreenSharing(false);
    setLocalVideoTrack(camRef.current);
  }, []);

  const startScreenShare = useCallback(async () => {
    const client = clientRef.current;
    if (!client || screenRef.current) return;
    try {
      const AgoraRTC = await loadAgora();
      const screen = await AgoraRTC.createScreenVideoTrack(
        { encoderConfig: "1080p_1", optimizationMode: "detail" },
        "disable",
      );
      screenRef.current = screen;
      // User pressed the browser's own "Stop sharing" button.
      screen.on("track-ended", () => {
        stopScreenShare();
      });
      if (camRef.current) await client.unpublish(camRef.current);
      await client.publish(screen);
      setScreenSharing(true);
      setLocalVideoTrack(screen);
    } catch (err) {
      // Cancelling the browser picker throws too; only surface real errors.
      if (err?.name !== "NotAllowedError" && err?.code !== "PERMISSION_DENIED") {
        console.error("startScreenShare", err);
        setError("Couldn't start screen sharing.");
      }
    }
  }, [stopScreenShare]);

  /* ------------------------------------------------------------------ */
  /* Go live / leave                                                     */
  /* ------------------------------------------------------------------ */

  const teardownLocal = useCallback(async () => {
    sessionRef.current = null;
    const client = clientRef.current;
    clientRef.current = null;

    screenRef.current?.close();
    screenRef.current = null;

    try {
      await client?.leave();
    } catch (err) {
      console.error("leave", err);
    }

    setRemoteUsers([]);
    setScreenSharing(false);
    setReconnecting(false);
    setLocalVideoTrack(camRef.current);
  }, []);

  const releaseDevices = useCallback(() => {
    micRef.current?.close();
    camRef.current?.close();
    micRef.current = null;
    camRef.current = null;
    setLocalVideoTrack(null);
  }, []);

  const goLive = useCallback(async () => {
    if (!streamId || clientRef.current) return;
    setError(null);
    setPhase("connecting");

    try {
      if (!camRef.current || !micRef.current) await startPreview();

      const res = await apiGoLive(streamId);
      sessionRef.current = res.host_session_id || null;
      setStartedAt(res.data?.started_at ? new Date(res.data.started_at) : new Date());
      setViewerCount(res.data?.viewer_count ?? 0);
      setPeakViewers(res.data?.peak_viewer_count ?? 0);
      setChat({
        channelId: res.chat_channel_id,
        token: res.chat_token,
        apiKey: res.chat_api_key,
        userId: res.chat_user_id,
      });

      const AgoraRTC = await loadAgora();
      // "live" + "host" == ChannelProfileLiveBroadcasting + Broadcaster on
      // react-native-agora, so web and mobile share the channel.
      const client = AgoraRTC.createClient({ mode: "live", codec: "vp8" });
      clientRef.current = client;
      await client.setClientRole("host");

      client.on("user-published", async (user, mediaType) => {
        try {
          await client.subscribe(user, mediaType);
          if (mediaType === "audio") user.audioTrack?.play();
        } catch (err) {
          console.error("subscribe", err);
        }
        refreshRemoteUsers();
      });
      client.on("user-unpublished", refreshRemoteUsers);
      client.on("user-left", refreshRemoteUsers);

      client.on("token-privilege-will-expire", async () => {
        try {
          const fresh = await renewHostToken(streamId);
          await client.renewToken(fresh.token);
        } catch (err) {
          console.error("renew token", err);
        }
      });

      client.on("connection-state-change", (cur) => {
        setReconnecting(cur === "RECONNECTING");
      });

      client.on("network-quality", (q) => setUplinkQuality(q.uplinkNetworkQuality));

      await client.join(res.app_id, res.channel, res.token, res.uid);
      await client.publish([micRef.current, camRef.current]);

      setPhase("live");
    } catch (err) {
      console.error("goLive", err);
      await teardownLocal();
      setPhase("preview");
      setError(err?.message || "Couldn't go live. Check your connection and try again.");
    }
  }, [streamId, startPreview, teardownLocal, refreshRemoteUsers]);

  const end = useCallback(async () => {
    try {
      if (streamId) await endLiveStream(streamId);
    } catch (err) {
      console.error("end", err);
    }
    await teardownLocal();
    releaseDevices();
    setPhase("ended");
  }, [streamId, teardownLocal, releaseDevices]);

  /* ------------------------------------------------------------------ */
  /* Heartbeat (keeps the stream alive server-side; also how we learn    */
  /* the stream was ended remotely or taken over by another device)      */
  /* ------------------------------------------------------------------ */

  useEffect(() => {
    if (phase !== "live" || !streamId) return;

    const beat = async () => {
      try {
        const res = await sendHeartbeat(streamId, sessionRef.current);
        if (res.superseded) {
          await teardownLocal();
          releaseDevices();
          setPhase("superseded");
          return;
        }
        setViewerCount(res.data?.viewer_count ?? 0);
        setPeakViewers(res.data?.peak_viewer_count ?? 0);
        if (res.data?.status === "ended") {
          await teardownLocal();
          releaseDevices();
          setPhase("lost");
        }
      } catch (err) {
        console.error("heartbeat", err);
      }
    };

    beat();
    const id = setInterval(beat, HEARTBEAT_MS);
    return () => clearInterval(id);
  }, [phase, streamId, teardownLocal, releaseDevices]);

  // Warn before closing the tab mid-broadcast. If they close anyway the
  // heartbeat stops and the backend ends the stream ~3 min later.
  useEffect(() => {
    if (phase !== "live") return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [phase]);

  // Navigating away inside the studio: leave the channel and free the
  // camera, but don't end the stream -- the host can come back and
  // resume within the heartbeat window.
  useEffect(() => {
    return () => {
      const client = clientRef.current;
      clientRef.current = null;
      screenRef.current?.close();
      client?.leave().catch(() => {});
      micRef.current?.close();
      camRef.current?.close();
    };
  }, []);

  return {
    phase,
    error,
    clearError: () => setError(null),
    cameras,
    mics,
    cameraId,
    micId,
    switchCamera,
    switchMic,
    localVideoTrack,
    micMuted,
    camMuted,
    micLevel,
    toggleMic,
    toggleCamera,
    screenSharing,
    startScreenShare,
    stopScreenShare,
    remoteUsers,
    viewerCount,
    peakViewers,
    startedAt,
    chat,
    uplinkQuality,
    reconnecting,
    startPreview,
    goLive,
    end,
  };
}
