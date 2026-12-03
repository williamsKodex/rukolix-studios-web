"use client";

import { useState } from "react";
import { Download, Info, ShieldCheck } from "lucide-react";
import { downloadCatalogTemplate } from "@/lib/api/partnerOnboarding";
import CountrySelect, { countryName, flagOf } from "./CountrySelect";
import { Card, Chips, Field, FileSlot, GhostButton, LockedNote, PrimaryButton, ReviewNote, UploadProgress, inputCls } from "./ui";
import { SaveState, useStageForm } from "./useStageForm";

/* -------------------------------------------------------------------- */

function StageFooter({ form, onDone, onLater, submitLabel = "Submit for review" }) {
  if (!form.editable) {
    return (
      <div className="mt-8 flex justify-end gap-3">
        <GhostButton onClick={onLater}>Go to Studio</GhostButton>
        <PrimaryButton onClick={onDone}>Next step</PrimaryButton>
      </div>
    );
  }
  return (
    <div className="mt-8 space-y-3">
      <UploadProgress
        progress={form.progress}
        label={form.busy === "submit" ? "Uploading and submitting" : "Uploading"}
        onCancel={form.cancel}
      />
    <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
      <SaveState saved={form.saved} />
      <GhostButton onClick={async () => (await form.save(false)) && onLater()} disabled={!!form.busy}>
        Save draft &amp; finish later
      </GhostButton>
      <PrimaryButton busy={form.busy === "submit"} disabled={!!form.busy} onClick={async () => (await form.save(true)) && onDone()}>
        {submitLabel}
      </PrimaryButton>
    </div>
    </div>
  );
}

function ManualReviewNote({ what }) {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-white/[0.03] px-3.5 py-2.5 text-[12px] leading-relaxed text-zinc-400">
      <Info size={14} className="mt-0.5 shrink-0 text-zinc-500" />
      {what} are checked by the Rukolix team. Uploading them doesn&apos;t verify you on its own — you&apos;ll see the result
      here once someone has reviewed them. Files are stored privately and only our verification team can open them.
    </p>
  );
}

const Header = ({ title, sub }) => (
  <>
    <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
    <p className="mt-1.5 text-sm text-zinc-400">{sub}</p>
  </>
);

/* -------------------------------------------------------------------- */
/* Creator: identity                                                    */
/* -------------------------------------------------------------------- */

export function IdentityStep({ state, onState, onDone, onLater }) {
  const stage = state.verification;
  const opts = state.options;
  const form = useStageForm({
    stage: "identity",
    stageState: stage,
    initial: { first_name: "", last_name: "", date_of_birth: "", country: "NG", address: "", city: "", state: "", id_type: "nin", id_number: "" },
    onState,
  });
  const f = form.fields;
  const e = form.errors;
  const docs = opts.documents.identity;
  const needsBack = opts.id_types_with_back.includes(f.id_type);
  const dis = !form.editable;
  const [maxDob] = useState(() => new Date(Date.now() - 18 * 365.25 * 864e5).toISOString().slice(0, 10));

  return (
    <div>
      <Header title="Verify your identity" sub="Use your legal name and a valid government ID. You must be 18 or older." />
      <div className="mt-6 space-y-4">
        <ReviewNote stage={stage} />
        <LockedNote stage={stage} />
        <Card className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Legal first name" error={e.first_name}>
              <input className={inputCls} disabled={dis} value={f.first_name || ""} onChange={(ev) => form.set({ first_name: ev.target.value })} />
            </Field>
            <Field label="Legal last name" error={e.last_name}>
              <input className={inputCls} disabled={dis} value={f.last_name || ""} onChange={(ev) => form.set({ last_name: ev.target.value })} />
            </Field>
            <Field label="Date of birth" error={e.date_of_birth}>
              <input type="date" max={maxDob} className={inputCls} disabled={dis} value={f.date_of_birth || ""} onChange={(ev) => form.set({ date_of_birth: ev.target.value })} />
            </Field>
            <Field label="Country" error={e.country}>
              <CountrySelect value={f.country} disabled={dis} invalid={!!e.country} onChange={(country) => form.set({ country })} />
            </Field>
          </div>
          <Field label="Residential address" error={e.address}>
            <input className={inputCls} disabled={dis} value={f.address || ""} onChange={(ev) => form.set({ address: ev.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="City" error={e.city}>
              <input className={inputCls} disabled={dis} value={f.city || ""} onChange={(ev) => form.set({ city: ev.target.value })} />
            </Field>
            <Field label="State / region" error={e.state}>
              <input className={inputCls} disabled={dis} value={f.state || ""} onChange={(ev) => form.set({ state: ev.target.value })} />
            </Field>
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="ID type" error={e.id_type}>
              <select className={inputCls} disabled={dis} value={f.id_type || ""} onChange={(ev) => form.set({ id_type: ev.target.value })}>
                {Object.entries(opts.id_types).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </Field>
            <Field label="ID number" error={e.id_number} hint={f.id_type === "nin" ? "11 digits" : "Exactly as printed on the document"}>
              <input
                className={inputCls}
                disabled={dis}
                value={f.id_number || ""}
                onFocus={() => (f.id_number || "").includes("•") && form.set({ id_number: "" })}
                onChange={(ev) => form.set({ id_number: ev.target.value })}
                autoComplete="off"
              />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FileSlot label="ID — front" spec={docs.id_front} existing={stage.documents.id_front} file={form.files.id_front} onPick={form.pickFile("id_front")} error={e.id_front} disabled={dis} />
            {needsBack && (
              <FileSlot label="ID — back" spec={docs.id_back} existing={stage.documents.id_back} file={form.files.id_back} onPick={form.pickFile("id_back")} error={e.id_back} disabled={dis} />
            )}
            <FileSlot
              label="Selfie"
              spec={docs.selfie}
              existing={stage.documents.selfie}
              file={form.files.selfie}
              onPick={form.pickFile("selfie")}
              error={e.selfie}
              disabled={dis}
            />
          </div>
          <p className="text-[11px] text-zinc-500">
            Selfie: a clear, recent photo of your face in good light, without sunglasses or a hat. On a phone, the file picker lets you take one with the camera.
          </p>
          <ManualReviewNote what="Your ID and selfie" />
        </Card>
        {e._ && <p className="text-sm text-red-400">{e._}</p>}
      </div>
      <StageFooter form={form} onDone={onDone} onLater={onLater} />
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* Distributor: business                                                */
/* -------------------------------------------------------------------- */

export function BusinessStep({ state, onState, onDone, onLater }) {
  const stage = state.verification;
  const opts = state.options;
  const form = useStageForm({
    stage: "business",
    stageState: stage,
    initial: { business_name: "", registration_number: "", business_type: "limited_company", tin: "", rep_name: "", rep_position: "" },
    onState,
  });
  const f = form.fields;
  const e = form.errors;
  const docs = opts.documents.business;
  const dis = !form.editable;

  return (
    <div>
      <Header title="Verify your business" sub="Company details as registered with the Corporate Affairs Commission (or your country's registry)." />
      <div className="mt-6 space-y-4">
        <ReviewNote stage={stage} />
        <LockedNote stage={stage} />
        <Card className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Company</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Registered business name" error={e.business_name}>
              <input className={inputCls} disabled={dis} value={f.business_name || ""} onChange={(ev) => form.set({ business_name: ev.target.value })} />
            </Field>
            <Field label="Business type" error={e.business_type}>
              <select className={inputCls} disabled={dis} value={f.business_type || ""} onChange={(ev) => form.set({ business_type: ev.target.value })}>
                {Object.entries(opts.business_types).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </Field>
            <Field label="CAC registration number (RC / BN)" error={e.registration_number} hint="e.g. RC1234567">
              <input className={inputCls} disabled={dis} value={f.registration_number || ""} onChange={(ev) => form.set({ registration_number: ev.target.value })} />
            </Field>
            <Field label="Tax Identification Number (TIN)" error={e.tin}>
              <input className={inputCls} disabled={dis} value={f.tin || ""} onChange={(ev) => form.set({ tin: ev.target.value })} />
            </Field>
          </div>
          <FileSlot
            label="Certificate of incorporation / business registration"
            spec={docs.incorporation_certificate}
            existing={stage.documents.incorporation_certificate}
            file={form.files.incorporation_certificate}
            onPick={form.pickFile("incorporation_certificate")}
            error={e.incorporation_certificate}
            disabled={dis}
          />
        </Card>

        <Card className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Authorised representative</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full legal name" error={e.rep_name} hint="You'll sign the agreement with this name">
              <input className={inputCls} disabled={dis} value={f.rep_name || ""} onChange={(ev) => form.set({ rep_name: ev.target.value })} />
            </Field>
            <Field label="Position / designation" error={e.rep_position}>
              <input className={inputCls} disabled={dis} value={f.rep_position || ""} onChange={(ev) => form.set({ rep_position: ev.target.value })} placeholder="e.g. Managing Director" />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FileSlot label="Representative's ID" spec={docs.rep_id} existing={stage.documents.rep_id} file={form.files.rep_id} onPick={form.pickFile("rep_id")} error={e.rep_id} disabled={dis} />
            <FileSlot
              label="Authorisation letter"
              optional
              spec={docs.authorization_letter}
              existing={stage.documents.authorization_letter}
              file={form.files.authorization_letter}
              onPick={form.pickFile("authorization_letter")}
              error={e.authorization_letter}
              disabled={dis}
            />
          </div>
          <p className="text-[11px] text-zinc-500">Add an authorisation letter on company letterhead if the representative isn&apos;t a director listed on the CAC record.</p>
          <ManualReviewNote what="Company documents (including the CAC number)" />
        </Card>
        {e._ && <p className="text-sm text-red-400">{e._}</p>}
      </div>
      <StageFooter form={form} onDone={onDone} onLater={onLater} />
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* Creator: portfolio & originality                                     */
/* -------------------------------------------------------------------- */

const PLATFORM_LABELS = { youtube: "YouTube", instagram: "Instagram", tiktok: "TikTok", vimeo: "Vimeo", imdb: "IMDb", website: "Website" };

export function PortfolioStep({ state, onState, onDone, onLater }) {
  const stage = state.rights;
  const form = useStageForm({
    stage: "portfolio",
    stageState: stage,
    initial: { links: {}, originality_declaration: false, rights_clearance: false },
    onState,
  });
  const f = form.fields;
  const e = form.errors;
  const dis = !form.editable;
  const linkErr = Object.entries(e).find(([k]) => k.startsWith("links."))?.[1];

  return (
    <div>
      <Header title="Your work and originality" sub="Show us what you've made, and confirm you own what you upload." />
      <div className="mt-6 space-y-4">
        <ReviewNote stage={stage} />
        <LockedNote stage={stage} />
        <Card className="space-y-4">
          <p className="text-sm text-zinc-300">Add at least one portfolio link <span className="text-zinc-500">or</span> upload a sample video.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {state.options.portfolio_platforms.map((p) => (
              <Field key={p} label={PLATFORM_LABELS[p] || p}>
                <input
                  className={inputCls}
                  disabled={dis}
                  type="url"
                  placeholder="https://"
                  value={f.links?.[p] || ""}
                  onChange={(ev) => form.set({ links: { ...(f.links || {}), [p]: ev.target.value } })}
                />
              </Field>
            ))}
          </div>
          {(e.links || linkErr) && <p className="text-[11px] text-red-400">{e.links || linkErr}</p>}
          <FileSlot
            label="Sample video"
            optional
            spec={state.options.documents.portfolio.sample_video}
            existing={stage.documents.sample_video}
            file={form.files.sample_video}
            onPick={form.pickFile("sample_video")}
            error={e.sample_video}
            disabled={dis}
          />
        </Card>
        <Card className="space-y-3">
          <Declaration
            disabled={dis}
            checked={!!f.originality_declaration}
            onChange={(v) => form.set({ originality_declaration: v })}
            error={e.originality_declaration}
            text="The content I upload is my original work, or I own or have licensed all the rights needed to publish it on Rukolix."
          />
          <Declaration
            disabled={dis}
            checked={!!f.rights_clearance}
            onChange={(v) => form.set({ rights_clearance: v })}
            error={e.rights_clearance}
            text="All music, audio, footage, artwork and other material in my content is cleared for this use, and I have consent from the people who appear in it."
          />
        </Card>
        {e._ && <p className="text-sm text-red-400">{e._}</p>}
      </div>
      <StageFooter form={form} onDone={onDone} onLater={onLater} />
    </div>
  );
}

function Declaration({ checked, onChange, text, error, disabled }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" disabled={disabled} checked={checked} onChange={(ev) => onChange(ev.target.checked)} className="mt-0.5 h-4 w-4 accent-[#E50914]" />
      <span className="text-sm text-zinc-300">
        {text}
        {error && <span className="mt-1 block text-[11px] text-red-400">{error}</span>}
      </span>
    </label>
  );
}

/* -------------------------------------------------------------------- */
/* Distributor: catalogue & rights                                      */
/* -------------------------------------------------------------------- */

export function RightsStep({ state, onState, onDone, onLater }) {
  const stage = state.rights;
  const opts = state.options;
  const form = useStageForm({
    stage: "rights",
    stageState: stage,
    initial: { catalog_size: "1-5", territories: [], monetization: [] },
    onState,
  });
  const f = form.fields;
  const e = form.errors;
  const dis = !form.editable;
  const territories = f.territories || [];
  const worldwide = territories.includes("WW");

  return (
    <div>
      <Header title="Your catalogue and distribution rights" sub="Tell us what you distribute and show us your rights for at least one title." />
      <div className="mt-6 space-y-4">
        <ReviewNote stage={stage} />
        <LockedNote stage={stage} />
        <Card className="space-y-5">
          <Field label="Catalogue size" error={e.catalog_size}>
            <Chips options={opts.catalog_sizes} value={f.catalog_size ? [f.catalog_size] : []} onChange={(v) => !dis && form.set({ catalog_size: v[v.length - 1] })} />
          </Field>

          <Field label="Distribution territories" error={e.territories}>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-zinc-300">
                <input type="checkbox" disabled={dis} checked={worldwide} onChange={(ev) => form.set({ territories: ev.target.checked ? ["WW"] : [] })} className="accent-[#E50914]" />
                Worldwide
              </label>
              {!worldwide && (
                <>
                  <CountrySelect
                    mode="add"
                    disabled={dis}
                    invalid={!!e.territories}
                    exclude={territories}
                    onChange={(code) => form.set({ territories: [...territories, code] })}
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {territories.map((code) => (
                      <button
                        type="button"
                        key={code}
                        disabled={dis}
                        onClick={() => form.set({ territories: territories.filter((t) => t !== code) })}
                        className="rounded-full bg-white/[0.06] px-2.5 py-1 text-xs text-zinc-300 hover:bg-red-500/20"
                      >
                        {flagOf(code)} {countryName(code)} ×
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </Field>

          <Field label="Monetisation models you want" error={e.monetization}>
            <Chips options={opts.monetization_models} value={f.monetization || []} onChange={(monetization) => !dis && form.set({ monetization })} />
          </Field>
        </Card>

        <Card className="space-y-4">
          <FileSlot
            label="Licensing or chain-of-title agreement (one title is enough)"
            spec={opts.documents.rights.chain_of_title}
            existing={stage.documents.chain_of_title}
            file={form.files.chain_of_title}
            onPick={form.pickFile("chain_of_title")}
            error={e.chain_of_title}
            disabled={dis}
          />
          <FileSlot
            label="Catalogue manifest"
            optional
            spec={opts.documents.rights.catalog_manifest}
            existing={stage.documents.catalog_manifest}
            file={form.files.catalog_manifest}
            onPick={form.pickFile("catalog_manifest")}
            error={e.catalog_manifest}
            disabled={dis}
          />
          <button type="button" onClick={() => downloadCatalogTemplate().catch(() => {})} className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E8B33D] hover:text-[#f3cf7a]">
            <Download size={13} /> Download the catalogue template (CSV)
          </button>
          <p className="flex items-start gap-2 text-[12px] text-zinc-500">
            <ShieldCheck size={14} className="mt-0.5 shrink-0" /> Agreements are stored privately and only our rights team can open them.
          </p>
        </Card>
        {e._ && <p className="text-sm text-red-400">{e._}</p>}
      </div>
      <StageFooter form={form} onDone={onDone} onLater={onLater} />
    </div>
  );
}
