import { motion } from "framer-motion";

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

const imageVariants = {
  hidden: { opacity: 0, scale: 0.96 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

const ENGAGEMENT_POINTS = [
  {
    label: "How",
    title: "A signed agreement, not a handshake",
    body: "Every actor we work with signs a written agreement with Rukolix Studios, the same model labels use for signed musicians — spelling out exactly what you're owed and when, instead of a verbal understanding on set.",
  },
  {
    label: "What",
    title: "A cut of earnings, plus brand work",
    body: "Beyond an ongoing pay of what your titles earn, signed actors get put forward for sponsorship deals and brand campaigns, with Rukolix handling the negotiation and taking an agreed cut alongside you.",
  },
  {
    label: "When",
    title: "From the day you sign, continuously after",
    body: "It starts the day you sign and doesn't stop when a title drops — you earn for as long as people watch, and stay in the pipeline for the life of your contract.",
  },
  {
    label: "Where",
    title: "On set and across every platform we run",
    body: "In production, in campaign shoots, and across Rukolix's own promotional channels, your credit and your cut travel with the content wherever it's watched or shared.",
  },
];

function EngagementIllustration({ className = "" }) {
  return (
    <svg
      viewBox="0 0 600 480"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of an actor engaged in a campaign shoot"
    >
      <rect width="600" height="480" fill="#15151f00" />
      <rect x="60" y="60" width="480" height="300" rx="16" fill="#1B1B29" />
      <rect
        x="60"
        y="60"
        width="480"
        height="300"
        rx="16"
        fill="#E8B33D"
        opacity="0.05"
      />
      <circle cx="300" cy="190" r="46" fill="#FF4D6D" />
      <path d="M220 400 C220 260 380 260 380 400 Z" fill="#FF4D6D" />
      <rect
        x="110"
        y="390"
        width="380"
        height="10"
        rx="5"
        fill="#F5F3EE"
        opacity="0.12"
      />
      <rect
        x="150"
        y="412"
        width="300"
        height="10"
        rx="5"
        fill="#F5F3EE"
        opacity="0.08"
      />
    </svg>
  );
}

export default function EngagementSection() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-32">
      <div className="grid sm:grid-cols-2 gap-10 sm:gap-16 lg:gap-20 items-center">
        {/* Text column */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
        >
          <motion.h2
            variants={itemVariants}
            className="font-extrabold text-3xl sm:text-4xl lg:text-[2.75rem] tracking-tight mb-4 leading-[1.1]"
          >
            How we work with signed actors
          </motion.h2>

          <motion.p
            variants={itemVariants}
            className="text-[#9B96A8] text-sm sm:text-base leading-relaxed mb-10 max-w-md"
          >
            Signing isn't the finish line, it's what puts the terms from the
            last section into practice, for as long as your work is on Rukolix.
          </motion.p>

          <div className="space-y-6 sm:space-y-7">
            {ENGAGEMENT_POINTS.map((p) => (
              <motion.div
                key={p.label}
                variants={itemVariants}
                whileHover={{ x: 4 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="flex gap-4 sm:gap-5 group"
              >
                <span className="shrink-0 w-12 sm:w-14 font-mono text-xs text-[#E8B33D] pt-1 group-hover:text-[#F5C860] transition-colors">
                  {p.label}
                </span>
                <div className="border-l border-white/10 pl-4 sm:pl-5 group-hover:border-[#E8B33D]/40 transition-colors">
                  <h3 className="text-sm sm:text-[15px] font-semibold text-[#F5F3EE] mb-1.5">
                    {p.title}
                  </h3>
                  <p className="text-sm text-[#9B96A8] leading-relaxed">
                    {p.body}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Image column */}
        <motion.div
          variants={imageVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          whileHover={{ scale: 1.015 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="rounded-2xl overflow-hidden aspect-[5/4] sm:aspect-[6/5] order-first sm:order-last shadow-2xl shadow-black/30 ring-1 ring-white/10"
        >
          <EngagementIllustration className="w-full h-full object-cover" />
        </motion.div>
      </div>
    </section>
  );
}
