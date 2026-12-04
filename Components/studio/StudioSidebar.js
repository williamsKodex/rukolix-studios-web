// "use client";

// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import {
//   LayoutDashboard,
//   PlaySquare,
//   BarChart2,
//   Subtitles,
//   ShieldAlert,
//   DollarSign,
//   Wand2,
//   Music,
//   Settings,
//   MessageSquarePlus,
// } from "lucide-react";

// export default function StudioSidebar({ isOpen, openSettings }) {
//   const pathname = usePathname();

//   const navItems = [
//     { name: "Dashboard", icon: LayoutDashboard, href: "/studio" },
//     { name: "Content", icon: PlaySquare, href: "/studio/content" },
//     { name: "Analytics", icon: BarChart2, href: "/studio/analytics" },
//     // { name: "Subtitles", icon: Subtitles, href: "/studio/subtitles" },
//     { name: "Content detection", icon: ShieldAlert, href: "/studio/copyright" },
//     { name: "Earn", icon: DollarSign, href: "/studio/monetization" },
//     { name: "Customization", icon: Wand2, href: "/studio/editing" },
//     { name: "Audio library", icon: Music, href: "/studio/audio" },
//   ];

//   return (
//     <aside
//       className={`fixed left-0 top-14 bottom-0 bg-[#0f0f0f] border-r border-[#272727] flex flex-col transition-all duration-200 z-40 ${
//         isOpen ? "w-64" : "w-18"
//       }`}
//     >
//       {isOpen && (
//         <div className="p-6 flex flex-col items-center border-b border-[#272727]/50">
//           <div className="w-24 h-24 rounded-full bg-black border-2 border-red-600 flex items-center justify-center text-red-600 font-black text-4xl mb-3 shadow-inner">
//             X
//           </div>
//           <span className="text-xs text-zinc-400">Your channel</span>
//           <span className="text-sm font-semibold text-zinc-200">Rukolix</span>
//         </div>
//       )}

//       <nav className="flex-1 py-3 px-2 overflow-y-auto space-y-1">
//         {navItems.map((item) => {
//           const isActive = pathname === item.href;
//           const Icon = item.icon;
//           return (
//             <Link
//               key={item.name}
//               href={item.href}
//               className={`flex items-center gap-4 px-4 py-2.5 rounded-lg text-sm transition-colors ${
//                 isActive
//                   ? "bg-[#272727] font-medium text-white"
//                   : "text-zinc-400 hover:bg-[#1f1f1f] hover:text-zinc-200"
//               }`}
//             >
//               <Icon
//                 size={20}
//                 className={isActive ? "text-white" : "text-zinc-400"}
//               />
//               {isOpen && <span>{item.name}</span>}
//             </Link>
//           );
//         })}
//       </nav>

//       <div className="p-2 border-t border-[#272727] space-y-1">
//         <button
//           onClick={openSettings}
//           className="w-full flex items-center gap-4 px-4 py-2.5 rounded-lg text-sm text-zinc-400 hover:bg-[#1f1f1f] hover:text-zinc-200 transition-colors"
//         >
//           <Settings size={20} />
//           {isOpen && <span>Settings</span>}
//         </button>
//         <button className="w-full flex items-center gap-4 px-4 py-2.5 rounded-lg text-sm text-zinc-400 hover:bg-[#1f1f1f] hover:text-zinc-200 transition-colors">
//           <MessageSquarePlus size={20} />
//           {isOpen && <span>Send feedback</span>}
//         </button>
//       </div>
//     </aside>
//   );
// }

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  PlaySquare,
  BarChart2,
  Subtitles,
  ShieldAlert,
  DollarSign,
  Wand2,
  Music,
  Settings,
  MessageSquarePlus,
  CircleQuestionMark,
  Radio,
  FileCheck2,
  Truck,
  Users,
  LifeBuoy,
  FolderLock,
  Bell,
  ShieldCheck,
  Clapperboard,
  Image as ImageIcon,
  FileSpreadsheet,
  FileBarChart,
} from "lucide-react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";

export default function StudioSidebar({
  isOpen,
  openSettings,
  onClose,
  Distributor,
}) {
  const pathname = usePathname();
  const { can, access } = useAuth();

  // `perm`: the permission a team member needs to see the item (Studios
  // Phase 7). The owner sees everything; the backend enforces it anyway.
  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/studio" },
    { name: "Content", icon: PlaySquare, href: "/studio/content", perm: "content.view" },
    { name: "Rights", icon: FileCheck2, href: "/studio/rights", perm: "rights.view" },
    { name: "Delivery specs", icon: Truck, href: "/studio/delivery-specs" },
    { name: "Live", icon: Radio, href: "/studio/live", perm: "live.manage" },
    { name: "Analytics", icon: BarChart2, href: "/studio/analytics", perm: "analytics.view" },
    { name: "AI video", icon: Clapperboard, href: "/studio/ai-video", perm: "ai.video" },
    { name: "Subtitles", icon: Subtitles, href: "/studio/subtitles", perm: "content.view" },
    { name: "Artwork", icon: ImageIcon, href: "/studio/artwork", perm: "content.view" },
    { name: "Bulk import", icon: FileSpreadsheet, href: "/studio/import", perm: "catalog.manage" },
    { name: "Reports", icon: FileBarChart, href: "/studio/reports" },
    { name: "Content detection", icon: ShieldAlert, href: "/studio/copyright", perm: "detections.view" },
    { name: "Earn", icon: DollarSign, href: "/studio/monetization", perm: "earnings.view" },
    { name: "Customization", icon: Wand2, href: "/studio/editing", perm: "settings.manage" },
    { name: "Team", icon: Users, href: "/studio/team", perm: "team.view" },
    { name: "Documents", icon: FolderLock, href: "/studio/documents", perm: "documents.view" },
    { name: "Support", icon: LifeBuoy, href: "/studio/support", perm: "support.view" },
    { name: "Notifications", icon: Bell, href: "/studio/notifications" },
    { name: "Security & audit", icon: ShieldCheck, href: "/studio/security" },
    // { name: "Audio library", icon: Music, href: "/studio/audio" },
  ].filter((item) => !item.perm || can(item.perm));

  return (
    <>
      {/* Mobile backdrop — dims content and closes the drawer on tap */}
      {isOpen && (
        <div
          onClick={onClose}
          className="sm:hidden fixed inset-0 top-14 bg-black/60 z-40"
        />
      )}

      <aside
        className={`fixed left-0 top-14 bottom-0 bg-[#0f0f0f] border-r border-[#272727] flex flex-col transition-all duration-200 z-50 w-64 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } sm:translate-x-0 ${isOpen ? "sm:w-64" : "sm:w-[72px]"}`}
      >
        {isOpen && (
          <div className="p-6 flex flex-col items-center border-b border-[#272727]/50">
            <div className="relative w-24 h-24 rounded-full bg-black border-2 border-red-600 overflow-hidden flex items-center justify-center text-red-600 font-black text-4xl mb-3 shadow-inner">
              <Image
                src={Distributor?.logo_path || "/default-logo.png"}
                alt="Studio Logo"
                fill
                className="object-cover"
              />
            </div>
            <span className="text-xs text-zinc-400">
              {Distributor?.type === "producer" ? "Production" : "Studio"} Name
            </span>
            <span className="text-sm font-semibold text-zinc-200">
              {Distributor?.company_name}
            </span>
            {access?.member && (
              <span className="mt-1 text-xs text-zinc-500">
                {access.member.name || access.member.email} · {access.member.role_label}
              </span>
            )}
          </div>
        )}

        <nav className="flex-1 py-3 px-2 overflow-y-auto space-y-1">
          {navItems.map((item) => {
            // Prefix match so sub-pages (e.g. /studio/live/console) keep
            // their section highlighted; Dashboard ("/studio") stays exact.
            const path = (pathname || "").replace(/\/$/, "");
            const isActive =
              item.href === "/studio"
                ? path === "/studio"
                : path === item.href || path.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-4 px-4 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "bg-[#272727] font-medium text-white"
                    : "text-zinc-400 hover:bg-[#1f1f1f] hover:text-zinc-200"
                }`}
              >
                <Icon
                  size={20}
                  className={isActive ? "text-white" : "text-zinc-400"}
                />
                {isOpen && <span>{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* {Distributor?.type === "producer" && isOpen && (
          <div className="p-2 text-center border-t border-[#272727] space-y-1">
            <div className="text-xs text-zinc-500 px-4 py-2.5">
              <h1 className="font-semibold text-zinc-400">
                Production WorkSpace
              </h1>
              <p className="text-zinc-500 text-xs mt-1">
                Ready to take your film production to the next level? Explore
                our advanced tools and features designed for professionals.
              </p>
              <p className="text-zinc-400 text-sm mt-2">
                Production tools coming up soon! Stay tuned for updates.
              </p>
            </div>
          </div>
        )} */}

        <div className="p-2 border-t border-[#272727] space-y-1">
          <button
            onClick={openSettings}
            className="w-full flex items-center gap-4 px-4 py-2.5 rounded-lg text-sm text-zinc-400 hover:bg-[#1f1f1f] hover:text-zinc-200 transition-colors"
          >
            <Settings size={20} />
            {isOpen && <span>Settings</span>}
          </button>
          <button className="w-full flex items-center gap-4 px-4 py-2.5 rounded-lg text-sm text-zinc-400 hover:bg-[#1f1f1f] hover:text-zinc-200 transition-colors">
            <MessageSquarePlus size={20} />
            {isOpen && <span>Send feedback</span>}
          </button>
          <Link
            href="/studio/policy/content/"
            className="w-full flex items-center gap-4 px-4 py-2.5 rounded-lg text-sm text-zinc-400 hover:bg-[#1f1f1f] hover:text-zinc-200 transition-colors"
          >
            <CircleQuestionMark size={20} />
            {isOpen && <span>Content Policy</span>}
          </Link>
        </div>
      </aside>
    </>
  );
}
