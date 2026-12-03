"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { PartyPopper, Bot, Users, Download, ShieldCheck } from "lucide-react";

// Swap for the real Rukolix app screenshot/artwork.
const APP_IMAGE = {
  src: "https://images.unsplash.com/photo-1551612084-0fdf19cb8f72?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8c29tZW9uZSUyMHdhdGNoJTIwbW92aWUlMjBvbiUyMHBob25lfGVufDB8fDB8fHww",
  alt: "Preview of the Rukolix streaming app interface",
};

const FEATURES = [
  {
    id: "watch-party",
    icon: PartyPopper,
    title: "Watch Party",
    description: "Sync playback with friends and react together in real time.",
  },
  {
    id: "ai-assistant",
    icon: Bot,
    title: "AI Assistant",
    description: "Get personalized picks and instant answers from Rukolix AI.",
  },
  {
    id: "fan-club",
    icon: Users,
    title: "Fan Club",
    description:
      "Join live chats and discussions with fellow fans of your favorite titles.",
  },
  {
    id: "offline-streaming",
    icon: Download,
    title: "Offline Streaming",
    description:
      "Download titles and watch anywhere, even without a connection.",
  },
];

function CloseIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="6" y1="6" x2="18" y2="18" />
      <line x1="18" y1="6" x2="6" y2="18" />
    </svg>
  );
}
function DownloadIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v12" />
      <path d="M7 10l5 5 5-5" />
      <path d="M5 21h14" />
    </svg>
  );
}

/**
 * Rukolix app details modal — image first, brief intro copy second, then a
 * grid of feature cards. Controlled component: `isOpen` decides whether the
 * native <dialog> is shown, `onClose` fires whenever it's dismissed
 * (Escape, backdrop click, the X button).
 */
export default function RukolixAppModal({ isOpen, onClose }) {
  const dialogRef = useRef(null);

  // Open/close the native <dialog> to match `isOpen`, and lock/unlock body
  // scroll while it's open.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) dialog.showModal();
      document.body.style.overflow = "hidden";
    } else {
      if (dialog.open) dialog.close();
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // The <dialog> closes itself on Escape by default — just listen for the
  // resulting "close" event (fired for Escape, the X button, and backdrop
  // clicks alike) so React state stays in sync.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, [onClose]);

  // Clicking the backdrop (outside the dialog's own content box) reports
  // the <dialog> element itself as the click target.
  function handleBackdropClick(e) {
    if (e.target === dialogRef.current) {
      dialogRef.current?.close();
    }
  }

  const handleDownloadClick = () => {
    // Redirect to the app download page or trigger the download action
    const ua = navigator.userAgent;

    const isAndroid = /Android/i.test(ua);

    const isIOS = /iPhone|iPad|iPod/i.test(ua);

    const scheme = "rukolix://";

    if (isAndroid) {
      window.location.href =
        "intent://#Intent;scheme=rukolix;package=com.rukolix.app;S.browser_fallback_url=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dcom.rukolix.app;end";
    } else if (isIOS) {
      window.location.href = "rukolix://";

      setTimeout(() => {
        window.location.replace("https://apps.apple.com/app/idYOUR_APP_ID");
      }, 2000);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClick={handleBackdropClick}
      aria-labelledby="rukolix-app-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-[28px] bg-[#0f0f0f] p-0 text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="relative max-h-[85vh] overflow-y-auto">
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white/80 hover:text-white"
          aria-label="Close"
        >
          <CloseIcon />
        </button>

        {/* 1. App image */}
        <div className="relative h-48 w-full sm:h-64">
          <Image
            src={APP_IMAGE.src}
            alt={APP_IMAGE.alt}
            fill
            sizes="(min-width: 640px) 672px, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] to-transparent" />
        </div>

        <div className="px-6 pb-8 sm:px-9">
          {/* 2. Brief intro text */}
          <h2
            id="rukolix-app-modal-title"
            className="mt-6 text-2xl font-bold text-white sm:text-3xl"
          >
            Stream Rukolix, Your Way
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-neutral-400 sm:text-base">
            One app, built for how fans actually watch — start a synced Watch
            Party, get picks from your AI Assistant, hang out in the Fan Club,
            download for offline streaming, and keep every profile
            age-appropriate with built-in content controls.
          </p>
          {/* Download CTA */}
          <button
            type="button"
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-[#e02020] px-7 py-3.5 text-sm font-bold text-white transition-transform hover:scale-[1.02] active:scale-[0.98] sm:w-fit sm:text-base"
            onClick={handleDownloadClick}
          >
            <DownloadIcon />
            Download App
          </button>
          {/* 3. Feature card grid */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {FEATURES.map(({ id, icon: Icon, title, description }) => (
              <div
                key={id}
                className="flex flex-col gap-2 rounded-xl border border-white/10 bg-[#1c1c1c] p-4"
              >
                <Icon
                  className="h-6 w-6 text-[#e02020]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="text-xs leading-relaxed text-neutral-400">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  );
}
