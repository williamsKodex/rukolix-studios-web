"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import CurrencySwitcher from "@/Components/reusables/CurrencySwitcher";
import { LayoutDashboardIcon, LogInIcon, Share2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const NAV_LINKS = [
  { key: "about", label: "About", href: "/about" },
  // { label: "Production", href: "/production/catalogue" },
  { key: "production", label: "Production", href: "/#" },
  { key: "team", label: "Team", href: "/team" },
  { key: "distribute", label: "Distribute", href: "/partners/distribute" },
  // { label: "Distribute", href: "/partners/distribute" },
];

function SearchIcon({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="4" y1="7" x2="20" y2="7" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="17" x2="20" y2="17" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="6" y1="6" x2="18" y2="18" />
      <line x1="18" y1="6" x2="6" y2="18" />
    </svg>
  );
}

function Logo() {
  return (
    <Link
      href="/"
      className="flex flex-col items-center leading-none shrink-0 md:items-start"
    >
      <Image
        src="/rukolix-studios-logo.png"
        alt="Rukolix"
        width={100}
        height={40}
      />
    </Link>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const { distributor } = useAuth();

  const router = useRouter();
  const desktopInputRef = useRef(null);
  const mobileInputRef = useRef(null);

  // A link is "active" if the current path matches it exactly, or sits
  // inside it (e.g. /locations/lagos should still highlight "Locations").
  function isActive(href) {
    const normalizedPath = pathname.toLowerCase();
    const normalizedHref = href.toLowerCase();
    return (
      normalizedPath === normalizedHref ||
      normalizedPath.startsWith(`${normalizedHref}/`)
    );
  }

  // Toggle the header background once the page has scrolled past a threshold.
  useEffect(() => {
    const SCROLL_THRESHOLD = 8;
    const onScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll while the mobile drawer or search overlay is open.
  useEffect(() => {
    document.body.style.overflow = mobileOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen, searchOpen]);

  // Autofocus the input when search opens.
  useEffect(() => {
    if (!searchOpen) return;
    const t = setTimeout(() => {
      (desktopInputRef.current || mobileInputRef.current)?.focus();
    }, 50);
    return () => clearTimeout(t);
  }, [searchOpen]);

  // Close search on Escape.
  useEffect(() => {
    if (!searchOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  function openSearch() {
    setMobileOpen(false);
    setSearchOpen(true);
  }

  function closeSearch() {
    setSearchOpen(false);
  }

  function runSearch(e) {
    e?.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    setSearchOpen(false);
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div
        className={`border-b transition-colors duration-300 ${
          scrolled || mobileOpen || searchOpen
            ? "bg-black/40 backdrop-blur-xl backdrop-saturate-150 border-white/10"
            : "bg-transparent border-transparent"
        }`}
      >
        <div className="mx-auto flex h-20 max-w-[1600px] items-center px-4 sm:px-6 md:px-10">
          {/* Mobile: hamburger (left) */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex md:hidden items-center justify-center w-10 h-10 -ml-2 text-white shrink-0"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
          >
            <MenuIcon />
          </button>

          {/* Mobile: logo centered */}
          <div className="flex-1 flex justify-center md:hidden">
            <Logo />
          </div>

          {/* Mobile: search icon (right) */}
          {distributor ? (
            <a
              href="/studio"
              className="flex md:hidden items-center justify-center w-10 h-10 -mr-1 rounded-full bg-white text-black shrink-0"
              aria-label="Search"
              aria-expanded={searchOpen}
            >
              <LayoutDashboardIcon />
            </a>
          ) : (
            <a
              href="/studio/login"
              className="flex md:hidden items-center justify-center w-10 h-10 -mr-1 rounded-full bg-white text-black shrink-0"
              aria-label="Search"
              aria-expanded={searchOpen}
            >
              <LogInIcon />
            </a>
          )}

          {/* Desktop layout */}
          <div className="hidden md:flex w-full items-center justify-between">
            <Logo />

            <nav>
              <ul className="flex items-center rounded-full bg-white/5 px-2 py-2">
                {NAV_LINKS.map((link, i) => (
                  <li key={link.key} className="flex items-center">
                    <Link
                      href={link.href}
                      aria-current={isActive(link.href) ? "page" : undefined}
                      className={`px-5 py-2 text-sm font-semibold tracking-wide transition-colors rounded-full ${
                        isActive(link.href)
                          ? "text-rukolix-red"
                          : "text-white hover:text-white/70"
                      }`}
                    >
                      {link.label}
                    </Link>
                    {i < NAV_LINKS.length - 1 && (
                      <span
                        className="h-4 w-px bg-white/25"
                        aria-hidden="true"
                      />
                    )}
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex items-center">
              {distributor ? (
                <a
                  href="/studio"
                  className="flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition-transform hover:scale-[1.03] active:scale-[0.98] shrink-0"
                  aria-expanded={searchOpen}
                >
                  {/* <SearchIcon /> */}
                  <LayoutDashboardIcon />
                  Dashboard
                </a>
              ) : (
                <a
                  href="/studio/login"
                  className="flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition-transform hover:scale-[1.03] active:scale-[0.98] shrink-0"
                  aria-expanded={searchOpen}
                >
                  {/* <SearchIcon /> */}
                  <LogInIcon />
                  Sign In
                </a>
              )}
              <CurrencySwitcher className="shrink-0 p-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Search overlay (shared: desktop + mobile) */}
      <div
        className={`fixed inset-0 z-[60] transition-opacity duration-300 ${
          searchOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={closeSearch}
          aria-hidden="true"
        />

        <div
          className={`absolute left-0 right-0 top-0 bg-black/95 border-b border-white/10 px-4 sm:px-6 md:px-10 pt-6 pb-8 transition-transform duration-300 ease-out ${
            searchOpen ? "translate-y-0" : "-translate-y-full"
          }`}
        >
          <div className="mx-auto max-w-[1600px]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white text-sm font-semibold tracking-wide uppercase text-white/70">
                Search Anything
              </h2>
              <button
                type="button"
                onClick={closeSearch}
                className="flex items-center justify-center w-9 h-9 text-white/70 hover:text-white"
                aria-label="Close search"
              >
                <CloseIcon />
              </button>
            </div>

            <form onSubmit={runSearch} className="flex items-center gap-3">
              <div className="flex-1 flex items-center gap-3 rounded-full bg-white/10 border border-white/15 px-5 py-3 focus-within:border-white/40 transition-colors">
                <SearchIcon size={18} />
                <input
                  ref={desktopInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by role, department, or location…"
                  className="flex-1 bg-transparent text-white placeholder-white/40 text-sm sm:text-base outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="text-white/50 hover:text-white text-xs font-semibold uppercase tracking-wide"
                    aria-label="Clear search"
                  >
                    Clear
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={!query.trim()}
                className="hidden sm:flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-40 disabled:hover:scale-100 shrink-0"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Mobile slide-in menu */}
      <div
        className={`md:hidden fixed inset-0 z-40 transition-opacity duration-300 ${
          mobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className="absolute inset-0 bg-black/60"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />

        <div
          className={`absolute top-0 left-0 h-full w-[78%] max-w-xs bg-black/95 backdrop-blur-xl border-r border-white/10 transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between h-20 px-4 border-b border-white/10">
            <Logo />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center w-10 h-10 text-white"
              aria-label="Close menu"
            >
              <CloseIcon />
            </button>
          </div>

          <nav className="px-2 py-4">
            <ul className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <li key={link.key}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={`block px-4 py-3 text-base font-semibold tracking-wide rounded-lg transition-colors ${
                      isActive(link.href)
                        ? "text-rukolix-red"
                        : "text-white hover:bg-white/5"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={openSearch}
              className="mt-4 mx-4 flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black w-[calc(100%-2rem)]"
            >
              <SearchIcon />
              Search Anything
            </button>

            <div className="mt-4 mx-4">
              <CurrencySwitcher />
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
