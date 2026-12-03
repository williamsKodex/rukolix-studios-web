"use client";

import { useEffect, useState } from "react";
import { X, Building2, CheckCircle2 } from "lucide-react";
import {
  getBanks,
  resolveBankAccount,
  addBankAccount,
} from "@/lib/api/distributorWallet";
import { ApiError } from "@/lib/api/client";

const GATEWAY = "flutterwave";

export default function AddBankAccountModal({ onClose, onAdded }) {
  const [banks, setBanks] = useState([]);
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [resolvedName, setResolvedName] = useState(null);
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getBanks(GATEWAY)
      .then(setBanks)
      .catch(() => setError("Couldn't load bank list."));
  }, []);

  // Auto-resolve once both a bank and a full 10-digit account number are present.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- clearing a stale resolved-name result when the bank/account inputs change, not syncing from an external system.
    setResolvedName(null);
    if (!bankCode || accountNumber.length !== 10) return;

    let cancelled = false;
    setResolving(true);
    setError(null);

    resolveBankAccount(GATEWAY, accountNumber, bankCode)
      .then((result) => {
        if (!cancelled) setResolvedName(result.account_name);
      })
      .catch((err) => {
        if (!cancelled)
          setError(
            err instanceof ApiError
              ? err.message
              : "Couldn't verify that account.",
          );
      })
      .finally(() => {
        if (!cancelled) setResolving(false);
      });

    return () => {
      cancelled = true;
    };
  }, [bankCode, accountNumber]);

  async function handleSave() {
    if (!resolvedName) return;
    setSubmitting(true);
    setError(null);
    try {
      const bank = banks.find((b) => b.code === bankCode);
      await addBankAccount(GATEWAY, accountNumber, bankCode, bank?.name || "");
      onAdded();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Couldn't save this account.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-black/70"
        onClick={submitting ? undefined : onClose}
      />
      <div className="relative w-full max-w-sm bg-[#181818] border border-[#272727] rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Building2 size={18} className="text-red-500" />
            <h3 className="text-sm font-semibold text-zinc-100">
              Add bank account
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#272727] rounded-full text-zinc-400"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Bank</label>
            <select
              value={bankCode}
              onChange={(e) => setBankCode(e.target.value)}
              className="w-full bg-[#121212] border border-[#272727] focus:border-red-600 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none"
            >
              <option value="">Select a bank</option>
              {banks.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">
              Account number
            </label>
            <input
              inputMode="numeric"
              maxLength={10}
              value={accountNumber}
              onChange={(e) =>
                setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              className="w-full bg-[#121212] border border-[#272727] focus:border-red-600 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none"
              placeholder="10-digit account number"
            />
          </div>

          {resolving && (
            <p className="text-xs text-zinc-500">Verifying account…</p>
          )}
          {resolvedName && (
            <div className="flex items-center gap-2 text-sm text-emerald-400 bg-emerald-950/30 border border-emerald-900/50 rounded-lg px-3 py-2">
              <CheckCircle2 size={16} />
              {resolvedName}
            </div>
          )}

          {error && (
            <p className="text-xs text-red-500 bg-red-950/30 border border-red-900/50 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            onClick={handleSave}
            disabled={!resolvedName || submitting}
            className="w-full bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-full py-2.5 transition-colors"
          >
            {submitting ? "Saving…" : "Save account"}
          </button>
        </div>
      </div>
    </div>
  );
}
