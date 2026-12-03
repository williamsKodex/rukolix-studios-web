"use client";

import Image from "next/image";
import { useState } from "react";

// Swap for the real popcorn illustration/asset.
const POPCORN_IMAGE = {
  src: "https://nflxhouseext.com/static/pop.png",
  alt: "Illustration of popcorn spilling out of a red and white striped box",
};

const OPTIONS = [
  "Production Partnership",
  "Film Distribution",
  "Sponsorship & Brand Partnership",
];

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function LocationCheckbox({ label }) {
  const [checked, setChecked] = useState(false);
  const id = `location-${label.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-3 text-base text-white"
    >
      <span className="relative flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border-2 border-white/70">
        <input
          id={id}
          name="locations"
          type="checkbox"
          value={label}
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
          className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
        <span className="pointer-events-none text-white opacity-0 transition-opacity peer-checked:opacity-100">
          <CheckIcon />
        </span>
      </span>
      {label}
    </label>
  );
}

export default function EnquiriesCheckbox() {
  function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload = {
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
      locations: formData.getAll("locations"),
    };
    // Wire this up to your actual signup endpoint.
    console.log("Sign up submitted:", payload);
  }

  return (
    <section className="w-full bg-[#1c0a12] px-6 py-14 sm:px-10 md:py-20">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-10 md:flex-row md:justify-between md:gap-14">
        {/* Info + form — stays on top on mobile, left column on desktop */}
        <div className="w-full max-w-xl">
          <h1 className="font-display text-bold text-3xl leading-[0.95] text-white sm:text-4xl">
            Let's Create Something Extraordinary
          </h1>

          <p className="mt-4 text-sm font-semibold leading-relaxed text-white sm:text-base">
            Whether you're looking to join the Rukolix Dream Team, become an
            actor or actress, partner with Rukolix Studios, produce your next
            project, or explore sponsorship opportunities, we'd love to hear
            from you.
          </p>

          <form onSubmit={handleSubmit} className="mt-6">
            {/* Name fields in a grid */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <input
                type="text"
                name="firstName"
                placeholder="First Name"
                required
                className="w-full rounded-lg border border-white/30 bg-[#170608] px-4 py-3 text-sm text-white placeholder-white/60 outline-none focus:border-white sm:text-base"
              />
              <input
                type="text"
                name="lastName"
                placeholder="Last Name"
                required
                className="w-full rounded-lg border border-white/30 bg-[#170608] px-4 py-3 text-sm text-white placeholder-white/60 outline-none focus:border-white sm:text-base"
              />
            </div>

            <input
              type="email"
              name="email"
              placeholder="Email"
              required
              className="mt-3 w-full rounded-lg border border-white/30 bg-[#170608] px-4 py-3 text-sm text-white placeholder-white/60 outline-none focus:border-white sm:mt-4 sm:text-base"
            />

            {/* Options checkboxes */}
            <fieldset className="mt-6">
              <legend className="text-sm font-semibold text-white sm:text-base">
                I'm interested in... (Select all that apply)
              </legend>
              <div className="mt-3 flex flex-col gap-3">
                {OPTIONS.map((label) => (
                  <LocationCheckbox key={label} label={label} />
                ))}
              </div>
            </fieldset>

            <button
              type="submit"
              className="mt-6 w-full rounded-full bg-white px-7 py-4 text-base font-bold text-black transition-transform hover:scale-[1.01] active:scale-[0.98]"
            >
              Submit Enquiry
            </button>
          </form>

          <p className="mt-4 text-xs leading-relaxed text-white/90 sm:text-sm">
            By submitting this form, you agree to receive communications from
            Rukolix Studios regarding your enquiry. Your information will be
            handled in accordance with our{" "}
            <a
              href="https://www.rukolix.net/legal/privacy"
              className="underline hover:text-white"
            >
              Privacy Policy
            </a>
            .
          </p>
        </div>

        {/* Popcorn illustration — desktop only */}
        <div className="relative hidden h-80 w-80 shrink-0 md:block lg:h-96 lg:w-96">
          <Image
            src={POPCORN_IMAGE.src}
            alt={POPCORN_IMAGE.alt}
            fill
            sizes="384px"
            className="object-contain"
          />
        </div>
      </div>
    </section>
  );
}
