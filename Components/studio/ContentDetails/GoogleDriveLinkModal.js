import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  UploadCloud,
  Share2,
  Users,
  Copy,
  Link2,
  ArrowUpRight,
} from "lucide-react";

/**
 * GoogleDriveLinkModal
 *
 * Walks someone through turning a Google Drive file into a link that
 * actually downloads instead of opening a preview page — for any spot
 * in the dashboard where you're asking for a pasted URL (a logo, a
 * poster, a resume) and the file lives on Drive.
 *
 * Usage:
 *   const [open, setOpen] = useState(false);
 *   <GoogleDriveLinkModal isOpen={open} onClose={() => setOpen(false)} />
 *
 * Tailwind + framer-motion + lucide-react. Inherits your site's
 * font-sans — no font import here, so it matches whatever the rest of
 * the app is already set to.
 */

const STEPS = [
  {
    icon: UploadCloud,
    title: "Upload your file",
    body: (
      <>
        Add the file to{" "}
        <a
          href="https://drive.google.com/"
          target="_blank"
          rel="noreferrer"
          className="text-[#8FF0C0] underline decoration-[#8FF0C0]/40 underline-offset-2 hover:decoration-[#8FF0C0]"
        >
          Google Drive
        </a>
        .
      </>
    ),
  },
  {
    icon: Share2,
    title: "Open the share menu",
    body: 'Right-click the file, hover over "Share," then click "Share" again.',
  },
  {
    icon: Users,
    title: "Open access to anyone with the link",
    body: 'Under "General access," switch it from Restricted to Anyone with the link.',
  },
  {
    icon: Copy,
    title: "Copy the link",
    body: 'Click "Copy link" in the same dialog.',
  },
  {
    icon: Link2,
    title: "Convert it to a direct link",
    body: (
      <>
        Paste it into the free{" "}
        <a
          href="https://sites.google.com/site/gdocs2direct/"
          target="_blank"
          rel="noreferrer"
          className="text-[#8FF0C0] underline decoration-[#8FF0C0]/40 underline-offset-2 hover:decoration-[#8FF0C0]"
        >
          Drive Direct Link Generator
        </a>{" "}
        so it downloads instead of opening a preview page.
      </>
    ),
  },
];

export default function GoogleDriveLinkModal({ isOpen, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="gdrive-modal-title"
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#14171A] shadow-2xl shadow-black/50"
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 pb-5 pt-6">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8FF0C0]/10 text-[#8FF0C0]">
                  <UploadCloud size={18} strokeWidth={2} />
                </div>
                <div>
                  <h2
                    id="gdrive-modal-title"
                    className="text-lg font-semibold text-white"
                  >
                    Using a Google Drive link
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-white/50">
                    For files you'd rather host on Drive than upload directly.
                  </p>
                </div>
              </div>

              <button
                ref={closeButtonRef}
                onClick={onClose}
                aria-label="Close"
                className="rounded-lg p-1.5 text-white/40 transition-colors hover:bg-white/5 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {/* Steps */}
            <ol className="flex flex-col gap-1 px-4 py-4">
              {STEPS.map(({ icon: Icon, title, body }, i) => (
                <li
                  key={title}
                  className="flex gap-4 rounded-xl px-2 py-3 transition-colors hover:bg-white/[0.03]"
                >
                  <div className="flex flex-col items-center">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#8FF0C0]/30 text-xs font-medium text-[#8FF0C0]">
                      {i + 1}
                    </span>
                    {i < STEPS.length - 1 && (
                      <span className="mt-1 w-px flex-1 bg-white/10" />
                    )}
                  </div>

                  <div className="pb-1">
                    <div className="flex items-center gap-2 text-sm font-medium text-white">
                      <Icon size={15} className="text-white/40" />
                      {title}
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-white/60">
                      {body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            {/* Footer note */}
            <div className="flex items-start gap-2.5 border-t border-white/10 bg-[#E8B84B]/[0.06] px-6 py-4">
              <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8B84B]" />
              <p className="text-xs leading-relaxed text-white/50">
                The converted link is what you paste in — not the original Drive
                share link, which opens a preview page instead of the file
                itself.
              </p>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 px-6 py-4">
              <a
                href="https://sites.google.com/site/gdocs2direct/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#8FF0C0] px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-[#8FF0C0]/90"
              >
                Open link generator
                <ArrowUpRight size={14} />
              </a>
              <button
                onClick={onClose}
                className="rounded-lg px-4 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
              >
                Got it
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
