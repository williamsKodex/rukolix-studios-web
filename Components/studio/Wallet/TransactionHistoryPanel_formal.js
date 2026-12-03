"use client";

import { useEffect, useState } from "react";
import { X, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { getTransactions, getTransactionDetail } from "@/lib/api/distributorWallet";
import { ApiError } from "@/lib/api/client";

export default function TransactionHistoryPanel() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    getTransactions()
      .then((res) => setTransactions(res.data || res))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Couldn't load transactions."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-[#181818] border border-[#272727] rounded-xl p-5">
      <h2 className="text-sm font-semibold text-zinc-200 mb-4">Transaction history</h2>

      {error && <p className="text-xs text-red-400 mb-3">{error}</p>}

      {loading ? (
        <div className="space-y-2 animate-pulse">
          {[0, 1, 2].map((i) => <div key={i} className="h-14 bg-[#121212] rounded-lg" />)}
        </div>
      ) : transactions.length === 0 ? (
        <p className="text-xs text-zinc-500 py-8 text-center">No transactions yet.</p>
      ) : (
        <div className="space-y-1.5">
          {transactions.map((t) => (
            <button
              key={t.uuid}
              onClick={() => setSelected(t)}
              className="w-full flex items-center justify-between bg-[#121212] hover:bg-[#181818] border border-[#272727] rounded-lg px-3 py-2.5 text-left transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    t.direction === "credit" ? "bg-emerald-500/10" : "bg-red-500/10"
                  }`}
                >
                  {t.direction === "credit" ? (
                    <ArrowDownLeft size={14} className="text-emerald-400" />
                  ) : (
                    <ArrowUpRight size={14} className="text-red-400" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm text-zinc-200 truncate">{t.description || t.type}</div>
                  <div className="text-[11px] text-zinc-500">
                    {new Date(t.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                  </div>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className={`text-sm font-medium ${t.direction === "credit" ? "text-emerald-400" : "text-zinc-200"}`}>
                  {t.direction === "credit" ? "+" : "-"}{formatMoney(t.amount)}
                </div>
                <StatusBadge status={t.status} />
              </div>
            </button>
          ))}
        </div>
      )}

      {selected && <TransactionDetailModal uuid={selected.uuid} onClose={() => setSelected(null)} />}
    </div>
  );
}

function TransactionDetailModal({ uuid, onClose }) {
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getTransactionDetail(uuid)
      .then(setDetail)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Couldn't load this transaction."));
  }, [uuid]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-[#181818] border border-[#272727] rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-zinc-100">Transaction detail</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-[#272727] rounded-full text-zinc-400">
            <X size={16} />
          </button>
        </div>

        {error && <p className="text-xs text-red-400">{error}</p>}

        {!detail && !error ? (
          <div className="space-y-2 animate-pulse">
            {[0, 1, 2, 3].map((i) => <div key={i} className="h-5 bg-[#121212] rounded" />)}
          </div>
        ) : detail ? (
          <div className="space-y-3 text-sm">
            <Row label="Amount" value={`${detail.direction === "credit" ? "+" : "-"}${formatMoney(detail.amount)}`} />
            <Row label="Type" value={detail.type} />
            <Row label="Balance type" value={detail.balance_type} />
            <Row label="Status" value={<StatusBadge status={detail.status} />} />
            <Row label="Reference" value={detail.reference} mono />
            <Row label="Balance before" value={formatMoney(detail.balance_before)} />
            <Row label="Balance after" value={formatMoney(detail.balance_after)} />
            <Row label="Date" value={new Date(detail.created_at).toLocaleString()} />
            {detail.description && <Row label="Description" value={detail.description} />}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Row({ label, value, mono }) {
  return (
    <div className="flex justify-between items-start gap-4">
      <span className="text-zinc-500 flex-shrink-0">{label}</span>
      <span className={`text-zinc-200 text-right ${mono ? "font-mono text-xs" : ""}`}>{value}</span>
    </div>
  );
}

function StatusBadge({ status }) {
  const cls = {
    successful: "text-emerald-400",
    completed: "text-emerald-400",
    pending: "text-amber-400",
    processing: "text-amber-400",
    failed: "text-red-400",
    reversed: "text-red-400",
  }[status] || "text-zinc-400";

  return <span className={`text-[11px] capitalize ${cls}`}>{status}</span>;
}

function formatMoney(value) {
  const num = parseFloat(value || 0);
  return `₦${num.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
