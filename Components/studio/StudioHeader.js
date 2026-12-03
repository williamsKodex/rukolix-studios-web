"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Menu,
  Search,
  Video,
  Sparkles,
  HelpCircle,
  Bell,
  LogOut,
  X,
  Loader2,
  Film,
  Tv,
  Clapperboard,
  Banknote,
  MessageSquare,
  Inbox,
  Megaphone,
  ShieldAlert,
  Check,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { searchEcosystem } from "@/lib/api/distributorSearch";
import {
  listNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
} from "@/lib/api/distributorNotifications";

const RESULT_ICONS = {
  movie: Film,
  series: Tv,
  reel: Clapperboard,
  episode: Tv,
  withdrawal: Banknote,
  notification: MessageSquare,
};

const NOTIFICATION_TABS = [
  { key: "distributor", label: "Studio" },
  { key: "system", label: "System" },
  { key: "announcement", label: "Announcements" },
];

function timeAgo(iso) {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function SearchBar({ inputRef, className = "" }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const containerRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);

    if (query.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(() => {
      searchEcosystem(query)
        .then((data) => setResults(data?.results || []))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 300);

    return () => clearTimeout(debounceRef.current);
  }, [query]);

  function handleResultClick(result) {
    setOpen(false);
    setQuery("");
    if (result.href) {
      router.push(result.href);
    }
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <Search className="absolute left-3 top-2.5 text-zinc-400" size={18} />
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setOpen(true)}
        placeholder="Search your content, withdrawals, notifications..."
        className="w-full bg-[#121212] border border-[#272727] focus:border-blue-500 rounded-full py-1.5 pl-10 pr-4 text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none"
      />

      {open && query.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-11 bg-[#1a1a1a] border border-[#2f2f2f] rounded-xl shadow-2xl z-50 overflow-hidden max-h-96 overflow-y-auto">
          {loading ? (
            <div className="py-8 flex items-center justify-center text-zinc-500 gap-2 text-sm">
              <Loader2 size={14} className="animate-spin" /> Searching...
            </div>
          ) : results.length === 0 ? (
            <div className="py-8 text-center text-sm text-zinc-500">
              No matches for &quot;{query}&quot;
            </div>
          ) : (
            <ul className="divide-y divide-[#272727]">
              {results.map((r) => {
                const Icon = RESULT_ICONS[r.type] || Film;
                return (
                  <li key={`${r.type}-${r.id}`}>
                    <button
                      onClick={() => handleResultClick(r)}
                      disabled={!r.href}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-[#242424] transition-colors disabled:cursor-default disabled:hover:bg-transparent"
                    >
                      <span className="p-1.5 bg-[#272727] rounded-lg text-zinc-400 shrink-0">
                        <Icon size={14} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm text-zinc-200 truncate">
                          {r.title}
                        </span>
                        <span className="block text-xs text-zinc-500 truncate">
                          {r.subtitle}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("distributor");
  const [counts, setCounts] = useState({
    distributor: 0,
    system: 0,
    announcement: 0,
  });
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef(null);

  const totalUnread = counts.distributor + counts.system + counts.announcement;

  const refreshCounts = useCallback(() => {
    getUnreadCount()
      .then((data) =>
        setCounts(
          data?.by_group || { distributor: 0, system: 0, announcement: 0 },
        ),
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshCounts();
    const interval = setInterval(refreshCounts, 60000);
    return () => clearInterval(interval);
  }, [refreshCounts]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    listNotifications(activeTab)
      .then((data) => setItems(data?.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [open, activeTab]);

  async function handleItemClick(item) {
    if (!item.read_at) {
      try {
        await markNotificationRead(item.id);
        setItems((prev) =>
          prev.map((n) =>
            n.id === item.id ? { ...n, read_at: new Date().toISOString() } : n,
          ),
        );
        refreshCounts();
      } catch {
        // best-effort -- not worth blocking the UI on
      }
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsRead(activeTab);
      setItems((prev) =>
        prev.map((n) => ({
          ...n,
          read_at: n.read_at || new Date().toISOString(),
        })),
      );
      refreshCounts();
    } catch {
      // best-effort
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative p-2 hover:bg-[#272727] rounded-full text-zinc-300"
      >
        <Bell size={20} />
        {totalUnread > 0 && (
          <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-red-600 rounded-full text-[10px] font-bold flex items-center justify-center text-white">
            {totalUnread > 99 ? "99+" : totalUnread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 w-80 max-w-[calc(100vw-1rem)] bg-[#1a1a1a] border border-[#2f2f2f] rounded-xl shadow-2xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-3 pt-3">
            <div className="flex gap-1">
              {NOTIFICATION_TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5 ${
                    activeTab === tab.key
                      ? "bg-red-600 text-white"
                      : "text-zinc-400 hover:bg-[#272727]"
                  }`}
                >
                  {tab.label}
                  {counts[tab.key] > 0 && (
                    <span
                      className={`text-[10px] ${activeTab === tab.key ? "text-red-200" : "text-zinc-500"}`}
                    >
                      {counts[tab.key]}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end px-3 pt-2">
            <button
              onClick={handleMarkAllRead}
              className="text-[11px] text-zinc-500 hover:text-zinc-300 flex items-center gap-1"
            >
              <Check size={11} /> Mark all read
            </button>
          </div>

          <div className="mt-2 max-h-80 overflow-y-auto border-t border-[#272727]">
            {loading ? (
              <div className="py-8 flex items-center justify-center text-zinc-500 gap-2 text-sm">
                <Loader2 size={14} className="animate-spin" /> Loading...
              </div>
            ) : items.length === 0 ? (
              <div className="py-10 flex flex-col items-center gap-2 text-zinc-500">
                {activeTab === "announcement" ? (
                  <Megaphone size={20} />
                ) : activeTab === "system" ? (
                  <ShieldAlert size={20} />
                ) : (
                  <Inbox size={20} />
                )}
                <span className="text-xs">Nothing here yet</span>
              </div>
            ) : (
              <ul className="divide-y divide-[#272727]">
                {items.map((n) => (
                  <li key={n.id}>
                    <button
                      onClick={() => handleItemClick(n)}
                      className={`w-full text-left px-4 py-3 hover:bg-[#242424] transition-colors ${
                        !n.read_at ? "bg-[#1f1f1f]" : ""
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {!n.read_at && (
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-zinc-200 truncate">
                            {n.title}
                          </p>
                          <p className="text-xs text-zinc-500 line-clamp-2">
                            {n.message}
                          </p>
                          <p className="text-[10px] text-zinc-600 mt-1">
                            {timeAgo(n.created_at)}
                          </p>
                        </div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function StudioHeader({ toggleSidebar, toggleAskStudio }) {
  const { distributor, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const mobileSearchInputRef = useRef(null);
  const router = useRouter();

  const initial = (
    distributor?.company_name ||
    distributor?.contact_name ||
    "R"
  )
    .trim()
    .charAt(0)
    .toUpperCase();

  useEffect(() => {
    if (mobileSearchOpen && mobileSearchInputRef.current) {
      mobileSearchInputRef.current.focus();
    }
  }, [mobileSearchOpen]);

  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-[#0f0f0f] border-b border-[#272727] flex items-center justify-between px-2 sm:px-4 z-50">
      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        <button
          onClick={toggleSidebar}
          className="p-2 hover:bg-[#272727] rounded-full text-zinc-300 transition-colors"
        >
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2 font-semibold text-lg tracking-tight">
          <Image
            src="/rukolix-studios-logo.png"
            alt="Studio Logo"
            width={90}
            height={20}
            className="h-18 w-18 object-contain"
            priority
          />
          {/* <span className="hidden md:inline-block text-zinc-300 text-sm font-normal ml-0.5">
            {distributor?.type === "producer" ? "Production Studio" : "Studio"}
          </span> */}
        </div>
      </div>

      {/* Desktop / tablet search bar — hidden on mobile */}
      <SearchBar className="hidden sm:block flex-1 max-w-2xl mx-4 md:mx-8 min-w-0" />

      {/* Mobile: pushes remaining icons to the right when search is closed */}
      <div className="flex-1 sm:hidden" />

      <div className="flex items-center gap-1 sm:gap-3 shrink-0">
        {/* Mobile search icon */}
        <button
          onClick={() => setMobileSearchOpen(true)}
          className="sm:hidden p-2 hover:bg-[#272727] rounded-full text-zinc-300"
        >
          <Search size={20} />
        </button>

        <a
          href="https://support.rukolix.com"
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 hover:bg-[#272727] rounded-full text-zinc-300"
        >
          <HelpCircle size={20} />
        </a>

        <NotificationBell />

        <button
          onClick={toggleAskStudio}
          className="flex items-center gap-0 sm:gap-2 bg-[#272727] hover:bg-[#3f3f3f] text-zinc-200 text-xs font-medium p-2 sm:py-1.5 sm:px-3 rounded-full border border-zinc-700 transition-colors"
        >
          <Sparkles size={14} className="text-purple-400" />
          <span className="hidden sm:inline">Ask Studio</span>
        </button>
        <button
          onClick={() => router.push("/studio/content?upload=1")}
          className="flex items-center gap-0 sm:gap-1.5 bg-zinc-100 hover:bg-zinc-300 text-black text-xs font-semibold p-2 sm:py-1.5 sm:px-3 rounded-full transition-colors"
        >
          <Video size={16} />
          <span className="hidden sm:inline">Create</span>
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center font-bold text-sm ml-1 cursor-pointer shrink-0 overflow-hidden"
          >
            {distributor?.logo_path ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={distributor.logo_path}
                alt="Studio logo"
                className="w-full h-full object-cover"
              />
            ) : (
              initial
            )}
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 top-11 w-56 max-w-[calc(100vw-1rem)] bg-[#1f1f1f] border border-[#3f3f3f] rounded-xl shadow-2xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-[#3f3f3f] flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-red-600 flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden">
                    {distributor?.logo_path ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={distributor.logo_path}
                        alt="Studio logo"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      initial
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-zinc-100 truncate">
                      {distributor?.company_name}
                    </p>
                    <p className="text-xs text-zinc-500 truncate">
                      {distributor?.email}
                    </p>
                    <p className="text-xs text-zinc-500 capitalize mt-0.5">
                      {distributor?.type}
                    </p>
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-zinc-300 hover:bg-[#272727] transition-colors"
                >
                  <LogOut size={16} />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile search dropdown — replaces the whole header row when open */}
      {mobileSearchOpen && (
        <div className="sm:hidden absolute inset-0 h-14 bg-[#0f0f0f] flex items-center px-2 gap-2 z-50">
          <SearchBar inputRef={mobileSearchInputRef} className="flex-1" />
          <button
            onClick={() => setMobileSearchOpen(false)}
            className="p-2 hover:bg-[#272727] rounded-full text-zinc-300 shrink-0"
          >
            <X size={20} />
          </button>
        </div>
      )}
    </header>
  );
}
