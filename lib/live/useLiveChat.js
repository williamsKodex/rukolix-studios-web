"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { StreamChat } from "stream-chat";

/*
 * Host-side live chat for the web studio. Connects to the same Stream
 * Chat channel ("live-<agora channel>") and speaks the same protocol as
 * the mobile app's hooks in rukolix-app/screens/live/hook:
 *
 *   messages            plain chat (useLiveChat.js)
 *   is_question/qa_status   Q&A, as custom fields on messages (useLiveQA.js)
 *   "live.reaction"     floating emoji event (useLiveReactions.js)
 *   "live.gift"         gift animation event (useLiveGifts.js)
 *   "live.tip"          tip event (useLiveTips.js)
 */

const REACTION_EVENT = "live.reaction";
const GIFT_EVENT = "live.gift";
const TIP_EVENT = "live.tip";

const MAX_MESSAGES = 300;
const MAX_ACTIVITY = 50;

export function useLiveChat(chat, displayName) {
  const clientRef = useRef(null);
  const channelRef = useRef(null);

  const [ready, setReady] = useState(false);
  const [messages, setMessages] = useState([]);
  const [reactions, setReactions] = useState([]); // short-lived floating emoji
  const [activity, setActivity] = useState([]); // gifts + tips, newest first
  const [pinnedIds, setPinnedIds] = useState([]);
  const [error, setError] = useState(null);

  const syncFromChannel = useCallback((channel) => {
    const all = channel.state.messages || [];
    setMessages(all.filter((m) => m.type !== "deleted").slice(-MAX_MESSAGES));
    setPinnedIds((channel.state.pinnedMessages || []).map((m) => m.id));
  }, []);

  useEffect(() => {
    if (!chat?.channelId || !chat?.token || !chat?.apiKey || !chat?.userId) return;

    let cancelled = false;
    const subs = [];
    const client = StreamChat.getInstance(chat.apiKey);
    clientRef.current = client;

    (async () => {
      try {
        if (client.userID && client.userID !== chat.userId) {
          await client.disconnectUser();
        }
        if (!client.userID) {
          await client.connectUser({ id: chat.userId, name: displayName || "Host" }, chat.token);
        }

        const channel = client.channel("messaging", chat.channelId);
        await channel.watch();
        if (cancelled) return;

        channelRef.current = channel;
        syncFromChannel(channel);

        const resync = () => syncFromChannel(channel);
        subs.push(channel.on("message.new", resync));
        subs.push(channel.on("message.updated", resync));
        subs.push(channel.on("message.deleted", resync));

        subs.push(
          channel.on(REACTION_EVENT, (event) => {
            const id = `${Date.now()}-${Math.random()}`;
            setReactions((prev) => [...prev.slice(-30), { id, emoji: event.emoji }]);
            setTimeout(() => setReactions((prev) => prev.filter((r) => r.id !== id)), 3500);
          }),
        );

        const pushActivity = (kind) => (event) =>
          setActivity((prev) =>
            [
              {
                id: `${kind}-${Date.now()}-${Math.random()}`,
                kind,
                name: event.user?.name || event.sender_name || "Someone",
                gift: event.gift_name, // gift: { emoji, gift_name }
                emoji: event.emoji,
                amount: event.amount, // tip: { amount, message }
                message: event.message,
                at: new Date(),
              },
              ...prev,
            ].slice(0, MAX_ACTIVITY),
          );
        subs.push(channel.on(GIFT_EVENT, pushActivity("gift")));
        subs.push(channel.on(TIP_EVENT, pushActivity("tip")));

        setReady(true);
      } catch (err) {
        console.error("live chat connect", err);
        if (!cancelled) setError("Chat couldn't connect. Messages may not appear.");
      }
    })();

    return () => {
      cancelled = true;
      subs.forEach((s) => s?.unsubscribe?.());
      const channel = channelRef.current;
      channelRef.current = null;
      setReady(false);
      channel?.stopWatching().catch(() => {});
    };
  }, [chat?.channelId, chat?.token, chat?.apiKey, chat?.userId, displayName, syncFromChannel]);

  // Disconnect the websocket when the console unmounts entirely.
  useEffect(() => {
    return () => {
      clientRef.current?.disconnectUser().catch(() => {});
    };
  }, []);

  const sendMessage = useCallback(async (text) => {
    const trimmed = (text || "").trim();
    if (!trimmed || !channelRef.current) return;
    await channelRef.current.sendMessage({ text: trimmed });
  }, []);

  const setQuestionStatus = useCallback(async (message, status) => {
    const client = clientRef.current;
    if (!client) return;
    await client.partialUpdateMessage(message.id, { set: { qa_status: status } });
    if (status !== "pending" && message.pinned) {
      await client.unpinMessage(message).catch(() => {});
    }
  }, []);

  const toggleHighlight = useCallback(async (message) => {
    const client = clientRef.current;
    if (!client) return;
    if (message.pinned) await client.unpinMessage(message);
    else await client.pinMessage(message);
  }, []);

  const chatMessages = messages.filter((m) => !m.is_question);
  const questions = messages.filter((m) => m.is_question);

  return {
    ready,
    error,
    chatMessages,
    questions,
    pendingQuestions: questions.filter((q) => (q.qa_status || "pending") === "pending"),
    answeredQuestions: questions.filter((q) => q.qa_status === "answered"),
    pinnedIds,
    reactions,
    activity,
    sendMessage,
    markAnswered: (q) => setQuestionStatus(q, "answered"),
    dismissQuestion: (q) => setQuestionStatus(q, "dismissed"),
    toggleHighlight,
  };
}
