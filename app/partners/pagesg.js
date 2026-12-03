"use client";

import Footer from "@/Components/home/Footer";
import Header from "@/Components/home/Header";
import PartnerHero from "@/Components/partners/PartnerHero";
import { motion } from "framer-motion";
import {
  Handshake,
  Sparkles,
  ArrowUpRight,
  Tv,
  Globe2,
  Trophy,
} from "lucide-react";

// Animation Variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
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

// Data
const PARTNERS = [
  {
    id: 1,
    name: "AfroMedia Global",
    category: "Distribution",
    logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: 2,
    name: "Naija Stream Co",
    category: "Broadcasting",
    logo: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: 3,
    name: "Afritickets Live",
    category: "Ticketing",
    logo: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: 4,
    name: "SoundWave Studios",
    category: "Audio & Sync",
    logo: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: 5,
    name: "Lagos Film Hub",
    category: "Production",
    logo: "https://images.unsplash.com/photo-1536240478700-b869070f9279?w=150&auto=format&fit=crop&q=80",
  },
  {
    id: 6,
    name: "Sahara Creative Fund",
    category: "Venture Capital",
    logo: "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=150&auto=format&fit=crop&q=80",
  },
];

const PAST_EVENTS = [
  {
    id: 1,
    date: "11 September 2026",
    tags: ["Global", "Watch Party"],
    title:
      "Rukolix Greenlights Sync-Stream Feature for 'Outback' Premiere with AfroMedia Global",
    image:
      "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=500&auto=format&fit=crop&q=80",
    isHighlighted: true,
  },
  {
    id: 2,
    date: "10 September 2026",
    tags: ["Global", "Pan-African"],
    title:
      "Naija Stream & Rukolix Unveil Exclusive Voice Party Screening for 'A Day Like No Other'",
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=500&auto=format&fit=crop&q=80",
    isHighlighted: false,
  },
  {
    id: 3,
    date: "08 September 2026",
    tags: ["Nigeria", "Festival"],
    title:
      "Lagos Film Hub Partnered Event Collides With Record-Breaking Concurrent Streamers",
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=500&auto=format&fit=crop&q=80",
    isHighlighted: false,
  },
];

export default function PartnersPage() {
  return (
    <div className="partners-page-wrapper">
      <style jsx>{`
        .partners-page-wrapper {
          min-height: 100vh;
          background-color: #050811;
          color: #ffffff;
          font-family:
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            Roboto,
            sans-serif;
          position: relative;
          overflow: hidden;
        }

        /* MULTI-COLOR GRADIENT BACK-LIGHTS */
        .backlight-top-cyan {
          position: absolute;
          top: -150px;
          left: 20%;
          width: 600px;
          height: 600px;
          background: radial-gradient(
            circle,
            rgba(6, 182, 212, 0.35) 0%,
            rgba(19, 122, 218, 0.15) 50%,
            transparent 70%
          );
          filter: blur(120px);
          pointer-events: none;
          z-index: 0;
        }

        .backlight-top-purple {
          position: absolute;
          top: -100px;
          right: 20%;
          width: 650px;
          height: 650px;
          background: radial-gradient(
            circle,
            rgba(139, 92, 246, 0.35) 0%,
            rgba(236, 72, 153, 0.15) 50%,
            transparent 70%
          );
          filter: blur(120px);
          pointer-events: none;
          z-index: 0;
        }

        .backlight-center-pink {
          position: absolute;
          top: 45%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 800px;
          height: 800px;
          background: radial-gradient(
            circle,
            rgba(236, 72, 153, 0.2) 0%,
            rgba(19, 122, 218, 0.2) 40%,
            transparent 70%
          );
          filter: blur(150px);
          pointer-events: none;
          z-index: 0;
        }

        /* GLOWING MULTI-COLOR GRADIENT BORDER CARD */
        .glowing-gradient-border {
          position: relative;
          border-radius: 18px;
          padding: 1.5px; /* Border thickness */
          background: linear-gradient(
            135deg,
            #137ada 0%,
            #ec4899 33%,
            #06b6d4 66%,
            #8b5cf6 100%
          );
          background-size: 200% 200%;
          animation: borderGlowGradient 6s ease infinite;
          box-shadow:
            0 0 15px rgba(19, 122, 218, 0.25),
            0 0 25px rgba(236, 72, 153, 0.15);
          transition: all 0.35s ease;
        }

        .glowing-gradient-border:hover {
          box-shadow:
            0 0 25px rgba(19, 122, 218, 0.6),
            0 0 40px rgba(236, 72, 153, 0.4),
            0 0 50px rgba(6, 182, 212, 0.3);
          transform: translateY(-4px);
        }

        @keyframes borderGlowGradient {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        /* TRUE SEE-THROUGH GLASSMORPHISM INNER CARD */
        .glassmorphic-inner {
          background: rgba(
            12,
            20,
            36,
            0.45
          ); /* High transparency for see-through effect */
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-radius: 16.5px;
          height: 100%;
          width: 100%;
        }

        /* GRADIENT TEXT */
        .multi-gradient-text {
          background: linear-gradient(
            90deg,
            #38bdf8 0%,
            #a855f7 50%,
            #f472b6 100%
          );
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        /* GLASS PILL BADGE */
        .glass-pill {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }
      `}</style>
      <Header />
      {/* HERO SECTION */}
      <PartnerHero
        HERO_IMAGE={{
          src: "/rukolix_pattern_1080p.png",
          alt: "Rukolix Studios Partners Hero Image",
        }}
        multi_gradient_text={"multi-gradient-text"}
      />
      {/* Multi-Color Back-Light Atmosphere */}
      <div className="backlight-top-cyan" />
      <div className="backlight-top-purple" />
      <div className="backlight-center-pink" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20 py-12 md:py-20">
        {/* PARTNERS SECTION (GRID ON MOBILE + GLOWING GRADIENT BORDERS + GLASS) */}
        <section className="space-y-6 mt-12 pt-lg-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-white/10 pb-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase mb-1 text-cyan-400">
                <Globe2 size={14} />
                Network
              </div>
              <h2 className="text-xl sm:text-2xl font-bold">Our Partners</h2>
            </div>
            <p className="text-white/50 text-xs mt-1 sm:mt-0">
              Trusted ecosystem leaders & co-creators.
            </p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5"
          >
            {PARTNERS.map((partner) => (
              <motion.div
                key={partner.id}
                variants={itemVariants}
                className="glowing-gradient-border"
              >
                <div className="glassmorphic-inner p-4 sm:p-5 flex flex-col justify-between">
                  <div className="w-full flex items-center justify-between mb-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden border border-white/20 bg-white/10 p-0.5 shadow-inner">
                      <img
                        src={partner.logo}
                        alt={partner.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </div>
                    <ArrowUpRight size={18} className="text-cyan-400" />
                  </div>

                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-white/50 block mb-0.5">
                      {partner.category}
                    </span>
                    <h3 className="text-sm sm:text-base font-semibold text-white line-clamp-1">
                      {partner.name}
                    </h3>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* EVENTS SECTION (NETFLIX GLOBAL NEWS + GLOWING GLASS BORDER) */}
        <section className="space-y-6 mt-18 pt-18">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-white/10 pb-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase mb-1 text-cyan-400">
                <Trophy size={14} />
                Global News
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Co-Hosted Events & News
              </h2>
            </div>
            <p className="text-white/50 text-xs mt-1 sm:mt-0">
              Latest partner releases, premieres, and watch events.
            </p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="space-y-4"
          >
            {PAST_EVENTS.map((event) => (
              <motion.div
                key={event.id}
                variants={itemVariants}
                className="glowing-gradient-border cursor-pointer"
              >
                <div className="overflow-hidden rounded-[16.5px] bg-white flex flex-col sm:flex-row items-stretch text-black">
                  {/* Poster Image */}
                  <div className="relative sm:w-64 md:w-80 h-44 sm:h-auto shrink-0 overflow-hidden bg-black">
                    <img
                      src={event.image}
                      alt={event.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Netflix News Details */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between bg-white text-black">
                    <div>
                      <p className="text-xs text-gray-500 font-medium mb-2">
                        {event.date}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 mb-3">
                        {event.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-semibold text-gray-700 px-2.5 py-0.5 rounded border border-gray-300 bg-gray-50"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <h3
                        className={`text-base sm:text-lg font-bold leading-snug ${
                          event.isHighlighted ? "text-[#E50914]" : "text-black"
                        }`}
                      >
                        {event.title} <span className="inline-block">→</span>
                      </h3>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* CALL TO ACTION SECTION */}
        <section>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="glowing-gradient-border"
          >
            <div className="glassmorphic-inner p-8 sm:p-12 text-center overflow-hidden relative">
              <div className="relative z-10 max-w-xl mx-auto space-y-5">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full glass-pill text-xs font-semibold text-cyan-300">
                  <Sparkles size={13} />
                  <span>Join The Movement</span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                  Let's Redefine African Entertainment Together.
                </h2>

                <p className="text-white/70 text-xs sm:text-sm leading-relaxed">
                  Whether you are a film studio, distributor, or platform
                  builder, collaborate with us to create synchronized watch
                  parties and interactive experiences across the continent.
                </p>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    className="w-full sm:w-auto px-7 py-3 rounded-full font-bold text-xs uppercase tracking-wider text-white shadow-xl flex items-center justify-center gap-1.5 transition-transform hover:scale-105"
                    style={{
                      background:
                        "linear-gradient(90deg, #137ada 0%, #8b5cf6 100%)",
                      boxShadow: "0 0 25px rgba(139, 92, 246, 0.5)",
                    }}
                  >
                    Become a Partner
                    <ArrowUpRight size={16} />
                  </button>

                  <button
                    type="button"
                    className="w-full sm:w-auto px-7 py-3 rounded-full glass-pill text-white font-medium text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-white/10 transition-colors"
                  >
                    <Tv size={15} />
                    Explore Rukolix
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </section>
      </div>
      <Footer />
    </div>
  );
}
