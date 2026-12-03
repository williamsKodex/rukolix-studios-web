"use client";

import { useEffect, useState } from "react";
import { X, HelpCircle, Loader2, CheckCircle2 } from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";
import { setDistributorCurrencyPreference } from "@/lib/api/currency";
import { ApiError } from "@/lib/api/client";

export default function SettingsModal({ onClose }) {
  const [activeTab, setActiveTab] = useState("General");
  const {
    currencies,
    currencyCode,
    setCurrency,
    loading: currenciesLoading,
  } = useCurrency();

  const [selected, setSelected] = useState(currencyCode);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  // Keep the dropdown in sync if the active currency changes elsewhere
  // (e.g. DistributorCurrencySync applying the saved preference).
  useEffect(() => {
    setSelected(currencyCode);
  }, [currencyCode]);

  const hasChanges = selected !== currencyCode;

  function handleSave() {
    if (!hasChanges || saving) return;

    setSaving(true);
    setError(null);
    setSaved(false);

    setDistributorCurrencyPreference(selected)
      .then(() => {
        setCurrency(selected);
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      })
      .catch((err) => {
        setError(
          err instanceof ApiError
            ? err.message
            : "Couldn't save your currency preference.",
        );
      })
      .finally(() => setSaving(false));
  }

  const tabs = [
    "General",
    // "Channel",
    // "Upload defaults",
    // "Permissions",
    // "Community moderation",
    // "Agreements",
  ];

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-[#1f1f1f] border border-[#3f3f3f] w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[520px]">
        <div className="px-6 py-4 border-b border-[#3f3f3f] flex items-center justify-between">
          <h2 className="text-xl font-semibold text-zinc-100">Settings</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <div className="w-56 border-r border-[#3f3f3f] p-2 space-y-1 bg-[#181818]">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-sm transition-colors ${
                  activeTab === tab
                    ? "bg-[#383838] font-medium text-white"
                    : "text-zinc-400 hover:bg-[#272727] hover:text-zinc-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex-1 p-6 overflow-y-auto">
            {activeTab === "General" && (
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 text-sm font-medium text-zinc-200">
                  <span>Default units</span>
                  <HelpCircle size={14} className="text-zinc-400" />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Currency
                  </label>
                  <p className="text-[11px] text-zinc-500 mb-2">
                    Applies across your Studio earnings, wallet, and payouts.
                    Managed platform-wide by Rukolix.
                  </p>
                  <select
                    value={selected || ""}
                    onChange={(e) => setSelected(e.target.value)}
                    disabled={currenciesLoading}
                    className="w-full bg-[#121212] border border-[#3f3f3f] rounded-lg p-3 text-sm text-zinc-200 focus:outline-none focus:border-blue-500 disabled:opacity-60"
                  >
                    {currencies.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                  </select>
                  {error && (
                    <p className="text-xs text-red-400 mt-2">{error}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#3f3f3f] bg-[#181818] flex items-center justify-end gap-3">
          {saved && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-400 mr-auto">
              <CheckCircle2 size={14} /> Saved
            </span>
          )}
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full text-sm font-medium bg-[#272727] hover:bg-[#383838] text-zinc-200 transition-colors"
          >
            Close
          </button>
          <button
            onClick={handleSave}
            disabled={!hasChanges || saving}
            className="flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium bg-red-600 hover:bg-red-700 disabled:bg-zinc-700 disabled:text-zinc-400 disabled:cursor-not-allowed text-white transition-colors"
          >
            {saving && <Loader2 size={14} className="animate-spin" />}
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
