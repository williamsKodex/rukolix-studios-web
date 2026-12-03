"use client";

import { useState } from "react";
import { X, Send, CheckCircle2 } from "lucide-react";
import { resolveTransferRecipient, sendTransfer } from "@/lib/api/distributorWallet";
import { ApiError } from "@/lib/api/client";
import { useCurrency } from "@/context/CurrencyContext";

export default function TransferModal({ availableBalance, onClose, onDone }) {
  const [identifier, setIdentifier] = useState("");
  const [recipient, setRecipient] = useState(null);
  const [resolving, setResolving] = useState(false);
  const [amount, setAmount] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const { format } = useCurrency();

  async function handleResolve() {
    if (!identifier.trim()) return;
    setResolving(true);
    setError(null);
    setRecipient(null);
    try {
      const found = await resolveTransferRecipient(identifier.trim());
      setRecipient(found);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't find that recipient.");
    } finally {
      setResolving(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    const numericAmount = parseFloat(amount);
    if (!recipient) {
      setError("Look up a recipient first.");
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      setError("Enter a valid amount.");
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      setError("Enter your 4-digit wallet PIN.");
      return;
    }

    setSubmitting(true);
    try {
      await sendTransfer(numericAmount.toFixed(2), identifier.trim(), pin);
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Transfer failed.");
      setPin("");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
        <div className="absolute inset-0 bg-black/70" onClick={onDone} />
        <div className="relative w-full max-w-sm bg-[#181818] border border-[#272727] rounded-2xl p-6 text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={22} className="text-emerald-400" />
          </div>
          <h3 className="text-sm font-semibold text-zinc-100 mb-1">Transfer sent</h3>
          <p className="text-xs text-zinc-400 mb-5">
            {formatMoney(amount)} sent to {recipient?.name || identifier}.
          </p>
          <button
            onClick={onDone}
            className="w-full bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-full py-2.5 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/70" onClick={submitting ? undefined : onClose} />
      <div className="relative w-full max-w-sm bg-[#181818] border border-[#272727] rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Send size={18} className="text-red-500" />
            <h3 className="text-sm font-semibold text-zinc-100">Send money</h3>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-[#272727] rounded-full text-zinc-400">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Recipient tag or email</label>
            <div className="flex gap-2">
              <input
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setRecipient(null);
                }}
                placeholder="@tag or email"
                className="flex-1 bg-[#121212] border border-[#272727] focus:border-red-600 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleResolve}
                disabled={resolving || !identifier.trim()}
                className="text-xs bg-[#272727] hover:bg-[#383838] disabled:opacity-50 text-zinc-200 px-3 rounded-lg transition-colors"
              >
                {resolving ? "…" : "Find"}
              </button>
            </div>
            {recipient && (
              <div className="flex items-center gap-2 text-sm text-emerald-400 bg-emerald-950/30 border border-emerald-900/50 rounded-lg px-3 py-2 mt-2">
                <CheckCircle2 size={16} />
                {recipient.name}
              </div>
            )}
          </div>

          <div>
            <div className="flex justify-between mb-1.5">
              <label className="text-xs text-zinc-400">Amount</label>
              <span className="text-xs text-zinc-500">Available: {format(availableBalance)}</span>
            </div>
            <div className="flex items-center bg-[#121212] border border-[#272727] focus-within:border-red-600 rounded-lg px-3">
              <span className="text-zinc-400 text-sm mr-1.5">₦</span>
              <input
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
                placeholder="0.00"
                className="flex-1 bg-transparent py-2.5 text-sm text-zinc-100 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Wallet PIN</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              className="w-full bg-[#121212] border border-[#272727] focus:border-red-600 rounded-lg px-3 py-2.5 text-center text-lg tracking-[0.5em] text-zinc-100 focus:outline-none"
              placeholder="••••"
            />
          </div>

          {error && (
            <p className="text-xs text-red-500 bg-red-950/30 border border-red-900/50 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !recipient}
            className="w-full bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-full py-2.5 transition-colors"
          >
            {submitting ? "Sending…" : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}

function formatMoney(value) {
  const num = parseFloat(value || 0);
  return `₦${num.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
