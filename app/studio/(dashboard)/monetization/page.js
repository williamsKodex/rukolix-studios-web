"use client";

import { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { getRevenueSummary } from "@/lib/api/distributorRevenue";
import { getFinanceOverview } from "@/lib/api/distributorFinance";
import { ApiError } from "@/lib/api/client";
import FinanceOverview from "@/Components/studio/earn/FinanceOverview";
import Statements from "@/Components/studio/earn/Statements";
import Payouts from "@/Components/studio/earn/Payouts";
import FinanceHistory from "@/Components/studio/earn/FinanceHistory";

/*
 * Earn (Studios Phase 6, spec §11): financial dashboard, statements, payouts
 * and history. Payouts still go through the existing wallet and Flutterwave.
 * Partner deposits and transfers are not offered here (decision D7).
 */

const TABS = [
  { value: "overview", label: "Overview" },
  { value: "statements", label: "Statements" },
  { value: "payouts", label: "Payouts" },
  { value: "history", label: "History" },
];

const STATUS_COPY = {
  frozen: { title: "Your monetization is frozen", tone: "amber" },
  suspended: { title: "Your monetization is suspended", tone: "red" },
  cancelled: { title: "Your monetization is cancelled", tone: "red" },
};

export default function EarnPage() {
  const [tab, setTab] = useState("overview");
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ v: -1 });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getFinanceOverview(),
      // Top earners, and the monetisation status (this endpoint answers 403 while earning is paused).
      getRevenueSummary("1y").catch((err) => {
        if (err instanceof ApiError && err.status === 403 && err.data?.monetization_status) return { paused: err.data };
        return null;
      }),
    ])
      .then(([overview, revenue]) => !cancelled && setState({ v: version, overview, revenue }))
      .catch((err) => !cancelled && setState({ v: version, error: err instanceof ApiError ? err.message : "Couldn't load your earnings." }));
    return () => {
      cancelled = true;
    };
  }, [version]);

  const loading = state.v !== version;
  const paused = state.revenue?.paused;
  const copy = paused ? STATUS_COPY[paused.monetization_status] || STATUS_COPY.suspended : null;

  return (
    <div className="mx-auto max-w-[1300px] space-y-6 text-zinc-100">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Earn</h1>
        <p className="mt-1 text-xs text-zinc-400">Your earnings, statements and payouts</p>
      </div>

      {copy && (
        <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${copy.tone === "amber" ? "border-amber-900/50 bg-amber-950/30 text-amber-200" : "border-red-900/50 bg-red-950/30 text-red-200"}`}>
          <ShieldAlert size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">{copy.title}</p>
            <p className="text-xs opacity-80">Your content is unaffected, but new earnings are paused until this is resolved. Your statements and past earnings stay available.</p>
            {paused.monetization_status_reason && <p className="mt-1 text-xs opacity-80">Reason given: {paused.monetization_status_reason}</p>}
          </div>
        </div>
      )}

      <div className="flex gap-1 overflow-x-auto border-b border-[#272727]" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.value}
            role="tab"
            aria-selected={tab === t.value}
            onClick={() => setTab(t.value)}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors ${tab === t.value ? "border-red-600 text-zinc-100" : "border-transparent text-zinc-500 hover:text-zinc-300"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {state.error && <div className="rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-400">{state.error}</div>}

      {tab === "overview" &&
        (loading ? (
          <div className="grid animate-pulse grid-cols-2 gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-28 rounded-xl border border-[#272727] bg-[#181818]" />
            ))}
          </div>
        ) : (
          state.overview && <FinanceOverview data={state.overview} topEarners={state.revenue?.top_earning_content} />
        ))}
      {tab === "statements" && <Statements />}
      {tab === "payouts" && <Payouts availableBalance={state.overview?.available_balance} nextReleaseAt={state.overview?.next_release_at} onMoneyMoved={() => setVersion((v) => v + 1)} />}
      {tab === "history" && <FinanceHistory currency={state.overview?.currency} />}
    </div>
  );
}
