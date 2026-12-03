"use client";

import { useState } from "react";
import { Banknote, CheckCircle2, FileSignature, Plus, Star } from "lucide-react";
import AddBankAccountModal from "@/Components/studio/Wallet/AddBankAccountModal";
import { setDefaultBankAccount } from "@/lib/api/distributorWallet";
import { acceptAgreement, getOnboarding, recordPayoutStep } from "@/lib/api/partnerOnboarding";
import { Card, Field, GhostButton, PrimaryButton, StatusBadge, firstErrors, inputCls } from "./ui";

/* -------------------------------------------------------------------- */
/* Agreement                                                            */
/* -------------------------------------------------------------------- */

export function AgreementStep({ state, onState, onDone, onLater }) {
  const a = state.agreement;
  const [name, setName] = useState(a.legal_name || "");
  const [agree, setAgree] = useState(false);
  const [showFull, setShowFull] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const sign = async () => {
    setBusy(true);
    setErrors({});
    try {
      const res = await acceptAgreement(name);
      onState(res.data);
      onDone();
    } catch (err) {
      const fe = firstErrors(err);
      setErrors(Object.keys(fe).length ? fe : { _: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight">{a.title}</h2>
      <p className="mt-1.5 text-sm text-zinc-400">
        Version {a.version}. The plain-English summary below doesn&apos;t replace the full agreement.
      </p>

      <div className="mt-6 space-y-4">
        {a.accepted && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.07] px-4 py-3 text-sm text-emerald-200">
            <CheckCircle2 size={16} /> Signed as “{a.signed_name}” on {new Date(a.accepted_at).toLocaleString()}.
          </div>
        )}
        {!a.accepted && a.accepted_version && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.07] px-4 py-3 text-sm text-amber-200">
            The agreement has changed since you signed version {a.accepted_version}. Please review and sign the new version.
          </div>
        )}

        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E8B33D]">In plain English</p>
          <ul className="mt-3 space-y-2.5">
            {a.summary.map((line) => (
              <li key={line} className="flex gap-2.5 text-sm text-zinc-300">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E50914]" />
                {line}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setShowFull((v) => !v)} className="mt-4 text-xs font-medium text-[#E8B33D] hover:text-[#f3cf7a]">
            {showFull ? "Hide the full agreement" : "Read the full agreement"}
          </button>
          {showFull && (
            <pre className="mt-3 max-h-[420px] overflow-y-auto whitespace-pre-wrap rounded-xl bg-[#0B0B14] p-4 font-sans text-[13px] leading-relaxed text-zinc-300">
              {a.body}
            </pre>
          )}
        </Card>

        {!a.accepted && (
          <Card className="space-y-4">
            <Field
              label="Type your full legal name to sign"
              error={errors.signed_name}
              hint={a.legal_name ? "Must match the name you gave in verification." : "Use your full legal name."}
            >
              <div className="relative">
                <FileSignature size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input className={`${inputCls} pl-9 font-medium`} value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            </Field>
            <label className="flex cursor-pointer items-start gap-3 text-sm text-zinc-300">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#E50914]" />
              <span>
                I have read and agree to the {a.title}
                {state.partner_type === "distributor" ? ", and I'm authorised to sign for the company." : "."}
                {errors.agree && <span className="mt-1 block text-[11px] text-red-400">{errors.agree}</span>}
              </span>
            </label>
            {errors._ && <p className="text-sm text-red-400">{errors._}</p>}
          </Card>
        )}
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <GhostButton onClick={onLater}>Finish later</GhostButton>
        {a.accepted ? (
          <PrimaryButton onClick={onDone}>Next step</PrimaryButton>
        ) : (
          <PrimaryButton onClick={sign} busy={busy} disabled={!agree || name.trim().length < 3}>
            Sign agreement
          </PrimaryButton>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* Payout (existing Flutterwave bank-account flow)                      */
/* -------------------------------------------------------------------- */

export function PayoutStep({ state, onState, onDone, onLater }) {
  const p = state.payout;
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);

  const refresh = async () => {
    const res = await getOnboarding();
    onState(res.data);
  };

  const finish = async (action) => {
    setBusy(action);
    try {
      const res = await recordPayoutStep(action);
      onState(res.data);
      action === "done" ? onDone() : onLater();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  };

  const makeDefault = async (id) => {
    setBusy(`default-${id}`);
    try {
      await setDefaultBankAccount(id);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight">Where should we send your earnings?</h2>
      <p className="mt-1.5 text-sm text-zinc-400">
        Optional now — you can add it later from Earn. You&apos;ll need a verified account before your first withdrawal.
      </p>

      <div className="mt-6 space-y-4">
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-white">Payout account</p>
            <StatusBadge status={p.status} />
          </div>

          {p.accounts.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-white/10 p-6 text-center">
              <Banknote className="mx-auto text-zinc-600" />
              <p className="mt-2 text-sm text-zinc-400">No payout account yet.</p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-white/[0.05]">
              {p.accounts.map((acc) => (
                <li key={acc.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/[0.05] text-zinc-400">
                    <Banknote size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-white">{acc.account_name}</p>
                    <p className="text-xs text-zinc-500">
                      {acc.bank_name} · {acc.account_number_masked} · {acc.is_verified ? "name confirmed with the bank" : "not verified"}
                    </p>
                  </div>
                  {acc.is_default ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#E8B33D]">
                      <Star size={12} fill="currentColor" /> Default
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => makeDefault(acc.id)}
                      disabled={!!busy}
                      className="text-xs text-zinc-400 hover:text-white disabled:opacity-50"
                    >
                      Make default
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => setAdding(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-200 hover:border-white/25"
          >
            <Plus size={14} /> {p.accounts.length ? "Add another account" : "Add bank account"}
          </button>
          <p className="mt-3 text-[11px] text-zinc-500">
            Bank accounts are checked with the bank through Flutterwave, and the account name comes from the bank. Use an
            account in {state.partner_type === "distributor" ? "the company's" : "your own"} name.
          </p>
        </Card>
        {error && <p className="text-sm text-red-400">{error}</p>}
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {p.status !== "verified" && (
          <GhostButton onClick={() => finish("skip")} disabled={!!busy}>
            Skip for now
          </GhostButton>
        )}
        <PrimaryButton onClick={() => finish("done")} busy={busy === "done"} disabled={!!busy || p.status !== "verified"}>
          Finish
        </PrimaryButton>
      </div>

      {adding && (
        <AddBankAccountModal
          onClose={() => setAdding(false)}
          onAdded={() => {
            setAdding(false);
            refresh().catch(() => {});
          }}
        />
      )}
    </div>
  );
}
