"use client";

import { useEffect, useRef, useState } from "react";
import { X, Wallet, CheckCircle2, XCircle } from "lucide-react";
import { initiateDeposit, getDepositStatus } from "@/lib/api/distributorWallet";
import { ApiError } from "@/lib/api/client";

const GATEWAY = "flutterwave";
const POLL_INTERVAL_MS = 3000;
const MAX_POLLS = 20; // ~60s, matching the mobile app's window

export default function DepositModal({ onClose, onDone }) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState(null);
  const [status, setStatus] = useState(null); // 'pending' | 'successful' | 'failed'
  const pollCountRef = useRef(0);
  const pollTimerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(pollTimerRef.current);
  }, []);

  function pollStatus(ref) {
    pollTimerRef.current = setTimeout(async () => {
      pollCountRef.current += 1;
      try {
        const result = await getDepositStatus(ref);
        if (result.status === "successful" || result.status === "failed") {
          setStatus(result.status);
          return;
        }
      } catch {
        // keep polling -- a transient read error shouldn't abandon the flow
      }

      if (pollCountRef.current < MAX_POLLS) {
        pollStatus(ref);
      } else {
        setStatus("pending"); // gave up watching, but the deposit may still complete server-side
      }
    }, POLL_INTERVAL_MS);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0) {
      setError("Enter a valid amount.");
      return;
    }

    setSubmitting(true);
    try {
      const deposit = await initiateDeposit(numericAmount.toFixed(2), GATEWAY);
      setReference(deposit.reference);
      window.open(deposit.authorization_url, "_blank", "noopener,noreferrer");
      pollStatus(deposit.reference);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Couldn't start the deposit.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (status) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
        <div className="absolute inset-0 bg-black/70" onClick={onDone} />
        <div className="relative w-full max-w-sm bg-[#181818] border border-[#272727] rounded-2xl p-6 text-center">
          {status === "successful" ? (
            <>
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={22} className="text-emerald-400" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-100 mb-1">
                Deposit successful
              </h3>
              <p className="text-xs text-zinc-400 mb-5">
                Your wallet balance has been updated.
              </p>
            </>
          ) : status === "failed" ? (
            <>
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
                <XCircle size={22} className="text-red-400" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-100 mb-1">
                Deposit failed
              </h3>
              <p className="text-xs text-zinc-400 mb-5">
                The payment wasn&apos;t completed. Nothing was charged.
              </p>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-4">
                <Wallet size={22} className="text-amber-400" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-100 mb-1">
                Still processing
              </h3>
              <p className="text-xs text-zinc-400 mb-5">
                This can take a moment to confirm — check your transaction
                history shortly.
              </p>
            </>
          )}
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
      <div
        className="absolute inset-0 bg-black/70"
        onClick={submitting || reference ? undefined : onClose}
      />
      <div className="relative w-full max-w-sm bg-[#181818] border border-[#272727] rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Wallet size={18} className="text-red-500" />
            <h3 className="text-sm font-semibold text-zinc-100">Add money</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#272727] rounded-full text-zinc-400"
          >
            <X size={16} />
          </button>
        </div>

        {reference ? (
          <div className="text-center py-6">
            <p className="text-sm text-zinc-300 mb-1">
              Complete payment in the new tab.
            </p>
            <p className="text-xs text-zinc-500">Waiting for confirmation…</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">
                Amount
              </label>
              <div className="flex items-center bg-[#121212] border border-[#272727] focus-within:border-red-600 rounded-lg px-3">
                <span className="text-zinc-400 text-sm mr-1.5">₦</span>
                <input
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) =>
                    setAmount(e.target.value.replace(/[^\d.]/g, ""))
                  }
                  placeholder="0.00"
                  className="flex-1 bg-transparent py-2.5 text-sm text-zinc-100 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-500 bg-red-950/30 border border-red-900/50 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white text-sm font-medium rounded-full py-2.5 transition-colors"
            >
              {submitting ? "Starting…" : "Continue to payment"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
