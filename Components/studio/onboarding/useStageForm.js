"use client";

import { useEffect, useRef, useState } from "react";
import { saveStage } from "@/lib/api/partnerOnboarding";
import { firstErrors } from "./ui";

/**
 * Form state for one verification stage, with:
 *  - draft autosave of typed fields (1.5s after the last change)
 *  - documents uploaded on "Save draft" / "Submit"
 *  - server field errors mapped per field
 */
export function useStageForm({ stage, stageState, initial, onState }) {
  const [fields, setFields] = useState(() => ({ ...initial, ...(stageState?.data || {}) }));
  const [files, setFiles] = useState({});
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(null); // "draft" | "submit"
  const [saved, setSaved] = useState(null); // "saving" | "saved" | "error"
  const [progress, setProgress] = useState(null); // upload {loaded, total, percent}
  const dirty = useRef(false);
  const abortRef = useRef(null);
  const editable = stageState?.editable !== false;

  const set = (patch) => {
    dirty.current = true;
    setFields((f) => ({ ...f, ...patch }));
  };

  const pickFile = (key) => (file, error) => {
    setFiles((f) => ({ ...f, [key]: file }));
    setErrors((e) => ({ ...e, [key]: error || undefined }));
  };

  // Autosave typed fields as a draft.
  useEffect(() => {
    if (!dirty.current || !editable) return;
    const id = setTimeout(async () => {
      dirty.current = false;
      setSaved("saving");
      try {
        const res = await saveStage(stage, fields, {}, false);
        onState(res.data);
        setSaved("saved");
      } catch {
        // Format errors show on submit; a failed autosave just says so.
        setSaved("error");
      }
    }, 1500);
    return () => clearTimeout(id);
  }, [fields, stage, editable, onState]);

  const hasFiles = Object.values(files).some(Boolean);

  const save = async (submit) => {
    setBusy(submit ? "submit" : "draft");
    setErrors({});
    const controller = new AbortController();
    abortRef.current = controller;
    if (hasFiles) setProgress({ loaded: 0, total: 1, percent: 0 });
    try {
      const res = await saveStage(stage, fields, files, submit, { onProgress: setProgress, signal: controller.signal });
      dirty.current = false;
      setFiles({});
      onState(res.data);
      setSaved("saved");
      return true;
    } catch (err) {
      const fe = firstErrors(err);
      setErrors(Object.keys(fe).length ? fe : { _: err.message });
      return false;
    } finally {
      setBusy(null);
      setProgress(null);
      abortRef.current = null;
    }
  };

  const cancel = () => abortRef.current?.abort();

  return { fields, set, files, pickFile, errors, busy, saved, save, editable, progress, cancel };
}

export function SaveState({ saved }) {
  if (!saved) return null;
  return (
    <span className="text-[11px] text-zinc-500">
      {saved === "saving" ? "Saving draft…" : saved === "saved" ? "Draft saved" : "Couldn't autosave — use Save draft"}
    </span>
  );
}
