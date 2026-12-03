"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

/**
 * Older sign-up URLs now lead into the partner onboarding, which starts
 * with account creation. Keeps ?type=creator|distributor.
 */
export default function RedirectToOnboarding() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const type = params.get("type");
    router.replace(`/studio/onboarding${["creator", "distributor"].includes(type) ? `?type=${type}` : ""}`);
  }, [router, params]);

  return <div className="min-h-screen bg-[#0B0B14]" />;
}
