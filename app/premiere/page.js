import { Suspense } from "react";
import PremiereShare from "./PremiereShare";

export const metadata = {
  title: "Premiere on Rukolix",
  description: "Watch the premiere live on Rukolix — red carpet, screening and Q&A with the cast and crew.",
  robots: { index: false },
};

// Static export: the premiere id comes from ?id=, read on the client.
export default function PremierePage() {
  return (
    <Suspense fallback={null}>
      <PremiereShare />
    </Suspense>
  );
}
