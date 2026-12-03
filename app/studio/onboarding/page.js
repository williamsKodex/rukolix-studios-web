"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Clock, LoaderCircle, Lock, LogOut, PartyPopper, Save } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getOnboarding } from "@/lib/api/partnerOnboarding";
import AccountStep from "@/Components/studio/onboarding/AccountStep";
import CategoryStep from "@/Components/studio/onboarding/CategoryStep";
import BrandStep from "@/Components/studio/onboarding/BrandStep";
import { BusinessStep, IdentityStep, PortfolioStep, RightsStep } from "@/Components/studio/onboarding/VerificationSteps";
import { AgreementStep, PayoutStep } from "@/Components/studio/onboarding/AgreementPayoutSteps";
import { PrimaryButton, StatusBadge } from "@/Components/studio/onboarding/ui";

/**
 * Rukolix Studios partner onboarding. One flow from account creation to
 * payout: signed-out visitors start at "Create your account"; signed-in
 * partners resume at their first unfinished step.
 */
export default function OnboardingPage() {
  return (
    <Suspense fallback={<FullScreenLoader />}>
      <Onboarding />
    </Suspense>
  );
}

function FullScreenLoader() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#0B0B14]">
      <LoaderCircle className="animate-spin text-zinc-600" />
    </div>
  );
}

function stepMeta(type) {
  const d = type === "distributor";
  return {
    account: ["Create your account", "Your Rukolix Studios login"],
    category: ["Partner type", "Creator or distributor"],
    brand: [d ? "Studio profile" : "Channel profile", "How viewers will see you"],
    verification: [d ? "Business verification" : "Identity verification", d ? "Company and representative" : "Government ID and selfie"],
    rights: [d ? "Catalogue & rights" : "Portfolio & originality", d ? "Territories, models and chain of title" : "Your work and declarations"],
    agreement: ["Partner agreement", "Review and sign"],
    payout: ["Payout account", "Where your earnings go"],
  };
}

function Onboarding() {
  const { distributor, loading, logout } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const presetType = ["creator", "distributor"].includes(params.get("type")) ? params.get("type") : undefined;
  const [state, setState] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!distributor) return;
    let cancelled = false;
    getOnboarding()
      .then((res) => !cancelled && setState(res.data))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [distributor]);

  const onState = useCallback((s) => setState(s), []);

  if (loading || (distributor && !state && !error)) return <FullScreenLoader />;

  const signedOut = !distributor;
  const meta = stepMeta(state?.partner_type || presetType);
  const order = ["account", ...(state ? state.steps.map((s) => s.key) : ["category", "brand", "verification", "rights", "agreement", "payout"])];
  const doneMap = { account: !signedOut, ...Object.fromEntries((state?.steps || []).map((s) => [s.key, s.done])) };

  let step = "account";
  if (!signedOut && state) {
    const requested = params.get("step");
    // A profile is needed before anything after it.
    const gate = !doneMap.category ? "category" : !doneMap.brand && !["category", "brand"].includes(requested) ? "brand" : null;
    step = gate || requested || state.resume_step;
  }

  const go = (s) => router.push(`/studio/onboarding?step=${s}`);
  const next = () => go(order[order.indexOf(step) + 1] || "done");
  const toStudio = () => router.push("/studio");
  const isDistributor = state?.partner_type === "distributor";
  const common = { state, onState, onDone: next, onLater: toStudio };

  const doneCount = order.filter((k) => doneMap[k]).length;
  const percent = Math.round((doneCount / order.length) * 100);
  const stepIndex = order.indexOf(step);

  return (
    <div className="min-h-screen bg-[#0B0B14] text-white lg:grid lg:grid-cols-[380px_1fr]">
      {/* ---------- Left: guide panel (desktop) ---------- */}
      <aside className="relative hidden overflow-hidden border-r border-white/[0.05] lg:block">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#E50914]/25 blur-[120px]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-[#E8B33D]/15 blur-[120px]" />
        <div className="sticky top-0 flex h-screen flex-col px-8 py-8">
          <Link href={signedOut ? "/" : "/studio"} className="flex items-center gap-3">
            <Image src="/rukolix-studios-logo.png" alt="Rukolix Studios" width={44} height={44} className="h-11 w-11 object-contain" priority />
            <div>
              <p className="text-sm font-semibold leading-tight">Rukolix Studios</p>
              <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Partner onboarding</p>
            </div>
          </Link>

          <div className="mt-10">
            <div className="flex items-baseline justify-between">
              <p className="text-xs font-medium text-zinc-400">Your progress</p>
              <p className="text-xs tabular-nums text-zinc-300">{percent}%</p>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div className="h-full rounded-full bg-gradient-to-r from-[#E50914] to-[#E8B33D] transition-[width] duration-500" style={{ width: `${percent}%` }} />
            </div>
          </div>

          <ol className="mt-8 flex-1 space-y-1 overflow-y-auto pr-1">
            {order.map((key, i) => {
              const reachable = !signedOut && key !== "account" && (key === "category" || key === "brand" || doneMap.brand);
              const hub = state?.hub.find((h) => h.step === key);
              const flag = hub && ["rejected", "action_required", "pending", "in_review"].includes(hub.status) ? hub.status : null;
              const current = key === step;
              return (
                <li key={key} className="relative">
                  {i < order.length - 1 && (
                    <span aria-hidden className={`absolute left-[19px] top-10 h-[calc(100%-24px)] w-px ${doneMap[key] ? "bg-[#E8B33D]/40" : "bg-white/[0.07]"}`} />
                  )}
                  <button
                    type="button"
                    disabled={!reachable}
                    onClick={() => go(key)}
                    className={`flex w-full items-start gap-3.5 rounded-xl px-2 py-2.5 text-left transition ${current ? "bg-white/[0.05]" : "enabled:hover:bg-white/[0.03]"} disabled:cursor-default`}
                  >
                    <span
                      className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold ${
                        doneMap[key] ? "bg-[#E8B33D] text-black" : current ? "bg-[#E50914] text-white ring-4 ring-[#E50914]/20" : "border border-white/15 text-zinc-500"
                      }`}
                    >
                      {doneMap[key] ? <Check size={13} strokeWidth={3} /> : i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`flex items-center gap-2 text-sm ${current ? "font-semibold text-white" : doneMap[key] ? "text-zinc-300" : "text-zinc-500"}`}>
                        {meta[key][0]}
                        {flag && <StatusBadge status={flag} />}
                      </span>
                      <span className="block text-[11px] text-zinc-600">{meta[key][1]}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 space-y-2.5 border-t border-white/[0.06] pt-6 text-[12px] text-zinc-500">
            <p className="flex items-center gap-2"><Clock size={13} /> Finish in one go or over a few sittings.</p>
            <p className="flex items-center gap-2"><Save size={13} /> Progress saves as you go — pick up any time.</p>
            <p className="flex items-center gap-2"><Lock size={13} /> Documents are stored privately for our review team.</p>
          </div>
        </div>
      </aside>

      {/* ---------- Right: the step ---------- */}
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-20 border-b border-white/[0.05] bg-[#0B0B14]/85 backdrop-blur">
          <div className="flex h-14 items-center justify-between px-5 md:px-10">
            <div className="flex items-center gap-3 lg:hidden">
              <Image src="/rukolix-studios-logo.png" alt="Rukolix Studios" width={32} height={32} className="h-8 w-8 object-contain" />
              <span className="text-sm font-semibold">Partner onboarding</span>
            </div>
            <p className="hidden text-xs text-zinc-500 lg:block">
              {step === "done" ? "All steps visited" : `Step ${stepIndex + 1} of ${order.length} · ${meta[step]?.[0] || ""}`}
            </p>
            <div className="flex items-center gap-4 text-xs">
              {!signedOut && doneMap.brand && (
                <Link href="/studio" className="text-zinc-400 hover:text-white">
                  Save &amp; exit to Studio
                </Link>
              )}
              {!signedOut && (
                <button type="button" onClick={logout} className="inline-flex items-center gap-1 text-zinc-500 hover:text-white">
                  <LogOut size={13} /> Sign out
                </button>
              )}
            </div>
          </div>
          {/* Mobile progress */}
          <div className="px-5 pb-3 lg:hidden">
            <div className="flex justify-between text-[11px] text-zinc-500">
              <span>{step === "done" ? "Finished" : `Step ${stepIndex + 1} of ${order.length} · ${meta[step]?.[0] || ""}`}</span>
              <span className="tabular-nums">{percent}%</span>
            </div>
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
              <div className="h-full rounded-full bg-gradient-to-r from-[#E50914] to-[#E8B33D]" style={{ width: `${percent}%` }} />
            </div>
          </div>
        </header>

        <main className="flex-1 px-5 py-8 md:px-10 md:py-12">
          <div key={step} className="onboarding-step mx-auto max-w-4xl">
            {error ? (
              <p className="text-sm text-red-400">Couldn&apos;t load your onboarding: {error}</p>
            ) : (
              <>
                {step === "account" && <AccountStep presetType={presetType} />}
                {step === "category" && <CategoryStep state={state} onState={onState} onNext={() => go("brand")} />}
                {step === "brand" && <BrandStep key={state.partner_type} state={state} onState={onState} onContinue={() => go("verification")} onSkip={toStudio} />}
                {step === "verification" && (isDistributor ? <BusinessStep {...common} /> : <IdentityStep {...common} />)}
                {step === "rights" && (isDistributor ? <RightsStep {...common} /> : <PortfolioStep {...common} />)}
                {step === "agreement" && <AgreementStep {...common} />}
                {step === "payout" && <PayoutStep {...common} onDone={() => go("done")} />}
                {step === "done" && <Done state={state} meta={meta} onGo={go} />}
              </>
            )}
          </div>
        </main>
      </div>

      <style jsx global>{`
        .onboarding-step {
          animation: onboarding-in 0.35s ease-out both;
        }
        @keyframes onboarding-in {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: none;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .onboarding-step {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}

function Done({ state, meta, onGo }) {
  return (
    <div className="mx-auto max-w-xl text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-[#E50914] to-[#E8B33D]">
        <PartyPopper />
      </span>
      <h2 className="mt-5 text-2xl font-semibold md:text-3xl">You&apos;re set up</h2>
      <p className="mt-2 text-sm text-zinc-400">
        Your Studio is ready. Uploads stay private drafts until{" "}
        {state.permissions.can_submit_for_review ? "you submit them and our team approves them." : "your verification is approved and our team reviews each title."}
      </p>
      <div className="mt-6 space-y-2 text-left">
        {state.hub.map((h) => (
          <button
            type="button"
            key={h.key}
            onClick={() => onGo(h.step)}
            className="flex w-full items-center justify-between rounded-xl border border-white/[0.06] bg-[#111112] px-4 py-3 text-sm hover:border-white/20"
          >
            <span>{meta[h.step][0]}</span>
            <StatusBadge status={h.status} />
          </button>
        ))}
      </div>
      <PrimaryButton className="mt-8" onClick={() => (window.location.href = "/studio")}>
        Enter Studio
      </PrimaryButton>
    </div>
  );
}
