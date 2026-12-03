"use client";

import { useEffect, useState } from "react";
import Footer from "@/Components/home/Footer";
import Header from "@/Components/home/Header";
import { motion, AnimatePresence } from "framer-motion";
import {
  Handshake,
  Sparkles,
  ArrowUpRight,
  Tv,
  Globe2,
  Newspaper,
  Loader2,
  X,
  CheckCircle2,
} from "lucide-react";
import { api } from "@/lib/api/axiosApi";
import PartnerHero from "@/Components/partners/PartnerHero";
// import { api } from "@/util/api";

/* -------------------------------------------------------------------------
   BRAND
   Rukolix's actual palette (red / gold / near-black / cream) instead of a
   generic cyan-purple-pink SaaS glow — keeps this page visually part of
   the same brand as the rest of the product.
------------------------------------------------------------------------- */
const RED = "#E6392F";
const GOLD = "#D4AF37";
const CREAM = "#EDE2C7";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

function formatEventDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

/* -------------------------------------------------------------------------
   BECOME A PARTNER — inline inquiry form
------------------------------------------------------------------------- */

function PartnerInquiryForm({ onClose, onSubmitted }) {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    company: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const { data } = await api.post("partners/inquiries", form);
      onSubmitted(
        data?.message || "Thanks — our partnerships team will be in touch.",
      );
    } catch (err) {
      const details = err?.response?.data?.details;
      const firstDetail = details ? Object.values(details)[0]?.[0] : null;
      setError(
        firstDetail ||
          err?.response?.data?.error ||
          "Couldn't send that. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <motion.form
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.25 }}
      onSubmit={handleSubmit}
      className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-black/40 p-5 text-left sm:p-6"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-white">
          Tell us about your organization
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="text-white/50 hover:text-white"
        >
          <X size={16} />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          required
          type="text"
          placeholder="Full name"
          value={form.full_name}
          onChange={(e) => update("full_name", e.target.value)}
          className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/40 outline-none focus:border-[var(--gold)]"
          style={{ "--gold": GOLD }}
        />
        <input
          required
          type="email"
          placeholder="Work email"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/40 outline-none focus:border-[var(--gold)]"
          style={{ "--gold": GOLD }}
        />
        <input
          type="text"
          placeholder="Company / studio (optional)"
          value={form.company}
          onChange={(e) => update("company", e.target.value)}
          className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/40 outline-none focus:border-[var(--gold)] sm:col-span-2"
          style={{ "--gold": GOLD }}
        />
        <textarea
          placeholder="What would you like to build together? (optional)"
          rows={3}
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/40 outline-none focus:border-[var(--gold)] sm:col-span-2"
          style={{ "--gold": GOLD }}
        />
      </div>

      {error && <p className="mt-3 text-xs text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition-transform hover:scale-[1.01] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-8"
        style={{
          background: `linear-gradient(90deg, ${RED} 0%, ${GOLD} 100%)`,
        }}
      >
        {submitting && <Loader2 size={15} className="animate-spin" />}
        {submitting ? "Sending…" : "Send inquiry"}
      </button>
    </motion.form>
  );
}

/* -------------------------------------------------------------------------
   PAGE
------------------------------------------------------------------------- */

export default function PartnersPage() {
  const [partners, setPartners] = useState([]);
  const [loadingPartners, setLoadingPartners] = useState(true);
  const [partnersError, setPartnersError] = useState("");

  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventsError, setEventsError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("partners");
        setPartners(data?.partners ?? []);
      } catch (err) {
        setPartnersError(
          err?.response?.data?.error || "Couldn't load our partners right now.",
        );
      } finally {
        setLoadingPartners(false);
      }
    })();

    (async () => {
      try {
        const { data } = await api.get("partners/events");
        setEvents(data?.data ?? []);
      } catch (err) {
        setEventsError(
          err?.response?.data?.error || "Couldn't load recent news right now.",
        );
      } finally {
        setLoadingEvents(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-[#07060a] font-sans text-white antialiased">
      <style jsx>{`
        .partner-card {
          position: relative;
          border-radius: 18px;
          padding: 1px;
          background: linear-gradient(
            160deg,
            rgba(212, 175, 55, 0.55) 0%,
            rgba(230, 57, 47, 0.25) 55%,
            rgba(255, 255, 255, 0.06) 100%
          );
          transition:
            transform 0.3s ease,
            box-shadow 0.3s ease;
        }
        .partner-card:hover {
          transform: translateY(-3px);
          box-shadow:
            0 0 0 1px rgba(212, 175, 55, 0.4),
            0 20px 40px -20px rgba(230, 57, 47, 0.35);
        }
        .partner-card-inner {
          border-radius: 17px;
          background: linear-gradient(180deg, #14100d 0%, #0c0a08 100%);
          height: 100%;
          width: 100%;
        }
        .partner-logo {
          filter: grayscale(1) brightness(1.15);
          opacity: 0.75;
          transition:
            filter 0.3s ease,
            opacity 0.3s ease;
        }
        .partner-card:hover .partner-logo {
          filter: grayscale(0);
          opacity: 1;
        }
        .hero-glow {
          position: absolute;
          inset: -20% -10% auto -10%;
          height: 620px;
          background: radial-gradient(
            60% 60% at 50% 20%,
            rgba(230, 57, 47, 0.22) 0%,
            rgba(212, 175, 55, 0.12) 45%,
            transparent 75%
          );
          filter: blur(60px);
          pointer-events: none;
          z-index: 0;
        }
        .gold-text {
          background: linear-gradient(
            90deg,
            ${GOLD} 0%,
            ${CREAM} 50%,
            ${GOLD} 100%
          );
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .glass-pill {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(212, 175, 55, 0.3);
          backdrop-filter: blur(12px);
        }
        .event-row {
          border-left: 2px solid rgba(212, 175, 55, 0.25);
          transition:
            border-color 0.25s ease,
            background-color 0.25s ease;
        }
        .event-row:hover {
          border-left-color: ${GOLD};
          background-color: rgba(255, 255, 255, 0.02);
        }
      `}</style>

      <Header />

      {/* HERO SECTION */}
      <PartnerHero
        HERO_IMAGE={{
          src: "/rukolix_pattern_1080p.png",
          alt: "Rukolix Studios Partners Hero Image",
        }}
        // multi_gradient_text={"multi-gradient-text"}
        section={
          <div className="pt-6 text-center">
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="glass-pill mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5"
            >
              <Handshake size={14} style={{ color: GOLD }} />
              <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
                Strategic Alliances
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mx-auto max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl"
            >
              Powered by Strategic <br className="hidden sm:inline" />
              <span className="gold-text">Partnerships</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base"
            >
              We join forces with continental visionaries and global platforms
              to bring synchronized African cinema and streaming experiences to
              audiences everywhere.
            </motion.p>
          </div>
        }
      />

      <div className="hero-glow" />

      <div className="relative z-10 mx-auto max-w-6xl space-y-24 px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        {/* HERO */}

        {/* PARTNERS */}
        <section className="space-y-7">
          <div className="flex flex-col justify-between gap-2 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
            <div>
              <div
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                style={{ color: GOLD }}
              >
                <Globe2 size={13} />
                Network
              </div>
              <h2 className="text-xl font-bold sm:text-2xl">Our Partners</h2>
            </div>
            <p className="text-xs text-white/45">
              Trusted ecosystem leaders &amp; co-creators.
            </p>
          </div>

          {loadingPartners ? (
            <div className="flex justify-center py-14">
              <Loader2 size={22} className="animate-spin text-white/40" />
            </div>
          ) : partnersError ? (
            <p className="rounded-xl border border-dashed border-white/10 py-10 text-center text-sm text-white/50">
              {partnersError}
            </p>
          ) : partners.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/10 py-10 text-center text-sm text-white/50">
              Partner announcements are on the way.
            </p>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3"
            >
              {partners.map((partner) => {
                const Card = (
                  <div className="partner-card-inner flex flex-col justify-between p-4 sm:p-5">
                    <div className="mb-4 flex w-full items-center justify-between">
                      <div className="h-10 w-10 overflow-hidden rounded-xl border border-white/10 bg-white/5 p-1 sm:h-12 sm:w-12">
                        {partner.logo ? (
                          <img
                            src={partner.logo}
                            alt={partner.name}
                            className="partner-logo h-full w-full rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center rounded-lg bg-white/5 text-xs font-bold text-white/40">
                            {partner.name?.[0]}
                          </div>
                        )}
                      </div>
                      <ArrowUpRight size={17} style={{ color: GOLD }} />
                    </div>
                    <div>
                      <span className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wider text-white/40">
                        {partner.category}
                      </span>
                      <h3 className="line-clamp-1 text-sm font-semibold text-white sm:text-base">
                        {partner.name}
                      </h3>
                    </div>
                  </div>
                );

                return (
                  <motion.div
                    key={partner.id}
                    variants={itemVariants}
                    className="partner-card"
                  >
                    {partner.websiteUrl ? (
                      <a
                        href={partner.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block h-full"
                      >
                        {Card}
                      </a>
                    ) : (
                      Card
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </section>

        {/* EVENTS / NEWS */}
        <section className="space-y-7">
          <div className="flex flex-col justify-between gap-2 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
            <div>
              <div
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                style={{ color: GOLD }}
              >
                <Newspaper size={13} />
                Global News
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Co-Hosted Events &amp; News
              </h2>
            </div>
            <p className="text-xs text-white/45">
              Latest partner releases, premieres, and watch events.
            </p>
          </div>

          {loadingEvents ? (
            <div className="flex justify-center py-14">
              <Loader2 size={22} className="animate-spin text-white/40" />
            </div>
          ) : eventsError ? (
            <p className="rounded-xl border border-dashed border-white/10 py-10 text-center text-sm text-white/50">
              {eventsError}
            </p>
          ) : events.length === 0 ? (
            <p className="rounded-xl border border-dashed border-white/10 py-10 text-center text-sm text-white/50">
              No partner news yet — check back soon.
            </p>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              className="divide-y divide-white/5"
            >
              {events.map((event) => {
                const Row = (
                  <div className="event-row flex flex-col gap-4 py-5 pl-5 sm:flex-row sm:items-center">
                    {event.image && (
                      <div className="h-40 w-full shrink-0 overflow-hidden rounded-xl bg-white/5 sm:h-24 sm:w-40">
                        <img
                          src={event.image}
                          alt={event.title}
                          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="mb-2 text-xs font-medium text-white/40">
                        {formatEventDate(event.date)}
                      </p>
                      <div className="mb-2 flex flex-wrap items-center gap-1.5">
                        {(event.tags ?? []).map((tag, idx) => (
                          <span
                            key={idx}
                            className="rounded border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-white/70"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <h3
                        className="text-base font-bold leading-snug sm:text-lg"
                        style={{ color: event.isHighlighted ? RED : "#ffffff" }}
                      >
                        {event.title}{" "}
                        <ArrowUpRight
                          size={16}
                          className="inline-block"
                          style={{ color: event.isHighlighted ? RED : GOLD }}
                        />
                      </h3>
                    </div>
                  </div>
                );

                return event.linkUrl ? (
                  <motion.a
                    key={event.id}
                    href={event.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variants={itemVariants}
                    className="block cursor-pointer"
                  >
                    {Row}
                  </motion.a>
                ) : (
                  <motion.div key={event.id} variants={itemVariants}>
                    {Row}
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </section>

        {/* CTA */}
        <section>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="partner-card"
          >
            <div className="partner-card-inner relative overflow-hidden p-8 text-center sm:p-14">
              <div
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                  background: `radial-gradient(60% 80% at 50% 0%, ${RED}22 0%, transparent 70%)`,
                }}
              />
              <div className="relative z-10 mx-auto max-w-xl space-y-5">
                <div
                  className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold"
                  style={{ color: GOLD }}
                >
                  <Sparkles size={13} />
                  <span>Join The Movement</span>
                </div>

                <h2 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                  Let&apos;s Redefine African Entertainment Together.
                </h2>

                {!submittedMessage && (
                  <p className="text-xs leading-relaxed text-white/60 sm:text-sm">
                    Whether you&apos;re a film studio, distributor, or platform
                    builder, collaborate with us to create synchronized watch
                    parties and interactive experiences across the continent.
                  </p>
                )}

                {submittedMessage ? (
                  <p className="flex items-center justify-center gap-2 text-sm font-semibold text-emerald-400">
                    <CheckCircle2 size={18} />
                    {submittedMessage}
                  </p>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setFormOpen((v) => !v)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-full px-7 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-xl transition-transform hover:scale-105 sm:w-auto"
                      style={{
                        background: `linear-gradient(90deg, ${RED} 0%, ${GOLD} 100%)`,
                      }}
                    >
                      {formOpen ? "Cancel" : "Become a Partner"}
                      {!formOpen && <ArrowUpRight size={16} />}
                    </button>

                    <a
                      href="/"
                      className="glass-pill flex w-full items-center justify-center gap-1.5 rounded-full px-7 py-3 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-white/10 sm:w-auto"
                    >
                      <Tv size={14} />
                      Explore Rukolix
                    </a>
                  </div>
                )}

                <AnimatePresence>
                  {formOpen && !submittedMessage && (
                    <PartnerInquiryForm
                      onClose={() => setFormOpen(false)}
                      onSubmitted={(message) => {
                        setFormOpen(false);
                        setSubmittedMessage(message);
                      }}
                    />
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
