// "use client";

// import { useState } from "react";
// import { Menu, SquarePen, X, Plus } from "lucide-react";

// function SendIcon({ size = 18, className = "" }) {
//   // Custom triangle to match the flat send-arrow in the screenshot
//   // exactly (lucide's built-in Send icon is a paper plane, not a
//   // solid triangle).
//   return (
//     <svg
//       width={size}
//       height={size}
//       viewBox="0 0 24 24"
//       fill="currentColor"
//       className={className}
//     >
//       <path d="M5 4.5v15c0 .82.9 1.32 1.59.87l12-7.5a1 1 0 0 0 0-1.74l-12-7.5A1 1 0 0 0 5 4.5Z" />
//     </svg>
//   );
// }

// export default function AskStudioPanel() {
//   const [message, setMessage] = useState("");

//   return (
//     <div className="w-full max-w-[330px] h-[633px] md:mt-6 md:mr-4 rounded-[28px] border border-white/15 bg-[#0D0D0D] flex flex-col overflow-hidden">
//       {/* Header */}
//       <div className="flex items-center justify-between px-5 pt-5 pb-4 shrink-0">
//         <div className="flex items-center gap-3">
//           <button
//             type="button"
//             aria-label="Menu"
//             className="text-white hover:text-white/80 transition-colors"
//           >
//             <Menu size={22} strokeWidth={2} />
//           </button>
//           <span className="text-white text-[17px] font-bold">Ask Studio</span>
//         </div>
//         <div className="flex items-center gap-4">
//           <button
//             type="button"
//             aria-label="New chat"
//             className="text-white hover:text-white/80 transition-colors"
//           >
//             <SquarePen size={20} strokeWidth={2} />
//           </button>
//           <button
//             type="button"
//             aria-label="Close"
//             className="text-white hover:text-white/80 transition-colors"
//           >
//             <X size={22} strokeWidth={2} />
//           </button>
//         </div>
//       </div>

//       {/* Message area — empty state */}
//       <div className="flex-1 overflow-y-auto" />

//       {/* Footer — input + disclaimer */}
//       <div className="px-4 pb-4 shrink-0">
//         <div className="rounded-[26px] border border-white/15 bg-[#0D0D0D] px-4 pt-4 pb-3">
//           <textarea
//             value={message}
//             onChange={(e) => setMessage(e.target.value)}
//             placeholder="Ask something"
//             rows={1}
//             className="w-full bg-transparent text-white placeholder-white/45 text-[15px] resize-none outline-none mb-6"
//           />
//           <div className="flex items-center justify-between">
//             <button
//               type="button"
//               aria-label="Add"
//               className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-white transition-colors"
//             >
//               <Plus size={20} strokeWidth={2} />
//             </button>
//             <button
//               type="button"
//               aria-label="Send"
//               disabled={!message.trim()}
//               className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 disabled:opacity-70 flex items-center justify-center text-white/70 transition-colors"
//             >
//               <SendIcon size={16} />
//             </button>
//           </div>
//         </div>

//         <p className="text-center text-white/45 text-[11px] leading-relaxed mt-3">
//           AI can make mistakes. You are responsible for the content you publish.
//           <br />
//           <a href="#" className="text-[#4A9EFF] hover:underline">
//             Learn more
//           </a>
//         </p>
//       </div>
//     </div>
//   );
// }

// "use client";

// import { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { Menu, SquarePen, X, Plus } from "lucide-react";

// function SendIcon({ size = 18, className = "" }) {
//   return (
//     <svg
//       width={size}
//       height={size}
//       viewBox="0 0 24 24"
//       fill="currentColor"
//       className={className}
//     >
//       <path d="M5 4.5v15c0 .82.9 1.32 1.59.87l12-7.5a1 1 0 0 0 0-1.74l-12-7.5A1 1 0 0 0 5 4.5Z" />
//     </svg>
//   );
// }

// function PanelBody({ onClose, message, setMessage }) {
//   return (
//     <>
//       {/* Header */}
//       <div className="flex items-center justify-between px-5 pt-5 pb-4 shrink-0">
//         <div className="flex items-center gap-3">
//           <button
//             type="button"
//             aria-label="Menu"
//             className="text-white hover:text-white/80 transition-colors"
//           >
//             <Menu size={22} strokeWidth={2} />
//           </button>
//           <span className="text-white text-[17px] font-bold">Ask Studio</span>
//         </div>
//         <div className="flex items-center gap-4">
//           <button
//             type="button"
//             aria-label="New chat"
//             className="text-white hover:text-white/80 transition-colors"
//           >
//             <SquarePen size={20} strokeWidth={2} />
//           </button>
//           <button
//             type="button"
//             aria-label="Close"
//             onClick={onClose}
//             className="text-white hover:text-white/80 transition-colors"
//           >
//             <X size={22} strokeWidth={2} />
//           </button>
//         </div>
//       </div>

//       {/* Message area — empty state */}
//       <div className="flex-1 overflow-y-auto" />

//       {/* Footer — input + disclaimer */}
//       <div className="px-4 pb-4 shrink-0">
//         <div className="glow-border rounded-[26px] bg-[#0D0D0D] px-4 pt-4 pb-3">
//           <textarea
//             value={message}
//             onChange={(e) => setMessage(e.target.value)}
//             placeholder="Ask something"
//             rows={1}
//             className="w-full bg-transparent text-white placeholder-white/45 text-[15px] resize-none outline-none mb-6"
//           />
//           <div className="flex items-center justify-between">
//             <button
//               type="button"
//               aria-label="Add"
//               className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-white transition-colors"
//             >
//               <Plus size={20} strokeWidth={2} />
//             </button>
//             <button
//               type="button"
//               aria-label="Send"
//               disabled={!message.trim()}
//               className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 disabled:opacity-70 flex items-center justify-center text-white/70 transition-colors"
//             >
//               <SendIcon size={16} />
//             </button>
//           </div>
//         </div>

//         <p className="text-center text-white/45 text-[11px] leading-relaxed mt-3">
//           AI can make mistakes. You are responsible for the content you publish.
//           <br />
//           <a href="#" className="text-[#4A9EFF] hover:underline">
//             Learn more
//           </a>
//         </p>
//       </div>

//       <style jsx>{`
//         .glow-border {
//           border: 1.5px solid #4a9eff;
//           animation: glowColorCycle 6s ease-in-out infinite;
//         }

//         @keyframes glowColorCycle {
//           0% {
//             border-color: #4a9eff;
//             box-shadow: 0 0 10px rgba(74, 158, 255, 0.6);
//           }
//           25% {
//             border-color: #a855f7;
//             box-shadow: 0 0 10px rgba(168, 85, 247, 0.6);
//           }
//           50% {
//             border-color: #ff4d6d;
//             box-shadow: 0 0 10px rgba(255, 77, 109, 0.6);
//           }
//           75% {
//             border-color: #e8b33d;
//             box-shadow: 0 0 10px rgba(232, 179, 61, 0.6);
//           }
//           100% {
//             border-color: #4a9eff;
//             box-shadow: 0 0 10px rgba(74, 158, 255, 0.6);
//           }
//         }

//         @media (prefers-reduced-motion: reduce) {
//           .glow-border {
//             animation: none;
//             border-color: #4a9eff;
//             box-shadow: 0 0 10px rgba(74, 158, 255, 0.6);
//           }
//         }
//       `}</style>
//     </>
//   );
// }

// export default function AskStudioPanel({ isOpen, onClose }) {
//   const [message, setMessage] = useState("");

//   return (
//     <>
//       {/* Desktop / tablet — pushes layout content, no backdrop */}
//       <AnimatePresence initial={false}>
//         {isOpen && (
//           <motion.div
//             key="ask-studio-desktop"
//             initial={{ width: 0, opacity: 0 }}
//             animate={{ width: 330, opacity: 1 }}
//             exit={{ width: 0, opacity: 0 }}
//             transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
//             className="hidden md:flex shrink-0 overflow-hidden"
//           >
//             <div className="w-[330px] h-[calc(100vh-56px-24px)] mt-6 mr-4 rounded-[28px] border border-white/15 bg-[#0D0D0D] flex flex-col overflow-hidden">
//               <PanelBody
//                 onClose={onClose}
//                 message={message}
//                 setMessage={setMessage}
//               />
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* Mobile — full modal with backdrop */}
//       <AnimatePresence>
//         {isOpen && (
//           <div className="md:hidden fixed inset-0 z-[100] flex items-stretch justify-end">
//             <motion.div
//               key="ask-studio-backdrop"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//               transition={{ duration: 0.2 }}
//               className="absolute inset-0 bg-black/70"
//               onClick={onClose}
//             />
//             <motion.div
//               key="ask-studio-mobile"
//               initial={{ x: "100%" }}
//               animate={{ x: 0 }}
//               exit={{ x: "100%" }}
//               transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
//               className="relative w-full max-w-[420px] h-full bg-[#0D0D0D] flex flex-col"
//             >
//               <PanelBody
//                 onClose={onClose}
//                 message={message}
//                 setMessage={setMessage}
//               />
//             </motion.div>
//           </div>
//         )}
//       </AnimatePresence>
//     </>
//   );
// }

"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useConversation, ConversationProvider } from "@elevenlabs/react";
import {
  Menu,
  SquarePen,
  X,
  Plus,
  Sparkles,
  ChevronRight,
  Check,
  CheckCheck,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getAskStudioSignedUrl } from "@/lib/api/distributorAskStudio";
import { ApiError } from "@/lib/api/client";

function SendIcon({ size = 18, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M5 4.5v15c0 .82.9 1.32 1.59.87l12-7.5a1 1 0 0 0 0-1.74l-12-7.5A1 1 0 0 0 5 4.5Z" />
    </svg>
  );
}

const SUGGESTIONS = [
  "Create a thumbnail for my long-form video",
  "Suggest new video ideas",
  "Summarize my channel performance",
];

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function WelcomeState({ name, onSuggestionClick }) {
  return (
    <div className="flex-1 flex flex-col justify-end px-5 pb-6">
      <div className="mb-6">
        <p className="text-white text-xl font-bold leading-snug">
          Hello, {name || "there"}
        </p>
        <p className="text-white/50 text-sm mt-1">How can I help you?</p>
      </div>

      <p className="text-white/40 text-xs font-medium uppercase tracking-wide mb-3">
        How can Ask Studio help me?
      </p>

      <div className="space-y-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onSuggestionClick(s)}
            className="w-full flex items-center gap-2.5 text-left text-sm text-white/80 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl px-4 py-3 transition-colors"
          >
            <Sparkles size={14} className="text-purple-400 shrink-0" />
            <span className="leading-snug">{s}</span>
          </button>
        ))}

        <button
          type="button"
          className="w-full flex items-center justify-between text-left text-sm text-white/60 hover:text-white/85 px-4 py-2.5 transition-colors"
        >
          <span>More suggestions</span>
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

// function MessageBubble({ m }) {
//   const isUser = m.role === "user";

//   return (
//     <div className={`flex ${isUser ? "justify-end" : "justify-start"} px-1`}>
//       <div
//         className={`relative max-w-[78%] px-2.5 pt-1.5 pb-1.5 text-[14.5px] leading-[1.35] ${
//           isUser
//             ? "bg-[#005C4B] text-[#E9EDEF] rounded-lg rounded-tr-none ml-8"
//             : "bg-[#202C33] text-[#E9EDEF] rounded-lg rounded-tl-none mr-8"
//         }`}
//       >
//         {/* Bubble tail */}
//         <span
//           className={`absolute top-0 w-0 h-0 ${
//             isUser
//               ? "-right-[7px] border-t-[8px] border-t-[#005C4B] border-l-[8px] border-l-transparent"
//               : "-left-[7px] border-t-[8px] border-t-[#202C33] border-r-[8px] border-r-transparent"
//           }`}
//           aria-hidden="true"
//         />

//         <span className="whitespace-pre-wrap break-words pr-14">{m.text}</span>

//         <span className="float-right -mb-1 ml-1.5 mt-1 flex items-center gap-0.5 text-[11px] text-white/50 select-none">
//           {formatTime(m.time)}
//           {isUser && (
//             <CheckCheck
//               size={14}
//               className={
//                 m.status === "read" ? "text-[#53BDEB]" : "text-white/50"
//               }
//             />
//           )}
//         </span>
//       </div>
//     </div>
//   );
// }

// function MessageBubble({ m }) {
//   const isUser = m.role === "user";

//   return (
//     <div className={`flex ${isUser ? "justify-end" : "justify-start"} px-1`}>
//       <div
//         className={`relative max-w-[78%] px-2.5 pt-1.5 pb-1.5 text-[14.5px] leading-[1.35] ${
//           isUser
//             ? "bg-[#3a1e2e] text-[#E9EDEF] rounded-lg rounded-tr-none ml-8"
//             : "incoming-bubble text-[#E9EDEF] rounded-lg rounded-tl-none mr-8"
//         }`}
//       >
//         {/* Bubble tail */}
//         <span
//           className={`absolute top-0 w-0 h-0 ${
//             isUser
//               ? "-right-[7px] border-t-[8px] border-t-[#005C4B] border-l-[8px] border-l-transparent"
//               : "-left-[7px] incoming-tail border-r-[8px] border-r-transparent"
//           }`}
//           aria-hidden="true"
//         />

//         <span className="whitespace-pre-wrap break-words pr-14">{m.text}</span>

//         <span className="float-right -mb-1 ml-1.5 mt-1 flex items-center gap-0.5 text-[11px] text-white/50 select-none">
//           {formatTime(m.time)}
//           {isUser && (
//             <CheckCheck
//               size={14}
//               className={
//                 m.status === "read" ? "text-[#53BDEB]" : "text-white/50"
//               }
//             />
//           )}
//         </span>
//       </div>

//       <style jsx>{`
//         .incoming-bubble {
//           animation: incomingBgCycle 8s ease-in-out infinite;
//         }

//         .incoming-tail {
//           animation: incomingTailCycle 8s ease-in-out infinite;
//         }

//         @keyframes incomingBgCycle {
//           0% {
//             background-color: #202c33;
//           }
//           20% {
//             background-color: #1e2a3a;
//           }
//           40% {
//             background-color: #2a2140;
//           }
//           60% {
//             background-color: #3a1e2e;
//             /* deep rose */
//           }
//           80% {
//             background-color: #2a2a1a;
//           }
//           100% {
//             background-color: #202c33;
//           }
//         }

//         @keyframes incomingTailCycle {
//           0% {
//             border-top-color: #202c33;
//           }
//           20% {
//             border-top-color: #1e2a3a;
//           }
//           40% {
//             border-top-color: #2a2140;
//           }
//           60% {
//             border-top-color: #703055;
//           }
//           80% {
//             border-top-color: #3d3d27;
//           }
//           100% {
//             border-top-color: #283841;
//           }
//         }

//         @media (prefers-reduced-motion: reduce) {
//           .incoming-bubble,
//           .incoming-tail {
//             animation: none;
//             background-color: #202c33;
//             border-top-color: #202c33;
//           }
//         }
//       `}</style>
//     </div>
//   );
// }

function MessageBubble({ m }) {
  const isUser = m.role === "user";

  return (
    <div
      className={`flex ${isUser ? "justify-end" : "justify-start"} px-1 mb-2`}
    >
      <div
        className={`relative max-w-[78%] px-2.5 pt-1.5 pb-1.5 text-[14.5px] leading-[1.35] ${
          isUser
            ? "bg-[#005C4B] text-[#E9EDEF] rounded-lg rounded-tr-none ml-8"
            : "incoming-bubble text-[#E9EDEF] rounded-lg rounded-tl-none mr-8"
        }`}
      >
        {/* WhatsApp Tail Element */}
        <span
          className={`absolute top-0 w-0 h-0 ${
            isUser
              ? "-right-[7px] border-t-[8px] border-t-[#005C4B] border-l-[8px] border-l-transparent"
              : "-left-[7px] incoming-tail border-r-[8px] border-r-transparent"
          }`}
          aria-hidden="true"
        />

        {/* Message Text Content */}
        <span className="whitespace-pre-wrap break-words pr-14 block">
          {m.text}
        </span>

        {/* Timestamp and Read Status */}
        <span className="float-right -mb-1 ml-1.5 mt-1 flex items-center gap-0.5 text-[11px] text-white/50 select-none">
          {formatTime(m.time)}
          {isUser && (
            <CheckCheck
              size={14}
              className={
                m.status === "read" ? "text-[#53BDEB]" : "text-white/50"
              }
            />
          )}
        </span>
      </div>

      <style jsx>{`
        .incoming-bubble {
          animation: incomingBgCycle 8s ease-in-out infinite;
        }

        .incoming-tail {
          animation: incomingTailCycle 8s ease-in-out infinite;
        }

        @keyframes incomingBgCycle {
          0% {
            background-color: #202c33;
          }
          20% {
            background-color: #1e2a3a;
          }
          40% {
            background-color: #2a2140;
          }
          60% {
            background-color: #3a1e2e;
          }
          80% {
            background-color: #2a2a1a;
          }
          100% {
            background-color: #202c33;
          }
        }

        @keyframes incomingTailCycle {
          0% {
            border-top-color: #202c33;
          }
          20% {
            border-top-color: #1e2a3a;
          }
          40% {
            border-top-color: #2a2140;
          }
          60% {
            border-top-color: #3a1e2e;
          }
          80% {
            border-top-color: #2a2a1a;
          }
          100% {
            border-top-color: #202c33;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .incoming-bubble,
          .incoming-tail {
            animation: none;
            background-color: #202c33;
            border-top-color: #202c33;
          }
        }
      `}</style>
    </div>
  );
}

function MessageList({ messages }) {
  return (
    <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 whatsapp-bg">
      {messages.map((m) => (
        <MessageBubble key={m.id} m={m} />
      ))}

      <style jsx>{`
        .whatsapp-bg {
          background-color: #0b141a;
          background-image:
            radial-gradient(rgba(255, 255, 255, 0.025) 1px, transparent 1px),
            radial-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px);
          background-size:
            26px 26px,
            26px 26px;
          background-position:
            0 0,
            13px 13px;
        }
      `}</style>
    </div>
  );
}

function ConnectionBanner({ connectionState, connectionError }) {
  if (connectionState === "connecting") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 text-white/50 px-6 text-center">
        <Loader2 size={20} className="animate-spin" />
        <p className="text-sm">Connecting to Ask Studio...</p>
      </div>
    );
  }

  if (connectionState === "not_configured") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 text-white/50 px-6 text-center">
        <AlertTriangle size={20} className="text-amber-400" />
        <p className="text-sm text-white/70">
          Ask Studio isn&apos;t set up yet.
        </p>
        <p className="text-xs">
          Ask an admin to configure the ElevenLabs Studio agent.
        </p>
      </div>
    );
  }

  if (connectionState === "error") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 text-white/50 px-6 text-center">
        <AlertTriangle size={20} className="text-red-400" />
        <p className="text-sm text-white/70">
          {connectionError || "Connection lost."}
        </p>
      </div>
    );
  }

  return null;
}

function PanelBody({
  onClose,
  message,
  setMessage,
  messages,
  onSend,
  connectionState,
  connectionError,
}) {
  const { distributor } = useAuth();
  const name = distributor?.company_name || distributor?.contact_name;
  const isConnected = connectionState === "connected";

  function handleSuggestionClick(text) {
    onSend(text);
  }

  function handleSendClick() {
    if (!message.trim() || !isConnected) return;
    onSend(message.trim());
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendClick();
    }
  }

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-4 shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Menu"
            className="text-white hover:text-white/80 transition-colors"
          >
            <Menu size={22} strokeWidth={2} />
          </button>
          <span className="text-white text-[17px] font-bold">Ask Studio</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="New chat"
            className="text-white hover:text-white/80 transition-colors"
          >
            <SquarePen size={20} strokeWidth={2} />
          </button>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="text-white hover:text-white/80 transition-colors"
          >
            <X size={22} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Message area — connection state, welcome state, or the conversation */}
      {!isConnected && connectionState !== "idle" ? (
        <ConnectionBanner
          connectionState={connectionState}
          connectionError={connectionError}
        />
      ) : messages.length === 0 ? (
        <WelcomeState name={name} onSuggestionClick={handleSuggestionClick} />
      ) : (
        <MessageList messages={messages} />
      )}

      {/* Footer — input + disclaimer */}
      <div className="px-4 pb-4 shrink-0">
        <div className="glow-border rounded-[26px] bg-[#0D0D0D] px-4 pt-4 pb-3">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isConnected ? "Ask something" : "Connecting..."}
            disabled={!isConnected}
            rows={1}
            className="w-full bg-transparent text-white placeholder-white/45 text-[15px] resize-none outline-none mb-6 disabled:opacity-50"
          />
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Add"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-white transition-colors"
            >
              <Plus size={20} strokeWidth={2} />
            </button>
            <button
              type="button"
              aria-label="Send"
              onClick={handleSendClick}
              disabled={!message.trim() || !isConnected}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 disabled:opacity-70 flex items-center justify-center text-white/70 transition-colors"
            >
              <SendIcon size={16} />
            </button>
          </div>
        </div>

        <p className="text-center text-white/45 text-[11px] leading-relaxed mt-3">
          AI can make mistakes. You are responsible for the content you publish.
          <br />
          <a href="#" className="text-[#4A9EFF] hover:underline">
            Learn more
          </a>
        </p>
      </div>

      <style jsx>{`
        .glow-border {
          border: 1.5px solid #4a9eff;
          animation: glowColorCycle 6s ease-in-out infinite;
        }

        @keyframes glowColorCycle {
          0% {
            border-color: #4a9eff;
            box-shadow: 0 0 10px rgba(74, 158, 255, 0.6);
          }
          25% {
            border-color: #a855f7;
            box-shadow: 0 0 10px rgba(168, 85, 247, 0.6);
          }
          50% {
            border-color: #ff4d6d;
            box-shadow: 0 0 10px rgba(255, 77, 109, 0.6);
          }
          75% {
            border-color: #e8b33d;
            box-shadow: 0 0 10px rgba(232, 179, 61, 0.6);
          }
          100% {
            border-color: #4a9eff;
            box-shadow: 0 0 10px rgba(74, 158, 255, 0.6);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .glow-border {
            animation: none;
            border-color: #4a9eff;
            box-shadow: 0 0 10px rgba(74, 158, 255, 0.6);
          }
        }
      `}</style>
    </>
  );
}

function AskStudioPanelInner({ isOpen, onClose }) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [connectionState, setConnectionState] = useState("idle"); // idle | connecting | connected | not_configured | error
  const [connectionError, setConnectionError] = useState(null);
  const studioTokenRef = useRef(null);

  // ElevenLabs' React SDK v1.x (current as of writing) requires
  // wrapping in <ConversationProvider> (see the default export below)
  // -- a breaking change from earlier versions where this hook worked
  // standalone. ElevenLabs explicitly preserved useConversation's shape
  // across that change ("the familiar useConversation hook still
  // exists and returns the same shape of data"), which is why this
  // hook itself looks the same as before; only the wrapping changed.
  // If startSession's option names below (`url`, `dynamicVariables`,
  // `overrides.conversation.textOnly`) don't match whatever version
  // actually gets installed, ElevenLabs ships a migration skill for
  // exactly this: `npx skills add elevenlabs/packages`.
  const conversation = useConversation({
    onConnect: () => {
      setConnectionState("connected");
      setConnectionError(null);
    },
    onDisconnect: () => {
      setConnectionState("idle");
    },
    onMessage: (msg) => {
      // Debug: uncomment to see the actual shape the SDK sends
      // console.log("onMessage payload:", msg);

      const role = msg.role || msg.source;
      if (role === "user") return; // we already add our own message optimistically in handleSend

      const text = msg.message ?? msg.text ?? "";
      if (!text) return;

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          text,
          time: new Date(),
          status: "read",
        },
      ]);
    },
    onError: (err) => {
      setConnectionState("error");
      setConnectionError(
        typeof err === "string" ? err : "Ask Studio hit a connection error.",
      );
    },
  });

  useEffect(() => {
    if (!isOpen) {
      if (conversation.status === "connected") {
        conversation.endSession();
      }
      return;
    }

    if (
      conversation.status === "connected" ||
      connectionState === "connecting"
    ) {
      return;
    }

    let cancelled = false;
    setConnectionState("connecting");
    setConnectionError(null);

    getAskStudioSignedUrl()
      .then(async ({ signed_url, studio_token }) => {
        if (cancelled) return;
        studioTokenRef.current = studio_token;

        conversation.startSession({
          signedUrl: signed_url,
          dynamicVariables: { studio_token },
          overrides: { conversation: { textOnly: true } },
        });
      })
      .catch((err) => {
        if (cancelled) return;
        if (err?.status === 503) {
          setConnectionState("not_configured");
        } else {
          setConnectionState("error");
          setConnectionError(
            err instanceof ApiError
              ? err.message
              : "Couldn't start Ask Studio.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  function handleSend(text) {
    if (conversation.status !== "connected") return;

    // Optimistically add the user's own message — the SDK's onMessage
    // callback only fires for agent replies, not for messages we send.
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: "user",
        text,
        time: new Date(),
        status: "sent",
      },
    ]);

    conversation.sendUserMessage(text);
    setMessage("");
  }

  const bodyProps = {
    onClose,
    message,
    setMessage,
    messages,
    onSend: handleSend,
    connectionState,
    connectionError,
  };

  return (
    <>
      {/* Desktop / tablet — pushes layout content, no backdrop */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="ask-studio-desktop"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 330, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="hidden md:flex shrink-0 overflow-hidden"
          >
            <div className="w-[330px] h-[calc(100vh-56px-24px)] mt-6 mr-4 rounded-[28px] border border-white/15 bg-[#0D0D0D] flex flex-col overflow-hidden">
              <PanelBody {...bodyProps} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile — full modal with backdrop */}
      <AnimatePresence>
        {isOpen && (
          <div className="md:hidden fixed inset-0 z-[100] flex items-stretch justify-end">
            <motion.div
              key="ask-studio-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/70"
              onClick={onClose}
            />
            <motion.div
              key="ask-studio-mobile"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[420px] h-full bg-[#0D0D0D] flex flex-col"
            >
              <PanelBody {...bodyProps} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

/**
 * ElevenLabs' React SDK v1.x requires all conversation hooks to be used
 * within a ConversationProvider ancestor (a breaking change from
 * earlier versions where useConversation() worked standalone). No
 * agentId is set on the provider since Ask Studio uses a signed URL
 * for a private/authenticated agent, passed per-session via
 * startSession({ url }) in the inner component instead.
 */
export default function AskStudioPanel(props) {
  return (
    <ConversationProvider>
      <AskStudioPanelInner {...props} />
    </ConversationProvider>
  );
}
