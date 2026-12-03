"use client";

import { useState } from "react";
import { X, KeySquare } from "lucide-react";
import { setWalletPin, changeWalletPin } from "@/lib/api/distributorWallet";
import { ApiError } from "@/lib/api/client";

/** mode: "set" (first time) or "change" (requires current PIN). */
export default function SetPinModal({ mode = "set", onClose, onDone }) {
  const [currentPin, setCurrentPin] = useState("");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (!/^\d{4}$/.test(pin)) {
      setError("PIN must be exactly 4 digits.");
      return;
    }
    if (pin !== confirmPin) {
      setError("PINs don't match.");
      return;
    }
    if (mode === "change" && !/^\d{4}$/.test(currentPin)) {
      setError("Enter your current 4-digit PIN.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "change") {
        await changeWalletPin(currentPin, pin, confirmPin);
      } else {
        await setWalletPin(pin, confirmPin);
      }
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/70" onClick={submitting ? undefined : onClose} />
      <div className="relative w-full max-w-sm bg-[#181818] border border-[#272727] rounded-2xl p-5">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <KeySquare size={18} className="text-red-500" />
            <h3 className="text-sm font-semibold text-zinc-100">
              {mode === "change" ? "Change wallet PIN" : "Set up your wallet PIN"}
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-[#272727] rounded-full text-zinc-400">
            <X size={16} />
          </button>
        </div>
        <p className="text-xs text-zinc-500 mb-5">
          Required before you can withdraw or send money.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "change" && (
            <PinField label="Current PIN" value={currentPin} onChange={setCurrentPin} />
          )}
          <PinField label="New PIN" value={pin} onChange={setPin} />
          <PinField label="Confirm new PIN" value={confirmPin} onChange={setConfirmPin} />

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
            {submitting ? "Saving…" : mode === "change" ? "Change PIN" : "Set PIN"}
          </button>
        </form>
      </div>
    </div>
  );
}

function PinField({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-xs text-zinc-400 mb-1.5">{label}</label>
      <input
        type="password"
        inputMode="numeric"
        maxLength={4}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 4))}
        className="w-full bg-[#121212] border border-[#272727] focus:border-red-600 rounded-lg px-3 py-2.5 text-center text-lg tracking-[0.5em] text-zinc-100 focus:outline-none"
        placeholder="••••"
      />
    </div>
  );
}
