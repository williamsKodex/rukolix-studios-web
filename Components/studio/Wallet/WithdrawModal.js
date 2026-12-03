"use client";

import { useEffect, useState } from "react";
import { X, ArrowDownCircle, Plus } from "lucide-react";
import { getBankAccounts, initiateWithdrawal } from "@/lib/api/distributorWallet";
import AddBankAccountModal from "./AddBankAccountModal";
import { ApiError } from "@/lib/api/client";
import { useCurrency } from "@/context/CurrencyContext";

export default function WithdrawModal({ availableBalance, withdrawableBalance, heldBalance, nextReleaseAt, onClose, onDone }) {
  const [accounts, setAccounts] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [amount, setAmount] = useState("");
  const [pin, setPin] = useState("");
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const { format } = useCurrency();

  // Earnings inside the admin-set review period can't be withdrawn yet. Older clients/APIs that
  // don't send withdrawableBalance fall back to the full balance, exactly as before.
  const held = parseFloat(heldBalance || 0);
  const canWithdraw =
    withdrawableBalance !== undefined && withdrawableBalance !== null
      ? parseFloat(withdrawableBalance)
      : parseFloat(availableBalance || 0);

  function loadAccounts() {
    setLoadingAccounts(true);
    getBankAccounts()
      .then((data) => {
        setAccounts(data);
        setSelectedId((prev) => prev || data.find((a) => a.is_default)?.id || data[0]?.id || null);
      })
      .catch(() => setError("Couldn't load your bank accounts."))
      .finally(() => setLoadingAccounts(false));
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- standard fetch-on-mount.
    loadAccounts();
  }, []);

  const selectedAccount = accounts.find((a) => a.id === selectedId);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0) {
      setError("Enter a valid amount.");
      return;
    }
    if (held > 0 && numericAmount > canWithdraw) {
      setError(`You can withdraw up to ${formatMoney(canWithdraw)} right now. ${formatMoney(held)} is still in its review period.`);
      return;
    }
    if (!selectedAccount) {
      setError("Add a bank account first.");
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      setError("Enter your 4-digit wallet PIN.");
      return;
    }

    setSubmitting(true);
    try {
      const withdrawal = await initiateWithdrawal(
        numericAmount.toFixed(2),
        selectedAccount.id,
        selectedAccount.gateway,
        pin
      );
      setResult(withdrawal);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Withdrawal failed.");
      setPin("");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
        <div className="absolute inset-0 bg-black/70" onClick={onDone} />
        <div className="relative w-full max-w-sm bg-[#181818] border border-[#272727] rounded-2xl p-6 text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
            <ArrowDownCircle size={22} className="text-emerald-400" />
          </div>
          <h3 className="text-sm font-semibold text-zinc-100 mb-1">Withdrawal submitted</h3>
          <p className="text-xs text-zinc-400 mb-5">
            {formatMoney(result.amount_payable)} will be sent to {selectedAccount?.bank_name} (fee: {formatMoney(result.fee)}).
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
          <h3 className="text-sm font-semibold text-zinc-100">Withdraw</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-[#272727] rounded-full text-zinc-400">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Withdraw to</label>
            {loadingAccounts ? (
              <div className="h-11 bg-[#121212] rounded-lg animate-pulse" />
            ) : accounts.length === 0 ? (
              <button
                type="button"
                onClick={() => setShowAddAccount(true)}
                className="w-full flex items-center justify-center gap-2 border border-dashed border-[#3f3f3f] hover:border-red-600 rounded-lg py-3 text-sm text-zinc-300"
              >
                <Plus size={16} /> Add a bank account
              </button>
            ) : (
              <select
                value={selectedId || ""}
                onChange={(e) => setSelectedId(Number(e.target.value))}
                className="w-full bg-[#121212] border border-[#272727] focus:border-red-600 rounded-lg px-3 py-2.5 text-sm text-zinc-100 focus:outline-none"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.bank_name} •••• {a.account_number.slice(-4)}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <div className="flex justify-between mb-1.5">
              <label className="text-xs text-zinc-400">Amount</label>
              <span className="text-xs text-zinc-500">
                {held > 0 ? "Available to withdraw" : "Available"}: {format(held > 0 ? canWithdraw : availableBalance)}
              </span>
            </div>
            {held > 0 && (
              <p className="text-[11px] text-amber-400 mb-1.5">
                {formatMoney(held)} on hold
                {nextReleaseAt
                  ? ` until ${new Date(nextReleaseAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}`
                  : ""}
                .
              </p>
            )}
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
            disabled={submitting || accounts.length === 0}
            className="w-full bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-full py-2.5 transition-colors"
          >
            {submitting ? "Processing…" : "Withdraw"}
          </button>
        </form>
      </div>

      {showAddAccount && (
        <AddBankAccountModal
          onClose={() => setShowAddAccount(false)}
          onAdded={() => {
            setShowAddAccount(false);
            loadAccounts();
          }}
        />
      )}
    </div>
  );
}

function formatMoney(value) {
  const num = parseFloat(value || 0);
  return `₦${num.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
