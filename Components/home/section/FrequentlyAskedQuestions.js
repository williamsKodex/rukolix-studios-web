"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const FAQ_ITEMS = [
  {
    question: "What is Rukolix?",
    answer:
      "Rukolix is an entertainment platform that brings together original films, TV series, live events, AI-powered experiences, fan communities, and innovative streaming technology in one place.",
  },
  {
    question: "What is Rukolix Studios?",
    answer:
      "Rukolix Studios is the original content production arm of Rukolix, dedicated to creating high-quality films, series, documentaries, and exclusive entertainment for audiences across Africa and around the world.",
  },
  {
    question: "Can filmmakers and creators partner with Rukolix Studios?",
    answer:
      "Yes. We welcome partnerships with filmmakers, writers, production companies, distributors, actors, and creative professionals who share our vision for producing exceptional stories.",
  },
  {
    question: "How can I submit my project to Rukolix Studios?",
    answer:
      "Creators can submit original concepts, completed productions, or partnership proposals through our submissions portal. Our team reviews projects that align with the Rukolix vision.",
  },
  {
    question: "Does Rukolix Studios produce original content?",
    answer:
      "Absolutely. We develop and produce original films, TV series, documentaries, short films, and other exclusive productions designed to inspire and entertain global audiences.",
  },
  {
    question: "Can I distribute my film through Rukolix?",
    answer:
      "Yes. We work with distributors, independent filmmakers, and production companies to bring quality content to viewers through the Rukolix platform.",
  },
  {
    question: "What types of stories does Rukolix Studios create?",
    answer:
      "We produce compelling stories across multiple genres, celebrating African creativity while creating entertainment that resonates with audiences worldwide.",
  },
  {
    question: "Does Rukolix support independent creators?",
    answer:
      "Yes. Rukolix is committed to discovering emerging talent and providing opportunities for independent creators to showcase their work and reach a wider audience.",
  },
  {
    question: "What makes Rukolix different?",
    answer:
      "Rukolix combines original storytelling, AI-powered features, immersive fan experiences, and creator-focused tools to deliver a next-generation entertainment platform.",
  },
  {
    question: "How can I stay updated with Rukolix Studios?",
    answer:
      "Follow Rukolix for announcements about new productions, casting opportunities, partnerships, creator programs, and upcoming releases.",
  },
];
function PlusIcon({ isOpen }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 transition-transform duration-300 ${
        isOpen ? "rotate-45" : "rotate-0"
      }`}
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

export default function FrequentlyAskedQuestions() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggle = (index) =>
    setOpenIndex((current) => (current === index ? null : index));

  return (
    <section className="w-full bg-[#0d0817] px-4 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-4xl rounded-[24px] bg-[#241537] p-6 sm:p-9">
        <h2 className="text-2xl font-bold text-white sm:text-3xl">
          Frequently Asked Questions
        </h2>

        <div className="mt-6 space-y-3">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={item.question}
                className="overflow-hidden rounded-2xl bg-[#392a57]"
              >
                <button
                  type="button"
                  onClick={() => toggle(index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
                >
                  <span className="text-base text-white sm:text-lg">
                    {item.question}
                  </span>
                  <span className="text-white/80">
                    <PlusIcon isOpen={isOpen} />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <p className="px-5 pb-5 text-sm leading-relaxed text-white/70 sm:px-6 sm:text-base">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* <button
          type="button"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#392a57] px-5 py-3 text-sm font-bold text-white transition-transform hover:scale-[1.03] active:scale-[0.98] sm:text-base"
        >
          See All FAQs
          <ArrowIcon />
        </button> */}
      </div>
    </section>
  );
}
