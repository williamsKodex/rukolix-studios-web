// "use client";

// import { useEffect, useRef } from "react";
// import {
//   Home,
//   Building2,
//   Banknote,
//   UserCheck,
//   GraduationCap,
//   Code2,
//   Glasses,
//   Newspaper,
//   CircleHelp,
// } from "lucide-react";

// const OPTIONS = [
//   { id: "artist", label: "Artist (Actors) Management", icon: Home },
//   { id: "team", label: "Dream Team", icon: Building2 },
//   { id: "partner", label: "Partnership", icon: Banknote },
//   { id: "sponsor", label: "Sponsorship", icon: UserCheck },
//   { id: "distribution", label: "Content Distribution", icon: GraduationCap },
//   { id: "media", label: "Media", icon: Newspaper },
// ];

// function CloseIcon() {
//   return (
//     <svg
//       width="18"
//       height="18"
//       viewBox="0 0 24 24"
//       fill="none"
//       stroke="currentColor"
//       strokeWidth="2"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       aria-hidden="true"
//     >
//       <line x1="6" y1="6" x2="18" y2="18" />
//       <line x1="18" y1="6" x2="6" y2="18" />
//     </svg>
//   );
// }

// /**
//  * "Find Your Perfect Fit" selector modal.
//  *
//  * Controlled component: `isOpen` decides whether the native <dialog> is
//  * shown, `onClose` fires whenever it's dismissed (Escape, backdrop click,
//  * the X button), and `onSelect` fires with the chosen option's id when a
//  * card is clicked.
//  */
// export default function FindYourFitModal({ isOpen, onClose, onSelect }) {
//   const dialogRef = useRef(null);

//   // Open/close the native <dialog> to match `isOpen`, and lock/unlock body
//   // scroll while it's open.
//   useEffect(() => {
//     const dialog = dialogRef.current;
//     if (!dialog) return;

//     if (isOpen) {
//       if (!dialog.open) dialog.showModal();
//       document.body.style.overflow = "hidden";
//     } else {
//       if (dialog.open) dialog.close();
//       document.body.style.overflow = "";
//     }

//     return () => {
//       document.body.style.overflow = "";
//     };
//   }, [isOpen]);

//   // The <dialog> closes itself on Escape by default — just listen for the
//   // resulting "close" event (fired for Escape, the X button, and backdrop
//   // clicks alike) so React state stays in sync.
//   useEffect(() => {
//     const dialog = dialogRef.current;
//     if (!dialog) return;
//     dialog.addEventListener("close", onClose);
//     return () => dialog.removeEventListener("close", onClose);
//   }, [onClose]);

//   // Clicking the backdrop (outside the dialog's own content box) reports
//   // the <dialog> element itself as the click target.
//   function handleBackdropClick(e) {
//     if (e.target === dialogRef.current) {
//       dialogRef.current?.close();
//     }
//   }

//   function handleOptionClick(id) {
//     onSelect?.(id);
//     dialogRef.current?.close();
//   }

//   return (
//     <dialog
//       ref={dialogRef}
//       onClick={handleBackdropClick}
//       aria-labelledby="fit-modal-title"
//       className="m-auto w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-[28px] bg-[#141414] p-0 text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
//     >
//       <div className="relative p-6 sm:p-9">
//         <button
//           type="button"
//           onClick={() => dialogRef.current?.close()}
//           className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full text-white/50 hover:text-white"
//           aria-label="Close"
//         >
//           <CloseIcon />
//         </button>

//         <h2
//           id="fit-modal-title"
//           className="text-2xl font-bold text-white sm:text-3xl"
//         >
//           Find Your Perfect Fit
//         </h2>
//         <p className="mt-2 text-sm text-neutral-400 sm:text-base">
//           What will you be using our website for?
//         </p>

//         {/* Always 3 columns, mobile included, so cards stay side by side */}
//         <div className="mt-5 grid grid-cols-3 gap-3 sm:mt-6 sm:gap-4">
//           {OPTIONS.map(({ id, label, icon: Icon }) => (
//             <button
//               key={id}
//               type="button"
//               onClick={() => handleOptionClick(id)}
//               className="flex flex-col items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#1c1c1c] px-2 py-5 text-center transition-colors hover:border-[#e02020]/50 hover:bg-[#221414] sm:gap-3 sm:py-8"
//             >
//               <Icon
//                 className="h-7 w-7 text-[#e02020] sm:h-9 sm:w-9"
//                 strokeWidth={1.75}
//                 aria-hidden="true"
//               />
//               <span className="text-xs font-medium text-white sm:text-base">
//                 {label}
//               </span>
//             </button>
//           ))}
//         </div>
//       </div>
//     </dialog>
//   );
// }

"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  Drama,
  Users,
  Handshake,
  Award,
  Share2,
  Newspaper,
} from "lucide-react";

const OPTIONS = [
  {
    id: "artist",
    label: "Artist (Actors) Management",
    icon: Drama,
    href: "/artist-management",
  },
  {
    id: "team",
    label: "Dream Team",
    icon: Users,
    href: "/team",
  },
  {
    id: "partner",
    label: "Partnership",
    icon: Handshake,
    href: "/partners",
  },
  {
    id: "investor",
    label: "Investors & Sponsors  ",
    icon: Award,
    href: "/investors",
  },
  {
    id: "distribution",
    label: "Content Distribution",
    icon: Share2,
    href: "/partners/distribute/",
  },
  {
    id: "media",
    label: "Media",
    icon: Newspaper,
    href: "https://media.rukolix.net",
  },
];

function CloseIcon() {
  return (
    <svg
      width="18"
      height="18"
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

/**
 * "Find Your Perfect Fit" selector modal.
 *
 * Controlled component: `isOpen` decides whether the native <dialog> is
 * shown, `onClose` fires whenever it's dismissed (Escape, backdrop click,
 * the X button). Each option is a real, clickable Next.js <Link> — not
 * just a button that reports a selection — so it actually navigates
 * somewhere. `onSelect` still fires first (e.g. for analytics) and the
 * modal closes itself before the navigation completes.
 */
export default function FindYourFitModal({ isOpen, onClose, onSelect }) {
  const dialogRef = useRef(null);

  // Open/close the native <dialog> to match `isOpen`, and lock/unlock body
  // scroll while it's open.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) dialog.showModal();
      document.body.style.overflow = "hidden";
    } else {
      if (dialog.open) dialog.close();
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // The <dialog> closes itself on Escape by default — just listen for the
  // resulting "close" event (fired for Escape, the X button, and backdrop
  // clicks alike) so React state stays in sync.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, [onClose]);

  // Clicking the backdrop (outside the dialog's own content box) reports
  // the <dialog> element itself as the click target.
  function handleBackdropClick(e) {
    if (e.target === dialogRef.current) {
      dialogRef.current?.close();
    }
  }

  function handleOptionClick(id) {
    onSelect?.(id);
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      onClick={handleBackdropClick}
      aria-labelledby="fit-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-[28px] bg-[#141414] p-0 text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="relative p-6 sm:p-9">
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full text-white/50 hover:text-white"
          aria-label="Close"
        >
          <CloseIcon />
        </button>

        <h2
          id="fit-modal-title"
          className="text-2xl font-bold text-white sm:text-3xl"
        >
          Find Your Perfect Fit
        </h2>
        <p className="mt-2 text-sm text-neutral-400 sm:text-base">
          What will you be using our website for?
        </p>

        {/* Always 3 columns, mobile included, so cards stay side by side */}
        <div className="mt-5 grid grid-cols-3 gap-3 sm:mt-6 sm:gap-4">
          {OPTIONS.map(({ id, label, icon: Icon, href }) => (
            <Link
              key={id}
              href={href}
              onClick={() => handleOptionClick(id)}
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#1c1c1c] px-2 py-5 text-center transition-colors hover:border-[#e02020]/50 hover:bg-[#221414] sm:gap-3 sm:py-8"
            >
              <Icon
                className="h-7 w-7 text-[#e02020] sm:h-9 sm:w-9"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-white sm:text-base">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </dialog>
  );
}
