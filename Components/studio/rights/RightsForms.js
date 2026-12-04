"use client";

import { useRef, useState } from "react";
import { FileText, Paperclip, Trash2, X } from "lucide-react";
import { Chips, Field, GhostButton, PrimaryButton, inputCls } from "@/Components/studio/onboarding/ui";
import {
  deleteRightsDraft,
  downloadRightsDocument,
  fieldErrorsOf,
  openRightsRequest,
  removeRightsDocument,
  saveRightsDraft,
  submitRights,
} from "@/lib/api/studioRights";
import { DateInput, MEDIA, TerritoryEditor } from "./shared";

const EMPTY = {
  rights_owner: "",
  rights_holder: "",
  chain_of_title: "",
  exclusivity: "non_exclusive",
  media_rights: [],
  territory_mode: "worldwide",
  territory_countries: [],
  starts_at: "",
  ends_at: "",
  auto_renews: false,
  renewal_notice_days: 60,
  partner_notes: "",
};

function fromContract(c, fallbackExclusivity) {
  if (!c) return { ...EMPTY, exclusivity: fallbackExclusivity || "non_exclusive" };
  return Object.fromEntries(Object.keys(EMPTY).map((k) => [k, c[k] ?? EMPTY[k]]));
}

function FilePicker({ files, onChange, disabled, max }) {
  const ref = useRef(null);
  return (
    <div className="space-y-2">
      <input
        ref={ref}
        type="file"
        multiple
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
        className="hidden"
        onChange={(e) => {
          onChange([...files, ...Array.from(e.target.files || [])].slice(0, max));
          e.target.value = "";
        }}
      />
      <GhostButton disabled={disabled} onClick={() => ref.current?.click()}>
        <Paperclip size={14} /> Attach documents
      </GhostButton>
      {files.map((f, i) => (
        <div key={`${f.name}-${i}`} className="flex items-center gap-2 text-xs text-zinc-300">
          <FileText size={13} className="text-zinc-500" /> {f.name}
          <span className="text-zinc-600">({Math.round(f.size / 1024)} KB, not saved yet)</span>
          <button type="button" aria-label="Remove file" onClick={() => onChange(files.filter((_, j) => j !== i))}>
            <X size={12} className="text-zinc-500 hover:text-zinc-200" />
          </button>
        </div>
      ))}
    </div>
  );
}

/**
 * Draft / edit the title's rights contract and send it to Rukolix. Only
 * Rukolix approves; the revenue share is set by Rukolix from the signed
 * agreement, so it is not on this form.
 */
export function ContractForm({ type, id, contract, titleExclusivity, maxDocuments = 10, onSaved, onCancel }) {
  const [form, setForm] = useState(() => fromContract(contract, titleExclusivity));
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState(null);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const docs = contract?.documents || [];

  const save = async (andSubmit) => {
    setBusy(andSubmit ? "submit" : "save");
    setErrors({});
    setMessage(null);
    try {
      const res = await saveRightsDraft(type, id, form, files);
      setFiles([]);
      if (andSubmit) await submitRights(res.contract.id);
      setMessage(andSubmit ? "Sent to Rukolix for review." : "Draft saved.");
      onSaved?.();
    } catch (err) {
      setErrors(fieldErrorsOf(err));
      setMessage(err.message || "Couldn't save the rights.");
      if (andSubmit) onSaved?.(); // the draft itself may have been saved
    } finally {
      setBusy(null);
    }
  };

  const removeDoc = async (doc) => {
    try {
      await removeRightsDocument(contract.id, doc.id);
      onSaved?.();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const discard = async () => {
    if (!contract) return onCancel?.();
    if (!window.confirm("Delete this draft and its documents?")) return;
    try {
      await deleteRightsDraft(contract.id);
      onSaved?.();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const neverSubmitted = contract && !contract.submitted_at && contract.status === "draft";

  return (
    <div className="space-y-5">
      {contract?.review_note && contract.status !== "draft" && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">Rukolix: {contract.review_note}</div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Copyright owner" hint="Who owns the film or show." error={errors.rights_owner}>
          <input className={inputCls} value={form.rights_owner} maxLength={191} onChange={(e) => set({ rights_owner: e.target.value })} />
        </Field>
        <Field label="Rights holder (licensor)" hint="Who grants the licence to Rukolix, if different from the owner." error={errors.rights_holder}>
          <input className={inputCls} value={form.rights_holder} maxLength={191} onChange={(e) => set({ rights_holder: e.target.value })} />
        </Field>
      </div>

      <Field label="Chain of title" hint="How the rights holder got these rights (e.g. production agreement, sales agent licence)." error={errors.chain_of_title}>
        <textarea rows={3} className={inputCls} value={form.chain_of_title} maxLength={5000} onChange={(e) => set({ chain_of_title: e.target.value })} />
      </Field>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Exclusivity" error={errors.exclusivity}>
          <Chips
            options={{ exclusive: "Exclusive to Rukolix", non_exclusive: "Non-exclusive" }}
            value={[form.exclusivity]}
            onChange={(v) => set({ exclusivity: v.filter((x) => x !== form.exclusivity)[0] || form.exclusivity })}
          />
        </Field>
        <Field label="How Rukolix may offer it" hint="Rukolix earns from subscriptions and ads today." error={errors.media_rights}>
          <Chips options={MEDIA} value={form.media_rights} onChange={(v) => set({ media_rights: v })} />
        </Field>
      </div>

      <Field label="Territories" error={null}>
        <TerritoryEditor
          mode={form.territory_mode}
          countries={form.territory_countries}
          onChange={(patch) => set(patch)}
          error={errors.territory_countries}
        />
      </Field>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Licence starts" error={errors.starts_at}>
          <DateInput value={form.starts_at} onChange={(e) => set({ starts_at: e.target.value })} />
        </Field>
        <Field label="Licence ends" hint="Leave empty if there is no end date." error={errors.ends_at}>
          <DateInput value={form.ends_at} min={form.starts_at || undefined} onChange={(e) => set({ ends_at: e.target.value })} />
        </Field>
        <Field label="Remind me before the end (days)" error={errors.renewal_notice_days}>
          <input type="number" min={0} max={365} className={inputCls} value={form.renewal_notice_days} onChange={(e) => set({ renewal_notice_days: e.target.value })} />
        </Field>
      </div>

      <label className="flex items-start gap-2 text-sm text-zinc-300">
        <input type="checkbox" className="mt-1" checked={!!form.auto_renews} onChange={(e) => set({ auto_renews: e.target.checked })} />
        <span>
          The agreement renews automatically
          <span className="block text-xs text-zinc-500">Rukolix never extends rights on its own: you will still be asked to confirm a renewal.</span>
        </span>
      </label>

      <Field label="Notes for Rukolix (optional)" hint="Anything about the agreed terms, including the revenue share in your signed agreement." error={errors.partner_notes}>
        <textarea rows={2} className={inputCls} value={form.partner_notes} maxLength={5000} onChange={(e) => set({ partner_notes: e.target.value })} />
      </Field>

      <div>
        <p className="text-xs font-medium text-zinc-400">Documents</p>
        <p className="mb-2 text-[11px] text-zinc-600">The signed licence and chain-of-title papers. PDF, Word or image, up to 20 MB each. Only you and Rukolix can open them.</p>
        <ul className="mb-2 space-y-1">
          {docs.map((d) => (
            <li key={d.id} className="flex items-center gap-2 text-xs text-zinc-300">
              <FileText size={13} className="text-zinc-500" />
              <button type="button" className="hover:text-red-400" onClick={() => downloadRightsDocument(contract.id, d).catch((e) => setMessage(e.message))}>
                {d.name}
              </button>
              <button type="button" aria-label={`Remove ${d.name}`} onClick={() => removeDoc(d)}>
                <Trash2 size={12} className="text-zinc-500 hover:text-red-400" />
              </button>
            </li>
          ))}
        </ul>
        <FilePicker files={files} onChange={setFiles} max={Math.max(0, maxDocuments - docs.length)} />
        {errors.documents && <p className="mt-1 text-[11px] text-red-400">{errors.documents}</p>}
      </div>

      {message && <p className={`text-sm ${Object.keys(errors).length ? "text-red-400" : "text-zinc-300"}`}>{message}</p>}

      <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
        <PrimaryButton busy={busy === "submit"} disabled={!!busy} onClick={() => save(true)}>
          Send to Rukolix
        </PrimaryButton>
        <GhostButton disabled={!!busy} onClick={() => save(false)}>
          {busy === "save" ? "Saving…" : "Save draft"}
        </GhostButton>
        {(neverSubmitted || !contract) && (
          <button type="button" onClick={discard} className="ml-auto text-xs text-zinc-500 hover:text-red-400">
            {contract ? "Delete draft" : "Cancel"}
          </button>
        )}
      </div>
    </div>
  );
}

const REQUEST_HELP = {
  renewal: "Ask Rukolix to extend the licence to a new end date.",
  amendment: "Ask to change the approved terms. Attach the amended agreement if there is one.",
  withdrawal: "Ask to take the title off Rukolix. Your agreement may set a notice period.",
};

/** Renewal, amendment or withdrawal request on the approved contract. */
export function RequestForm({ kind, contract, onDone, onCancel }) {
  const [message, setMessage] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [effective, setEffective] = useState("");
  const [terms, setTerms] = useState(() => ({
    exclusivity: contract.exclusivity,
    media_rights: contract.media_rights,
    territory_mode: contract.territory_mode,
    territory_countries: contract.territory_countries,
    ends_at: contract.ends_at || "",
  }));
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const changedTerms = () => {
    const out = {};
    if (terms.exclusivity !== contract.exclusivity) out.exclusivity = terms.exclusivity;
    if ([...terms.media_rights].sort().join() !== [...contract.media_rights].sort().join()) out.media_rights = terms.media_rights;
    if (terms.territory_mode !== contract.territory_mode || [...terms.territory_countries].sort().join() !== [...contract.territory_countries].sort().join()) {
      out.territory_mode = terms.territory_mode;
      out.territory_countries = terms.territory_countries;
    }
    if ((terms.ends_at || "") !== (contract.ends_at || "") && terms.ends_at) out.ends_at = terms.ends_at;
    return out;
  };

  const send = async () => {
    setBusy(true);
    setErrors({});
    setError(null);
    try {
      await openRightsRequest(contract.id, {
        type: kind,
        message,
        proposed: kind === "renewal" ? { ends_at: endsAt } : kind === "amendment" ? changedTerms() : {},
        effectiveDate: kind === "withdrawal" ? effective : undefined,
        files,
      });
      onDone?.();
    } catch (err) {
      setErrors(fieldErrorsOf(err));
      setError(err.message || "Couldn't send the request.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#0B0B14] p-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white">{{ renewal: "Request a renewal", amendment: "Request an amendment", withdrawal: "Request withdrawal" }[kind]}</h3>
          <p className="text-xs text-zinc-500">{REQUEST_HELP[kind]}</p>
        </div>
        <button type="button" aria-label="Close" onClick={onCancel}>
          <X size={16} className="text-zinc-500 hover:text-zinc-200" />
        </button>
      </div>

      {kind === "renewal" && (
        <Field label="New end date" error={errors["proposed.ends_at"]}>
          <DateInput value={endsAt} min={contract.ends_at || undefined} onChange={(e) => setEndsAt(e.target.value)} />
        </Field>
      )}

      {kind === "amendment" && (
        <div className="space-y-4">
          <Field label="Exclusivity">
            <Chips
              options={{ exclusive: "Exclusive to Rukolix", non_exclusive: "Non-exclusive" }}
              value={[terms.exclusivity]}
              onChange={(v) => setTerms((t) => ({ ...t, exclusivity: v.filter((x) => x !== t.exclusivity)[0] || t.exclusivity }))}
            />
          </Field>
          <Field label="How Rukolix may offer it">
            <Chips options={MEDIA} value={terms.media_rights} onChange={(v) => setTerms((t) => ({ ...t, media_rights: v }))} />
          </Field>
          <Field label="Territories">
            <TerritoryEditor mode={terms.territory_mode} countries={terms.territory_countries} onChange={(patch) => setTerms((t) => ({ ...t, ...patch }))} error={errors["proposed.territory_countries"]} />
          </Field>
          <Field label="End date" error={errors["proposed.ends_at"]}>
            <DateInput value={terms.ends_at} onChange={(e) => setTerms((t) => ({ ...t, ends_at: e.target.value }))} />
          </Field>
          {errors.proposed && <p className="text-[11px] text-red-400">{errors.proposed}</p>}
        </div>
      )}

      {kind === "withdrawal" && (
        <Field label="From (optional)" hint="Leave empty to ask for removal as soon as Rukolix approves." error={errors.effective_date}>
          <DateInput value={effective} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setEffective(e.target.value)} />
        </Field>
      )}

      <Field label="Message to Rukolix" error={errors.message}>
        <textarea rows={3} className={inputCls} value={message} maxLength={5000} onChange={(e) => setMessage(e.target.value)} />
      </Field>

      {kind !== "withdrawal" && <FilePicker files={files} onChange={setFiles} max={5} />}

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex gap-2">
        <PrimaryButton busy={busy} disabled={message.trim().length < 5} onClick={send}>
          Send request
        </PrimaryButton>
        <GhostButton onClick={onCancel}>Cancel</GhostButton>
      </div>
    </div>
  );
}
