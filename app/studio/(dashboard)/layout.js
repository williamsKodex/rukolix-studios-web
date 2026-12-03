// "use client";

// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import StudioHeader from "@/Components/studio/StudioHeader";
// import StudioSidebar from "@/Components/studio/StudioSidebar";
// import SettingsModal from "@/Components/studio/SettingsModal";
// import { useAuth } from "@/context/AuthContext";
// import AskStudioPanel from "@/Components/studio/AskStudioPanel";

// export default function StudioLayout({ children }) {
//   const [isSidebarOpen, setIsSidebarOpen] = useState(true);
//   const [isSettingsOpen, setIsSettingsOpen] = useState(false);
//   const { distributor, loading } = useAuth();
//   const router = useRouter();

//   // middleware.js already blocks unauthenticated requests to this route
//   // group at the edge -- this is the client-side fallback for the case
//   // where the cookie exists but turns out to be a dead/expired token
//   // (AuthProvider's bootstrap clears it, then distributor stays null).
//   useEffect(() => {
//     if (!loading && !distributor) {
//       router.replace("/studio/login");
//     }
//   }, [loading, distributor, router]);

//   if (loading || !distributor) {
//     return (
//       <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
//         <span className="text-zinc-500 text-sm">Loading Studio…</span>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-[#0f0f0f] text-white flex flex-col font-sans">
//       <StudioHeader toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

//       <div className="flex flex-1 pt-14">
//         <StudioSidebar
//           isOpen={isSidebarOpen}
//           openSettings={() => setIsSettingsOpen(true)}
//         />

//         <main
//           className={`flex-1 transition-all duration-200 p-6 overflow-y-auto bg-[#0f0f0f] ${
//             isSidebarOpen ? "md:ml-64" : "md:ml-18"
//           }`}
//         >
//           {children}
//         </main>

//         <span>
//           <AskStudioPanel />
//         </span>
//       </div>

//       {isSettingsOpen && (
//         <SettingsModal onClose={() => setIsSettingsOpen(false)} />
//       )}
//     </div>
//   );
// }

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import StudioHeader from "@/Components/studio/StudioHeader";
import StudioSidebar from "@/Components/studio/StudioSidebar";
import SettingsModal from "@/Components/studio/SettingsModal";
import { useAuth } from "@/context/AuthContext";
import AskStudioPanel from "@/Components/studio/AskStudioPanel";
import { useCurrency } from "@/context/CurrencyContext";
import { UploadManagerProvider } from "@/context/UploadManagerContext";
import UploadTray from "@/Components/studio/UploadTray";

/**
 * A distributor's saved `preferred_currency` (Studio > Settings) should
 * win over whatever an anonymous visit to the public site may have left
 * in localStorage. Runs once distributor + currencies are both loaded;
 * a no-op if the distributor hasn't picked one, or already matches.
 */
function DistributorCurrencySync({ distributor }) {
  const { currencyCode, setCurrency, loading } = useCurrency();

  useEffect(() => {
    if (loading || !distributor?.preferred_currency) return;
    if (distributor.preferred_currency === currencyCode) return;
    setCurrency(distributor.preferred_currency);
    // Only re-run when the distributor's saved value or load state
    // changes -- not on every local currencyCode change, or picking a
    // currency in Settings would get immediately reverted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [distributor?.preferred_currency, loading]);

  return null;
}

export default function StudioLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAskStudioOpen, setIsAskStudioOpen] = useState(false);
  const { distributor, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !distributor) {
      window.location.replace("/studio/login");
    }
  }, [loading, distributor]);

  // Self-service partners set up their channel profile before entering
  // Studio (verification can wait -- see /studio/onboarding).
  const needsProfile = distributor?.onboarding_track === "self_service" && !distributor?.brand_completed_at;
  useEffect(() => {
    if (needsProfile) window.location.replace("/studio/onboarding");
  }, [needsProfile]);

  if (loading || !distributor || needsProfile) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <span className="text-zinc-500 text-sm">Loading Studio…</span>
      </div>
    );
  }

  return (
    <UploadManagerProvider>
      <div className="min-h-screen bg-[#0f0f0f] text-white flex flex-col font-sans">
        <DistributorCurrencySync distributor={distributor} />
        <StudioHeader
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          toggleAskStudio={() => setIsAskStudioOpen((v) => !v)}
        />

        <div className="flex flex-1 pt-14">
          <StudioSidebar
            isOpen={isSidebarOpen}
            openSettings={() => setIsSettingsOpen(true)}
            Distributor={distributor}
          />

          <main
            className={`flex-1 min-w-0 transition-all duration-200 p-6 overflow-y-auto bg-[#0f0f0f] ${
              isSidebarOpen ? "md:ml-64" : "md:ml-18"
            }`}
          >
            {children}
          </main>

          <AskStudioPanel
            isOpen={isAskStudioOpen}
            onClose={() => setIsAskStudioOpen(false)}
          />
        </div>

        {isSettingsOpen && (
          <SettingsModal onClose={() => setIsSettingsOpen(false)} />
        )}

        {/* Mounted here, not inside UploadModal -- this is what keeps
            upload progress visible after the modal is closed, and what
            keeps the transfer itself running independent of the modal's
            lifecycle in the first place. */}
        <UploadTray />
      </div>
    </UploadManagerProvider>
  );
}
