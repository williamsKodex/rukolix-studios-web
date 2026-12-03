"use client";

import { useEffect, useRef, useState } from "react";
import {
  MessageSquare,
  MessageCircleQuestion,
  Hand,
  ChartColumn,
  Gift,
  Send,
  Trash2,
  VolumeX,
  Ban,
  Crown,
  Check,
  X,
  Pin,
  PinOff,
  Mic,
  MicOff,
  Plus,
  LoaderCircle,
  Coins,
} from "lucide-react";
import {
  deleteChatMessage,
  muteChatUser,
  banFromStream,
  viewerIdFromChatId,
} from "@/lib/api/distributorLive";

const TABS = [
  { key: "chat", label: "Chat", icon: MessageSquare },
  { key: "qa", label: "Q&A", icon: MessageCircleQuestion },
  { key: "hands", label: "Speakers", icon: Hand },
  { key: "polls", label: "Polls", icon: ChartColumn },
  { key: "activity", label: "Gifts", icon: Gift },
];

export default function ConsoleSidePanel({ streamId, chat, speakers, poll, hostChatId }) {
  const [tab, setTab] = useState("chat");

  const badges = {
    qa: chat.pendingQuestions.length,
    hands: speakers.pending.length,
    activity: 0,
  };

  return (
    <aside className="flex flex-col min-h-0 h-full rounded-2xl border border-white/[0.06] bg-[#141416] overflow-hidden">
      <nav className="flex gap-1 p-1.5 border-b border-white/[0.06] bg-black/20">
        {TABS.map(({ key, label, icon: Icon }) => {
          const active = tab === key;
          return (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`relative flex-1 flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-[11px] font-medium transition-colors ${
                active ? "bg-white/[0.08] text-white" : "text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.03]"
              }`}
            >
              <Icon size={16} />
              {label}
              {badges[key] > 0 && (
                <span className="absolute top-1 right-2 min-w-4 h-4 px-1 rounded-full bg-red-600 text-white text-[10px] leading-4 text-center">
                  {badges[key]}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="flex-1 min-h-0 flex flex-col">
        {tab === "chat" && <ChatTab streamId={streamId} chat={chat} hostChatId={hostChatId} />}
        {tab === "qa" && <QATab chat={chat} />}
        {tab === "hands" && <SpeakersTab speakers={speakers} />}
        {tab === "polls" && <PollsTab poll={poll} />}
        {tab === "activity" && <ActivityTab activity={chat.activity} />}
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */

function Empty({ icon: Icon, title, body }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-8 py-12 gap-2">
      <div className="w-11 h-11 rounded-full bg-white/[0.04] flex items-center justify-center text-zinc-500">
        <Icon size={20} />
      </div>
      <p className="text-sm font-medium text-zinc-300">{title}</p>
      <p className="text-xs text-zinc-500 leading-relaxed">{body}</p>
    </div>
  );
}

function initials(name) {
  return (name || "?")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function Avatar({ name, host }) {
  return (
    <div
      className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold ${
        host ? "bg-red-600 text-white" : "bg-zinc-800 text-zinc-300"
      }`}
    >
      {initials(name)}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function ChatTab({ streamId, chat, hostChatId }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [menuFor, setMenuFor] = useState(null);
  const [notice, setNotice] = useState(null);
  const listRef = useRef(null);
  const stickToBottom = useRef(true);

  useEffect(() => {
    const el = listRef.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [chat.chatMessages.length]);

  const onScroll = () => {
    const el = listRef.current;
    stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      await chat.sendMessage(text);
      setText("");
      stickToBottom.current = true;
    } catch {
      setNotice("Message didn't send.");
    } finally {
      setSending(false);
    }
  };

  const moderate = async (fn, done) => {
    setMenuFor(null);
    try {
      await fn();
      setNotice(done);
    } catch (err) {
      setNotice(err.message || "That didn't work.");
    }
    setTimeout(() => setNotice(null), 2500);
  };

  return (
    <>
      <div ref={listRef} onScroll={onScroll} className="flex-1 min-h-0 overflow-y-auto px-3 py-3 space-y-1">
        {!chat.ready && !chat.error && (
          <div className="flex justify-center py-8 text-zinc-500">
            <LoaderCircle className="animate-spin" size={18} />
          </div>
        )}
        {chat.error && <p className="text-xs text-amber-400 px-2">{chat.error}</p>}
        {chat.ready && chat.chatMessages.length === 0 && (
          <Empty icon={MessageSquare} title="No messages yet" body="Say hello -- your messages show up for everyone watching." />
        )}

        {chat.chatMessages.map((m) => {
          const isHost = m.user?.id === hostChatId;
          const viewerId = viewerIdFromChatId(m.user?.id);
          return (
            <div key={m.id} className="group relative flex gap-2.5 rounded-lg px-2 py-1.5 hover:bg-white/[0.03]">
              <Avatar name={m.user?.name} host={isHost} />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-zinc-500">
                  <span className={isHost ? "text-red-400 font-semibold" : "text-zinc-300 font-medium"}>
                    {m.user?.name || "Viewer"}
                  </span>
                  {isHost && <span className="ml-1.5 text-[9px] uppercase tracking-wider text-red-400/80">Host</span>}
                </p>
                <p className="text-sm text-zinc-200 break-words leading-snug">{m.text}</p>
              </div>

              {viewerId && (
                <button
                  onClick={() => setMenuFor(menuFor === m.id ? null : m.id)}
                  className="opacity-0 group-hover:opacity-100 self-start text-zinc-500 hover:text-white text-xs px-1.5 rounded"
                  aria-label="Moderate"
                >
                  •••
                </button>
              )}

              {menuFor === m.id && (
                <div className="absolute right-2 top-8 z-20 w-44 rounded-xl border border-white/10 bg-[#1c1c1f] shadow-2xl py-1 text-sm">
                  <MenuItem icon={Trash2} onClick={() => moderate(() => deleteChatMessage(streamId, m.id), "Message deleted")}>
                    Delete message
                  </MenuItem>
                  <MenuItem icon={VolumeX} onClick={() => moderate(() => muteChatUser(streamId, viewerId, 10), "Muted for 10 min")}>
                    Mute 10 min
                  </MenuItem>
                  <MenuItem
                    danger
                    icon={Ban}
                    onClick={() => moderate(() => banFromStream(streamId, viewerId, "Banned by host"), "Banned from stream")}
                  >
                    Ban from stream
                  </MenuItem>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {notice && <div className="mx-3 mb-2 rounded-lg bg-white/[0.06] px-3 py-1.5 text-xs text-zinc-300">{notice}</div>}

      <form onSubmit={send} className="p-3 border-t border-white/[0.06] flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={chat.ready ? "Chat as host…" : "Connecting…"}
          disabled={!chat.ready}
          maxLength={500}
          className="flex-1 rounded-xl bg-black/40 border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-red-600/60"
        />
        <button
          disabled={!chat.ready || sending || !text.trim()}
          className="rounded-xl bg-red-600 hover:bg-red-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white px-3.5 transition-colors"
          aria-label="Send"
        >
          <Send size={16} />
        </button>
      </form>
    </>
  );
}

function MenuItem({ icon: Icon, children, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-white/[0.06] ${
        danger ? "text-red-400" : "text-zinc-200"
      }`}
    >
      <Icon size={14} />
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */

function QATab({ chat }) {
  const [view, setView] = useState("pending");
  const list = view === "pending" ? chat.pendingQuestions : chat.answeredQuestions;

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="flex gap-1 p-3 pb-1">
        {[
          ["pending", `Open (${chat.pendingQuestions.length})`],
          ["answered", `Answered (${chat.answeredQuestions.length})`],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setView(key)}
            className={`rounded-full px-3 py-1 text-xs ${
              view === key ? "bg-white text-black font-semibold" : "bg-white/[0.05] text-zinc-400 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2">
        {list.length === 0 && (
          <Empty
            icon={MessageCircleQuestion}
            title={view === "pending" ? "No open questions" : "Nothing answered yet"}
            body="Viewers can ask questions from the Q&A button in the app."
          />
        )}
        {list.map((q) => {
          const pinned = chat.pinnedIds.includes(q.id) || q.pinned;
          return (
            <div
              key={q.id}
              className={`rounded-xl border p-3 ${
                pinned ? "border-amber-500/40 bg-amber-500/[0.06]" : "border-white/[0.06] bg-white/[0.02]"
              }`}
            >
              <p className="text-[11px] text-zinc-500 mb-1">{q.user?.name || "Viewer"}</p>
              <p className="text-sm text-zinc-100 leading-snug">{q.text}</p>
              {view === "pending" && (
                <div className="flex gap-1.5 mt-3">
                  <SmallBtn onClick={() => chat.toggleHighlight({ ...q, pinned })} icon={pinned ? PinOff : Pin}>
                    {pinned ? "Unhighlight" : "Highlight"}
                  </SmallBtn>
                  <SmallBtn onClick={() => chat.markAnswered({ ...q, pinned })} icon={Check} tone="green">
                    Answered
                  </SmallBtn>
                  <SmallBtn onClick={() => chat.dismissQuestion({ ...q, pinned })} icon={X}>
                    Dismiss
                  </SmallBtn>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SmallBtn({ icon: Icon, children, onClick, tone, disabled }) {
  const tones = {
    green: "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25",
    red: "bg-red-500/15 text-red-300 hover:bg-red-500/25",
    default: "bg-white/[0.06] text-zinc-300 hover:bg-white/[0.1]",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-40 ${
        tones[tone || "default"]
      }`}
    >
      <Icon size={13} />
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */

function SpeakersTab({ speakers }) {
  const { pending, approved, busyId, error, act } = speakers;

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-5">
      {error && <p className="text-xs text-amber-400">{error}</p>}

      <section>
        <h4 className="text-[11px] uppercase tracking-wider text-zinc-500 mb-2">On stage ({approved.length}/4)</h4>
        {approved.length === 0 && <p className="text-xs text-zinc-600">Nobody else is speaking.</p>}
        <div className="space-y-2">
          {approved.map((r) => (
            <div key={r.id} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="flex items-center gap-2.5">
                <Avatar name={r.user?.name} />
                <span className="text-sm text-zinc-100 flex-1 truncate">{r.user?.name || `Viewer ${r.user_id}`}</span>
                {r.is_cohost && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 text-amber-300 text-[10px] px-2 py-0.5">
                    <Crown size={11} /> Co-host
                  </span>
                )}
                {r.muted && <MicOff size={14} className="text-red-400" />}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3">
                <SmallBtn disabled={busyId === r.id} onClick={() => act(r.id, r.muted ? "unmute" : "mute")} icon={r.muted ? Mic : MicOff}>
                  {r.muted ? "Unmute" : "Mute"}
                </SmallBtn>
                <SmallBtn
                  disabled={busyId === r.id}
                  onClick={() => act(r.id, r.is_cohost ? "remove-cohost" : "make-cohost")}
                  icon={Crown}
                >
                  {r.is_cohost ? "Remove co-host" : "Make co-host"}
                </SmallBtn>
                <SmallBtn disabled={busyId === r.id} onClick={() => act(r.id, "end")} icon={X} tone="red">
                  Remove
                </SmallBtn>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h4 className="text-[11px] uppercase tracking-wider text-zinc-500 mb-2">Raised hands ({pending.length})</h4>
        {pending.length === 0 && (
          <Empty icon={Hand} title="No hands raised" body="Viewers can ask to join you on stage from the app." />
        )}
        <div className="space-y-2">
          {pending.map((r) => (
            <div key={r.id} className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
              <Avatar name={r.user?.name} />
              <span className="text-sm text-zinc-100 flex-1 truncate">{r.user?.name || `Viewer ${r.user_id}`}</span>
              <SmallBtn disabled={busyId === r.id} onClick={() => act(r.id, "approve")} icon={Check} tone="green">
                Bring on
              </SmallBtn>
              <SmallBtn disabled={busyId === r.id} onClick={() => act(r.id, "deny")} icon={X}>
                Deny
              </SmallBtn>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function PollsTab({ poll }) {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [busy, setBusy] = useState(false);

  const current = poll.poll;
  const isOpen = current?.status === "open";

  const submit = async (e) => {
    e.preventDefault();
    const clean = options.map((o) => o.trim()).filter(Boolean);
    if (!question.trim() || clean.length < 2) return;
    setBusy(true);
    try {
      await poll.start(question.trim(), clean);
      setQuestion("");
      setOptions(["", ""]);
    } catch {
      // error shown from hook
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-4">
      {current && (
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <div className="flex items-center justify-between mb-3">
            <span
              className={`text-[10px] uppercase tracking-wider font-semibold ${isOpen ? "text-emerald-400" : "text-zinc-500"}`}
            >
              {isOpen ? "● Live poll" : "Closed"}
            </span>
            <span className="text-[11px] text-zinc-500">{current.total_votes} votes</span>
          </div>
          <p className="text-sm font-medium text-white mb-3">{current.question}</p>
          <div className="space-y-2">
            {current.options.map((opt, i) => {
              const votes = current.vote_counts[i] || 0;
              const pct = current.total_votes ? Math.round((votes / current.total_votes) * 100) : 0;
              return (
                <div key={i} className="relative rounded-lg bg-black/30 overflow-hidden">
                  <div className="absolute inset-y-0 left-0 bg-red-600/30 transition-all duration-500" style={{ width: `${pct}%` }} />
                  <div className="relative flex justify-between px-3 py-2 text-xs">
                    <span className="text-zinc-200">{opt}</span>
                    <span className="text-zinc-400 tabular-nums">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
          {isOpen && (
            <button onClick={poll.close} className="mt-3 w-full rounded-lg bg-white/[0.06] hover:bg-white/[0.1] py-2 text-xs text-zinc-200">
              Close poll
            </button>
          )}
        </div>
      )}

      <form onSubmit={submit} className="rounded-xl border border-dashed border-white/10 p-4 space-y-2.5">
        <p className="text-xs font-semibold text-zinc-300">{isOpen ? "Start a new poll (closes the current one)" : "Start a poll"}</p>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask your audience…"
          maxLength={255}
          className="w-full rounded-lg bg-black/40 border border-white/[0.08] px-3 py-2 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-red-600/60"
        />
        {options.map((opt, i) => (
          <div key={i} className="flex gap-1.5">
            <input
              value={opt}
              onChange={(e) => setOptions(options.map((o, j) => (j === i ? e.target.value : o)))}
              placeholder={`Option ${i + 1}`}
              maxLength={100}
              className="flex-1 rounded-lg bg-black/40 border border-white/[0.08] px-3 py-2 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-red-600/60"
            />
            {options.length > 2 && (
              <button
                type="button"
                onClick={() => setOptions(options.filter((_, j) => j !== i))}
                className="text-zinc-500 hover:text-white px-2"
                aria-label="Remove option"
              >
                <X size={14} />
              </button>
            )}
          </div>
        ))}
        <div className="flex gap-2">
          {options.length < 6 && (
            <button
              type="button"
              onClick={() => setOptions([...options, ""])}
              className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white"
            >
              <Plus size={13} /> Add option
            </button>
          )}
          <button
            disabled={busy || !question.trim() || options.filter((o) => o.trim()).length < 2}
            className="ml-auto rounded-lg bg-red-600 hover:bg-red-500 disabled:bg-zinc-800 disabled:text-zinc-600 px-3.5 py-1.5 text-xs font-semibold text-white"
          >
            Launch poll
          </button>
        </div>
        {poll.error && <p className="text-xs text-amber-400">{poll.error}</p>}
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function ActivityTab({ activity }) {
  if (activity.length === 0) {
    return <Empty icon={Gift} title="No gifts yet" body="Gifts and tips from viewers appear here as they happen." />;
  }
  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2">
      {activity.map((a) => (
        <div key={a.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-gradient-to-r from-amber-500/[0.07] to-transparent p-3">
          <div className="w-9 h-9 rounded-full bg-amber-500/15 flex items-center justify-center text-lg">
            {a.kind === "gift" ? a.emoji || "🎁" : <Coins size={16} className="text-amber-300" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-zinc-100 truncate">
              <span className="font-semibold">{a.name}</span>{" "}
              {a.kind === "gift" ? `sent ${a.gift || "a gift"}` : `tipped ${a.amount}`}
            </p>
            {a.message && <p className="text-xs text-zinc-400 truncate">&ldquo;{a.message}&rdquo;</p>}
          </div>
          <span className="text-[10px] text-zinc-600 tabular-nums">
            {a.at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>
      ))}
    </div>
  );
}
