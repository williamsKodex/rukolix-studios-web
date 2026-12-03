"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useSpring } from "framer-motion";

/* ---------------------------------------------------------
   Lumen Creator Program — original landing page (JavaScript)
   Fonts expected in globals.css / layout.js:
   Space Grotesk (display), Inter (body), IBM Plex Mono (labels)
--------------------------------------------------------- */

function CountUp({ to, suffix = "", duration = 1.6 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { duration: duration * 1000, bounce: 0 });
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (inView) mv.set(to);
  }, [inView, to, mv]);

  useEffect(() => {
    const unsub = spring.on("change", (v) =>
      setDisplay(Math.floor(v).toLocaleString()),
    );
    return unsub;
  }, [spring]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

function Aurora() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full blur-[120px]"
        style={{
          background: "radial-gradient(circle, #7C5CFF66, transparent 70%)",
        }}
        animate={{ x: [0, 60, -40, 0], y: [0, 40, -20, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/3 right-1/4 h-[460px] w-[460px] rounded-full blur-[120px]"
        style={{
          background: "radial-gradient(circle, #00E6D255, transparent 70%)",
        }}
        animate={{ x: [0, -50, 30, 0], y: [0, -30, 50, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-0 left-1/3 h-[400px] w-[400px] rounded-full blur-[110px]"
        style={{
          background: "radial-gradient(circle, #FF5CA855, transparent 70%)",
        }}
        animate={{ x: [0, 40, -60, 0], y: [0, -40, 20, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#0B0B0D_75%)]" />
    </div>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
      variants={fadeUp}
      transition={{ duration: 0.6, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}

const benefits = [
  {
    label: "Revenue share",
    title: "Keep the majority of what your audience generates",
    copy: "Ad revenue, memberships, and tips are split in your favor, paid out monthly with full transparency into every line.",
  },
  {
    label: "Creator support",
    title: "A real team, not a ticket queue",
    copy: "Priority support routes you to specialists who know monetization policy, not a script — most requests resolved in under a day.",
  },
  {
    label: "Growth tools",
    title: "Analytics built for decisions, not vanity metrics",
    copy: "Retention curves, audience overlap, and payout forecasting live in one dashboard so you know what to make next.",
  },
  {
    label: "Early access",
    title: "New formats before they're public",
    copy: "Program members test upcoming monetization formats and shape the rollout with direct feedback channels to the product team.",
  },
];

const requirements = [
  {
    stage: "Step 1",
    title: "500 followers",
    copy: "Reach a verified audience threshold on your channel.",
  },
  {
    stage: "Step 2",
    title: "3,000 watch hours",
    copy: "Accrued over the trailing 12 months across public uploads.",
  },
  {
    stage: "Step 3",
    title: "Community guidelines check",
    copy: "A standing account in good policy standing, reviewed automatically.",
  },
  {
    stage: "Step 4",
    title: "Approval",
    copy: "Most applications are reviewed within 30 days of submission.",
  },
];

const faqs = [
  {
    q: "How fast is the review?",
    a: "Most applications get a decision within 30 days. You'll get an email the moment a reviewer makes a call either way.",
  },
  {
    q: "Can I reapply if I'm not approved?",
    a: "Yes — there's no penalty. Address the feedback in your decision email and you can reapply after 30 days.",
  },
  {
    q: "When do payouts happen?",
    a: "Payouts run monthly, once your balance clears the minimum threshold and any prior-month holds have settled.",
  },
  {
    q: "Does this affect who owns my content?",
    a: "No. You retain full ownership of everything you upload. The program only changes how monetization is shared.",
  },
];

function FAQItem({ q, a, isOpen, onClick }) {
  return (
    <div className="border-b border-white/10">
      <button
        onClick={onClick}
        className="flex w-full items-center justify-between py-6 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7C5CFF]"
      >
        <span className="font-[var(--font-display)] text-lg text-white">
          {q}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.25 }}
          className="ml-6 shrink-0 text-2xl text-[#00E6D2]"
        >
          +
        </motion.span>
      </button>
      <motion.div
        initial={false}
        animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="overflow-hidden"
      >
        <p className="pb-6 max-w-2xl text-[15px] leading-relaxed text-white/60">
          {a}
        </p>
      </motion.div>
    </div>
  );
}

export default function Distributorpage() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-white antialiased selection:bg-[#7C5CFF] selection:text-white">
      {/* NAV */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-7">
        <div className="flex items-center gap-2 font-[var(--font-display)] text-lg font-semibold tracking-tight">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#7C5CFF] to-[#00E6D2]" />
          Lumen
        </div>
        <nav className="hidden gap-8 text-sm text-white/60 md:flex">
          <a href="#benefits" className="transition hover:text-white">
            Benefits
          </a>
          <a href="#requirements" className="transition hover:text-white">
            Requirements
          </a>
          <a href="#faq" className="transition hover:text-white">
            FAQ
          </a>
        </nav>
        <button className="rounded-full border border-white/15 px-4 py-2 text-sm transition hover:border-white/40">
          Sign in
        </button>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden px-6 pb-28 pt-16 text-center">
        <Aurora />
        <div className="relative z-10 mx-auto max-w-3xl">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-5 font-[var(--font-mono)] text-xs uppercase tracking-[0.25em] text-[#00E6D2]"
          >
            Lumen Creator Program
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-[var(--font-display)] text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl"
          >
            Turn your channel
            <br />
            into a living
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mx-auto mt-6 max-w-xl text-lg text-white/60"
          >
            Join creators earning real revenue from ads, memberships, and tips —
            with a payout structure that stays on your side as you grow.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-4"
          >
            <button className="rounded-full bg-white px-7 py-3.5 text-sm font-medium text-black transition hover:scale-[1.03] active:scale-[0.98]">
              Apply now
            </button>
            <button className="rounded-full border border-white/15 px-7 py-3.5 text-sm font-medium text-white/80 transition hover:border-white/40 hover:text-white">
              See requirements
            </button>
          </motion.div>
        </div>
      </section>

      {/* STATS */}
      <section className="relative z-10 mx-auto -mt-10 grid max-w-5xl grid-cols-2 gap-6 px-6 pb-24 md:grid-cols-4">
        {[
          { to: 2.4, suffix: "M+", label: "Active creators" },
          { to: 84, suffix: "%", label: "Avg. revenue share" },
          { to: 30, suffix: " days", label: "Review time" },
          { to: 190, suffix: "+", label: "Countries paid out" },
        ].map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08}>
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-center">
              <div className="font-[var(--font-display)] text-3xl font-semibold text-white">
                <CountUp to={s.to} suffix={s.suffix} />
              </div>
              <div className="mt-2 font-[var(--font-mono)] text-xs uppercase tracking-wide text-white/40">
                {s.label}
              </div>
            </div>
          </Reveal>
        ))}
      </section>

      {/* BENEFITS */}
      <section id="benefits" className="mx-auto max-w-6xl px-6 py-24">
        <Reveal>
          <p className="font-[var(--font-mono)] text-xs uppercase tracking-[0.25em] text-[#7C5CFF]">
            Why join
          </p>
          <h2 className="mt-4 max-w-xl font-[var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            Everything you need to make your channel a business
          </h2>
        </Reveal>
        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 md:grid-cols-2">
          {benefits.map((b, i) => (
            <Reveal key={b.title} delay={i * 0.06}>
              <div className="h-full bg-[#0B0B0D] p-8 transition hover:bg-white/[0.03]">
                <span className="font-[var(--font-mono)] text-xs uppercase tracking-wide text-[#00E6D2]">
                  {b.label}
                </span>
                <h3 className="mt-4 font-[var(--font-display)] text-xl font-semibold">
                  {b.title}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-white/55">
                  {b.copy}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* REQUIREMENTS */}
      <section id="requirements" className="mx-auto max-w-5xl px-6 py-24">
        <Reveal>
          <p className="font-[var(--font-mono)] text-xs uppercase tracking-[0.25em] text-[#7C5CFF]">
            Getting in
          </p>
          <h2 className="mt-4 max-w-xl font-[var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            Four checks. That's the whole application.
          </h2>
        </Reveal>
        <div className="relative mt-16">
          <div className="absolute left-[15px] top-2 bottom-2 hidden w-px bg-gradient-to-b from-[#7C5CFF] via-white/15 to-transparent md:block" />
          <div className="space-y-10">
            {requirements.map((r, i) => (
              <Reveal key={r.title} delay={i * 0.08}>
                <div className="flex items-start gap-6">
                  <div className="relative z-10 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#7C5CFF]/50 bg-[#0B0B0D] font-[var(--font-mono)] text-xs text-[#7C5CFF]">
                    {i + 1}
                  </div>
                  <div>
                    <p className="font-[var(--font-mono)] text-xs uppercase tracking-wide text-white/40">
                      {r.stage}
                    </p>
                    <h3 className="mt-1 font-[var(--font-display)] text-xl font-semibold">
                      {r.title}
                    </h3>
                    <p className="mt-2 max-w-md text-[15px] text-white/55">
                      {r.copy}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-6 py-24">
        <Reveal>
          <p className="font-[var(--font-mono)] text-xs uppercase tracking-[0.25em] text-[#7C5CFF]">
            Questions
          </p>
          <h2 className="mt-4 font-[var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            Frequently asked
          </h2>
        </Reveal>
        <div className="mt-12">
          {faqs.map((f, i) => (
            <FAQItem
              key={f.q}
              q={f.q}
              a={f.a}
              isOpen={openFaq === i}
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
            />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative mx-auto mt-8 mb-24 max-w-6xl overflow-hidden rounded-[2.5rem] border border-white/10 px-6 py-20 text-center">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#7C5CFF]/20 via-transparent to-[#00E6D2]/20" />
        <Reveal>
          <h2 className="mx-auto max-w-xl font-[var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            Your next upload could be the one that qualifies
          </h2>
          <p className="mx-auto mt-4 max-w-md text-white/60">
            Applications take about five minutes. You'll hear back either way.
          </p>
          <button className="mt-8 rounded-full bg-white px-8 py-3.5 text-sm font-medium text-black transition hover:scale-[1.03] active:scale-[0.98]">
            Apply now
          </button>
        </Reveal>
      </section>

      <footer className="border-t border-white/10 px-6 py-10 text-center text-xs text-white/30">
        Lumen Creator Program — a fictional demo page for design purposes.
      </footer>
    </div>
  );
}
