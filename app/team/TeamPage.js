"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { X as CloseX } from "lucide-react";
import TeamsHero from "@/Components/team/TeamHero";
import FindYourNextStarringRole from "@/Components/team/FindYourNextStarringRole";
import TeamCategoriesGrid from "@/Components/team/TeamCategoriesGrid";
import RootLayout from "@/Components/RootLayouts";

function LinkedinIcon({ className }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <line x1="7" y1="10" x2="7" y2="17" />
      <circle cx="7" cy="6.7" r="0.6" fill="currentColor" stroke="none" />
      <line x1="11" y1="10" x2="11" y2="17" />
      <path d="M11 13a2.5 2.5 0 0 1 5 0v4" />
    </svg>
  );
}

function XIcon({ className }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      aria-hidden="true"
      className={className}
    >
      <line x1="4.5" y1="4.5" x2="19.5" y2="19.5" />
      <line x1="19.5" y1="4.5" x2="4.5" y2="19.5" />
    </svg>
  );
}

// Swap every placeholder path below for real assets.
const HERO_IMAGE = {
  src: "https://jobs.netflixhouse.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2FTeamsHero.0uwwxj-21p8uc.png&w=1920&q=75",
  alt: "The Rukolix team collaborating in the studio",
};

const TEAM_STATS = [
  { value: "120+", label: "Team Members" },
  { value: "18", label: "Countries Represented" },
  { value: "9", label: "Studio Locations" },
  { value: "4.6yrs", label: "Average Tenure" },
];

// Each member's `bio` shows in the detail modal; keep card copy (role) short
// since it renders on every screen size, including mobile.
const TEAM_MEMBERS = [
  {
    id: "amara-chen",
    name: "Amara Chen",
    role: "Founder & CEO",
    department: "Leadership",
    image: "/team/amara-chen.jpg",
    bio: "Amara founded Rukolix after a decade in themed entertainment, convinced fans deserved experiences that lasted longer than a photo op. She now leads company strategy and new market expansion.",
    linkedin: "https://linkedin.com/in/amarachen",
    twitter: "https://twitter.com/amarachen",
  },
  {
    id: "diego-alvarez",
    name: "Diego Alvarez",
    role: "Chief Creative Officer",
    department: "Leadership",
    image: "/team/diego-alvarez.jpg",
    bio: "Diego oversees every creative universe Rukolix brings to life, from set design to narrative pacing. Previously art director for two major theme park attractions.",
    linkedin: "https://linkedin.com/in/diegoalvarez",
  },
  {
    id: "priya-nair",
    name: "Priya Nair",
    role: "VP, Experience Design",
    department: "Creative & Experience",
    image: "/team/priya-nair.jpg",
    bio: "Priya leads the studio designing every physical Rukolix location, balancing immersive storytelling with real-world logistics like crowd flow and accessibility.",
    linkedin: "https://linkedin.com/in/priyanair",
    twitter: "https://twitter.com/priyanair",
  },
  {
    id: "jonah-price",
    name: "Jonah Price",
    role: "Lead Set Designer",
    department: "Creative & Experience",
    image: "/team/jonah-price.jpg",
    bio: "Jonah translates concept art into buildable spaces, working hand in hand with fabrication partners across every flagship location.",
    linkedin: "https://linkedin.com/in/jonahprice",
  },
  {
    id: "mei-tanaka",
    name: "Mei Tanaka",
    role: "Narrative Director",
    department: "Creative & Experience",
    image: "/team/mei-tanaka.jpg",
    bio: "Mei shapes the storylines guests walk through, adapting source material into interactive plots without losing what fans love about the original.",
    twitter: "https://twitter.com/meitanaka",
  },
  {
    id: "sofia-martins",
    name: "Sofia Martins",
    role: "VP, Engineering",
    department: "Engineering & Product",
    image: "/team/sofia-martins.jpg",
    bio: "Sofia leads the team building the Rukolix streaming app, from Watch Party infrastructure to the recommendation engine.",
    linkedin: "https://linkedin.com/in/sofiamartins",
  },
  {
    id: "kwame-osei",
    name: "Kwame Osei",
    role: "Staff Engineer, Platform",
    department: "Engineering & Product",
    image: "/team/kwame-osei.jpg",
    bio: "Kwame keeps Rukolix's streaming platform fast and reliable at scale, with a focus on low-latency playback across devices.",
    linkedin: "https://linkedin.com/in/kwameosei",
    twitter: "https://twitter.com/kwameosei",
  },
  {
    id: "hana-kim",
    name: "Hana Kim",
    role: "Product Design Lead",
    department: "Engineering & Product",
    image: "/team/hana-kim.jpg",
    bio: "Hana designs the app experience fans use every day, from onboarding to the AI assistant's conversational flow.",
    linkedin: "https://linkedin.com/in/hanakim",
  },
  {
    id: "marcus-reid",
    name: "Marcus Reid",
    role: "VP, Partnerships",
    department: "Partnerships & Growth",
    image: "/team/marcus-reid.jpg",
    bio: "Marcus builds and manages Rukolix's relationships with studios, rights holders, and sponsors, translating IP into experiences fans can walk into.",
    linkedin: "https://linkedin.com/in/marcusreid",
  },
  {
    id: "leila-farouk",
    name: "Leila Farouk",
    role: "Director of Sponsorships",
    department: "Partnerships & Growth",
    image: "/team/leila-farouk.jpg",
    bio: "Leila works directly with brand partners to design sponsorship activations that feel native to each Rukolix experience.",
    twitter: "https://twitter.com/leilafarouk",
  },
  {
    id: "owen-clarke",
    name: "Owen Clarke",
    role: "Head of Global Expansion",
    department: "Partnerships & Growth",
    image: "/team/owen-clarke.jpg",
    bio: "Owen scopes and launches every new Rukolix market, from site selection to local hiring and community partnerships.",
    linkedin: "https://linkedin.com/in/owenclarke",
  },
];

const DEPARTMENTS = [
  "Leadership",
  "Creative & Experience",
  "Engineering & Product",
  "Partnerships & Growth",
];

function FadeUp({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Hero() {
  return (
    <section className="relative w-full bg-black">
      <div className="relative h-[55vh] w-full overflow-hidden sm:h-[60vh] md:h-[70vh]">
        <Image
          src={HERO_IMAGE.src}
          alt={HERO_IMAGE.alt}
          fill
          priority
          className="object-cover object-top"
        />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black to-transparent sm:h-40" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black via-black/85 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-10 text-center sm:pb-14 md:pb-16">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-[#8FB2FF]"
          >
            Our People
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mx-auto max-w-3xl font-display text-4xl uppercase leading-[0.95] tracking-tight text-white sm:text-6xl md:text-7xl"
          >
            Meet the Team Behind Rukolix
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mx-auto mt-5 max-w-xl text-base text-slate-300 sm:text-lg"
          >
            The designers, engineers, and storytellers turning fandom into
            experiences fans can actually step inside.
          </motion.p>
        </div>
      </div>
    </section>
  );
}

function TeamStats() {
  return (
    <section className="w-full bg-black px-6 py-14 sm:px-10 md:py-16">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-8">
        {TEAM_STATS.map(({ value, label }, index) => (
          <FadeUp key={label} delay={index * 0.05} className="text-center">
            <p className="font-display text-3xl text-[#ff5fa2] sm:text-4xl">
              {value}
            </p>
            <p className="mt-2 text-[11px] uppercase tracking-wider text-slate-400 sm:text-sm">
              {label}
            </p>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}

function MemberCard({ member, onOpen, index }) {
  return (
    <FadeUp delay={(index % 4) * 0.06}>
      <button
        type="button"
        onClick={() => onOpen(member)}
        className="group relative w-full overflow-hidden rounded-2xl border border-white/5 bg-[#0F1629] text-left"
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden">
          <Image
            src={member.image}
            alt={member.name}
            fill
            sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 45vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {/* Hover/tap overlay revealing quick socials, on top of a
              gradient so it stays readable on mobile too (opacity-100
              on the gradient below md:, since there's no hover on touch) */}
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/20 to-transparent p-4 opacity-100 transition-opacity duration-300 sm:opacity-0 sm:group-hover:opacity-100">
            <div className="flex items-center gap-3">
              {member.linkedin && (
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white"
                  aria-hidden="true"
                >
                  <LinkedinIcon className="h-4 w-4" />
                </span>
              )}
              {member.twitter && (
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white"
                  aria-hidden="true"
                >
                  <XIcon className="h-4 w-4" />
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="p-4">
          <p className="text-sm font-semibold text-white sm:text-base">
            {member.name}
          </p>
          <p className="mt-1 text-xs text-[#8FB2FF] sm:text-sm">
            {member.role}
          </p>
        </div>
      </button>
    </FadeUp>
  );
}

function DepartmentSection({ department, members, onOpen }) {
  return (
    <section className="w-full px-6 py-12 sm:px-10 md:py-16">
      <div className="mx-auto max-w-6xl">
        <FadeUp>
          <h2 className="font-display text-2xl uppercase leading-[0.95] tracking-tight text-white sm:text-3xl">
            {department}
          </h2>
        </FadeUp>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
          {members.map((member, index) => (
            <MemberCard
              key={member.id}
              member={member}
              onOpen={onOpen}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function MemberModal({ member, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (member) {
      if (!dialog.open) dialog.showModal();
      document.body.style.overflow = "hidden";
    } else {
      if (dialog.open) dialog.close();
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [member]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, [onClose]);

  function handleBackdropClick(e) {
    if (e.target === dialogRef.current) {
      dialogRef.current?.close();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClick={handleBackdropClick}
      aria-labelledby="team-member-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-[24px] bg-[#0a0e17] p-0 text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      {member && (
        <div className="relative">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white/80 hover:text-white"
            aria-label="Close"
          >
            <CloseX className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="relative h-64 w-full sm:h-72">
            <Image
              src={member.image}
              alt={member.name}
              fill
              sizes="(min-width: 640px) 512px, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0e17] to-transparent" />
          </div>

          <div className="px-6 pb-8 sm:px-8">
            <h3
              id="team-member-modal-title"
              className="-mt-6 font-display text-3xl uppercase leading-[0.95] tracking-tight text-white sm:text-4xl"
            >
              {member.name}
            </h3>
            <p className="mt-2 text-sm font-semibold text-[#8FB2FF] sm:text-base">
              {member.role} &middot; {member.department}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
              {member.bio}
            </p>

            {(member.linkedin || member.twitter) && (
              <div className="mt-6 flex items-center gap-3">
                {member.linkedin && (
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} on LinkedIn`}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                  >
                    <LinkedinIcon className="h-5 w-5" aria-hidden="true" />
                  </a>
                )}
                {member.twitter && (
                  <a
                    href={member.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} on X`}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                  >
                    <XIcon className="h-5 w-5" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

function JoinTeamCTA() {
  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-br from-[#1a1a18] to-black px-6 py-20 text-center sm:px-10 md:py-28">
      <FadeUp className="relative mx-auto max-w-2xl">
        <h2 className="font-display text-3xl uppercase leading-[0.95] tracking-tight text-white sm:text-5xl">
          We're Always Looking for More Storytellers
        </h2>
        <p className="mt-4 text-base text-slate-300 sm:text-lg">
          If building worlds fans want to live in sounds like your kind of work,
          we'd love to meet you.
        </p>
        <div className="mt-8">
          <Link
            href="/careers"
            className="inline-block rounded-full bg-white px-7 py-3.5 text-sm font-bold text-black transition-transform hover:scale-[1.03] active:scale-[0.98] sm:text-base"
          >
            View Open Roles
          </Link>
        </div>
      </FadeUp>
    </section>
  );
}

export default function TeamPage() {
  const [activeMember, setActiveMember] = useState(false);

  const membersByDepartment = DEPARTMENTS.map((department) => ({
    department,
    members: TEAM_MEMBERS.filter((member) => member.department === department),
  })).filter((group) => group.members.length > 0);

  return (
    <RootLayout>
      <main className="min-h-screen bg-black">
        {/* <Hero /> */}
        <TeamsHero />
        {/* <TeamStats /> */}
        <FindYourNextStarringRole />

        <TeamCategoriesGrid />

        <JoinTeamCTA />
      </main>
    </RootLayout>
  );
}
