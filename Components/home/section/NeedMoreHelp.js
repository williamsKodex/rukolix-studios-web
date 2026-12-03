"use client";

import { useEffect, useState } from "react";
import { MessageCircleMore } from "lucide-react";

const CONVAI_SCRIPT_SRC = "https://unpkg.com/@elevenlabs/convai-widget-embed";
const AGENT_ID = "agent_2901kwsh2r9we5ws286q659xysbz";

/**
 * Loads the ElevenLabs Convai embed script exactly once, the first time
 * it's needed (i.e. only after the user actually opens chat) rather than
 * on every page load.
 */
function useConvaiScript(shouldLoad) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!shouldLoad) return;
    if (typeof window === "undefined") return;

    if (customElements.get("elevenlabs-convai")) {
      setLoaded(true);
      return;
    }

    const existing = document.querySelector(
      `script[src="${CONVAI_SCRIPT_SRC}"]`,
    );
    if (existing) {
      existing.addEventListener("load", () => setLoaded(true));
      return;
    }

    const script = document.createElement("script");
    script.src = CONVAI_SCRIPT_SRC;
    script.async = true;
    script.type = "text/javascript";
    script.onload = () => setLoaded(true);
    document.body.appendChild(script);
  }, [shouldLoad]);

  return loaded;
}

export default function NeedMoreHelp() {
  const [chatOpen, setChatOpen] = useState(false);
  const scriptLoaded = useConvaiScript(chatOpen);

  return (
    <section className="w-full bg-[#12091f] px-6 py-16 sm:px-10">
      <div className="mx-auto max-w-4xl">
        <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
          Need More Help? Contact Us
        </h2>

        <button
          type="button"
          onClick={() => setChatOpen((prev) => !prev)}
          aria-expanded={chatOpen}
          className="mt-6 flex w-full max-w-xl items-start gap-4 rounded-2xl bg-[#251a42] p-5 text-left transition-colors hover:bg-[#2c1f4e] sm:p-6"
        >
          <MessageCircleMore
            className="mt-0.5 h-7 w-7 shrink-0 text-[#7dd3fc]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div>
            <p className="text-lg font-medium text-[#7dd3fc] sm:text-xl">
              Chat with Us
            </p>
            <p className="mt-1 text-sm text-white sm:text-base">
              Wait time: less than 1 minute
            </p>
          </div>
        </button>
      </div>

      {/* The real ElevenLabs Convai chat widget — only mounted once the
          card has been clicked, and the embed script only loads at that
          point too. variant="expanded" opens it straight into the full
          chat view instead of a collapsed launcher bubble, so clicking
          "Chat with Us" reads as directly opening the conversation.
          dismissible lets the user minimize it from the widget's own UI. */}
      {chatOpen && scriptLoaded && (
        <elevenlabs-convai
          agent-id={AGENT_ID}
          variant="expanded"
          dismissible="true"
        />
      )}
    </section>
  );
}
