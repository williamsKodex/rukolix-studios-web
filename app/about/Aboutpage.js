"use client";

import Image from "next/image";
import Link from "next/link";
import { Caveat } from "next/font/google";
import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  Compass,
  Telescope,
  Sparkles,
  Users,
  Globe2,
  Heart,
  Rocket,
  ShieldCheck,
  TrendingUp,
  Repeat,
  Layers,
  Handshake,
} from "lucide-react";
import AboutUsHero from "@/Components/about/AboutUsHero";
import OurNextExperience from "@/Components/about/OurNextExperience";
import FounderLetter from "@/Components/about/FounderLetter";
import OurStory from "@/Components/about/OurStory";
import WhyPartner from "@/Components/about/WhyPartner";
import TrustedBy from "@/Components/about/TrustedBy";
import Values from "@/Components/about/OurValuse";
import Timeline from "@/Components/about/Timeline";
import Leadership from "@/Components/about/Leadership";
import PartnerCTA from "@/Components/about/PartnerCTA";
import RootLayout from "@/Components/RootLayouts";

export default function Aboutpage() {
  return (
    <RootLayout>
      <main className="min-h-screen bg-black">
        <AboutUsHero
          HERO_IMAGE={{
            src: "https://jobs.netflixhouse.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2FWelcome_To_Hawkins.156zfbf5q.bs_.png&w=1920&q=75",
            alt: "About Us",
          }}
        />
        {/* <MissionVision /> */}
        <FounderLetter
          FOUNDER_IMAGE={{
            src: "/office.jpg",
            alt: "Founder",
          }}
        />
        <OurStory
        // STORY_IMAGE={{
        //   src: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8Y29tcGFueXxlbnwwfHwwfHx8MA%3D%3D",
        //   alt: "Our Story",
        // }}
        />
        <WhyPartner
        // bikeImage={{
        //   src: "https://images.unsplash.com/photo-1542204637-e67bc7d41e48?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTF8fGZpbG0lMjByb29sbHxlbnwwfHwwfHx8MA%3D%3D",
        //   alt: "Why Partner",
        // }}
        />
        <TrustedBy />
        <Values />
        <Timeline />

        {/* <Leadership /> */}
        <PartnerCTA />
      </main>
    </RootLayout>
  );
}
