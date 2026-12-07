"use client";

import { useEffect, useState } from "react";
import { History } from "lucide-react";
import { getFinanceActivity } from "@/lib/api/distributorFinance";
import { Card, useMoney } from "@/Components/studio/analytics/shared";
import TransactionHistoryPanel from "@/Components/studio/Wallet/TransactionHistoryPanel";

/* Studios Phase 6, spec §11.4: account change history and financial audit records. */

export default function FinanceHistory({ currency }) {
  const money = useMoney();
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ page: 0 });

  useEffect(() => {
    let cancelled = false;
    getFinanceActivity(page)
      .then((d) => !cancelled && setState({ page, data: d }))
      .catch((e) => !cancelled && setState({ page, error: e?.message || "Couldn't load the history." }));
    return () => {
      cancelled = true;
    };
  }, [page]);

  const rows = state.data?.data || [];

  return (
    <div className="space-y-6">
      <Card title="Account and payout history" icon={History}>
        {state.error && <p className="text-xs text-red-400">{state.error}</p>}
        {state.page !== page ? (
          <div className="h-24 animate-pulse rounded-lg bg-[#121212]" />
        ) : !rows.length ? (
          <p className="py-6 text-center text-xs text-zinc-500">Nothing recorded yet. Bank account changes, withdrawals, adjustments and statement downloads appear here.</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#272727] text-zinc-500">
                <th className="px-2 py-2 font-medium">When</th>
                <th className="px-2 py-2 font-medium">What</th>
                <th className="px-2 py-2 font-medium">By</th>
                <th className="px-2 py-2 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-[#222] last:border-0">
                  <td className="whitespace-nowrap px-2 py-2 text-zinc-400">{new Date(r.at).toLocaleString()}</td>
                  <td className="px-2 py-2 text-zinc-200">
                    {r.label}
                    {r.details && <span className="block text-[11px] text-zinc-500">{r.details}</span>}
                  </td>
                  <td className="px-2 py-2 text-zinc-400">{r.by}</td>
                  <td className="px-2 py-2 text-right tabular-nums text-zinc-300">{r.amount ? money(r.amount, currency) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {state.data?.last_page > 1 && (
          <div className="mt-3 flex items-center justify-end gap-2 text-xs">
            <button disabled={page <= 1} onClick={() => setPage((n) => n - 1)} className="rounded border border-zinc-700 px-2 py-1 disabled:opacity-40">
              Previous
            </button>
            <span className="text-zinc-500">
              Page {page} of {state.data.last_page}
            </span>
            <button disabled={page >= state.data.last_page} onClick={() => setPage((n) => n + 1)} className="rounded border border-zinc-700 px-2 py-1 disabled:opacity-40">
              Next
            </button>
          </div>
        )}
      </Card>
      <TransactionHistoryPanel />
    </div>
  );
}
