import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Accessibility,
  Smile,
  Utensils,
  Wine,
  Gift,
  ArrowDown,
  ArrowUpRight,
  PartyPopper,
  Handshake,
  Wallet,
  Megaphone,
  X,
  Clock,
  CheckCircle2,
  // Instagram,
  // Twitter,
  // Youtube,
} from "lucide-react";

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

// Flip to `true` once applications are actually open — the modal
// content below switches automatically based on this flag.
const SIGNING_OPEN = false;

const REQUIREMENTS = [
  "At least one prior acting credit (film, series, stage, or verifiable online work)",
  "A headshot and a short showreel or self-tape (2–3 minutes)",
  "A valid means of identification for contract purposes",
  "Availability for a short video interview with our talent team",
];

const SOCIAL_LINKS = [
  {
    label: "Facebook",
    href: "https://facebook.com/@Officialrukolix",
    // icon: Instagram,
  },
  {
    label: "Tiktok",
    href: "https://tiktok.com/@rukolix",
    // icon: Twitter,
  },
  {
    label: "YouTube",
    href: "https://youtube.com/@rukolix",
    // icon: Youtube,
  },
];

function ApplyModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md rounded-3xl bg-[#1B1220] border border-white/10 p-6 sm:p-8 max-h-[85vh] overflow-y-auto"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#9B96A8] hover:text-white transition-colors"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {!SIGNING_OPEN ? (
          <>
            <div className="w-11 h-11 rounded-full bg-[#E8B33D]/10 flex items-center justify-center mb-5">
              <Clock size={20} className="text-[#E8B33D]" />
            </div>
            <h3 className="font-extrabold text-xl sm:text-2xl tracking-tight text-white mb-2">
              Signing is closed for now
            </h3>
            <p className="text-sm text-[#9B96A8] leading-relaxed mb-6">
              We're not accepting new artist applications at the moment. Follow
              us to know the moment signing reopens, we announce it there first,
              before anywhere else.
            </p>

            <div className="flex items-center gap-3 mb-2">
              {SOCIAL_LINKS.map((s) => (
                <>
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-white/5 border border-white/10 hover:border-[#E8B33D]/50 hover:bg-[#E8B33D]/10 flex items-center justify-center text-[#F5F3EE] transition-colors"
                    aria-label={s.label}
                  >
                    {/* <s.icon size={17} /> */}
                    <span>{s.label[0]}</span>
                  </a>
                  <span>{s.label}</span>
                </>
              ))}
            </div>

            {/* <p className="text-xs text-[#9B96A8]/70 mt-4">
              Want to get a head start? Here's what we'll ask for once signing
              opens:
            </p>
            <ul className="mt-3 space-y-2">
              {REQUIREMENTS.map((r) => (
                <li
                  key={r}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-[#F5F3EE]/70"
                >
                  <CheckCircle2
                    size={14}
                    className="text-[#E8B33D] shrink-0 mt-0.5"
                  />
                  <span className="leading-snug">{r}</span>
                </li>
              ))}
            </ul> */}
          </>
        ) : (
          <>
            <div className="w-11 h-11 rounded-full bg-[#E8B33D]/10 flex items-center justify-center mb-5">
              <CheckCircle2 size={20} className="text-[#E8B33D]" />
            </div>
            <h3 className="font-extrabold text-xl sm:text-2xl tracking-tight text-white mb-2">
              Applications are open
            </h3>
            <p className="text-sm text-[#9B96A8] leading-relaxed mb-6">
              Before you apply, make sure you have the following ready — it
              speeds up review on our end.
            </p>

            <ul className="space-y-2.5 mb-7">
              {REQUIREMENTS.map((r) => (
                <li
                  key={r}
                  className="flex items-start gap-2.5 text-sm text-[#F5F3EE]/80"
                >
                  <CheckCircle2
                    size={15}
                    className="text-[#E8B33D] shrink-0 mt-0.5"
                  />
                  <span className="leading-snug">{r}</span>
                </li>
              ))}
            </ul>

            <a
              href="/careers/"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#E8B33D] hover:bg-[#f2c15a] text-[#0B0B14] text-sm font-semibold py-3 px-6 rounded-full transition-colors"
            >
              Start application
              <ArrowUpRight size={16} />
            </a>
          </>
        )}
      </motion.div>
    </div>
  );
}

export default function EventSection() {
  const [showModal, setShowModal] = useState(false);

  return (
    // Outer background — sampled #210D0E
    <section id="join" className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute -bottom-40 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full opacity-[0.12] blur-[120px]"
        style={{
          background: "radial-gradient(circle, #E8B33D 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />
      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 py-20 sm:py-28 text-center">
        <div className="flex items-center justify-center gap-6 mb-6 text-[#E8B33D]">
          <Handshake size={22} />
          <Wallet size={22} />
          <Megaphone size={22} />
        </div>
        <h2 className="font-extrabold text-3xl sm:text-5xl tracking-tight mb-4">
          Ready to start the acting journey with us?
        </h2>
        <p className="text-[#9B96A8] text-sm sm:text-base mb-9 max-w-md mx-auto leading-relaxed">
          Sign with Rukolix Studios and get a continuing share of what your
          titles earn, plus a team putting you forward for the deals that come
          next.
        </p>

        <div className="grid sm:grid-cols-2 gap-6 max-w-xl mx-auto mb-10 text-left bg-[#15151F]/60 border border-white/10 p-6 rounded-2xl backdrop-blur-sm">
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E8B33D]">
              Actors Benefits
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-[#F5F3EE]/80">
              <li className="flex items-center gap-2">
                <Users className="text-[#E8B33D]" size={14} /> Continuous
                Payment program
              </li>
              <li className="flex items-center gap-2">
                <Accessibility className="text-[#E8B33D]" size={14} /> Legal
                agreement protection
              </li>
              <li className="flex items-center gap-2">
                <PartyPopper className="text-[#E8B33D]" size={14} /> Continuous
                opportunities
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E8B33D]">
              Representation
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-[#F5F3EE]/80">
              <li className="flex items-center gap-2">
                <Utensils className="text-[#E8B33D]" size={14} /> Brand deal
                brokering
              </li>
              <li className="flex items-center gap-2">
                <Wine className="text-[#E8B33D]" size={14} /> Promotional
                support
              </li>
              <li className="flex items-center gap-2">
                <Gift className="text-[#E8B33D]" size={14} /> Transparent
                payouts
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => setShowModal(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#E8B33D] hover:bg-[#f2c15a] text-[#0B0B14] text-sm font-semibold py-3 px-6 rounded-full transition-colors"
          >
            Apply to sign
            <ArrowUpRight size={16} />
          </button>
          <a
            href="mailto:actors@rukolix.com"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-white/15 hover:border-white/30 text-[#F5F3EE] text-sm font-medium py-3 px-6 rounded-full transition-colors"
          >
            Talk to our team
          </a>
        </div>
      </div>

      <AnimatePresence>
        {showModal && <ApplyModal onClose={() => setShowModal(false)} />}
      </AnimatePresence>
    </section>
  );
}
