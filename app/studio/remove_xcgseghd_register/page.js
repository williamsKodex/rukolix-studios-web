import { Suspense } from "react";
import RedirectToOnboarding from "@/Components/studio/onboarding/RedirectToOnboarding";

// Replaced by the partner onboarding (/studio/onboarding), which starts with account creation.
export default function Page() {
  return (
    <Suspense fallback={null}>
      <RedirectToOnboarding />
    </Suspense>
  );
}
