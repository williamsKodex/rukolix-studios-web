"use client";

import { useCallback, useEffect, useState } from "react";
import {
  listSpeakerRequests,
  speakerAction,
  getCurrentPoll,
  createPoll,
  closePoll,
} from "@/lib/api/distributorLive";

/** Raise-hand queue. Polled like the app's useSpeakerRequests (5s). */
export function useSpeakerQueue(streamId, active) {
  const [requests, setRequests] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!streamId) return;
    try {
      const res = await listSpeakerRequests(streamId);
      setRequests(res.data || []);
    } catch (err) {
      console.error("speaker requests", err);
    }
  }, [streamId]);

  useEffect(() => {
    if (!active) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch from the API (an external system); state is only set after the request resolves.
    refresh();
    const id = setInterval(refresh, 5000);
    return () => clearInterval(id);
  }, [active, refresh]);

  const act = useCallback(
    async (requestId, action) => {
      setBusyId(requestId);
      setError(null);
      try {
        await speakerAction(streamId, requestId, action);
      } catch (err) {
        setError(err.message);
      } finally {
        setBusyId(null);
        refresh();
      }
    },
    [streamId, refresh],
  );

  return {
    pending: requests.filter((r) => r.status === "pending"),
    approved: requests.filter((r) => r.status === "approved"),
    busyId,
    error,
    act,
  };
}

/** Current poll with live results. Polled like the app's useHostPoll (4s). */
export function useHostPoll(streamId, active) {
  const [poll, setPoll] = useState(null);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!streamId) return;
    try {
      const res = await getCurrentPoll(streamId);
      setPoll(res.data || null);
    } catch (err) {
      console.error("poll", err);
    }
  }, [streamId]);

  useEffect(() => {
    if (!active) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch from the API (an external system); state is only set after the request resolves.
    refresh();
    const id = setInterval(refresh, 4000);
    return () => clearInterval(id);
  }, [active, refresh]);

  const start = useCallback(
    async (question, options) => {
      setError(null);
      try {
        const res = await createPoll(streamId, question, options);
        setPoll(res.data);
      } catch (err) {
        setError(err.message);
        throw err;
      }
    },
    [streamId],
  );

  const close = useCallback(async () => {
    if (!poll) return;
    try {
      const res = await closePoll(streamId, poll.id);
      setPoll(res.data);
    } catch (err) {
      setError(err.message);
    }
  }, [streamId, poll]);

  return { poll, error, start, close };
}
