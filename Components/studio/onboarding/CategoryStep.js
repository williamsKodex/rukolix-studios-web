"use client";

import { useState } from "react";
import { Building2, Check, Clapperboard } from "lucide-react";
import { setPartnerType } from "@/lib/api/partnerOnboarding";
import { PrimaryButton } from "./ui";

const CARDS = [
  {
    key: "creator",
    icon: Clapperboard,
    title: "Individual Creator",
    blurb: "You make and own your work yourself.",
    points: ["Independent filmmakers", "Skit makers", "Short-form creators", "Independent producers & documentarians"],
  },
  {
    key: "distributor",
    icon: Building2,
    title: "Distributor / Production House",
    blurb: "A registered company with a catalogue of titles.",
    points: ["Production companies", "Film distributors", "Studios & aggregators", "Agencies managing catalogues"],
  },
];

export default function CategoryStep({ state, onState, onNext }) {
  const [choice, setChoice] = useState(state.partner_type);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const locked = state.verification.status !== "not_started" && state.verification.status !== "draft";

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await setPartnerType(choice);
      onState(res.data);
      onNext();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight">How will you publish on Rukolix?</h2>
      <p className="mt-1.5 text-sm text-zinc-400">This decides which verification steps and agreement apply to you.</p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {CARDS.map(({ key, icon: Icon, title, blurb, points }) => {
          const on = choice === key;
          return (
            <button
              type="button"
              key={key}
              disabled={locked && key !== state.partner_type}
              onClick={() => setChoice(key)}
              className={`group relative overflow-hidden rounded-2xl border p-5 text-left transition disabled:opacity-40 ${
                on ? "border-[#E8B33D]/70 bg-gradient-to-br from-[#E8B33D]/[0.12] to-[#E50914]/[0.06]" : "border-white/[0.07] bg-[#111112] hover:border-white/20"
              }`}
            >
              <span className={`grid h-11 w-11 place-items-center rounded-xl ${on ? "bg-[#E8B33D] text-black" : "bg-white/[0.05] text-zinc-300"}`}>
                <Icon size={20} />
              </span>
              {on && (
                <span className="absolute right-4 top-4 grid h-6 w-6 place-items-center rounded-full bg-[#E8B33D] text-black">
                  <Check size={14} strokeWidth={3} />
                </span>
              )}
              <p className="mt-4 text-base font-semibold text-white">{title}</p>
              <p className="mt-0.5 text-xs text-zinc-400">{blurb}</p>
              <ul className="mt-4 space-y-1.5">
                {points.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm text-zinc-300">
                    <span className="h-1 w-1 rounded-full bg-[#E50914]" /> {p}
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      {locked && (
        <p className="mt-4 text-xs text-zinc-500">
          You&apos;ve already submitted verification as a {state.partner_type}. Contact support to change your partner type.
        </p>
      )}
      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="mt-8 flex justify-end">
        <PrimaryButton onClick={save} busy={busy} disabled={!choice}>
          Continue
        </PrimaryButton>
      </div>
    </div>
  );
}
