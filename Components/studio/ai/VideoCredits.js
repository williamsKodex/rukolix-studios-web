"use client";

import { useEffect, useState } from "react";
import { X, Coins, Loader2, CheckCircle2, Wallet, KeyRound } from "lucide-react";
import { getAiVideoCredits, buyAiVideoCredits } from "@/lib/api/studioTools";
import DepositModal from "@/Components/studio/Wallet/DepositModal";
import SetPinModal from "@/Components/studio/Wallet/SetPinModal";
import { ErrorBox, Button, Badge, Pager, Tabs, inputClass, formatDateTime, errorMessage } from "@/Components/studio/operations/ui";

/*
 * AI video credits (Studios Phase 8): buy credit packs with the Studio wallet
 * and see where credits went. Only the account owner can buy (it spends the
 * wallet and needs the wallet PIN); team members see the balance and history.
 */

const money = (amount, currency) => {
  const n = Number(amount);
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(n);
  } catch {
    return `${n.toFixed(2)} ${currency}`;
  }
};

const newRequestId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}${Math.random().toString(36).slice(2)}`);

function fieldErrors(err, fallback) {
  const fe = err?.fieldErrors;
  if (fe) return Object.values(fe).flat().join(" ");
  return errorMessage(err, fallback);
}

function BuyPanel({ data, onBought, onReload }) {
  const [pkg, setPkg] = useState(data.packages[0]?.key || "");
  const [payFrom, setPayFrom] = useState("deposit");
  const [pin, setPin] = useState("");
  const [requestId, setRequestId] = useState(newRequestId);
  const [state, setState] = useState({});
  const [modal, setModal] = useState(null);
  const w = data.wallet;

  if (!data.can_buy) {
    return <p className="text-sm text-zinc-400">Only the account owner can buy credits, because it uses the Studio wallet. Ask them to top up; you can use the credits once they are bought.</p>;
  }
  if (data.packages.length === 0) {
    return <p className="text-sm text-zinc-400">No credit packs are on sale right now. Please check back soon or contact Rukolix support.</p>;
  }

  const chosen = data.packages.find((p) => p.key === pkg) || data.packages[0];
  const available = payFrom === "deposit" ? w.deposit_balance : w.spendable_earnings;
  const short = Number(available) < Number(chosen.amount);

  const buy = async (e) => {
    e.preventDefault();
    setState({ busy: true });
    try {
      const res = await buyAiVideoCredits({ package_key: chosen.key, pay_from: payFrom, pin, request_id: requestId });
      setPin("");
      setRequestId(newRequestId());
      setState({ done: `${res.data.entry.credits} credits added. You now have ${res.data.summary.balance} bought credits.` });
      onBought();
    } catch (err) {
      setState({ error: fieldErrors(err, "Couldn't buy the credits.") });
    }
  };

  return (
    <form onSubmit={buy} className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-2">
        {data.packages.map((p) => (
          <button
            type="button"
            key={p.key}
            onClick={() => setPkg(p.key)}
            className={`rounded-xl border p-3 text-left transition-colors ${chosen.key === p.key ? "border-red-600 bg-red-600/10" : "border-[#303030] hover:border-zinc-500"}`}
          >
            <div className="text-sm font-semibold text-zinc-100">{p.label}</div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-lg font-bold">{p.credits.toLocaleString()} credits</span>
              <span className="text-sm text-zinc-300">{money(p.amount, p.currency)}</span>
            </div>
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-medium text-zinc-400">Pay from</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            ["deposit", "Wallet balance", w.deposit_balance, "Money you added to the wallet."],
            ["earning", "Earnings", w.spendable_earnings, "Only earnings past the review period."],
          ].map(([key, label, amount, help]) => (
            <label key={key} className={`cursor-pointer rounded-xl border p-3 ${payFrom === key ? "border-red-600 bg-red-600/10" : "border-[#303030]"}`}>
              <input type="radio" name="pay_from" className="sr-only" checked={payFrom === key} onChange={() => setPayFrom(key)} />
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-zinc-200">{label}</span>
                <span className="text-zinc-300">{money(amount, w.currency)}</span>
              </div>
              <p className="mt-0.5 text-[11px] text-zinc-500">{help}</p>
            </label>
          ))}
        </div>
        {short && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300">
            Not enough to pay {money(chosen.amount, chosen.currency)} from this balance.
            {payFrom === "deposit" && (
              <button type="button" onClick={() => setModal("deposit")} className="flex items-center gap-1 rounded-full bg-[#272727] px-3 py-1 text-zinc-200 hover:bg-[#383838]">
                <Wallet size={12} /> Add money
              </button>
            )}
          </div>
        )}
      </div>

      {w.is_locked && <ErrorBox>Your wallet is locked. Contact Rukolix support.</ErrorBox>}
      {!w.has_pin ? (
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
          Set a 4-digit wallet PIN to buy credits.
          <Button type="button" variant="secondary" className="flex items-center gap-1.5" onClick={() => setModal("pin")}>
            <KeyRound size={13} /> Set PIN
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-end gap-3">
          <label className="block w-36 space-y-1">
            <span className="text-xs font-medium text-zinc-400">Wallet PIN</span>
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              className={inputClass}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            />
          </label>
          <Button type="submit" disabled={state.busy || pin.length !== 4 || short || w.is_locked} className="flex items-center gap-1.5">
            {state.busy ? <Loader2 size={14} className="animate-spin" /> : <Coins size={14} />} Pay {money(chosen.amount, chosen.currency)}
          </Button>
        </div>
      )}
      <ErrorBox>{state.error}</ErrorBox>
      {state.done && (
        <p className="flex items-center gap-1.5 text-sm text-emerald-300">
          <CheckCircle2 size={15} /> {state.done}
        </p>
      )}
      <p className="text-[11px] text-zinc-500">Bought credits don&apos;t expire. Credits for a video that fails are returned automatically. Credits are not refundable as money.</p>

      {modal === "deposit" && (
        <DepositModal
          onClose={() => setModal(null)}
          onDone={() => {
            setModal(null);
            onReload();
          }}
        />
      )}
      {modal === "pin" && (
        <SetPinModal
          onClose={() => setModal(null)}
          onDone={() => {
            setModal(null);
            onReload();
          }}
        />
      )}
    </form>
  );
}

function History({ items, meta, onPage }) {
  if (!items.length) return <p className="text-sm text-zinc-500">No credit activity yet.</p>;
  return (
    <div className="space-y-3">
      <div className="divide-y divide-[#222] rounded-lg border border-[#272727]">
        {items.map((e) => (
          <div key={e.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
            <div>
              <p className="text-zinc-200">
                {e.label}
                {e.amount && (
                  <span className="text-zinc-500">
                    {" "}
                    · {money(e.amount, e.currency)} from {e.paid_from === "earning" ? "earnings" : "wallet"}
                  </span>
                )}
              </p>
              <p className="text-zinc-500">
                {formatDateTime(e.created_at)}
                {e.by ? ` · ${e.by}` : ""}
                {e.note ? ` · ${e.note}` : ""}
              </p>
            </div>
            <div className="text-right">
              <Badge tone={e.credits > 0 ? "green" : "zinc"}>
                {e.credits > 0 ? "+" : ""}
                {e.credits.toLocaleString()}
              </Badge>
              <p className="mt-0.5 text-[10px] text-zinc-500">Balance {e.balance_after.toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>
      <Pager meta={meta} onPage={onPage} />
    </div>
  );
}

export default function VideoCreditsModal({ onClose, onChanged }) {
  const [tab, setTab] = useState("buy");
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ key: null });
  const key = `${page}:${version}`;

  useEffect(() => {
    let live = true;
    getAiVideoCredits(page)
      .then((res) => live && setState({ key, data: res.data, meta: res.meta }))
      .catch((err) => live && setState({ key, error: errorMessage(err, "Couldn't load your credits.") }));
    return () => {
      live = false;
    };
  }, [page, key]);

  const d = state.data;
  const s = d?.summary;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl border border-[#272727] bg-[#181818] p-5" role="dialog" aria-modal="true" aria-label="AI video credits">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Coins size={18} className="text-amber-400" /> AI video credits
            </h2>
            {s && (
              <p className="mt-1 text-xs text-zinc-400">
                {s.available.toLocaleString()} available: {s.balance.toLocaleString()} bought
                {s.monthly_free > 0 && `, ${s.free_remaining.toLocaleString()} of ${s.monthly_free.toLocaleString()} free this month`}
              </p>
            )}
          </div>
          <button type="button" onClick={onClose} className="text-zinc-500 hover:text-zinc-200" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <Tabs
          tabs={[
            { value: "buy", label: "Buy credits" },
            { value: "history", label: "History" },
          ]}
          value={tab}
          onChange={setTab}
        />
        <ErrorBox>{state.error}</ErrorBox>
        {!d && !state.error && <Loader2 size={18} className="animate-spin text-zinc-500" />}
        {d && tab === "buy" && (
          <BuyPanel
            data={d}
            onReload={() => setVersion((n) => n + 1)}
            onBought={() => {
              setVersion((n) => n + 1);
              onChanged();
            }}
          />
        )}
        {d && tab === "history" && <History items={d.history} meta={state.meta} onPage={setPage} />}
      </div>
    </div>
  );
}
