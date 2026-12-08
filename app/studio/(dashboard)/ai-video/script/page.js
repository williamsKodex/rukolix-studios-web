"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ArrowLeft, Clapperboard, Copy, FileText, Loader2, Play, Plus, RotateCcw, Send, Square, Trash2, Upload } from "lucide-react";
import {
  getAiVideoOptions,
  getScriptProjects,
  getScriptProject,
  createScriptProject,
  updateScriptProject,
  replanScriptProject,
  generateScriptProject,
  cancelScriptProject,
  publishScriptProject,
  deleteScriptProject,
  resumeScriptProject,
  duplicateScriptProject,
} from "@/lib/api/studioTools";
import { useAuth } from "@/context/AuthContext";
import { PageHeader, Card, ErrorBox, Notice, Empty, Button, Field, inputClass, Badge, formatDateTime, errorMessage } from "@/Components/studio/operations/ui";

/*
 * Script to video (Studios Phase 9). The creator pastes or uploads a script
 * (film script or novel-style story) and chooses an episode drama or a
 * standalone clip. The AI drafts a cast, episodes and scenes; the creator
 * reviews and edits them and sees the credits; then each episode is made as
 * one video whose scenes continue from each other's last frame. A drama goes
 * to Rukolix as a draft reel with Episode 1..N in its collection.
 */

const STATUS = {
  planning: { tone: "blue", label: "Drafting scenes" },
  ready: { tone: "amber", label: "Ready to review" },
  failed: { tone: "red", label: "Needs attention" },
  generating: { tone: "blue", label: "Generating" },
  done: { tone: "green", label: "Finished" },
  cancelled: { tone: "zinc", label: "Stopped" },
};

const VIDEO_STATUS = { waiting: "Waiting", queued: "Queued", processing: "Making", downloading: "Saving", succeeded: "Ready", failed: "Failed" };

function creditCost(model, seconds, quality) {
  if (!model) return 0;
  const c = model.credits || {};
  const rate = (quality ? c.by_quality?.[quality] : undefined) ?? c.per_second ?? 1;
  return Math.ceil(seconds * rate);
}

function lengthLabel(s) {
  if (s < 60) return `${s}s`;
  return s % 60 ? `${Math.floor(s / 60)} min ${s % 60}s` : `${s / 60} min`;
}

function Toggle({ options, value, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-1.5">
      {options.map(([v, label, hint]) => (
        <button
          type="button"
          key={v}
          onClick={() => onChange(v)}
          className={`rounded-lg border px-3 py-2 text-left transition-colors ${value === v ? "border-red-600 bg-red-600/10" : "border-[#303030] hover:border-zinc-500"}`}
        >
          <span className="block text-xs font-semibold text-zinc-100">{label}</span>
          <span className="block text-[11px] text-zinc-500">{hint}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* New project                                                       */
/* ---------------------------------------------------------------- */

function NewProject({ options, limits, onCreated, onCancel }) {
  const models = options.providers
    .filter((p) => p.configured)
    .flatMap((p) => p.models.filter((m) => m.modes.includes("text")).map((m) => ({ provider: p, model: m })));
  const [form, setForm] = useState({ title: "", kind: "episodes", script_type: "screenplay", script: "", choice: models[0] ? `${models[0].provider.key}|${models[0].model.key}` : "", aspect_ratio: "", resolution: "", quality: "", style: "" });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const picked = models.find((m) => `${m.provider.key}|${m.model.key}` === form.choice);
  const model = picked?.model;
  const scene = model ? Math.max(...model.durations) : 0;
  const pick = (v, list) => (list?.includes(v) ? v : list?.[0] ?? "");

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData();
    const values = {
      title: form.title,
      kind: form.kind,
      script_type: form.script_type,
      script: file ? "" : form.script,
      provider: picked?.provider.key,
      model: model?.key,
      aspect_ratio: pick(form.aspect_ratio, model?.aspect_ratios),
      resolution: pick(form.resolution, (model?.resolutions || []).filter((r) => !(model.full_hd_needs_8s && r === "1080p"))),
      quality: pick(form.quality, model?.qualities),
      style: form.style,
    };
    Object.entries(values).forEach(([k, v]) => v !== undefined && v !== "" && fd.append(k, v));
    if (file) fd.append("file", file);
    try {
      const res = await createScriptProject(fd);
      onCreated(res.data);
    } catch (err) {
      setError(errorMessage(err, "Couldn't start the project."));
      setBusy(false);
    }
  };

  if (!models.length) return <Empty>No AI video model is set up on Rukolix yet.</Empty>;

  return (
    <Card className="p-5">
      <form onSubmit={submit} className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">New script project</h2>
          <button type="button" onClick={onCancel} className="text-xs text-zinc-500 hover:text-zinc-200">
            Cancel
          </button>
        </div>
        <Field label="Title (optional)" hint="Left empty, the AI suggests one.">
          <input className={inputClass} maxLength={191} value={form.title} onChange={(e) => set("title")(e.target.value)} />
        </Field>
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-zinc-400">What are you making?</span>
          <Toggle
            value={form.kind}
            onChange={set("kind")}
            options={[
              ["episodes", "Episode drama", `Up to ${limits.max_episodes} episodes of up to ${lengthLabel(limits.max_episode_seconds)}`],
              ["standalone", "Standalone clip", `One video of up to ${lengthLabel(limits.max_episode_seconds)}`],
            ]}
          />
        </div>
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-zinc-400">What kind of script is it?</span>
          <Toggle
            value={form.script_type}
            onChange={set("script_type")}
            options={[
              ["screenplay", "Film script", "Scene headings, action and dialogue"],
              ["novel", "Novel or story", "Prose; the AI turns narration into shots"],
            ]}
          />
        </div>
        {file ? (
          <div className="flex items-center justify-between rounded-lg border border-[#303030] px-3 py-2 text-sm">
            <span className="flex items-center gap-2 text-zinc-200">
              <FileText size={15} /> {file.name}
            </span>
            <button type="button" onClick={() => setFile(null)} className="text-xs text-zinc-500 hover:text-zinc-200">
              Remove
            </button>
          </div>
        ) : (
          <Field label="Your script or story">
            <textarea
              rows={10}
              maxLength={limits.script_max}
              className={`${inputClass} font-mono text-xs`}
              placeholder={form.script_type === "novel" ? "Chapter One\n\nThe harmattan came early that year…" : "EXT. LAGOS ROAD - DAY\n\nADA weaves her okada through traffic…"}
              value={form.script}
              onChange={(e) => set("script")(e.target.value)}
            />
          </Field>
        )}
        {!file && (
          <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-400 hover:text-zinc-200">
            <Upload size={14} /> Or upload a file (.txt, .fountain, .fdx Final Draft, .docx Word or .pdf, up to {limits.file_max_kb / 1024} MB)
            <input type="file" accept=".txt,.fountain,.fdx,.docx,.pdf,.md" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </label>
        )}
        <Field label="AI video model">
          <select className={inputClass} value={form.choice} onChange={(e) => set("choice")(e.target.value)}>
            {models.map(({ provider, model: m }) => (
              <option key={`${provider.key}|${m.key}`} value={`${provider.key}|${m.key}`}>
                {provider.label} · {m.label} — {Math.max(...m.durations)}s scenes, {m.credits.per_second ?? "from " + Math.min(...Object.values(m.credits.by_quality || { a: 1 }))} credits/s
              </option>
            ))}
          </select>
        </Field>
        {model && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Shape">
              <select className={inputClass} value={pick(form.aspect_ratio, model.aspect_ratios)} onChange={(e) => set("aspect_ratio")(e.target.value)}>
                {model.aspect_ratios.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </Field>
            <Field label="Style">
              <select className={inputClass} value={form.style} onChange={(e) => set("style")(e.target.value)}>
                <option value="">None</option>
                {options.styles.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </Field>
            {model.qualities.length > 0 && (
              <Field label="Quality">
                <select className={inputClass} value={pick(form.quality, model.qualities)} onChange={(e) => set("quality")(e.target.value)}>
                  {model.qualities.map((q) => (
                    <option key={q} value={q}>
                      {options.quality_labels[q] || q}
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </div>
        )}
        <p className="text-[11px] leading-relaxed text-zinc-500">
          The AI drafts the cast, {form.kind === "episodes" ? "episodes" : "the video"} and scenes of {scene}s each (the longest {model?.label} makes at a time). Each scene continues from the last frame of the one before. You review and edit everything and see the credits before anything is generated.
          {!options.long_available && " Note: joining several scenes into one video is not set up on Rukolix yet, so only one-scene videos can be generated for now."}
        </p>
        <ErrorBox>{error}</ErrorBox>
        <Button type="submit" disabled={busy || (!file && form.script.trim().length < 20)} className="flex w-full items-center justify-center gap-2">
          {busy ? <Loader2 size={15} className="animate-spin" /> : <Clapperboard size={15} />} Draft the scenes
        </Button>
      </form>
    </Card>
  );
}

/* ---------------------------------------------------------------- */
/* Review and progress                                               */
/* ---------------------------------------------------------------- */

function SceneEditor({ scene, index, durations, first, onChange, onMove, onRemove }) {
  return (
    <div className="rounded-lg border border-[#272727] bg-[#141414] p-3">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-zinc-300">Scene {index + 1}</span>
        <input
          className="flex-1 rounded border border-transparent bg-transparent px-1 text-[11px] uppercase text-zinc-500 hover:border-[#303030] focus:border-zinc-500 focus:outline-none"
          placeholder="INT. PLACE - DAY"
          maxLength={120}
          value={scene.heading || ""}
          onChange={(e) => onChange({ ...scene, heading: e.target.value })}
        />
        <select className="rounded border border-[#303030] bg-[#181818] px-1.5 py-0.5 text-xs" value={scene.seconds} onChange={(e) => onChange({ ...scene, seconds: Number(e.target.value) })}>
          {durations.map((d) => (
            <option key={d} value={d}>
              {d}s
            </option>
          ))}
        </select>
        <button type="button" onClick={() => onMove(-1)} className="text-zinc-500 hover:text-zinc-200" aria-label="Move up">
          <ArrowUp size={14} />
        </button>
        <button type="button" onClick={() => onMove(1)} className="text-zinc-500 hover:text-zinc-200" aria-label="Move down">
          <ArrowDown size={14} />
        </button>
        <button type="button" onClick={onRemove} className="text-zinc-500 hover:text-red-400" aria-label="Remove scene">
          <Trash2 size={14} />
        </button>
      </div>
      <textarea rows={3} maxLength={2200} className={`${inputClass} text-xs`} value={scene.prompt} onChange={(e) => onChange({ ...scene, prompt: e.target.value })} />
      {!first && (
        <label className="mt-1.5 flex items-center gap-2 text-[11px] text-zinc-400">
          <input type="checkbox" checked={scene.continue !== false} onChange={(e) => onChange({ ...scene, continue: e.target.checked })} />
          Continue from the last frame of the scene before (untick for a cut to a new place or time)
        </label>
      )}
    </div>
  );
}

function Review({ project, model, quality, onSaved, onGenerate }) {
  const [draft, setDraft] = useState({ title: project.title || "", characters: project.characters, episodes: project.episodes });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const durations = model?.durations || [];
  const longest = durations.length ? Math.max(...durations) : 10;
  const episodic = project.kind === "episodes";
  const seconds = draft.episodes.reduce((s, e) => s + e.scenes.reduce((a, c) => a + Number(c.seconds), 0), 0);
  const credits = draft.episodes.reduce((s, e) => s + creditCost(model, e.scenes.reduce((a, c) => a + Number(c.seconds), 0), quality), 0);

  const setEpisode = (k, ep) => setDraft((d) => ({ ...d, episodes: d.episodes.map((e, i) => (i === k ? ep : e)) }));
  const moveScene = (k, i, dir) => {
    const scenes = [...draft.episodes[k].scenes];
    const j = i + dir;
    if (j < 0 || j >= scenes.length) return;
    [scenes[i], scenes[j]] = [scenes[j], scenes[i]];
    setEpisode(k, { ...draft.episodes[k], scenes });
  };

  const save = async (thenGenerate = false) => {
    setBusy(true);
    setError(null);
    try {
      const res = await updateScriptProject(project.id, draft);
      onSaved(res.data);
      if (thenGenerate) await onGenerate();
    } catch (err) {
      setError(errorMessage(err, "Couldn't save the changes."));
    }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <Field label="Title">
        <input className={inputClass} maxLength={191} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
      </Field>
      {project.logline && <p className="text-xs italic text-zinc-400">{project.logline}</p>}

      {draft.characters.length > 0 && (
        <details className="rounded-lg border border-[#272727] p-3">
          <summary className="cursor-pointer text-xs font-semibold text-zinc-300">Cast ({draft.characters.length}) — the look the AI repeats in every scene</summary>
          <div className="mt-2 space-y-2">
            {draft.characters.map((c, i) => (
              <div key={i} className="grid grid-cols-[120px_1fr] gap-2">
                <input className={`${inputClass} text-xs`} value={c.name} onChange={(e) => setDraft({ ...draft, characters: draft.characters.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
                <input className={`${inputClass} text-xs`} value={c.look} onChange={(e) => setDraft({ ...draft, characters: draft.characters.map((x, j) => (j === i ? { ...x, look: e.target.value } : x)) })} />
              </div>
            ))}
            <p className="text-[11px] text-zinc-500">Changing a look here does not rewrite the scene prompts below; edit those too.</p>
          </div>
        </details>
      )}

      {draft.episodes.map((ep, k) => {
        const epSeconds = ep.scenes.reduce((a, c) => a + Number(c.seconds), 0);
        return (
          <Card key={k} className="space-y-3 p-4">
            <div className="flex flex-wrap items-center gap-2">
              {episodic && <span className="text-xs font-semibold text-red-400">Episode {k + 1}</span>}
              <input className={`${inputClass} flex-1 text-sm font-semibold`} value={ep.title} maxLength={191} onChange={(e) => setEpisode(k, { ...ep, title: e.target.value })} />
              <span className={`text-[11px] ${epSeconds > 180 ? "text-red-400" : "text-zinc-500"}`}>
                {ep.scenes.length} scenes · {lengthLabel(epSeconds)} · {creditCost(model, epSeconds, quality)} credits
              </span>
              {episodic && draft.episodes.length > 1 && (
                <button type="button" className="text-zinc-500 hover:text-red-400" aria-label="Remove episode" onClick={() => setDraft((d) => ({ ...d, episodes: d.episodes.filter((_, i) => i !== k) }))}>
                  <Trash2 size={15} />
                </button>
              )}
            </div>
            {ep.summary && <p className="text-[11px] text-zinc-500">{ep.summary}</p>}
            {ep.scenes.map((s, i) => (
              <SceneEditor
                key={i}
                scene={s}
                index={i}
                first={k === 0 && i === 0}
                durations={durations}
                onChange={(next) => setEpisode(k, { ...ep, scenes: ep.scenes.map((x, j) => (j === i ? next : x)) })}
                onMove={(dir) => moveScene(k, i, dir)}
                onRemove={() => setEpisode(k, { ...ep, scenes: ep.scenes.filter((_, j) => j !== i) })}
              />
            ))}
            <button
              type="button"
              onClick={() => setEpisode(k, { ...ep, scenes: [...ep.scenes, { heading: "", prompt: "", seconds: longest, continue: true }] })}
              className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200"
            >
              <Plus size={13} /> Add scene
            </button>
          </Card>
        );
      })}
      {episodic && draft.episodes.length < 20 && (
        <button
          type="button"
          onClick={() => setDraft((d) => ({ ...d, episodes: [...d.episodes, { title: `Episode ${d.episodes.length + 1}`, summary: "", scenes: [{ heading: "", prompt: "", seconds: longest, continue: true }] }] }))}
          className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200"
        >
          <Plus size={13} /> Add episode
        </button>
      )}

      <ErrorBox>{error}</ErrorBox>
      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#272727] bg-[#141414]/95 p-3 backdrop-blur">
        <span className="text-sm">
          {draft.episodes.length} {episodic ? "episodes" : "part"} · {lengthLabel(seconds)} · <strong>{credits.toLocaleString()} credits</strong>
        </span>
        <div className="flex gap-2">
          <Button variant="secondary" disabled={busy} onClick={() => save(false)}>
            Save
          </Button>
          <Button disabled={busy} onClick={() => save(true)} className="flex items-center gap-2">
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Clapperboard size={14} />} Generate ({credits.toLocaleString()} credits)
          </Button>
        </div>
      </div>
    </div>
  );
}

function Progress({ project, canPublish, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [form, setForm] = useState({ title: project.title || "", description: project.logline || "" });
  const running = project.videos.some((v) => ["waiting", "queued", "processing", "downloading"].includes(v.status));
  const made = project.videos.filter((v) => v.status === "succeeded").length;

  const act = async (fn, okMessage) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fn();
      setNotice(res.warning || res.message || okMessage);
      onChanged(res.data);
    } catch (err) {
      setError(errorMessage(err, "That didn't work."));
    }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {project.videos.map((v) => (
          <div key={v.id} className="flex items-center gap-3 rounded-lg border border-[#272727] bg-[#141414] p-3">
            <span className="w-24 text-xs font-semibold text-zinc-300">{project.kind === "episodes" ? `Episode ${v.episode}` : "Video"}</span>
            <span className="flex-1 truncate text-xs text-zinc-400">{project.episodes[v.episode - 1]?.title}</span>
            <span className="text-[11px] text-zinc-500">{v.status === "processing" && v.progress ? v.progress : VIDEO_STATUS[v.status] || v.status}</span>
            {["queued", "processing", "downloading"].includes(v.status) && <Loader2 size={14} className="animate-spin text-red-500" />}
            {v.video_url && (
              <a href={v.video_url} target="_blank" rel="noreferrer" className="text-xs text-red-400 hover:text-red-300">
                Watch
              </a>
            )}
          </div>
        ))}
        {project.videos.some((v) => v.error && v.status !== "waiting") && (
          <ul className="space-y-1 text-[11px] text-amber-400">
            {project.videos.filter((v) => v.error).map((v) => (
              <li key={v.id}>
                {project.kind === "episodes" ? `Episode ${v.episode}: ` : ""}
                {v.error}
              </li>
            ))}
          </ul>
        )}
        <p className="text-[11px] text-zinc-500">Each finished episode also appears in the AI video gallery. Episodes are made one after another; you&apos;ll get a notification as each one is ready.</p>
      </div>

      <Notice>{notice}</Notice>
      <ErrorBox>{error}</ErrorBox>
      {project.status === "generating" && (
        <Button variant="secondary" disabled={busy} className="flex items-center gap-2" onClick={() => window.confirm("Stop this project? Episodes not started yet are cancelled and their credits returned. The one being made finishes.") && act(() => cancelScriptProject(project.id))}>
          <Square size={13} /> Stop
        </Button>
      )}

      {project.resume?.can && (
        <Card className="space-y-3 border-amber-900/50 p-4">
          <p className="text-xs text-zinc-300">
            {project.kind === "episodes"
              ? `${project.resume.episodes.length === 1 ? "Episode" : "Episodes"} ${project.resume.episodes.join(", ")} didn't finish.`
              : "This video didn't finish."}{" "}
            Continue makes only the missing scenes and keeps every clip already made.{" "}
            {project.resume.credits > 0 ? `It uses ${project.resume.credits} credits.` : "The clips only need joining again, so it uses no credits."}
          </p>
          <Button
            disabled={busy}
            className="flex items-center gap-2"
            onClick={() =>
              window.confirm(project.resume.credits > 0 ? `Continue this project for ${project.resume.credits} credits?` : "Continue this project?") &&
              act(() => resumeScriptProject(project.id))
            }
          >
            <Play size={14} /> Continue project
          </Button>
        </Card>
      )}

      {!running && made > 0 && !project.reel_id && canPublish && (
        <Card className="space-y-3 p-4">
          {project.resume?.can && <p className="text-xs font-medium text-zinc-300">Or send it as it is</p>}
          <p className="text-xs text-zinc-400">
            {project.kind === "episodes"
              ? `This creates a draft reel marked as AI-generated, with the ${made} finished episodes as Episode 1, 2… in its collection.`
              : "This creates a draft reel marked as AI-generated."}{" "}
            Check its details, add a poster, then submit it for review as usual.
          </p>
          <Field label="Title">
            <input required className={inputClass} maxLength={191} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label="Description (optional)">
            <textarea rows={3} maxLength={5000} className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <Button disabled={busy || !form.title.trim()} className="flex items-center gap-2" onClick={() => act(() => publishScriptProject(project.id, form), "Draft reel created. The videos are being processed; open it to add a poster and submit it for review.")}>
            <Send size={14} /> Send to Rukolix
          </Button>
        </Card>
      )}
      {project.reel_id && project.complete && (
        <p className="text-xs text-emerald-300/90">Every {project.kind === "episodes" ? "episode" : "scene"} finished, so a draft reel collection was created for you. Check its details, add a poster, then submit it for review.</p>
      )}
      {project.reel_id && (
        <a href={`/studio/content/details?type=reel&id=${project.reel_id}`} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950/60 px-4 py-1.5 text-sm text-emerald-300">
          Open the draft reel
        </a>
      )}
    </div>
  );
}

function ProjectView({ id, options, canPublish, onBack, onListChanged, onOpen }) {
  const [state, setState] = useState({ id: null });
  const [tick, setTick] = useState(0);
  const [error, setError] = useState(null);
  const project = state.id === id ? state.data : null;
  const busyStatus = project && ["planning", "generating"].includes(project.status);

  useEffect(() => {
    let cancelled = false;
    getScriptProject(id)
      .then((res) => !cancelled && setState({ id, data: res.data }))
      .catch((err) => !cancelled && setError(errorMessage(err, "Couldn't load the project.")));
    return () => {
      cancelled = true;
    };
  }, [id, tick]);

  // Refresh while the AI drafts or episodes are being made.
  useEffect(() => {
    if (!busyStatus) return undefined;
    const t = setTimeout(() => setTick((n) => n + 1), 6000);
    return () => clearTimeout(t);
  }, [busyStatus, tick]);

  const provider = options.providers.find((p) => p.key === project?.provider);
  const model = provider?.models.find((m) => m.key === project?.model);
  const changed = (data) => {
    setState({ id, data });
    onListChanged();
  };
  const run = async (fn) => {
    setError(null);
    try {
      const res = await fn();
      changed(res.data);
    } catch (err) {
      setError(errorMessage(err, "That didn't work."));
    }
  };

  if (!project) return error ? <ErrorBox>{error}</ErrorBox> : <Card className="h-96 animate-pulse" />;

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <button onClick={onBack} className="mb-1 flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-200 lg:hidden">
            <ArrowLeft size={12} /> All projects
          </button>
          <div className="flex items-center gap-2">
            <Badge tone={STATUS[project.status]?.tone}>{STATUS[project.status]?.label || project.status}</Badge>
            <span className="text-xs text-zinc-500">
              {project.kind === "episodes" ? "Episode drama" : "Standalone clip"} · {project.script_type === "novel" ? "Novel or story" : "Film script"} · {project.provider_label} {project.model_label}
            </span>
          </div>
          <h2 className="mt-1 text-lg font-semibold">{project.title || "Untitled project"}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
        {project.episode_count > 0 && project.status !== "planning" && (
          <Button
            variant="secondary"
            className="flex items-center gap-1.5"
            onClick={async () => {
              if (!window.confirm("Reuse this project? A new copy with the same script, look, cast and scenes opens for you to edit and generate. Nothing is charged until you generate it.")) return;
              setError(null);
              try {
                const res = await duplicateScriptProject(project.id);
                onListChanged();
                onOpen(res.data.id);
              } catch (err) {
                setError(errorMessage(err, "Couldn't reuse the project."));
              }
            }}
          >
            <Copy size={14} /> Reuse
          </Button>
        )}
        {!["planning", "generating"].includes(project.status) && (
          <Button
            variant="danger"
            className="flex items-center gap-1.5"
            onClick={async () => {
              if (!window.confirm("Delete this project? Videos already made stay in the AI video gallery.")) return;
              try {
                await deleteScriptProject(project.id);
                onListChanged();
                onBack();
              } catch (err) {
                setError(errorMessage(err, "Couldn't delete the project."));
              }
            }}
          >
            <Trash2 size={14} /> Delete
          </Button>
        )}
        </div>
      </div>
      <ErrorBox>{error}</ErrorBox>

      {project.status === "planning" && (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-sm text-zinc-400">
          <Loader2 className="animate-spin text-red-500" size={26} />
          The AI is reading your script and drafting the cast, {project.kind === "episodes" ? "episodes" : "video"} and scenes. This can take a minute or two.
        </div>
      )}
      {project.status === "failed" && (
        <div className="space-y-3">
          <ErrorBox>{project.error}</ErrorBox>
          <Button className="flex items-center gap-2" onClick={() => run(() => replanScriptProject(project.id))}>
            <RotateCcw size={14} /> Try drafting again
          </Button>
        </div>
      )}
      {project.status === "ready" && (
        <>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
            Not right?
            <button className="text-zinc-300 underline" onClick={() => window.confirm("Draft the scenes again? Your edits will be replaced.") && run(() => replanScriptProject(project.id))}>
              Draft again
            </button>
            {project.kind === "standalone" ? (
              <button className="text-zinc-300 underline" onClick={() => window.confirm("Redraft as an episode drama?") && run(() => replanScriptProject(project.id, { kind: "episodes" }))}>
                Make it an episode drama
              </button>
            ) : (
              <button className="text-zinc-300 underline" onClick={() => window.confirm("Redraft as one standalone clip?") && run(() => replanScriptProject(project.id, { kind: "standalone" }))}>
                Make it a standalone clip
              </button>
            )}
          </div>
          <Review
            key={`${project.id}:${project.credits}:${project.episode_count}:${project.scene_count}`}
            project={project}
            model={model}
            quality={project.settings?.quality}
            onSaved={changed}
            onGenerate={() => run(() => generateScriptProject(project.id))}
          />
        </>
      )}
      {["generating", "done", "cancelled"].includes(project.status) && <Progress project={project} canPublish={canPublish} onChanged={changed} />}
    </Card>
  );
}

/* ---------------------------------------------------------------- */
/* Page                                                              */
/* ---------------------------------------------------------------- */

export default function ScriptToVideoPage() {
  const { can } = useAuth();
  const [opts, setOpts] = useState({});
  const [list, setList] = useState({ v: -1 });
  const [version, setVersion] = useState(0);
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getAiVideoOptions()
      .then((res) => !cancelled && setOpts({ d: res.data }))
      .catch((err) => !cancelled && setOpts({ error: errorMessage(err, "Couldn't load the AI video workspace.") }));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    getScriptProjects()
      .then((res) => !cancelled && setList({ v: version, items: res.data, limits: res.limits }))
      .catch((err) => !cancelled && setList({ v: version, error: errorMessage(err, "Couldn't load your projects.") }));
    return () => {
      cancelled = true;
    };
  }, [version]);

  const options = opts.d;
  const showNew = creating || (list.items && list.items.length === 0 && !selected);

  return (
    <div className="space-y-6">
      <PageHeader title="Script to video" subtitle="Paste or upload a script or story. The AI drafts the episodes and scenes for you to review, then makes each scene continue from the last.">
        <a href="/studio/ai-video" className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-200">
          <ArrowLeft size={14} /> AI video
        </a>
        <Button
          className="flex items-center gap-1.5"
          onClick={() => {
            setSelected(null);
            setCreating(true);
          }}
        >
          <Plus size={14} /> New project
        </Button>
      </PageHeader>
      <ErrorBox>{opts.error || list.error}</ErrorBox>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className={`space-y-2 ${selected || showNew ? "hidden lg:block" : ""}`}>
          {!list.items && !list.error && <Card className="h-40 animate-pulse" />}
          {list.items?.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setCreating(false);
                setSelected(p.id);
              }}
              className={`block w-full rounded-xl border p-3 text-left transition-colors ${selected === p.id ? "border-red-600 bg-red-600/5" : "border-[#272727] bg-[#181818] hover:border-zinc-500"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-medium">{p.title || "Untitled project"}</span>
                <Badge tone={STATUS[p.status]?.tone}>{STATUS[p.status]?.label || p.status}</Badge>
              </div>
              <p className="mt-1 text-[11px] text-zinc-500">
                {p.kind === "episodes" ? `${p.episode_count} episodes` : "Standalone"} · {p.scene_count} scenes · {p.credits} credits · {formatDateTime(p.created_at)}
              </p>
            </button>
          ))}
        </div>

        <div>
          {options && list.limits && showNew && (
            <NewProject
              options={options}
              limits={list.limits}
              onCancel={() => setCreating(false)}
              onCreated={(p) => {
                setCreating(false);
                setSelected(p.id);
                setVersion((n) => n + 1);
              }}
            />
          )}
          {options && selected && !showNew && (
            <ProjectView id={selected} options={options} canPublish={options.can_publish && can("content.upload")} onBack={() => setSelected(null)} onListChanged={() => setVersion((n) => n + 1)} onOpen={(pid) => setSelected(pid)} />
          )}
          {!selected && !showNew && list.items?.length > 0 && <Empty>Choose a project, or start a new one.</Empty>}
        </div>
      </div>
    </div>
  );
}
