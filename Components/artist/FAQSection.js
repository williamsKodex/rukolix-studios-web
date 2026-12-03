import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, ArrowRight } from "lucide-react";

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

const FAQS = [
  {
    q: "Is signing with Rukolix an exclusive agreement?",
    a: "Yes, Rukolix Studios agreements are exclusive. In exchange for that commitment, you get a continuous pay of what your titles earn, full representation for sponsorship and brand deals, and terms in writing from day one,not just a one-time paycheck.",
  },
  {
    q: "How is my pay of a title's earnings calculated?",
    a: "Each title's earnings feed into an actor earning pool, split among the credited signed actors based on their role and screen time. Your pay is calculated from that pool and paid out on a regular schedule, not negotiated case by case.",
  },
  {
    q: "What does Rukolix take from a sponsorship or acting project deal?",
    a: "When a sponsorship, acting project, or brand engagement comes, we take an agreed percentage for managing the deal. You'll always see the full terms before you agree to anything, nothing is deducted without your sign-off.",
  },
  {
    q: "Is there a cost to sign up as an actor?",
    a: "There's no upfront fee to sign, but there are a few requirements before we take you on, so we can vouch for you with production houses and brands.",
  },
  {
    q: "What if my title underperforms?",
    a: "You're never charged for a title that underperforms, there's no penalty, and you remain eligible for future titles and engagements regardless.",
  },
];

export default function FAQSection() {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    // Outer background — sampled #210D0E
    <section className="bg-[#210D0E] px-4 sm:px-6 py-16 sm:py-24">
      {/* Card container — sampled #461518 */}
      <div className="max-w-4xl mx-auto rounded-3xl bg-[#461518] p-6 sm:p-10">
        <h2 className="font-extrabold text-2xl sm:text-3xl tracking-tight mb-6 sm:mb-8 text-white">
          Frequently Asked Questions
        </h2>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="space-y-3 sm:space-y-4"
        >
          {FAQS.map((item, i) => {
            const isOpen = openFaq === i;
            return (
              <motion.div
                key={item.q}
                variants={itemVariants}
                // Row background — sampled #592D30
                className="rounded-2xl bg-[#592D30] overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-left cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm sm:text-base font-semibold text-white">
                    {item.q}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="shrink-0 text-white"
                  >
                    <Plus size={18} strokeWidth={2} />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="text-sm text-white/70 leading-relaxed px-5 sm:px-6 pb-4 sm:pb-5 pr-10">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>

        {/* <motion.button
          variants={itemVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          // Button background — sampled #5D4041
          className="mt-6 sm:mt-8 inline-flex items-center gap-2 rounded-full bg-[#5D4041] hover:bg-[#6D4B4C] transition-colors text-white text-sm font-semibold px-5 sm:px-6 py-2.5 sm:py-3"
        >
          See All FAQs
          <ArrowRight size={16} />
        </motion.button> */}
      </div>
    </section>
  );
}
