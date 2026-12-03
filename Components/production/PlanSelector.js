"use client";

import React from "react";
import { useCurrency } from "@/context/CurrencyContext";

/**
 * PlanSelector
 * Next.js + Tailwind CSS component replicating a Netflix-style
 * "A Plan To Suit Your Needs" pricing section.
 *
 * Usage:
 *   import PlanSelector from "@/components/PlanSelector";
 *   <PlanSelector />
 */

// Prices are stored in the platform's base currency (NGN) and rendered
// through useCurrency().format() so a site visitor sees them in
// whichever currency they've picked (see CurrencyContext).
const plans = [
  {
    name: "Mobile",
    quality: "480p",
    features: ["Fair video quality", "For your phone or tablet"],
    priceBase: 2500,
    gradient: "from-[#1a2b4d] to-[#0d0d14]",
  },
  {
    name: "Basic",
    quality: "720p",
    features: ["Good video quality", "For your phone, tablet, laptop and TV"],
    priceBase: 4000,
    gradient: "from-[#1e2f5c] to-[#12101c]",
  },
  {
    name: "Standard",
    quality: "1080p",
    features: ["Great video quality", "For your phone, tablet, laptop and TV"],
    priceBase: 6500,
    gradient: "from-[#3a2360] to-[#150f1e]",
  },
  {
    name: "Premium",
    quality: "4K + HDR",
    features: [
      "Best video quality",
      "Immersive sound (spatial audio)",
      "For your phone, tablet, laptop and TV",
    ],
    priceBase: 8500,
    gradient: "from-[#6b2a5e] to-[#1a1226]",
    mostPopular: true,
  },
];

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4 flex-shrink-0 mt-0.5 text-white"
      aria-hidden="true"
    >
      <path
        d="M4 10.5L8 14.5L16 5.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PlanSelector() {
  const { format } = useCurrency();

  return (
    <section className="bg-black text-white px-6 py-14 md:px-16">
      <div className="mx-auto max-w-[1420px]">
        {/* Heading */}
        <h2 className="mb-6 text-2xl font-bold md:text-3xl">
          A Plan To Suit Your Needs
        </h2>

        {/* Plan cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col justify-between rounded-xl bg-gradient-to-br ${plan.gradient} p-6 min-h-[280px] overflow-hidden`}
            >
              {plan.mostPopular && (
                <span className="absolute right-0 top-0 rounded-bl-lg rounded-tr-xl bg-white/20 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                  Most Popular
                </span>
              )}

              <div>
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <p className="mt-1 text-sm text-gray-300">{plan.quality}</p>

                <ul className="mt-5 space-y-2">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-sm text-gray-100"
                    >
                      <CheckIcon />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-8 text-lg font-bold">
                {format(plan.priceBase)} <span className="text-base font-bold">/mo</span>
              </p>
            </div>
          ))}
        </div>

        {/* Promo banner */}
        <div className="relative mt-6 h-[180px] overflow-hidden rounded-xl md:h-[130px]">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1600&q=80')",
            }}
          />
          <div className="absolute inset-0 bg-black/40" />
          <div className="relative flex h-full flex-col items-start justify-center gap-4 px-6 md:flex-row md:items-center md:justify-between md:px-10">
            <h4 className="max-w-md text-lg font-bold leading-snug md:text-xl">
              Discover your next favorites, plus new releases every week
            </h4>
            <button className="whitespace-nowrap rounded-full bg-black/60 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/40 backdrop-blur-sm transition hover:bg-black/80">
              More About Netflix
            </button>
          </div>
        </div>

        {/* Tudum info bar */}
        <div className="mt-4 flex items-center gap-3 rounded-lg bg-white/10 px-5 py-4">
          <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center text-lg font-bold text-gray-300">
            T
          </span>
          <p className="text-sm text-gray-300">
            Read about Netflix TV shows and movies and watch bonus videos on{" "}
            <a href="#" className="underline hover:text-white">
              Tudum.com
            </a>
            .
          </p>
        </div>

        {/* Join Now button */}
        <div className="mt-8 flex justify-center">
          <button className="w-full max-w-md rounded-md bg-[#e50914] py-3.5 text-lg font-bold text-white transition hover:bg-[#c40812] md:w-auto md:px-24">
            Join Now
          </button>
        </div>
      </div>
    </section>
  );
}
