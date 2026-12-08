"use client";

import { useEffect, useMemo, useState } from "react";
import { Sparkles, Wand2, Image as ImageIcon, Type, Download, Star, Trash2, RotateCcw, Send, X, Loader2, Film, AlertTriangle, Coins, ArrowUp, ArrowDown, Layers, Check } from "lucide-react";
import {
  getAiVideoOptions,
  getAiVideos,
  createAiVideo,
  enhanceVideoPrompt,
  favoriteAiVideo,
  deleteAiVideo,
  publishAiVideo,
  collectAiVideos,
} from "@/lib/api/studioTools";
import { MATURITY_RATINGS } from "@/lib/constants/contentOptions";
import { useAuth } from "@/context/AuthContext";
import VideoCreditsModal from "@/Components/studio/ai/VideoCredits";
import { PageHeader, Card, ErrorBox, Notice, Empty, Button, Field, inputClass, Badge, Pager, formatDateTime, formatBytes, errorMessage } from "@/Components/studio/operations/ui";

/*
 * AI video workspace (Studios Phase 8): text-to-video and image-to-video with
 * Kling, Google, Seedance, Wan and other models, a shared gallery, and "send to Rukolix" as a draft
 * reel that the partner submits for review like any other title. Videos cost
 * credits per second (by model and quality); credits are bought with the
 * Studio wallet.
 */

const STATUS = {
  queued: { tone: "zinc", label: "Queued" },
  processing: { tone: "blue", label: "Generating" },
  downloading: { tone: "blue", label: "Saving" },
  succeeded: { tone: "green", label: "Ready" },
  failed: { tone: "red", label: "Failed" },
};

const ASPECT_SHAPES = { "16:9": "h-3 w-5", "9:16": "h-5 w-3", "1:1": "h-4 w-4" };

/** Credits a video costs: the same rule as the backend (AiVideoCredits::cost). */
function creditCost(model, duration, quality) {
  if (!model || !duration) return 0;
  const c = model.credits || {};
  const byQuality = quality ? c.by_quality?.[quality] : undefined;
  const rate = byQuality ?? c.per_second ?? 1;
  return Math.ceil(duration * rate);
}

/** The nearest length a model supports (the backend adapts compared models the same way). */
function nearest(value, list) {
  return [...list].sort((a, b) => Math.abs(a - value) - Math.abs(b - value) || a - b)[0];
}

/** "45s", "1 min", "1 min 30s": a video length for the Length picker. */
function lengthLabel(seconds) {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? `${m} min ${s}s` : `${m} min`;
}

/** The clips a long video is made of: the same rule as the backend (LongAiVideo::split). */
function splitClips(total, durations) {
  const best = { 0: [] };
  for (let t = 1; t <= total; t++) {
    for (const d of durations) {
      if (d <= t && best[t - d] && (!best[t] || best[t - d].length + 1 < best[t].length)) best[t] = [...best[t - d], d];
    }
  }
  return (best[total] || []).sort((a, b) => b - a);
}

/** Lengths a model offers here: longer ones need fal.ai (taking frames and joining clips). */
function modelLengths(model, longAvailable) {
  if (!model) return [];
  const all = model.lengths || model.durations;
  return longAvailable ? all : all.filter((d) => model.durations.includes(d));
}

function rateLabel(model) {
  const c = model.credits || {};
  if (c.by_quality) {
    const v = Object.values(c.by_quality);
    return `${Math.min(...v)}–${Math.max(...v)} credits/s`;
  }
  return `${c.per_second ?? 1} credits/s`;
}

function Choice({ options, value, onChange, render }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          type="button"
          key={o}
          onClick={() => onChange(o)}
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${value === o ? "border-red-600 bg-red-600/10 text-zinc-100" : "border-[#303030] text-zinc-400 hover:border-zinc-500"}`}
        >
          {render ? render(o) : o}
        </button>
      ))}
    </div>
  );
}

function CreatePanel({ options, preset, onCreated, onBuy }) {
  const providers = options.providers;
  const firstReady = providers.find((p) => p.configured) || providers[0];
  const [form, setForm] = useState(() => ({
    provider: firstReady?.key || "",
    model: firstReady?.models[0]?.key || "",
    mode: "text",
    prompt: "",
    negative_prompt: "",
    style: "",
    aspect_ratio: "",
    duration: "",
    resolution: "",
    quality: "",
    seed: "",
  }));
  const [image, setImage] = useState(null);
  const [advanced, setAdvanced] = useState(false);
  const [busy, setBusy] = useState(false);
  const [helping, setHelping] = useState(false);
  const [tips, setTips] = useState([]);
  const [error, setError] = useState(null);
  const [presetId, setPresetId] = useState(null);
  // Studios Phase 9: extra models to make the same video with ("provider|model").
  const [compare, setCompare] = useState([]);

  // "Reuse settings" from the gallery fills the form (adjusting state while rendering, not in an effect).
  if (preset && preset.id !== presetId) {
    setPresetId(preset.id);
    setForm({
      provider: preset.provider,
      model: preset.model,
      mode: preset.mode,
      prompt: preset.params?.user_prompt || preset.prompt,
      negative_prompt: preset.negative_prompt || "",
      style: preset.params?.style || "",
      aspect_ratio: preset.params?.aspect_ratio || "",
      duration: preset.params?.duration || "",
      resolution: preset.params?.resolution || "",
      quality: preset.params?.quality || "",
      seed: preset.params?.seed ?? "",
    });
    setImage(null);
  }

  const provider = providers.find((p) => p.key === form.provider);
  const model = provider?.models.find((m) => m.key === form.model) || provider?.models[0];
  const pick = (value, list) => (list?.includes(value) ? value : list?.[0] ?? "");
  const mode = pick(form.mode, model?.modes);
  const aspect = pick(form.aspect_ratio, model?.aspect_ratios);
  const lengths = modelLengths(model, options.long_available);
  const duration = pick(Number(form.duration) || "", lengths);
  const clips = model && duration && !model.durations.includes(duration) ? splitClips(duration, model.durations) : [];
  const resolution = pick(form.resolution, model?.resolutions);
  const quality = pick(form.quality, model?.qualities);
  const available = options.usage.available;
  const maxCompare = options.limits.max_compare || 1;
  // Every other ready model that can do this mode, for "compare models".
  const compareChoices = providers
    .filter((p) => p.configured)
    .flatMap((p) => p.models.filter((m) => m.modes.includes(mode) && !(p.key === provider?.key && m.key === model?.key)).map((m) => ({ id: `${p.key}|${m.key}`, provider: p, model: m })));
  const extras = compareChoices.filter((c) => compare.includes(c.id));
  const extraCost = extras.reduce((sum, c) => {
    const ls = modelLengths(c.model, options.long_available);
    const d = ls.includes(duration) ? duration : nearest(Number(duration) || ls[0], ls);
    const q = c.model.qualities.includes(quality) ? quality : c.model.qualities[0];
    return sum + creditCost(c.model, d, q);
  }, 0);
  const cost = creditCost(model, duration, quality) + extraCost;
  const toggleCompare = (id) => setCompare((list) => (list.includes(id) ? list.filter((x) => x !== id) : list.length < maxCompare - 1 ? [...list, id] : list));
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const preview = useMemo(() => (image ? URL.createObjectURL(image) : null), [image]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const improve = async () => {
    setHelping(true);
    setError(null);
    try {
      const res = await enhanceVideoPrompt({ prompt: form.prompt, provider: form.provider, mode });
      if (res.data.refused) {
        setError(`The assistant can't help with this idea: ${res.data.refused}`);
      } else {
        setForm((f) => ({ ...f, prompt: res.data.prompt || f.prompt, negative_prompt: f.negative_prompt || res.data.negative_prompt || "" }));
        setTips(res.data.tips || []);
        if (res.data.negative_prompt) setAdvanced(true);
      }
    } catch (err) {
      setError(errorMessage(err, "Couldn't improve the prompt."));
    }
    setHelping(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData();
    const values = { provider: form.provider, model: model.key, mode, prompt: form.prompt, negative_prompt: form.negative_prompt, style: form.style, aspect_ratio: aspect, duration, resolution, quality, seed: form.seed };
    Object.entries(values).forEach(([k, v]) => v !== "" && v !== null && v !== undefined && fd.append(k, v));
    if (mode === "image" && image) fd.append("image", image);
    extras.forEach((c, i) => {
      fd.append(`also[${i}][provider]`, c.provider.key);
      fd.append(`also[${i}][model]`, c.model.key);
    });
    try {
      await createAiVideo(fd);
      setTips([]);
      setCompare([]);
      onCreated();
    } catch (err) {
      setError(errorMessage(err, "Couldn't start the video."));
    }
    setBusy(false);
  };

  if (!provider) return <Empty>No video model is available.</Empty>;

  return (
    <Card className="p-5">
      <form onSubmit={submit} className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {providers.map((p) => (
            <button
              type="button"
              key={p.key}
              onClick={() => setForm((f) => ({ ...f, provider: p.key, model: p.models[0]?.key || "" }))}
              className={`min-w-[9rem] flex-1 rounded-lg border px-3 py-2 text-left text-sm ${form.provider === p.key ? "border-red-600 bg-red-600/10" : "border-[#303030] hover:border-zinc-500"}`}
            >
              <div className="font-semibold">{p.label}</div>
              <div className="text-[11px] text-zinc-500">{p.configured ? `${p.models.length} model${p.models.length > 1 ? "s" : ""}` : "Not set up yet"}</div>
            </button>
          ))}
        </div>
        {!provider.configured && <ErrorBox>{provider.label} isn&apos;t set up on Rukolix yet. Choose another provider or ask Rukolix support.</ErrorBox>}

        <Field label="Model">
          <select className={inputClass} value={model?.key} onChange={(e) => set("model")(e.target.value)}>
            {provider.models.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
                {m.audio ? " · with sound" : ""} · {rateLabel(m)}
              </option>
            ))}
          </select>
        </Field>

        {maxCompare > 1 && compareChoices.length > 0 && (
          <details className="rounded-lg border border-[#303030] px-3 py-2" open={compare.length > 0}>
            <summary className="cursor-pointer text-xs font-medium text-zinc-400">
              Compare models{extras.length > 0 ? ` · ${extras.length + 1} videos` : ""}: make the same video with up to {maxCompare - 1} more
            </summary>
            <p className="mt-2 text-[11px] text-zinc-500">Each model makes its own video and is charged separately. A model that doesn&apos;t support a setting uses the nearest one it does.</p>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {compareChoices.map((c) => {
                const on = compare.includes(c.id);
                const full = !on && compare.length >= maxCompare - 1;
                return (
                  <label key={c.id} className={`flex items-center gap-2 rounded-md px-2 py-1 text-xs ${full ? "opacity-40" : "hover:bg-white/5"}`}>
                    <input type="checkbox" checked={on} disabled={full} onChange={() => toggleCompare(c.id)} className="accent-red-600" />
                    <span className="text-zinc-200">{c.model.label}</span>
                    <span className="text-zinc-500">
                      · {c.provider.label} · {rateLabel(c.model)}
                    </span>
                  </label>
                );
              })}
            </div>
          </details>
        )}

        <Choice
          options={model.modes}
          value={mode}
          onChange={set("mode")}
          render={(o) =>
            o === "text" ? (
              <>
                <Type size={13} /> Text to video
              </>
            ) : (
              <>
                <ImageIcon size={13} /> Image to video
              </>
            )
          }
        />

        {mode === "image" && (
          <Field label="Start frame" hint="JPEG, PNG or WebP up to 10 MB. The video starts from this picture.">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
              {preview && <img src={preview} alt="" className="h-16 w-16 rounded-lg object-cover" />}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="text-xs text-zinc-400" onChange={(e) => setImage(e.target.files?.[0] || null)} />
            </div>
          </Field>
        )}

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Prompt</span>
            {options.prompt_help_available && (
              <button type="button" disabled={helping || form.prompt.trim().length < 3} onClick={improve} className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 disabled:opacity-40">
                {helping ? <Loader2 size={12} className="animate-spin" /> : <Wand2 size={12} />} Improve prompt
              </button>
            )}
          </div>
          <textarea
            required
            rows={5}
            maxLength={options.limits.prompt_max}
            className={inputClass}
            placeholder={mode === "image" ? "Describe the motion: the camera slowly pushes in as the wind moves her dress…" : "A fisherman pulls in his net on Lake Volta at dawn, mist on the water, slow aerial shot…"}
            value={form.prompt}
            onChange={(e) => set("prompt")(e.target.value)}
          />
          {tips.length > 0 && (
            <ul className="list-disc space-y-0.5 pl-5 text-[11px] text-zinc-500">
              {tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-zinc-400">Style</span>
          <div className="flex flex-wrap gap-1.5">
            {options.styles.map((s) => (
              <button
                type="button"
                key={s.key}
                title={s.text}
                onClick={() => set("style")(form.style === s.key ? "" : s.key)}
                className={`rounded-full border px-3 py-1 text-[11px] ${form.style === s.key ? "border-red-600 bg-red-600/10 text-zinc-100" : "border-[#303030] text-zinc-400 hover:border-zinc-500"}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {mode === "text" || provider.key !== "kling" ? (
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-zinc-400">Aspect ratio</span>
              <Choice
                options={model.aspect_ratios}
                value={aspect}
                onChange={set("aspect_ratio")}
                render={(o) => (
                  <>
                    <span className={`inline-block rounded-sm border border-current ${ASPECT_SHAPES[o] || "h-4 w-4"}`} /> {o}
                  </>
                )}
              />
            </div>
          ) : (
            <p className="text-[11px] text-zinc-500">The video follows the shape of your start frame.</p>
          )}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-400">Length</span>
            <Choice options={lengths} value={duration} onChange={set("duration")} render={lengthLabel} />
            {clips.length > 1 ? (
              <p className="text-[11px] text-zinc-500">
                {model.label} makes up to {model.max_clip || Math.max(...model.durations)}s at a time, so this is made as {clips.length} clips ({clips.map((c) => `${c}s`).join(" + ")}), each continuing from the last frame of the one before, then joined into one video. Sent to Rukolix, each clip becomes a part in the reel&apos;s collection. It takes longer, and if a clip fails you keep the parts already made and get the rest of the credits back.
              </p>
            ) : (
              !options.long_available && <p className="text-[11px] text-zinc-500">Longer videos (up to 2 minutes) are not set up on Rukolix yet.</p>
            )}
          </div>
          {model.resolutions.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-zinc-400">Resolution</span>
              <Choice options={model.resolutions} value={resolution} onChange={set("resolution")} />
              {model.full_hd_needs_8s && <p className="text-[11px] text-zinc-500">1080p needs an 8 second video.</p>}
            </div>
          )}
          {model.qualities.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-zinc-400">Quality</span>
              <Choice options={model.qualities} value={quality} onChange={set("quality")} render={(o) => options.quality_labels[o] || o} />
            </div>
          )}
        </div>

        <button type="button" onClick={() => setAdvanced(!advanced)} className="text-xs text-zinc-400 hover:text-zinc-200">
          {advanced ? "Hide" : "Show"} advanced settings
        </button>
        {advanced && (
          <div className="space-y-3">
            {model.negative !== false ? (
              <Field label="Negative prompt" hint="Things to keep out of the video.">
                <textarea rows={2} maxLength={options.limits.negative_max} className={inputClass} placeholder="blurry, text, watermark, extra fingers" value={form.negative_prompt} onChange={(e) => set("negative_prompt")(e.target.value)} />
              </Field>
            ) : (
              <p className="text-[11px] text-zinc-500">This model has no negative prompt: say what you want in the prompt instead.</p>
            )}
            {model.seed && (
              <Field label="Seed (optional)" hint="Use the same seed and prompt to get a similar result again.">
                <input type="number" min={0} className={inputClass} value={form.seed} onChange={(e) => set("seed")(e.target.value)} />
              </Field>
            )}
          </div>
        )}

        <ErrorBox>{error}</ErrorBox>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-zinc-500">
            {cost > available ? (
              <>
                Needs {cost} credits, you have {available}.{" "}
                <button type="button" onClick={onBuy} className="text-red-400 hover:underline">
                  Buy credits
                </button>
              </>
            ) : (
              <>
                Costs {cost} credits{extras.length > 0 ? ` for ${extras.length + 1} videos` : ""} · {available} available
              </>
            )}
          </span>
          <Button type="submit" disabled={busy || !provider.configured || cost > available} className="flex items-center gap-2">
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />} {extras.length > 0 ? `Generate ${extras.length + 1}` : "Generate"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function PublishForm({ video, onDone, onCancel }) {
  const [form, setForm] = useState({ title: "", description: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await publishAiVideo(video.id, form);
      onDone(res);
    } catch (err) {
      setError(errorMessage(err, "Couldn't send the video to Rukolix."));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 border-t border-[#272727] pt-4">
      <p className="text-xs text-zinc-400">
        This creates a <strong>draft reel</strong> marked as AI-generated
        {video.long ? `, with each of its ${video.clips.filter((c) => c.status === "done").length} clips as a part in the reel's collection (Part 1, Part 2…)` : ""}. Check its details, add a poster, then submit it for review as usual.
      </p>
      <Field label="Title">
        <input required maxLength={191} className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </Field>
      <Field label="Description (optional)">
        <textarea rows={3} maxLength={5000} className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </Field>
      <ErrorBox>{error}</ErrorBox>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy} className="flex items-center gap-2">
          <Send size={14} /> Create draft reel
        </Button>
      </div>
    </form>
  );
}

function Viewer({ video, canPublish, onClose, onChanged, onReuse }) {
  const [publishing, setPublishing] = useState(false);
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);

  const remove = async () => {
    if (!window.confirm("Delete this video? The credits it used are not returned.")) return;
    try {
      await deleteAiVideo(video.id);
      onChanged();
      onClose();
    } catch (err) {
      setError(errorMessage(err, "Couldn't delete the video."));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#272727] bg-[#141414] p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Badge tone={STATUS[video.status]?.tone}>{STATUS[video.status]?.label || video.status}</Badge>
              <span className="text-xs text-zinc-500">
                {video.provider_label} · {video.model_label} · {lengthLabel(video.seconds || video.params?.duration)} · {video.params?.aspect_ratio || "from image"}
                {video.long && video.status === "processing" && video.provider_status ? ` · ${video.provider_status}` : ""}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-200" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {video.video_url || video.clips?.[0]?.video_url ? (
          <video src={video.video_url || video.clips[0].video_url} controls autoPlay loop className="max-h-[60vh] w-full rounded-xl bg-black" />
        ) : (
          <div className="flex h-48 items-center justify-center rounded-xl bg-black text-sm text-zinc-500">{video.error || "Not ready yet."}</div>
        )}
        {video.long && (
          <div className="mt-3 space-y-1.5">
            <p className="text-xs font-medium text-zinc-400">
              {video.clips.length} clips{video.joined ? ", joined into the video above" : ""}
              {video.chain === "prompt" ? " · this model can't start from a frame, so each clip follows the prompt" : ""}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {video.clips.map((c) =>
                c.download_url ? (
                  <a key={c.number} href={c.download_url} className="rounded-lg border border-[#303030] px-2.5 py-1 text-[11px] text-zinc-300 hover:border-zinc-500">
                    Part {c.number} · {c.seconds}s <Download size={11} className="inline" />
                  </a>
                ) : (
                  <span key={c.number} className="rounded-lg border border-[#272727] px-2.5 py-1 text-[11px] text-zinc-600">
                    Part {c.number} · {c.status === "skipped" ? "not made" : c.status === "processing" ? "making…" : "waiting"}
                  </span>
                ),
              )}
            </div>
            {video.status === "succeeded" && video.error && <p className="text-[11px] text-amber-400">{video.error}</p>}
          </div>
        )}
        <p className="mt-3 whitespace-pre-wrap text-sm text-zinc-300">{video.params?.user_prompt || video.prompt}</p>
        {video.negative_prompt && <p className="mt-1 text-xs text-zinc-500">Avoid: {video.negative_prompt}</p>}
        <p className="mt-2 text-[11px] text-zinc-500">
          {video.created_by ? `${video.created_by} · ` : ""}
          {formatDateTime(video.created_at)}
          {video.video_size ? ` · ${formatBytes(video.video_size)}` : ""}
          {video.params?.seed !== undefined ? ` · seed ${video.params.seed}` : ""}
        </p>

        <Notice>{notice}</Notice>
        <ErrorBox>{error}</ErrorBox>
        <div className="mt-4 flex flex-wrap gap-2">
          {video.download_url && (
            <a href={video.download_url} className="flex items-center gap-1.5 rounded-full bg-[#272727] px-4 py-1.5 text-sm text-zinc-200 hover:bg-[#383838]">
              <Download size={14} /> Download
            </a>
          )}
          <Button variant="secondary" className="flex items-center gap-1.5" onClick={() => onReuse(video)}>
            <RotateCcw size={14} /> Reuse settings
          </Button>
          {video.status === "succeeded" && canPublish && !video.reel_id && !publishing && (
            <Button className="flex items-center gap-1.5" onClick={() => setPublishing(true)}>
              <Send size={14} /> Send to Rukolix
            </Button>
          )}
          {video.reel_id && (
            <a href={`/studio/content/details?type=reel&id=${video.reel_id}`} className="flex items-center gap-1.5 rounded-full bg-emerald-950/60 px-4 py-1.5 text-sm text-emerald-300">
              <Film size={14} /> Open the draft reel
            </a>
          )}
          {!["queued", "processing", "downloading"].includes(video.status) && (
            <Button variant="danger" className="ml-auto flex items-center gap-1.5" onClick={remove}>
              <Trash2 size={14} /> Delete
            </Button>
          )}
        </div>
        {publishing && (
          <div className="mt-4">
            <PublishForm
              video={video}
              onCancel={() => setPublishing(false)}
              onDone={(res) => {
                setPublishing(false);
                setNotice(res.warning || `Draft reel "${res.reel.title}" created. The video is being processed; open it to add a poster and submit it for review.`);
                onChanged();
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

/** Can this video go into a reel collection? Finished, with one playable file. */
const collectable = (v) => v.status === "succeeded" && !!v.video_url;

function Tile({ video, onOpen, onFavorite, picking, pickedAt }) {
  const active = ["queued", "processing", "downloading"].includes(video.status);
  const pickable = picking && collectable(video);
  const shape = video.params?.aspect_ratio === "9:16" ? "aspect-[9/16]" : video.params?.aspect_ratio === "1:1" ? "aspect-square" : "aspect-video";

  return (
    <div className={`group overflow-hidden rounded-xl border bg-[#181818] ${pickedAt ? "border-red-600" : "border-[#272727]"} ${picking && !pickable ? "opacity-40" : ""}`}>
      <button onClick={() => (picking ? pickable && onOpen(video) : onOpen(video))} disabled={picking && !pickable} className={`relative block w-full bg-black ${shape} max-h-80`}>
        {picking && pickable && (
          <span className={`absolute bottom-2 left-2 z-10 flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-bold ${pickedAt ? "bg-red-600 text-white" : "border border-white/60 bg-black/60 text-transparent"}`}>
            {pickedAt || <Check size={12} />}
          </span>
        )}
        {video.video_url || video.clips?.[0]?.video_url ? (
          <video src={video.video_url || video.clips[0].video_url} muted loop playsInline preload="metadata" className="h-full w-full object-cover" onMouseEnter={(e) => e.currentTarget.play().catch(() => {})} onMouseLeave={(e) => e.currentTarget.pause()} />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-xs text-zinc-500">
            {active ? <Loader2 className="animate-spin text-red-500" size={22} /> : <AlertTriangle className="text-red-400" size={20} />}
            {active ? STATUS[video.status].label + "…" : "Failed"}
            {active && video.long && video.provider_status && <span className="text-[10px] text-zinc-600">{video.provider_status}</span>}
          </div>
        )}
        {video.long && <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-zinc-200">{video.clips.length} clips</span>}
        {video.reel_id && <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">On Rukolix</span>}
      </button>
      <div className="flex items-start gap-2 p-3">
        <p className="line-clamp-2 flex-1 text-xs text-zinc-300">{video.params?.user_prompt || video.prompt}</p>
        <button onClick={() => onFavorite(video)} aria-label="Favourite" className={video.favorite ? "text-amber-400" : "text-zinc-600 hover:text-zinc-300"}>
          <Star size={15} fill={video.favorite ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="flex items-center justify-between px-3 pb-3 text-[11px] text-zinc-500">
        <span>
          {video.provider_label} · {lengthLabel(video.seconds || video.params?.duration || 0)}
        </span>
        <span>{formatDateTime(video.created_at)}</span>
      </div>
    </div>
  );
}

/**
 * Organise videos picked from the gallery into a reel collection: a draft
 * reel whose collection holds them as Part 1, Part 2… in the order shown --
 * the same shape as a reel uploaded with its collection. The partner adds a
 * poster and submits it for review as usual.
 */
function CollectionForm({ videos, onMove, onRemove, onDone, onCancel }) {
  const [form, setForm] = useState({ title: "", description: "", maturity_rating: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const body = { ...form, generation_ids: videos.map((v) => v.id) };
      if (!body.maturity_rating) delete body.maturity_rating;
      onDone(await collectAiVideos(body));
    } catch (err) {
      setError(errorMessage(err, "Couldn't create the reel collection."));
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onCancel}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-[#272727] bg-[#141414] p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">New reel collection</h3>
          <button type="button" onClick={onCancel} aria-label="Close" className="text-zinc-500 hover:text-zinc-200">
            <X size={18} />
          </button>
        </div>
        <p className="text-xs text-zinc-400">
          This creates a <strong>draft reel</strong> marked as AI-generated, with these videos as Part 1, Part 2… in its collection. The first one is also the reel&apos;s own video. Check its details, add a poster, then submit it for review.
        </p>
        <ol className="space-y-1.5">
          {videos.map((v, i) => (
            <li key={v.id} className="flex items-center gap-2 rounded-lg border border-[#272727] bg-[#181818] p-2">
              <span className="w-14 shrink-0 text-xs font-semibold text-zinc-300">Part {i + 1}</span>
              <span className="flex-1 truncate text-xs text-zinc-400">{v.params?.user_prompt || v.prompt}</span>
              <span className="text-[11px] text-zinc-500">{lengthLabel(v.seconds || v.params?.duration || 0)}</span>
              <button type="button" disabled={i === 0} onClick={() => onMove(i, -1)} aria-label="Move up" className="text-zinc-500 hover:text-zinc-200 disabled:opacity-30">
                <ArrowUp size={14} />
              </button>
              <button type="button" disabled={i === videos.length - 1} onClick={() => onMove(i, 1)} aria-label="Move down" className="text-zinc-500 hover:text-zinc-200 disabled:opacity-30">
                <ArrowDown size={14} />
              </button>
              <button type="button" onClick={() => onRemove(v)} aria-label="Remove" className="text-zinc-500 hover:text-red-400">
                <X size={14} />
              </button>
            </li>
          ))}
        </ol>
        <Field label="Title">
          <input required maxLength={191} className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </Field>
        <Field label="Description (optional)">
          <textarea rows={3} maxLength={5000} className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>
        <Field label="Maturity rating (optional)">
          <select className={inputClass} value={form.maturity_rating} onChange={(e) => setForm({ ...form, maturity_rating: e.target.value })}>
            <option value="">Set it later</option>
            {MATURITY_RATINGS.map((g) => (
              <optgroup key={g.group} label={g.group}>
                {g.options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
        <ErrorBox>{error}</ErrorBox>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={busy || !videos.length || !form.title.trim()} className="flex items-center gap-2">
            <Layers size={14} /> Create reel collection
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function AiVideoPage() {
  const { can } = useAuth();
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [tick, setTick] = useState(0);
  const [opts, setOpts] = useState({ v: -1 });
  const [list, setList] = useState({ key: "" });
  const [open, setOpen] = useState(null);
  const [preset, setPreset] = useState(null);
  const [buying, setBuying] = useState(false);
  // Picking videos for a reel collection: the picked videos, in order.
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState([]);
  const [collecting, setCollecting] = useState(false);
  const [collectNotice, setCollectNotice] = useState(null);
  const key = `${filter}:${page}:${version}:${tick}`;
  const togglePick = (v) => setPicked((list) => (list.some((x) => x.id === v.id) ? list.filter((x) => x.id !== v.id) : [...list, v]));
  const movePick = (i, d) =>
    setPicked((list) => {
      const next = [...list];
      [next[i], next[i + d]] = [next[i + d], next[i]];
      return next;
    });
  const stopPicking = () => {
    setPicking(false);
    setPicked([]);
    setCollecting(false);
  };

  useEffect(() => {
    let cancelled = false;
    getAiVideoOptions()
      .then((res) => !cancelled && setOpts({ v: version, d: res.data }))
      .catch((err) => !cancelled && setOpts({ v: version, error: errorMessage(err, "Couldn't load the AI video workspace.") }));
    return () => {
      cancelled = true;
    };
  }, [version]);

  useEffect(() => {
    let cancelled = false;
    getAiVideos({ page, ...(filter === "favorites" ? { favorites: 1 } : filter ? { status: filter } : {}) })
      .then((res) => !cancelled && setList({ key, items: res.data, meta: res.meta }))
      .catch((err) => !cancelled && setList({ key, error: errorMessage(err, "Couldn't load your videos.") }));
    return () => {
      cancelled = true;
    };
  }, [filter, page, key]);

  // While videos are being made, check again every 10 seconds.
  const active = list.meta?.active || 0;
  useEffect(() => {
    if (!active) return undefined;
    const t = setInterval(() => setTick((n) => n + 1), 10000);
    return () => clearInterval(t);
  }, [active]);

  const usage = list.meta?.usage || opts.d?.usage;
  const options = opts.d ? { ...opts.d, usage: usage || opts.d.usage } : null;
  const current = open ? list.items?.find((v) => v.id === open.id) || open : null;

  const favorite = async (v) => {
    await favoriteAiVideo(v.id, !v.favorite).catch(() => {});
    setVersion((n) => n + 1);
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 text-zinc-100">
      <PageHeader title="AI video" subtitle="Create short videos with Kling, Google, Seedance, Wan and more, then send them to Rukolix as draft reels">
        {usage && (
          <button
            type="button"
            onClick={() => setBuying(true)}
            className="flex items-center gap-3 rounded-xl border border-[#303030] bg-[#181818] px-4 py-2 text-left hover:border-zinc-500"
          >
            <Coins size={18} className="text-amber-400" />
            <span>
              <span className="block text-sm font-semibold">{usage.available.toLocaleString()} credits</span>
              <span className="block text-[11px] text-zinc-500">
                {usage.monthly_free > 0 ? `${usage.free_remaining} free this month · ` : ""}
                {usage.balance} bought
              </span>
            </span>
            <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-medium text-white">Buy credits</span>
          </button>
        )}
        <a href="/studio/ai-video/script" className="flex items-center gap-2 rounded-xl border border-[#272727] bg-[#181818] px-3 py-2 text-sm font-medium text-zinc-200 hover:border-zinc-500">
          <Film size={16} className="text-red-500" /> Script to video
        </a>
      </PageHeader>

      <ErrorBox>{opts.error}</ErrorBox>
      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <div className="space-y-3">
          {options ? (
            <CreatePanel
              options={options}
              preset={preset}
              onBuy={() => setBuying(true)}
              onCreated={() => {
                setFilter("");
                setPage(1);
                setVersion((n) => n + 1);
              }}
            />
          ) : (
            !opts.error && <Card className="h-96 animate-pulse" />
          )}
          <p className="px-1 text-[11px] leading-relaxed text-zinc-500">
            Videos are made by the provider you choose and may take a few minutes. Don&apos;t use real people&apos;s likeness or copyrighted characters without permission. Everything sent to Rukolix is reviewed before it is published.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {[
              ["", "All"],
              ["active", "In progress"],
              ["succeeded", "Ready"],
              ["favorites", "Favourites"],
              ["failed", "Failed"],
            ].map(([v, label]) => (
              <button
                key={v}
                onClick={() => {
                  setFilter(v);
                  setPage(1);
                }}
                className={`rounded-full px-3 py-1 text-xs ${filter === v ? "bg-zinc-100 text-zinc-900" : "bg-[#272727] text-zinc-300 hover:bg-[#383838]"}`}
              >
                {label}
              </button>
            ))}
            {opts.d?.can_publish && can("content.upload") && !picking && (
              <button onClick={() => { setPicking(true); setCollectNotice(null); }} className="ml-auto flex items-center gap-1.5 rounded-full bg-[#272727] px-3 py-1 text-xs text-zinc-200 hover:bg-[#383838]">
                <Layers size={13} /> Make a reel collection
              </button>
            )}
          </div>
          {picking && (
            <div className="sticky top-2 z-20 flex flex-wrap items-center gap-3 rounded-xl border border-red-900/60 bg-[#1a1111] px-4 py-2.5 text-xs">
              <span className="flex-1 text-zinc-300">
                {picked.length ? `${picked.length} selected — they'll be Part 1, 2… in the order you pick them.` : "Pick finished videos in the order they should play."}
              </span>
              <Button variant="ghost" onClick={stopPicking}>
                Cancel
              </Button>
              <Button disabled={!picked.length} className="flex items-center gap-1.5" onClick={() => setCollecting(true)}>
                <Layers size={13} /> Next
              </Button>
            </div>
          )}
          <Notice>{collectNotice}</Notice>
          <ErrorBox>{list.error}</ErrorBox>
          {list.items && list.items.length === 0 && <Empty>No videos yet. Describe your first shot on the left.</Empty>}
          {list.items && list.items.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {list.items.map((v) => (
                <Tile
                  key={v.id}
                  video={v}
                  onOpen={picking ? togglePick : setOpen}
                  onFavorite={favorite}
                  picking={picking}
                  pickedAt={picking ? picked.findIndex((x) => x.id === v.id) + 1 : 0}
                />
              ))}
            </div>
          )}
          <Pager meta={list.meta} onPage={setPage} />
        </div>
      </div>

      {collecting && (
        <CollectionForm
          videos={picked}
          onMove={movePick}
          onRemove={(v) => setPicked((list) => list.filter((x) => x.id !== v.id))}
          onCancel={() => setCollecting(false)}
          onDone={(res) => {
            stopPicking();
            setVersion((n) => n + 1);
            setCollectNotice(
              <span>
                {res.warning || "Draft reel collection created. The videos are being processed."}{" "}
                <a className="underline" href={`/studio/content/details?type=reel&id=${res.reel.id}`}>
                  Open it to add a poster and submit it
                </a>
              </span>
            );
          }}
        />
      )}

      {buying && <VideoCreditsModal onClose={() => setBuying(false)} onChanged={() => setVersion((n) => n + 1)} />}

      {current && (
        <Viewer
          video={current}
          canPublish={opts.d?.can_publish && can("content.upload")}
          onClose={() => setOpen(null)}
          onChanged={() => setVersion((n) => n + 1)}
          onReuse={(v) => {
            setPreset({ ...v, id: `${v.id}:${Date.now()}` });
            setOpen(null);
          }}
        />
      )}
    </div>
  );
}
