"use client";

import Image from "next/image";
import { motion } from "framer-motion";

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

export default function Leadership() {
  const TEAM = [
    {
      name: "Amara Chen",
      role: "Chief Executive Officer",
      image:
        "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8Y2VvfGVufDB8fDB8fHww",
    },
    {
      name: "Diego Alvarez",
      role: "Chief Creative Officer",
      image:
        "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8Y2VvfGVufDB8fDB8fHww",
    },
    {
      name: "Priya Nair",
      role: "VP, Experience Design",
      image:
        "https://images.unsplash.com/photo-1637684666772-1f215bfd0f5d?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTZ8fGNlb3xlbnwwfHwwfHx8MA%3D%3D",
    },
    {
      name: "Marcus Reid",
      role: "VP, Partnerships",
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8Y2VvfGVufDB8fDB8fHww",
    },
  ];

  return (
    <section className="w-full bg-[#000000] px-6 py-20 sm:px-10 md:py-28">
      <div className="mx-auto max-w-6xl">
        <FadeUp className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#ff5fa2]">
            The People Behind It
          </p>
          <h2 className="mt-3 font-display text-3xl uppercase leading-[0.95] tracking-tight text-white sm:text-5xl">
            Leadership
          </h2>
        </FadeUp>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {TEAM.map((member, index) => (
            <FadeUp key={member.name} delay={index * 0.05}>
              <div className="group overflow-hidden rounded-2xl border border-white/5 bg-[#111826]">
                <div className="relative aspect-[3/4] w-full overflow-hidden">
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    sizes="(min-width: 1024px) 22vw, 45vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 text-center">
                  <p className="text-sm font-semibold text-white sm:text-base">
                    {member.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                    {member.role}
                  </p>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}
