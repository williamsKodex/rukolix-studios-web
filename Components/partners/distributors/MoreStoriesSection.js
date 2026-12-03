"use client";

import React, { useEffect, useState } from "react";

const STORIES_DATA = [
  {
    storyNumber: "FLEXIBLE",
    title: "NON-EXCLUSIVE DISTRIBUTION",
    description:
      "Keep your distribution flexible. Your film or series can be available on Rukolix while you continue to distribute it on other platforms. We give you the opportunity to reach Rukolix audiences without limiting your existing distribution strategy.",
    imageSrc: "/none-ex.png",
    modal: {
      label: "NON-EXCLUSIVE DISTRIBUTION",
      title: "Keep Your Distribution Flexible",
      intro:
        "Non-exclusive distribution allows you to make your content available on Rukolix while retaining the freedom to distribute the same title through other platforms and channels.",
      sections: [
        {
          title: "How It Works",
          content:
            "You grant Rukolix the right to distribute your approved film, series, or other eligible content on the Rukolix platform under a non-exclusive arrangement. You remain free to work with other streaming platforms, broadcasters, distributors, or other approved channels, subject to the specific terms of your agreement with Rukolix.",
        },
        {
          title: "You Keep Your Ownership",
          content:
            "You retain ownership of your intellectual property and the underlying rights to your content. Rukolix receives only the distribution rights specifically agreed upon in the applicable content agreement.",
        },
        {
          title: "Revenue Sharing",
          content:
            "Under Rukolix's proposed non-exclusive model, revenue generated from the applicable title is shared between the content owner and Rukolix based on the agreed revenue-sharing terms. The standard proposed structure is 40% to the content owner and 60% to Rukolix, subject to the final agreement and applicable deductions or adjustments.",
        },
        {
          title: "Content Review & Approval",
          content:
            "Every title submitted to Rukolix is subject to content review and approval before it becomes publicly available. This allows Rukolix to verify that submitted content meets our technical, legal, quality, and platform requirements.",
        },
        {
          title: "Discovery & Audience Reach",
          content:
            "Once approved, your content becomes part of the Rukolix streaming catalog and can be discovered by viewers through search, recommendations, collections, genres, rankings, and other discovery features available on the platform.",
        },
        {
          title: "Performance Analytics",
          content:
            "Where applicable, content partners can receive access to performance information that helps them understand how their title is performing on Rukolix. This may include viewing activity, audience engagement, watch performance, and other available content metrics.",
        },
        {
          title: "Promotion",
          content:
            "Rukolix may promote selected titles through platform placements, social media, campaigns, editorial collections, recommendations, trailers, or other promotional opportunities. Promotional opportunities may vary depending on the title and campaign.",
        },
        {
          title: "Best For",
          content:
            "Non-exclusive distribution is ideal for producers and content owners who already work with multiple platforms or want maximum flexibility while adding Rukolix as another distribution channel.",
        },
      ],
      benefits: [
        "Maintain distribution freedom",
        "Continue working with other platforms",
        "Reach Rukolix viewers in Africa and the diaspora",
        "Retain ownership of your content",
        "Access Rukolix discovery and recommendation features",
        "Potential access to content performance analytics",
      ],
    },
  },
  {
    storyNumber: "DEDICATED",
    title: "EXCLUSIVE DISTRIBUTION",
    description:
      "Give your title a dedicated home on Rukolix. With an exclusive distribution agreement, your film or series is distributed exclusively through Rukolix for the agreed period, giving us the opportunity to focus on its discovery, promotion, and audience growth.",
    imageSrc: "/staff2.jpg",
    modal: {
      label: "EXCLUSIVE DISTRIBUTION",
      title: "Give Your Story a Dedicated Home",
      intro:
        "Exclusive distribution gives Rukolix dedicated distribution rights for your approved content for the specific period and territories agreed upon in your content agreement.",
      sections: [
        {
          title: "How It Works",
          content:
            "You grant Rukolix exclusive distribution rights for the agreed title, territory, platform, and contract period. During the applicable exclusivity period, the content cannot be distributed through competing platforms or channels covered by the exclusivity terms.",
        },
        {
          title: "You Keep Your Ownership",
          content:
            "Exclusive distribution does not mean that you sell your movie or permanently transfer ownership of your intellectual property to Rukolix. You remain the owner unless a separate written agreement states otherwise. Rukolix receives the exclusive distribution rights specifically granted under the agreement.",
        },
        {
          title: "Revenue Sharing",
          content:
            "Under Rukolix's proposed exclusive model, revenue generated from the applicable title is shared between the content owner and Rukolix according to the agreed revenue-sharing terms. The standard proposed structure is 60% to the content owner and 40% to Rukolix, subject to the final agreement and applicable deductions or adjustments.",
        },
        {
          title: "Content Review & Approval",
          content:
            "All exclusive titles are reviewed before publication. Rukolix may evaluate the content's technical quality, metadata, artwork, legal rights, suitability for the platform, and other applicable requirements before approving it for distribution.",
        },
        {
          title: "Dedicated Distribution",
          content:
            "Exclusive titles can receive a stronger distribution focus because Rukolix has a dedicated interest in growing the title's audience on the platform. This may include featured placements, collections, promotional campaigns, recommendations, trailers, and other platform opportunities.",
        },
        {
          title: "Audience Discovery",
          content:
            "Your title can be surfaced through Rukolix search, recommendations, genres, curated collections, rankings, homepage placements, and other discovery mechanisms available on the platform.",
        },
        {
          title: "Performance Analytics",
          content:
            "Content partners can receive access to available performance information through Rukolix's content and partner tools. Depending on the available reporting features, this may include views, watch time, engagement, audience activity, and other performance indicators.",
        },
        {
          title: "Distribution Period",
          content:
            "Exclusivity applies only for the period specified in the signed agreement. The exact start date, end date, territory, content, and scope of exclusivity should be clearly stated in the applicable agreement.",
        },
        {
          title: "Best For",
          content:
            "Exclusive distribution is suitable for producers and content owners who want Rukolix to become the dedicated streaming home for a title and who are willing to provide Rukolix with exclusive distribution rights for an agreed period.",
        },
      ],
      benefits: [
        "Higher proposed content-owner revenue share",
        "Dedicated Rukolix distribution",
        "Greater promotional opportunities",
        "Access to Rukolix's African and diaspora audience",
        "Content discovery and recommendation opportunities",
        "Performance analytics and audience insights",
      ],
    },
  },
];

export default function MoreStoriesSection() {
  const [selectedStory, setSelectedStory] = useState(null);

  // Close modal with ESC key
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedStory(null);
      }
    };

    if (selectedStory) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedStory]);

  return (
    <>
      <section className="relative w-full bg-[#030712] py-16 sm:py-20 md:py-24 px-4 sm:px-6 md:px-12 flex flex-col items-center justify-center font-sans overflow-hidden">
        {/* Dark Ambient Radial Background Glow */}
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(15, 32, 67, 0.85) 0%, rgba(3, 7, 18, 1) 80%)",
          }}
        />

        {/* Header */}
        <div className="relative z-10 flex flex-col items-center text-center mb-8 sm:mb-10">
          <h2 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-white leading-none">
            DISTRIBUTE
          </h2>

          <span className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-[#7dd3fc] leading-none mt-1 sm:mt-2">
            YOUR WAY
          </span>
        </div>

        {/* Intro */}
        <div className="relative z-10 max-w-3xl text-center mb-12 sm:mb-16">
          <p className="text-sm sm:text-base md:text-lg text-gray-300 leading-relaxed">
            Whether you want the flexibility to distribute across multiple
            platforms or prefer a dedicated Rukolix partnership, choose the
            distribution model that works best for your content and audience.
          </p>
        </div>

        {/* Stories Grid */}
        <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {STORIES_DATA.map((story, index) => (
            <div key={index} className="flex flex-col items-start text-left">
              {/* Badge */}
              <div className="flex items-center gap-1.5 mb-2">
                <span className="text-[#7dd3fc] font-bold text-[11px] sm:text-xs tracking-widest uppercase">
                  {story.storyNumber}
                </span>
              </div>

              {/* Title */}
              <h3 className="text-xl sm:text-2xl md:text-3xl font-black uppercase tracking-tight text-white mb-4 sm:mb-6 leading-tight">
                {story.title}
              </h3>

              {/* Image */}
              <div className="w-full h-[220px] xs:h-[260px] sm:h-[300px] md:h-[320px] bg-[#050608] border border-white/5 rounded-3xl overflow-hidden shadow-2xl mb-6 relative">
                {story.imageSrc ? (
                  <img
                    src={story.imageSrc}
                    alt={story.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#050608]" />
                )}
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-gray-300 font-normal leading-relaxed mb-6 max-w-lg">
                {story.description}
              </p>

              {/* Learn More */}
              <button
                type="button"
                onClick={() => setSelectedStory(story)}
                className="px-5 py-2.5 rounded-full bg-[#bae6fd] hover:bg-[#7dd3fc] text-[#030712] font-semibold text-xs sm:text-sm transition-all shadow-md"
              >
                Learn more
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ================= MODAL ================= */}
      {selectedStory && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedStory(null);
            }
          }}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />

          {/* Modal */}
          <div className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-3xl border border-white/10 bg-[#080b12] shadow-2xl">
            {/* Modal Header */}
            <div className="sticky top-0 z-20 border-b border-white/10 bg-[#080b12]/95 backdrop-blur-xl px-5 sm:px-8 py-5 sm:py-6">
              <div className="flex items-start justify-between gap-6">
                <div>
                  <span className="text-[#7dd3fc] text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase">
                    {selectedStory.modal.label}
                  </span>

                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase text-white leading-tight mt-2">
                    {selectedStory.modal.title}
                  </h2>
                </div>

                {/* Close Button */}
                <button
                  type="button"
                  onClick={() => setSelectedStory(null)}
                  aria-label="Close modal"
                  className="shrink-0 w-10 h-10 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-white flex items-center justify-center text-xl transition"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="overflow-y-auto max-h-[calc(90vh-110px)] px-5 sm:px-8 py-6 sm:py-8">
              {/* Intro */}
              <div className="mb-8">
                <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                  {selectedStory.modal.intro}
                </p>
              </div>

              {/* Benefits */}
              <div className="mb-10 rounded-2xl border border-[#7dd3fc]/20 bg-[#7dd3fc]/5 p-5 sm:p-6">
                <h3 className="text-white font-black uppercase text-sm sm:text-base mb-4">
                  Key Benefits
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedStory.modal.benefits.map((benefit, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 text-sm text-gray-300"
                    >
                      <span className="text-[#7dd3fc] mt-0.5">✓</span>
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sections */}
              <div className="space-y-8">
                {selectedStory.modal.sections.map((section, index) => (
                  <div key={index}>
                    <h3 className="text-white text-base sm:text-lg font-black uppercase tracking-tight mb-2">
                      {section.title}
                    </h3>

                    <p className="text-sm text-gray-400 leading-7">
                      {section.content}
                    </p>
                  </div>
                ))}
              </div>

              {/* Important Note */}
              <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
                <h3 className="text-white font-bold text-sm mb-2">Important</h3>

                <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
                  Distribution terms, revenue shares, exclusivity periods,
                  territories, rights, reporting, and other commercial
                  conditions are subject to the specific agreement entered into
                  between Rukolix and the content owner. The information above
                  describes the general Rukolix distribution structure and does
                  not replace a signed content distribution agreement.
                </p>
              </div>

              {/* Bottom Button */}
              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedStory(null)}
                  className="px-6 py-3 rounded-full bg-[#bae6fd] hover:bg-[#7dd3fc] text-[#030712] font-bold text-sm transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
