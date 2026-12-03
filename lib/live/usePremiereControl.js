"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getPremiereState, premierePlayback } from "@/lib/api/distributorLive";

const POLL_MS = 5000;

/**
 * Host-side premiere playback control. The server owns the state (phase,
 * play/pause, position, version); this hook only sends actions and mirrors
 * what the server answers. Every action carries the version we last saw, so
 * if the app on another device changed playback in between, the server
 * replies 409 with the real state and we adopt it instead of fighting.
 */
export function usePremiereControl(streamId, enabled, initial) {
  const [state, setState] = useState(initial || null);
  const [busy, setBusy] = useState(null); // action name while in flight
  const [error, setError] = useState(null);
  // Server clock minus ours, so positions extrapolate correctly.
  const [clockOffset, setClockOffset] = useState(0);
  const versionRef = useRef(initial?.version ?? null);

  const adopt = useCallback((next) => {
    if (!next) return;
    versionRef.current = next.version;
    setClockOffset(next.server_time - Date.now());
    setState(next);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await getPremiereState(streamId);
      adopt(res.data);
    } catch {
      // Transient; the next poll retries.
    }
  }, [streamId, adopt]);

  useEffect(() => {
    if (!enabled || !streamId) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial sync with the server, then poll
    refresh();
    const id = setInterval(refresh, POLL_MS);
    return () => clearInterval(id);
  }, [enabled, streamId, refresh]);

  const act = useCallback(
    async (action, position) => {
      setBusy(action);
      setError(null);
      try {
        const res = await premierePlayback(streamId, action, { position, version: versionRef.current });
        adopt(res.data);
        return true;
      } catch (err) {
        if (err.status === 409 && err.data?.state) {
          adopt(err.data.state);
          setError(err.data.error || "Playback changed from another screen.");
        } else {
          setError(err.message);
        }
        return false;
      } finally {
        setBusy(null);
      }
    },
    [streamId, adopt],
  );

  return {
    state,
    clockOffset,
    busy,
    error,
    refresh,
    play: (position) => act("play", position),
    pause: () => act("pause"),
    seek: (position) => act("seek", position),
    endScreening: () => act("end_screening"),
  };
}
