"use client";

import Link from "next/link";
import { Info, Clock, CheckCircle2, Wallet, Hourglass, Scale } from "lucide-react";
import { Card, TrendChart, useMoney } from "@/Components/studio/analytics/shared";

/* Studios Phase 6, spec §11.1: the financial dashboard. Every figure comes from the ledger. */

const monthLabel = (m) => new Date(`${m}-01T00:00:00`).toLocaleDateString(undefined, { month: "long", year: "numeric" });

export default function FinanceOverview({ data, topEarners }) {
  const money = useMoney();
  const cur = data.currency;
  const m = (v) => money(v, cur);

  const states = [
    {
      icon: Hourglass,
      label: "Estimated revenue",
      value: "Not estimated",
      note: data.estimated_note,
    },
    {
      icon: Clock,
      label: "Pending settlement",
      value: m(data.pending_settlement),
      note: data.hold_days > 0 ? `Credited, inside the ${data.hold_days}-day review period.` : "No review period applies to your account.",
    },
    {
      icon: CheckCircle2,
      label: "Finalised revenue",
      value: m(data.finalised_revenue),
      note: "Credited earnings past the review period, after adjustments and reversals.",
    },
    {
      icon: Wallet,
      label: "Withdrawable balance",
      value: m(data.withdrawable_balance),
      note: `Of your ${m(data.available_balance)} balance, what you can withdraw now.`,
    },
  ];

  const figures = [
    ["Lifetime earnings", data.lifetime_earnings],
    [`${monthLabel(data.current_month.month)}`, data.current_month.amount, data.current_month.distributed ? null : "Not distributed yet"],
    [`${monthLabel(data.previous_month.month)}`, data.previous_month.amount, data.previous_month.distributed ? null : "Not distributed yet"],
    ["Paid to your bank", data.paid],
    ["Withdrawals in progress", data.withdrawals_in_progress],
    ["Withdrawal fees", data.payout_fees],
    ["Adjustments", data.adjustments, data.pending_adjustments ? `${data.pending_adjustments} pending review` : null],
    ["Reversals", data.reversals],
  ];

  const monthly = data.monthly.map((r) => ({ month: r.month, amount: Number(r.amount) }));
  const terms = data.share_terms;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {states.map((s) => (
          <div key={s.label} className="rounded-xl border border-[#272727] bg-[#181818] p-4">
            <div className="mb-2 flex items-center gap-2 text-zinc-500">
              <s.icon size={14} />
              <span className="text-[11px] font-medium uppercase tracking-wider">{s.label}</span>
            </div>
            <p className="text-xl font-bold text-zinc-100">{s.value}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">{s.note}</p>
          </div>
        ))}
      </div>

      {data.awaiting_distribution?.length > 0 && (
        <p className="flex items-start gap-2 rounded-lg border border-[#303030] bg-[#151515] px-4 py-3 text-xs text-zinc-400">
          <Info size={14} className="mt-0.5 shrink-0" />
          <span>
            Not distributed yet:{" "}
            {data.awaiting_distribution
              .map((a) => `${monthLabel(a.month)} (${a.status === "awaiting_approval" ? "waiting for Rukolix finance approval" : "runs after the month closes"})`)
              .join(", ")}
            . Earnings for a month appear once it has been distributed.
          </span>
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {figures.map(([label, value, hint]) => (
          <div key={label} className="rounded-xl border border-[#272727] bg-[#181818] p-3.5">
            <p className="text-[11px] text-zinc-500">{label}</p>
            <p className="mt-0.5 text-base font-semibold text-zinc-100">{m(value)}</p>
            {hint && <p className="text-[11px] text-zinc-500">{hint}</p>}
          </div>
        ))}
      </div>

      <Card title="Earnings by revenue month (last 12 months)">
        <TrendChart data={monthly} dataKey="amount" xKey="month" label="Net earnings" format="money" currency={cur} />
        <p className="mt-2 text-[11px] text-zinc-500">Each month shows the earnings for revenue earned in that month, after adjustments and reversals.</p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Top earning titles (last 12 months)">
          {!topEarners?.length ? (
            <p className="py-4 text-center text-xs text-zinc-500">No earnings in the last 12 months.</p>
          ) : (
            <ul className="space-y-1.5">
              {topEarners.map((t) => (
                <li key={t.type + t.id}>
                  <Link href={`/studio/content/details?type=${t.type}&id=${t.id}`} className="flex items-center justify-between rounded-lg border border-[#272727] bg-[#121212] px-3 py-2 text-xs hover:border-[#3f3f3f]">
                    <span className="truncate text-zinc-200">{t.title}</span>
                    <span className="shrink-0 tabular-nums text-zinc-300">{m(t.amount)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="How your share is set" icon={Scale}>
          <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-zinc-400">
            <li>
              <span className="text-zinc-200">A title&apos;s approved contract</span>, when Rukolix has set a revenue share on it.
              {terms.contract_titles.length > 0 ? ` ${terms.contract_titles.length} of your titles have one.` : " None of your titles has one yet."}
            </li>
            <li>
              <span className="text-zinc-200">Your negotiated rate</span>
              {terms.negotiated_partner_share !== null ? `: you receive ${terms.negotiated_partner_share}%.` : ": not set for your account."}
            </li>
            <li>
              <span className="text-zinc-200">The standard rate</span>: {terms.global_rates?.exclusive}% for exclusive titles, {terms.global_rates?.non_exclusive}% for
              non-exclusive titles.
            </li>
          </ol>
          <p className="mt-3 text-[11px] text-zinc-500">The first that applies is used. Each statement line shows which one was used and the share.</p>
        </Card>
      </div>
    </div>
  );
}
