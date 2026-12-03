"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

// Swap these for the real image assets/URLs.
// `focalPosition` controls where object-cover crops from — tune per image
// so heads/faces stay in frame instead of getting cut off on short (mobile)
// crops. Format is a CSS object-position value: "x% y%" (0% 0% = top-left,
// 50% 50% = center, 50% 0% = top-center, etc).

const EXPERIENCES = [
  {
    id: "dream-team",
    eyebrow: "The Rukolix Dream Team",
    title: "Join the Team",
    description:
      "Build the future of African entertainment with Rukolix Studios. Join our team of creative professionals, innovators, designers, marketers, and filmmakers.",
    modalDetails:
      "Rukolix Studios is always looking for passionate people who want to shape the next generation of storytelling. Whether you're a filmmaker, software engineer, UI/UX designer, editor, producer, writer, marketing specialist, or business strategist, there's a place for your talent. Join the Rukolix Dream Team and help create original productions and groundbreaking entertainment experiences that reach audiences across Africa and beyond.",
    image: {
      src: "/shadon_1.jpg",
      alt: "Creative professionals collaborating at Rukolix Studios",
      focalPosition: "50% 15%",
    },
    border: "from-[#ff5fa2] via-[#ff2f6e] to-[#c81e3a]",
    cardBg: "bg-gradient-to-br from-[#4a0f22] to-[#c81e3a]",
    accent: "text-[#ff2f6e]",
    buttonText: "Read More",
    link: "/team/",
    linkText: "Apply Now",
  },
  {
    id: "become-a-rukolix-artist",
    eyebrow: "Actors & Actresses",
    title: "TURN YOUR ACTING INTO A REAL CAREER",
    description:
      "Ready to start the acting journey with us? Sign with Rukolix Studios. We’ll represent you and help you get paid for your work.",
    modalDetails:
      "It’s representation—built the way music labels represent and manage musicians. Rukolix studios signs you directly and provides you with continuous compensation for as long as you remain actively working with us. You continue earning while we represent you in production and acting opportunities, negotiate on your behalf, and help secure and manage endorsement and brand partnership deals.",
    image: {
      src: "/zedel_1.jpg",
      alt: "Actor performing during a Rukolix Studios audition",
      focalPosition: "50% 15%",
    },
    border: "from-[#7dd3fc] via-[#38bdf8] to-[#0ea5e9]",
    cardBg: "bg-[#152238]",
    accent: "text-[#38bdf8]",
    buttonText: "Read More",
    link: "/artist-management/",
    linkText: "Apply Now",
  },
];

function ArrowIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="20"
      height="20"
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

function ExperienceCard({ experience, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(experience)}
      className={`group relative w-full rounded-[28px] bg-gradient-to-br p-[3px] text-left shadow-lg shadow-black/40 transition-transform hover:scale-[1.01] active:scale-[0.99] ${experience.border}`}
    >
      <div
        className={`relative flex h-full w-full flex-col overflow-hidden rounded-[25px] sm:flex-row ${experience.cardBg}`}
      >
        {/* Image — full-width banner on mobile now that cards stack,
            left-hand column from sm: up where cards sit side by side */}
        <div className="relative h-56 w-full shrink-0 sm:h-auto sm:w-[42%]">
          <Image
            src={experience.image.src}
            alt={experience.image.alt}
            fill
            sizes="(min-width: 640px) 40vw, 100vw"
            className="object-cover"
            style={{
              objectPosition: experience.image.focalPosition ?? "center",
            }}
          />
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
          <div>
            <p
              className={`text-xs font-bold tracking-[0.2em] sm:text-sm ${experience.accent}`}
            >
              {experience.eyebrow}
            </p>
            <h3 className="mt-2 font-display text-3xl uppercase leading-[0.95] tracking-tight text-white sm:text-4xl">
              {experience.title}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-white/85 sm:text-base">
              {experience.description}
            </p>
          </div>

          <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-black/40 px-5 py-2.5 text-sm font-semibold text-white sm:px-6 sm:py-3 sm:text-base">
            {experience.buttonText ?? "Learn More"}
            <ArrowIcon />
          </span>
        </div>
      </div>
    </button>
  );
}

function ExperienceModal({ experience, onClose }) {
  const dialogRef = useRef(null);

  // Open/close the native <dialog> to match state, and lock/unlock body
  // scroll while it's open. showModal()/close() are imperative browser
  // APIs, so a real DOM element already needs to exist before we call
  // them — that's why the <dialog> itself is always rendered below, with
  // only its *contents* conditional on `experience`.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (experience) {
      if (!dialog.open) dialog.showModal();
      document.body.style.overflow = "hidden";
    } else {
      if (dialog.open) dialog.close();
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [experience]);

  // The native <dialog> already closes itself on Escape (the browser's
  // default handling of the "cancel" event) — we just need to hear about
  // it, along with any other way it gets closed (X button, backdrop
  // click), so React state stays in sync with the DOM.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, [onClose]);

  // Clicking the backdrop (outside the dialog's own content box) reports
  // the <dialog> element itself as the click target — a standard way to
  // detect backdrop clicks without adding a separate overlay element.
  function handleBackdropClick(e) {
    if (e.target === dialogRef.current) {
      dialogRef.current?.close();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClick={handleBackdropClick}
      aria-labelledby="experience-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-[24px] bg-neutral-950 p-0 text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      {experience && (
        <div className="relative">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white/80 hover:text-white"
            aria-label="Close"
          >
            <CloseIcon />
          </button>

          <div className="relative h-56 w-full sm:h-64">
            <Image
              src={experience.image.src}
              alt={experience.image.alt}
              fill
              sizes="(min-width: 640px) 512px, 100vw"
              className="object-cover"
              style={{
                objectPosition: experience.image.focalPosition ?? "center",
              }}
            />
          </div>

          <div className="p-6 sm:p-8">
            <p
              className={`text-xs font-bold tracking-[0.2em] ${experience.accent}`}
            >
              {experience.eyebrow}
            </p>
            <h3
              id="experience-modal-title"
              className="mt-1 font-display text-3xl uppercase leading-[0.95] tracking-tight text-white sm:text-4xl"
            >
              {experience.title}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-white/85 sm:text-base">
              {experience.modalDetails}
            </p>

            <a
              href={experience.link}
              className="mt-40 w-fit rounded-full bg-white px-7 py-3.5 text-sm font-bold text-black transition-transform hover:scale-[1.03] active:scale-[0.98] sm:text-base"
            >
              {experience.linkText ?? "Learn More"}
            </a>
          </div>
        </div>
      )}
    </dialog>
  );
}

export default function FeaturedInDallas() {
  const [activeExperience, setActiveExperience] = useState(null);

  return (
    <section className="w-full bg-[#170608] px-6 py-14 sm:px-10 md:py-16">
      <div className="mx-auto max-w-6xl">
        <h3 className="mt-2 font-display text-4xl uppercase leading-[0.95] tracking-tight text-[#38bdf8] sm:text-5xl">
          COME BE A PART OF THE STORY
        </h3>

        {/* Cards stack on mobile, sit side by side from sm: up */}
        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8">
          {EXPERIENCES.map((experience) => (
            <ExperienceCard
              key={experience.id}
              experience={experience}
              onOpen={setActiveExperience}
            />
          ))}
        </div>
      </div>

      <ExperienceModal
        experience={activeExperience}
        onClose={() => setActiveExperience(null)}
      />
    </section>
  );
}
