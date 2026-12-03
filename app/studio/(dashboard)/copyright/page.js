"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Search,
  AlertTriangle,
  ExternalLink,
  CheckCircle2,
  Clock,
  Radar,
  Sparkles,
  Copyright,
  X,
  Loader2,
  MessageSquareWarning,
  Inbox,
} from "lucide-react";
import {
  listContentDetections,
  getContentDetection,
  disputeContentDetection,
} from "@/lib/api/distributorContentDetection";
import { ApiError } from "@/lib/api/client";

const TABS = [
  {
    key: "exclusive_leak",
    label: "Exclusive leaks",
    icon: Radar,
    emptyTitle: "No leaks found",
    emptyBody:
      "None of your exclusive titles have shown up anywhere else that we've found yet.",
  },
  {
    key: "copyright",
    label: "Copyright",
    icon: Copyright,
    emptyTitle: "No copyright matches",
    emptyBody:
      "Nothing in your catalog matches content already uploaded by someone else.",
  },
  {
    key: "ai_generated",
    label: "AI-generated",
    icon: Sparkles,
    emptyTitle: "No AI-generated content flagged",
    emptyBody:
      "Nothing in your catalog's titles or descriptions discloses AI generation.",
  },
];

const STATUS_STYLES = {
  flagged: {
    label: "Needs review",
    classes: "text-red-400 bg-red-950/60 border-red-800/40",
    icon: AlertTriangle,
  },
  confirmed: {
    label: "Confirmed",
    classes: "text-red-400 bg-red-950/60 border-red-800/40",
    icon: AlertTriangle,
  },
  action_taken: {
    label: "Action taken",
    classes: "text-emerald-400 bg-emerald-950/60 border-emerald-800/40",
    icon: CheckCircle2,
  },
  dismissed: {
    label: "Dismissed",
    classes: "text-zinc-400 bg-zinc-800/60 border-zinc-700/40",
    icon: CheckCircle2,
  },
  clear: {
    label: "Clear",
    classes: "text-emerald-400 bg-emerald-950/60 border-emerald-800/40",
    icon: ShieldCheck,
  },
  monitoring: {
    label: "Monitoring",
    classes: "text-sky-400 bg-sky-950/60 border-sky-800/40",
    icon: Clock,
  },
  not_configured: {
    label: "Not checked yet",
    classes: "text-zinc-400 bg-zinc-800/60 border-zinc-700/40",
    icon: Clock,
  },
  error: {
    label: "Scan error",
    classes: "text-amber-400 bg-amber-950/60 border-amber-800/40",
    icon: AlertTriangle,
  },
  pending: {
    label: "Pending",
    classes: "text-zinc-400 bg-zinc-800/60 border-zinc-700/40",
    icon: Clock,
  },
};

function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.pending;
  const Icon = style.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${style.classes}`}
    >
      <Icon size={12} /> {style.label}
    </span>
  );
}

export default function ContentDetection() {
  const [activeTab, setActiveTab] = useState("exclusive_leak");
  const [detections, setDetections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  const [selectedId, setSelectedId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [disputeNote, setDisputeNote] = useState("");
  const [disputing, setDisputing] = useState(false);
  const [disputeError, setDisputeError] = useState(null);

  const currentTab = TABS.find((t) => t.key === activeTab);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    listContentDetections({ type: activeTab })
      .then((data) => {
        if (!cancelled) setDetections(data?.data || []);
      })
      .catch(() => {
        if (!cancelled)
          setError("Couldn't load detections. Try again in a moment.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  useEffect(() => {
    if (selectedId == null) {
      setSelected(null);
      return;
    }

    let cancelled = false;
    setLoadingDetail(true);
    setDisputeNote("");
    setDisputeError(null);

    getContentDetection(selectedId)
      .then((data) => {
        if (!cancelled) setSelected(data);
      })
      .catch(() => {
        if (!cancelled)
          setDisputeError("Couldn't load the full detail for this detection.");
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return detections;
    return detections.filter((d) =>
      [d.content?.title, d.summary, d.source_platform, d.provider]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(query)),
    );
  }, [detections, search]);

  async function handleDispute() {
    if (!selected || !disputeNote.trim()) {
      setDisputeError("Add a note explaining why you think this is wrong.");
      return;
    }

    setDisputing(true);
    setDisputeError(null);

    try {
      const updated = await disputeContentDetection(
        selected.id,
        disputeNote.trim(),
      );
      setSelected(updated);
      setDetections((prev) =>
        prev.map((d) => (d.id === updated.id ? { ...d, disputed: true } : d)),
      );
    } catch (err) {
      setDisputeError(
        err instanceof ApiError ? err.message : "Couldn't submit your dispute.",
      );
    } finally {
      setDisputing(false);
    }
  }

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto text-zinc-100">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Content Detection</h1>
        <p className="text-xs text-zinc-400 mt-1">
          Automated checks across your catalog for exclusivity leaks, copyright
          conflicts, and AI-generated content
        </p>
      </div>

      {/* Banner */}
      <div className="bg-[#181818] border border-[#272727] rounded-xl p-5 flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-red-950/60 border border-red-800/40 rounded-xl text-red-500 shrink-0">
            <ShieldAlert size={24} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-zinc-200">
              Detection is running in the background
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Exclusive titles are checked for leaks elsewhere on the web, new
              uploads are checked against the rest of the catalog for copyright
              conflicts, and titles/descriptions are scanned for AI-generation
              disclosures. A result marked &quot;Not checked yet&quot; means
              that check isn&apos;t active rather than that your content is
              clear.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium bg-emerald-950/60 border border-emerald-800/40 px-3 py-1 rounded-full shrink-0">
          <ShieldCheck size={14} /> Active
        </span>
      </div>

      {/* Tabs & Search */}
      <div className="bg-[#181818] border border-[#272727] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 border-b border-[#272727] bg-[#121212]">
          <div className="flex gap-6 text-sm font-medium">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 py-3.5 border-b-2 transition-colors ${
                  activeTab === tab.key
                    ? "border-red-600 text-white font-semibold"
                    : "border-transparent text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <tab.icon size={14} />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search
              className="absolute left-3 top-2.5 text-zinc-500"
              size={16}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or source..."
              className="bg-[#1f1f1f] border border-[#272727] focus:border-zinc-500 rounded-full py-1.5 pl-9 pr-4 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none w-60"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-16 flex items-center justify-center text-zinc-500 gap-2 text-sm">
            <Loader2 size={16} className="animate-spin" /> Loading detections...
          </div>
        ) : error ? (
          <div className="py-16 flex flex-col items-center justify-center text-center gap-2 px-6">
            <AlertTriangle size={22} className="text-amber-500" />
            <p className="text-sm text-zinc-300">{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 flex flex-col items-center justify-center text-center gap-2 px-6">
            <Inbox size={22} className="text-zinc-600" />
            <p className="text-sm font-medium text-zinc-300">
              {search ? "No results match your search" : currentTab.emptyTitle}
            </p>
            <p className="text-xs text-zinc-500 max-w-sm">
              {!search && currentTab.emptyBody}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="bg-[#141414] text-zinc-400 font-semibold uppercase tracking-wider border-b border-[#272727]">
                <tr>
                  <th className="py-3.5 px-4">Content</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Confidence</th>
                  <th className="py-3.5 px-4">Detected by</th>
                  <th className="py-3.5 px-4">Source</th>
                  <th className="py-3.5 px-4">Scanned</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#272727]">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#1f1f1f]/50 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-zinc-100">
                        {item.content?.title || "—"}
                      </div>
                      <div className="text-zinc-500">{item.content?.type}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={item.status} />
                      {item.disputed && (
                        <div className="mt-1 inline-flex items-center gap-1 text-[10px] text-amber-400">
                          <MessageSquareWarning size={11} /> Disputed
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-300">
                      {item.confidence}%
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400">
                      {item.provider || "—"}
                    </td>
                    <td className="py-3.5 px-4">
                      {item.source_url ? (
                        <a
                          href={item.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-zinc-300 hover:text-white"
                        >
                          {item.source_platform || "Link"}{" "}
                          <ExternalLink size={11} />
                        </a>
                      ) : (
                        <span className="text-zinc-500">
                          {item.source_platform || "—"}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400">
                      {item.scanned_at
                        ? new Date(item.scanned_at).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedId(item.id)}
                        className="text-xs font-medium text-zinc-300 hover:text-white bg-[#272727] hover:bg-[#383838] px-3 py-1.5 rounded-full border border-zinc-700 transition-colors"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedId != null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/70"
            onClick={() => setSelectedId(null)}
          />
          <div className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto bg-[#181818] border border-[#272727] rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-zinc-100">
                Detection detail
              </h3>
              <button
                onClick={() => setSelectedId(null)}
                className="p-1.5 hover:bg-[#272727] rounded-full text-zinc-400"
              >
                <X size={16} />
              </button>
            </div>

            {loadingDetail ? (
              <div className="py-12 flex items-center justify-center text-zinc-500 gap-2 text-sm">
                <Loader2 size={16} className="animate-spin" /> Loading...
              </div>
            ) : selected ? (
              <div className="space-y-4">
                <div>
                  <div className="text-sm font-semibold text-zinc-100">
                    {selected.content?.title}
                  </div>
                  <div className="text-xs text-zinc-500">
                    {selected.content?.type}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={selected.status} />
                  <span className="text-xs text-zinc-400">
                    {selected.confidence}% confidence
                  </span>
                  <span className="text-xs text-zinc-500">·</span>
                  <span className="text-xs text-zinc-400">
                    Detected by {selected.provider}
                  </span>
                </div>

                {selected.summary && (
                  <p className="text-xs text-zinc-300 bg-[#121212] border border-[#272727] rounded-lg p-3">
                    {selected.summary}
                  </p>
                )}

                {selected.evidence?.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold text-zinc-400 mb-2">
                      Where this came from ({selected.evidence.length})
                    </div>
                    <div className="space-y-2">
                      {selected.evidence.map((ev, i) => (
                        <div
                          key={i}
                          className="bg-[#121212] border border-[#272727] rounded-lg p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-zinc-200">
                              {ev.platform || "Unknown source"}
                            </span>
                            <span className="text-zinc-500">
                              {ev.method?.replace(/_/g, " ")}
                            </span>
                          </div>
                          {ev.title && (
                            <div className="text-zinc-400 mt-1">{ev.title}</div>
                          )}
                          {ev.snippet && (
                            <div className="text-zinc-500 mt-1">
                              {ev.snippet}
                            </div>
                          )}
                          {ev.url && (
                            <a
                              href={ev.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-red-400 hover:text-red-300 mt-1.5"
                            >
                              View source <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selected.disputed ? (
                  <div className="bg-amber-950/40 border border-amber-800/40 rounded-lg p-3 text-xs text-amber-300">
                    <div className="font-medium mb-1">
                      {selected.disputed_at
                        ? `You disputed this on ${new Date(selected.disputed_at).toLocaleDateString()}`
                        : "You disputed this"}
                    </div>
                    <div className="text-amber-400/80">
                      {selected.dispute_note}
                    </div>
                  </div>
                ) : ["flagged", "confirmed"].includes(selected.status) ? (
                  <div className="border-t border-[#272727] pt-4">
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Think this is wrong?
                    </label>
                    <textarea
                      value={disputeNote}
                      onChange={(e) => setDisputeNote(e.target.value)}
                      placeholder="Explain why this detection doesn't apply to your content..."
                      rows={3}
                      className="w-full bg-[#121212] border border-[#272727] focus:border-zinc-500 rounded-lg p-2.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none resize-none"
                    />
                    {disputeError && (
                      <p className="text-xs text-red-400 mt-1.5">
                        {disputeError}
                      </p>
                    )}
                    <button
                      onClick={handleDispute}
                      disabled={disputing}
                      className="mt-2 w-full bg-[#272727] hover:bg-[#383838] disabled:opacity-50 text-xs font-semibold py-2 rounded-lg border border-zinc-700 transition-colors flex items-center justify-center gap-2"
                    >
                      {disputing && (
                        <Loader2 size={14} className="animate-spin" />
                      )}
                      Submit dispute
                    </button>
                    <p className="text-[11px] text-zinc-500 mt-1.5">
                      Disputing flags this for review — it doesn&apos;t change
                      the status on its own.
                    </p>
                  </div>
                ) : null}
              </div>
            ) : (
              <p className="text-xs text-zinc-500">
                Couldn&apos;t load this detection.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
