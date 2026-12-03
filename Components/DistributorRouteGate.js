"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getToken } from "@/lib/auth/token";

/**
 * Distributors are a separate account type from the public site's regular
 * visitors, and their account only means anything inside /studio. If a
 * distributor session cookie exists and someone is anywhere outside
 * /studio (the marketing home page, /about, /careers, a stale bookmark,
 * etc.), send them to their dashboard instead of the public site.
 *
 * Deliberately a cheap, local check — just "does the session cookie
 * exist" — not a live API call on every public page load. If the token
 * turns out to be expired/invalid, landing on /studio is still correct:
 * StudioLayout's own AuthProvider will detect that and bounce them to
 * /studio/login from there, which is exactly where an invalid session
 * should end up anyway.
 *
 * Renders nothing — this is a router-effect-only component, rendered
 * once from the root layout so it runs on every public route.
 */
export default function DistributorRouteGate() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.startsWith("/studio")) return;

    if (getToken()) {
      window.location.replace("/studio");
    }
  }, [pathname]);

  return null;
}
