"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import CountrySelect from "@/Components/studio/onboarding/CountrySelect";
import { Chips } from "@/Components/studio/onboarding/ui";
import { ApiError } from "@/lib/api/client";

const inputClass =
  "w-full bg-[#121212] border border-[#303030] rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500";

function fromContent(c) {
  return {
    alternative_titles: c.alternative_titles || [],
    synopsis: c.synopsis || "",
    release_date: c.release_date ? String(c.release_date).slice(0, 10) : "",
    production_country: c.production_country || "",
    producer: c.producer || "",
    production_company: c.production_company || "",
    audio_languages: c.audio_languages || [],
    subtitle_languages: c.subtitle_languages || [],
    content_advisories: c.content_advisories || [],
  };
}

/**
 * The professional metadata for movies and series: alternative titles,
 * synopsis, release date, production details, audio and subtitle
 * languages, content advisories. Saved as JSON through the title's own
 * update endpoint, separately from the main Details form.
 */
export default function ProfessionalDetails({ content, options, onSave }) {
  const [form, setForm] = useState(() => fromContent(content));
  const [altInput, setAltInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [savedAt, setSavedAt] = useState(null);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const maxAlt = options?.max_alternative_titles || 10;
  const languages = Object.fromEntries((options?.languages || []).map((l) => [l.value, l.label]));
  const advisories = Object.fromEntries((options?.content_advisories || []).map((a) => [a.value, a.label]));

  const addAlt = () => {
    const v = altInput.trim();
    if (!v || form.alternative_titles.includes(v) || form.alternative_titles.length >= maxAlt) return;
    set("alternative_titles")([...form.alternative_titles, v]);
    setAltInput("");
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const updated = await onSave({ ...form, release_date: form.release_date || null, production_country: form.production_country || null });
      setForm(fromContent(updated));
      setSavedAt(new Date());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-[#272727] bg-[#181818] p-5">
      <div>
        <h2 className="text-sm font-semibold text-zinc-200">Professional details</h2>
        <p className="mt-0.5 text-xs text-zinc-500">Used in title pages, search and Rukolix&apos;s review.</p>
      </div>

      <Field label="Short synopsis" hint={`${form.synopsis.length}/300 · one or two lines shown on cards`}>
        <textarea
          value={form.synopsis}
          maxLength={300}
          rows={2}
          onChange={(e) => set("synopsis")(e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field label="Alternative titles" hint="Other names the title is known by, e.g. a local-language title.">
        <div className="flex gap-2">
          <input
            value={altInput}
            onChange={(e) => setAltInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addAlt();
              }
            }}
            placeholder="Add a title and press Enter"
            className={inputClass}
            disabled={form.alternative_titles.length >= maxAlt}
          />
          <button type="button" onClick={addAlt} className="rounded-lg border border-[#303030] px-3 text-zinc-300 hover:border-zinc-500" aria-label="Add alternative title">
            <Plus size={14} />
          </button>
        </div>
        {form.alternative_titles.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {form.alternative_titles.map((t) => (
              <span key={t} className="inline-flex items-center gap-1 rounded-full bg-[#272727] px-2.5 py-1 text-xs text-zinc-200">
                {t}
                <button
                  type="button"
                  onClick={() => set("alternative_titles")(form.alternative_titles.filter((x) => x !== t))}
                  aria-label={`Remove ${t}`}
                  className="text-zinc-500 hover:text-white"
                >
                  <X size={11} />
                </button>
              </span>
            ))}
          </div>
        )}
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Release date">
          <input type="date" value={form.release_date} onChange={(e) => set("release_date")(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Production country">
          <CountrySelect value={form.production_country} onChange={set("production_country")} placeholder="Search countries…" />
        </Field>
        <Field label="Producer">
          <input value={form.producer} onChange={(e) => set("producer")(e.target.value)} maxLength={191} className={inputClass} />
        </Field>
        <Field label="Production company">
          <input value={form.production_company} onChange={(e) => set("production_company")(e.target.value)} maxLength={191} className={inputClass} />
        </Field>
      </div>

      <Field label="Audio languages" hint="Every language the title can be played in.">
        <Chips options={languages} value={form.audio_languages} onChange={set("audio_languages")} />
      </Field>
      <Field label="Subtitle languages">
        <Chips options={languages} value={form.subtitle_languages} onChange={set("subtitle_languages")} />
      </Field>
      <Field label="Content advisories" hint="Shown to viewers next to the age rating.">
        <Chips options={advisories} value={form.content_advisories} onChange={set("content_advisories")} />
      </Field>

      {error && <p className="text-sm text-red-400">{error}</p>}
      <div className="flex items-center gap-3 pt-1">
        <button
          onClick={save}
          disabled={saving || !options}
          className="rounded-full bg-red-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-red-500 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save professional details"}
        </button>
        {savedAt && <span className="text-xs text-zinc-500">Saved {savedAt.toLocaleTimeString()}</span>}
      </div>
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs text-zinc-400">{label}</label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-zinc-600">{hint}</p>}
    </div>
  );
}
