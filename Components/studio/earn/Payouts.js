"use client";

import { useEffect, useState } from "react";
import { ArrowDownCircle, Building2, CheckCircle2, Circle, FileDown, KeySquare, Loader2, ShieldCheck } from "lucide-react";
import { getPayoutInfo, getPayoutHistory, downloadReceipt } from "@/lib/api/distributorFinance";
import { setDefaultBankAccount } from "@/lib/api/distributorWallet";
import { Card, useMoney } from "@/Components/studio/analytics/shared";
import WithdrawModal from "@/Components/studio/Wallet/WithdrawModal";
import AddBankAccountModal from "@/Components/studio/Wallet/AddBankAccountModal";
import SetPinModal from "@/Components/studio/Wallet/SetPinModal";

/* Studios Phase 6, spec §11.4: payouts through the existing Flutterwave withdrawal flow. */

const STATUS_STYLE = {
  successful: "border-emerald-800/50 text-emerald-300",
  failed: "border-red-900/60 text-red-300",
  reversed: "border-red-900/60 text-red-300",
  processing: "border-sky-900/60 text-sky-300",
  pending: "border-zinc-700 text-zinc-300",
};

export default function Payouts({ availableBalance, nextReleaseAt, onMoneyMoved }) {
  const money = useMoney();
  const [version, setVersion] = useState(0);
  const [info, setInfo] = useState({ v: -1 });
  const [history, setHistory] = useState({ v: -1, page: 1 });
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [busyReceipt, setBusyReceipt] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getPayoutInfo()
      .then((d) => !cancelled && setInfo({ v: version, data: d }))
      .catch((e) => !cancelled && setInfo({ v: version, error: e?.message || "Couldn't load payout details." }));
    return () => {
      cancelled = true;
    };
  }, [version]);

  useEffect(() => {
    let cancelled = false;
    getPayoutHistory(page)
      .then((d) => !cancelled && setHistory({ v: version, page, data: d }))
      .catch(() => !cancelled && setHistory({ v: version, page, data: { data: [] } }));
    return () => {
      cancelled = true;
    };
  }, [version, page]);

  const refresh = (moved) => {
    setModal(null);
    setVersion((v) => v + 1);
    if (moved) onMoneyMoved?.();
  };

  async function receipt(ref) {
    setBusyReceipt(ref);
    setError(null);
    try {
      await downloadReceipt(ref);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyReceipt(null);
    }
  }

  const p = info.data;
  const loadingInfo = info.v !== version;
  const rows = history.data?.data || [];
  const cur = p?.currency;
  const pinSet = p?.checks?.find((c) => c.key === "pin")?.ok;

  return (
    <div className="space-y-6">
      {info.error && <div className="rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-400">{info.error}</div>}
      {loadingInfo && !p && <div className="h-40 animate-pulse rounded-xl border border-[#272727] bg-[#181818]" />}

      {p && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card
            title="Withdrawal eligibility"
            icon={ShieldCheck}
            action={
              <span className={`rounded-full border px-2 py-0.5 text-[11px] ${p.eligible ? "border-emerald-800/50 text-emerald-300" : "border-amber-800/50 text-amber-300"}`}>
                {p.eligible ? "Ready to withdraw" : "Not yet"}
              </span>
            }
          >
            <ul className="space-y-2 text-xs">
              {p.checks.map((c) => (
                <li key={c.key} className="flex items-start gap-2">
                  {c.ok ? <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-400" /> : <Circle size={14} className="mt-0.5 shrink-0 text-zinc-500" />}
                  <span>
                    <span className={c.ok ? "text-zinc-300" : "text-zinc-100"}>{c.label}</span>
                    {!c.ok && <span className="block text-[11px] text-zinc-500">{c.help}</span>}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => setModal("withdraw")} disabled={!p.eligible} className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-40">
                <ArrowDownCircle size={14} /> Withdraw
              </button>
              <button onClick={() => setModal(pinSet ? "change_pin" : "set_pin")} className="inline-flex items-center gap-2 rounded-full bg-[#272727] px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-[#383838]">
                <KeySquare size={14} /> {pinSet ? "Change PIN" : "Set up PIN"}
              </button>
            </div>
          </Card>

          <Card title="Limits">
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-[11px] text-zinc-500">You can withdraw up to</dt>
                <dd className="text-base font-semibold text-zinc-100">{money(p.limits.maximum, cur)}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-zinc-500">Minimum withdrawal</dt>
                <dd className="text-base font-semibold text-zinc-100">{money(p.limits.minimum, cur)}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-zinc-500">Fee per withdrawal</dt>
                <dd className="text-base font-semibold text-zinc-100">{money(p.limits.fee, cur)}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-zinc-500">On hold</dt>
                <dd className="text-base font-semibold text-zinc-100">{money(p.limits.held, cur)}</dd>
              </div>
            </dl>
            <p className="mt-3 text-[11px] text-zinc-500">
              {p.limits.fee_note} {p.limits.maximum_note}
            </p>
          </Card>
        </div>
      )}

      {p && (
        <Card title="Payout destination" icon={Building2} action={<button onClick={() => setModal("add_account")} className="text-xs text-red-500 hover:text-red-400">+ Add account</button>}>
          {p.accounts.length === 0 ? (
            <p className="py-4 text-center text-xs text-zinc-500">No bank account yet. Add one to receive payouts.</p>
          ) : (
            <ul className="space-y-2">
              {p.accounts.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#272727] bg-[#121212] px-3 py-2.5 text-xs">
                  <span>
                    <span className="block text-sm text-zinc-200">
                      {a.bank_name} •••• {a.account_last4}
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      {a.account_name} · via {a.provider} · {a.verification}
                    </span>
                  </span>
                  {a.default ? (
                    <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                      <CheckCircle2 size={12} /> Payouts go here
                    </span>
                  ) : (
                    <button
                      onClick={() =>
                        setDefaultBankAccount(a.id)
                          .then(() => refresh(false))
                          .catch(() => setError("Couldn't change the payout account."))
                      }
                      className="text-[11px] text-zinc-500 hover:text-zinc-300"
                    >
                      Make default
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-[11px] text-zinc-500">Changes to payout accounts are listed under History.</p>
        </Card>
      )}

      <Card title="Withdrawal history">
        {error && <p className="mb-2 text-xs text-red-400">{error}</p>}
        {!rows.length ? (
          <p className="py-6 text-center text-xs text-zinc-500">{history.v === version ? "No withdrawals yet." : "Loading…"}</p>
        ) : (
          <ul className="divide-y divide-[#232323]">
            {rows.map((w) => (
              <li key={w.reference} className="flex flex-wrap items-start justify-between gap-3 py-3 text-xs">
                <div className="min-w-0 space-y-0.5">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-zinc-100">{money(w.amount, cur)}</span>
                    <span className={`rounded-full border px-2 py-px text-[10px] capitalize ${STATUS_STYLE[w.status] || STATUS_STYLE.pending}`}>{w.status}</span>
                  </p>
                  <p className="text-zinc-500">
                    {new Date(w.date).toLocaleString()} · {w.account || "Account removed"} · fee {money(w.fee, cur)} · {money(w.amount_payable, cur)} to bank
                  </p>
                  <p className="text-zinc-400">{w.status_text}</p>
                  {w.failure && (
                    <p className="text-red-300">
                      {w.failure.explanation}
                      {w.failure.provider_message && <span className="block text-[11px] text-zinc-500">Provider message: {w.failure.provider_message}</span>}
                    </p>
                  )}
                  <p className="text-[11px] text-zinc-600">Ref {w.reference}</p>
                </div>
                <button onClick={() => receipt(w.reference)} disabled={busyReceipt === w.reference} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-700 px-2.5 py-1.5 text-[11px] text-zinc-300 hover:bg-zinc-800 disabled:opacity-50">
                  {busyReceipt === w.reference ? <Loader2 size={12} className="animate-spin" /> : <FileDown size={12} />} Receipt
                </button>
              </li>
            ))}
          </ul>
        )}
        {history.data?.last_page > 1 && (
          <div className="mt-3 flex items-center justify-end gap-2 text-xs">
            <button disabled={page <= 1} onClick={() => setPage((n) => n - 1)} className="rounded border border-zinc-700 px-2 py-1 disabled:opacity-40">
              Previous
            </button>
            <span className="text-zinc-500">
              Page {page} of {history.data.last_page}
            </span>
            <button disabled={page >= history.data.last_page} onClick={() => setPage((n) => n + 1)} className="rounded border border-zinc-700 px-2 py-1 disabled:opacity-40">
              Next
            </button>
          </div>
        )}
      </Card>

      {modal === "withdraw" && p && (
        <WithdrawModal availableBalance={availableBalance} withdrawableBalance={p.limits.maximum} heldBalance={p.limits.held} nextReleaseAt={nextReleaseAt} onClose={() => setModal(null)} onDone={() => refresh(true)} />
      )}
      {modal === "add_account" && <AddBankAccountModal onClose={() => setModal(null)} onAdded={() => refresh(false)} />}
      {modal === "set_pin" && <SetPinModal mode="set" onClose={() => setModal(null)} onDone={() => refresh(false)} />}
      {modal === "change_pin" && <SetPinModal mode="change" onClose={() => setModal(null)} onDone={() => refresh(false)} />}
    </div>
  );
}
