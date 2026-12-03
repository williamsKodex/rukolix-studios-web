"use client";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { Handshake } from "lucide-react";

export default function PartnerHero({ HERO_IMAGE, section }) {
  return (
    <section className="relative w-full bg-black">
      <div className="relative h-[78vh] w-full overflow-hidden sm:h-[80vh] md:h-[88vh]">
        <Image
          src={HERO_IMAGE.src}
          alt={HERO_IMAGE.alt}
          fill
          priority
          className="object-cover object-top"
        />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black to-transparent sm:h-40 md:h-48" />
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black via-black/85 to-transparent" />

        {/* Slow ambient glow — purely decorative motion for a premium feel */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          animate={{ opacity: [0.15, 0.3, 0.15] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          style={{
            background:
              "radial-gradient(50% 40% at 50% 20%, rgba(46,111,255,0.35) 0%, transparent 70%)",
          }}
        />

        <div className="absolute inset-x-0 bottom-0 z-10 px-4 text-center">
          {/* <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-[#8FB2FF]"
          >
            <Handshake size={15} className="text-cyan-400" />
            STRATEGIC ALLIANCES
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mx-auto max-w-4xl text-[#f5e08a] font-display text-4xl uppercase leading-[0.95] tracking-tight sm:text-6xl md:text-7xl"
          >
            POWERED BY STRATEGIC <br className="hidden sm:inline" />
            <span className={`${multi_gradient_text}`}>PARTNERSHIP</span>
          </motion.h1> */}
          {section}
        </div>
      </div>
    </section>
  );
}
