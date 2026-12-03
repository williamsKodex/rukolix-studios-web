"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AtSign, Check, ImagePlus, LoaderCircle, X } from "lucide-react";
import { checkSlug, saveBrand } from "@/lib/api/partnerOnboarding";
import CountrySelect, { countryName, flagOf } from "./CountrySelect";
import { Card, Chips, Field, GhostButton, PrimaryButton, UploadProgress, firstErrors, inputCls } from "./ui";

const toSlug = (s) =>
  (s || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 30);

/** Remembers unsaved brand edits on this browser, in case the tab closes. */
const LOCAL_KEY = "rukolix.onboarding.brand";

export default function BrandStep({ state, onState, onContinue, onSkip }) {
  const opts = state.options;
  const [form, setForm] = useState(() => {
    const saved = typeof window !== "undefined" ? JSON.parse(window.localStorage.getItem(LOCAL_KEY) || "null") : null;
    const b = state.brand;
    return {
      name: b.name || "",
      slug: b.slug || "",
      categories: b.categories || [],
      languages: b.languages || [],
      country: b.country || "NG",
      bio: b.bio || "",
      ...(b.completed ? {} : saved || {}),
    };
  });
  const [slugTouched, setSlugTouched] = useState(!!state.brand.slug);
  const [avatar, setAvatar] = useState(null);
  const [banner, setBanner] = useState(null);
  const [slugCheck, setSlugCheck] = useState(null); // {slug, valid, available} | "checking"
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(null);
  const [progress, setProgress] = useState(null);
  const abortRef = useRef(null);

  const set = (patch) =>
    setForm((f) => {
      const next = { ...f, ...patch };
      if ("name" in patch && !slugTouched) next.slug = toSlug(patch.name);
      try {
        window.localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });

  // Live username availability.
  useEffect(() => {
    if (!form.slug || form.slug === state.brand.slug) return;
    let cancelled = false;
    const id = setTimeout(() => {
      checkSlug(form.slug)
        .then((res) => !cancelled && setSlugCheck(res.data))
        .catch(() => {});
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [form.slug, state.brand.slug]);

  const avatarUrl = useMemo(() => (avatar ? URL.createObjectURL(avatar) : state.brand.avatar_url), [avatar, state.brand.avatar_url]);
  const bannerUrl = useMemo(() => (banner ? URL.createObjectURL(banner) : state.brand.banner_url), [banner, state.brand.banner_url]);

  const save = async (then) => {
    setBusy(then);
    setErrors({});
    const controller = new AbortController();
    abortRef.current = controller;
    if (avatar || banner) setProgress({ loaded: 0, total: 1, percent: 0 });
    try {
      const res = await saveBrand({ ...form, avatar, banner }, { onProgress: setProgress, signal: controller.signal });
      window.localStorage.removeItem(LOCAL_KEY);
      onState(res.data);
      then === "continue" ? onContinue() : onSkip();
    } catch (err) {
      const fe = firstErrors(err);
      setErrors(Object.keys(fe).length ? fe : { _: err.message });
    } finally {
      setBusy(null);
      setProgress(null);
      abortRef.current = null;
    }
  };

  const slugStatus =
    form.slug && form.slug !== state.brand.slug && slugCheck?.slug === form.slug
      ? slugCheck.available
        ? "ok"
        : slugCheck.valid
          ? "taken"
          : "invalid"
      : null;
  const isDistributor = state.partner_type === "distributor";

  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight">Set up your {isDistributor ? "studio" : "channel"}</h2>
      <p className="mt-1.5 text-sm text-zinc-400">This is how viewers will see you on Rukolix. You can change it later.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={isDistributor ? "Studio name" : "Channel name"} error={errors.name}>
              <input className={inputCls} value={form.name} maxLength={100} onChange={(e) => set({ name: e.target.value })} placeholder={isDistributor ? "e.g. Kanu Pictures" : "e.g. Ada Films"} />
            </Field>
            <Field
              label="Username"
              error={errors.slug || (slugStatus === "taken" ? "That username is taken." : slugStatus === "invalid" ? "3–30 lowercase letters, numbers or underscores." : null)}
              hint={slugStatus === "ok" ? "Available" : "Your unique handle on Rukolix"}
            >
              <div className="relative">
                <AtSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  className={`${inputCls} pl-8 pr-8`}
                  value={form.slug}
                  maxLength={30}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") });
                  }}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2">
                  {slugStatus === "ok" ? <Check size={15} className="text-emerald-400" /> : slugStatus ? <X size={15} className="text-red-400" /> : null}
                </span>
              </div>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <ImagePick label="Profile picture" hint="Square, at least 400×400" file={avatar} onPick={setAvatar} error={errors.avatar} />
            <ImagePick label="Cover / banner" hint="Wide, about 1600×400" file={banner} onPick={setBanner} error={errors.banner} />
          </div>

          <Field label="Content categories" hint={`${form.categories.length}/3 selected`} error={errors.categories}>
            <Chips options={opts.content_categories} value={form.categories} onChange={(categories) => set({ categories })} max={3} />
          </Field>

          <Field label="Languages" error={errors.languages}>
            <Chips options={opts.languages} value={form.languages} onChange={(languages) => set({ languages })} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Country" error={errors.country}>
              <CountrySelect value={form.country} invalid={!!errors.country} onChange={(country) => set({ country })} />
            </Field>
          </div>

          <Field label="Short bio" hint={`${form.bio.length}/500`} error={errors.bio}>
            <textarea className={`${inputCls} min-h-[90px]`} maxLength={500} value={form.bio} onChange={(e) => set({ bio: e.target.value })} placeholder="What do you make, and who is it for?" />
          </Field>

          {errors._ && <p className="text-sm text-red-400">{errors._}</p>}
        </Card>

        <div className="lg:sticky lg:top-24 self-start">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Preview</p>
          <ChannelPreview form={form} avatarUrl={avatarUrl} bannerUrl={bannerUrl} opts={opts} isDistributor={isDistributor} />
          <p className="mt-2 text-[11px] text-zinc-600">An approximation of your public page. Your page shows only published titles.</p>
        </div>
      </div>

      <div className="mt-8">
        <UploadProgress progress={progress} label="Uploading images" onCancel={() => abortRef.current?.abort()} />
      </div>
      <div className="mt-3 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <GhostButton onClick={() => save("skip")} disabled={!!busy}>
          {busy === "skip" && <LoaderCircle size={15} className="animate-spin" />}
          Skip for now and enter Studio
        </GhostButton>
        <PrimaryButton onClick={() => save("continue")} busy={busy === "continue"} disabled={!!busy}>
          Continue to verification
        </PrimaryButton>
      </div>
    </div>
  );
}

function ImagePick({ label, hint, file, onPick, error }) {
  return (
    <Field label={label} hint={hint} error={error}>
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/10 px-3.5 py-3 hover:border-white/25">
        <ImagePlus size={17} className="text-zinc-500" />
        <span className="truncate text-sm text-zinc-300">{file ? file.name : "Choose image"}</span>
        <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && onPick(e.target.files[0])} />
      </label>
    </Field>
  );
}

function ChannelPreview({ form, avatarUrl, bannerUrl, opts, isDistributor }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0B14]">
      <div className="relative h-28 bg-gradient-to-br from-[#E50914]/40 via-[#1a0d10] to-[#E8B33D]/30">
        {/* eslint-disable-next-line @next/next/no-img-element -- local object URL / CDN preview */}
        {bannerUrl && <img src={bannerUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      </div>
      <div className="px-4 pb-4">
        <div className="-mt-9 h-[72px] w-[72px] overflow-hidden rounded-full border-4 border-[#0B0B14] bg-zinc-800">
          {/* eslint-disable-next-line @next/next/no-img-element -- local object URL / CDN preview */}
          {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : (
            <span className="grid h-full w-full place-items-center text-2xl font-bold text-zinc-500">{(form.name || "?").slice(0, 1).toUpperCase()}</span>
          )}
        </div>
        <p className="mt-2 text-lg font-semibold text-white">{form.name || (isDistributor ? "Your studio" : "Your channel")}</p>
        <p className="text-xs text-zinc-500">
          @{form.slug || "username"} · {flagOf(form.country)} {countryName(form.country)}
        </p>
        {form.bio && <p className="mt-2 line-clamp-3 text-sm text-zinc-300">{form.bio}</p>}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {form.categories.map((c) => (
            <span key={c} className="rounded-full bg-[#E8B33D]/15 px-2 py-0.5 text-[10px] font-semibold text-[#f3cf7a]">
              {opts.content_categories[c]}
            </span>
          ))}
          {form.languages.slice(0, 3).map((l) => (
            <span key={l} className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] text-zinc-400">
              {opts.languages[l]}
            </span>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="aspect-[2/3] rounded-lg bg-white/[0.04]" />
          ))}
        </div>
      </div>
    </div>
  );
}
