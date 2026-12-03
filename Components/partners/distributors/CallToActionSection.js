import Link from "next/link";
import { ArrowRight, Building2, Clapperboard } from "lucide-react";

/**
 * Partners page call to action. Joining now happens through the Studio
 * partner onboarding (/studio/onboarding): account, partner type, channel
 * profile, verification, agreement and payout, in one flow. The old
 * application form (POST /distributor-requests) is no longer offered here;
 * existing applications can still be reviewed in the admin panel.
 */
const PATHS = [
  {
    type: "creator",
    icon: Clapperboard,
    title: "Individual creator",
    text: "Filmmakers, skit makers, short-form creators and independent producers.",
  },
  {
    type: "distributor",
    icon: Building2,
    title: "Distributor / production house",
    text: "Production companies, distributors, studios and agencies with a catalogue.",
  },
];

export default function CallToActionSection() {
  return (
    <section className="relative w-full bg-[#030712] py-20 sm:py-28 md:py-36 px-4 sm:px-6 md:px-12 flex flex-col items-center justify-center text-center font-sans overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background: "radial-gradient(ellipse at 50% 50%, rgba(15, 32, 67, 0.9) 0%, rgba(3, 7, 18, 1) 85%)",
        }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f29370f_1px,transparent_1px),linear-gradient(to_bottom,#1f29370f_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] z-0 pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center max-w-4xl mx-auto w-full">
        <div className="flex items-center gap-1.5 mb-4">
          <span className="text-white/80 font-bold text-xs tracking-widest uppercase">JOIN RUKOLIX</span>
        </div>

        <h2 className="text-4xl xs:text-5xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-white leading-none mb-2">
          READY TO DISTRIBUTE
        </h2>
        <span className="text-4xl xs:text-5xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-[#7dd3fc] leading-none mb-6">
          YOUR STORY?
        </span>

        <p className="text-xs sm:text-sm md:text-base text-gray-300 font-normal leading-relaxed max-w-xl mb-10 px-2">
          Create your Rukolix Studios account, set up your channel and verify online. You can start uploading drafts right away.
        </p>

        <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2 text-left">
          {PATHS.map(({ type, icon: Icon, title, text }) => (
            <Link
              key={type}
              href={`/studio/onboarding?type=${type}`}
              className="group rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md transition hover:border-[#7dd3fc]/50 hover:bg-white/[0.07]"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#7dd3fc]/15 text-[#7dd3fc]">
                <Icon size={19} />
              </span>
              <p className="mt-4 font-bold text-white">{title}</p>
              <p className="mt-1 text-sm text-gray-400">{text}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-[#bae6fd] group-hover:gap-2.5 transition-all">
                Get started <ArrowRight size={15} />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4 text-sm">
          <Link href="/studio/login" className="text-gray-300 hover:text-white">
            Already a partner? <span className="font-bold text-[#bae6fd]">Sign in</span>
          </Link>
          <span className="hidden sm:inline text-white/20">•</span>
          <a href="mailto:info@rukolix.net" className="text-gray-300 hover:text-white">
            Contact the partner team
          </a>
        </div>
      </div>
    </section>
  );
}
