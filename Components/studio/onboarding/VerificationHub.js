"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Banknote, Film, ShieldCheck, ShieldAlert, Users, BadgeCheck, FileCheck2 } from "lucide-react";
import { getOnboarding } from "@/lib/api/partnerOnboarding";
import { StatusBadge } from "./ui";

const ICONS = { identity: ShieldCheck, payout: Banknote, rights: FileCheck2 };

/**
 * Top-of-dashboard verification status: identity/business, payout account,
 * content rights. Rejected or "action required" stages show the reviewer's
 * note and link straight back to that step. Hidden once all three are done.
 */
export default function VerificationHub() {
  const [state, setState] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getOnboarding()
      .then((res) => !cancelled && setState(res.data))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!state) return null;
  const allDone = state.hub.every((h) => h.status === "verified") && state.agreement.accepted;
  if (allDone) return null;

  const needsFix = state.hub.filter((h) => ["rejected", "action_required"].includes(h.status));
  const canSubmit = state.permissions.can_submit_for_review;

  return (
    <section className="overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-[#E50914]/[0.08] via-[#111112] to-[#E8B33D]/[0.06]">
      <div className="flex flex-wrap items-start justify-between gap-3 p-5">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-white">
            {needsFix.length ? <ShieldAlert size={16} className="text-red-400" /> : <BadgeCheck size={16} className="text-[#E8B33D]" />}
            {needsFix.length ? "Some details need your attention" : "Finish setting up your partner account"}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            {canSubmit
              ? "You can submit titles for review. Complete the rest to unlock withdrawals."
              : "You can upload and edit drafts now. Submitting titles for review unlocks once your verification is approved."}
          </p>
        </div>
        <Link href="/studio/onboarding" className="inline-flex items-center gap-1 rounded-full bg-[#E50914] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#f6121e]">
          Continue setup <ArrowRight size={13} />
        </Link>
      </div>

      <div className="grid gap-px bg-white/[0.04] md:grid-cols-3">
        {state.hub.map((h) => {
          const Icon = ICONS[h.key] || ShieldCheck;
          const fix = ["rejected", "action_required"].includes(h.status);
          return (
            <div key={h.key} className="bg-[#111112] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm text-zinc-200">
                  <Icon size={15} className="text-zinc-500" /> {h.label}
                </span>
                <StatusBadge status={h.status} />
              </div>
              {h.reason && <p className="mt-2 line-clamp-3 text-xs text-red-200/80">{h.reason}</p>}
              {h.status !== "verified" && h.status !== "pending" && h.status !== "in_review" && (
                <Link
                  href={`/studio/onboarding?step=${h.step}`}
                  className={`mt-3 inline-flex items-center gap-1 text-xs font-semibold ${fix ? "text-red-300 hover:text-red-200" : "text-[#E8B33D] hover:text-[#f3cf7a]"}`}
                >
                  {fix ? "Fix and resubmit" : h.status === "draft" ? "Continue" : "Start"} <ArrowRight size={12} />
                </Link>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-white/[0.05] p-4">
        <QuickAction href="/studio/content" icon={Film} label="Upload your first title" />
        <QuickAction href="/studio/content" icon={ShieldCheck} label="Set age & parental ratings" hint="Set per title when uploading" />
        <span
          title="Team members aren't available yet"
          className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-white/[0.06] px-3 py-1.5 text-xs text-zinc-600"
        >
          <Users size={13} /> Invite team members · coming soon
        </span>
      </div>
    </section>
  );
}

function QuickAction({ href, icon: Icon, label, hint }) {
  return (
    <Link
      href={href}
      title={hint}
      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-zinc-300 hover:border-white/25 hover:text-white"
    >
      <Icon size={13} /> {label}
    </Link>
  );
}
