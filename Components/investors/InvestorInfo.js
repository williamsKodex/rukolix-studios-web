"use client";

import React from "react";
import Link from "next/link";

export default function InvestorInfo() {
  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-5xl px-6 py-16">
        {/* Header */}
        <div className="mb-12 border-b border-zinc-800 pb-8">
          <Link
            href="/"
            className="text-sm text-zinc-400 transition hover:text-white"
          >
            ← Back to Home
          </Link>

          <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-4xl font-bold">
                Rukolix Investors & Sponsorship
              </h1>

              <p className="mt-3 text-zinc-400">
                Building the Future of African Entertainment
              </p>

              <p className="mt-2 text-sm text-zinc-500">
                Last Updated: September 12, 2026
              </p>
            </div>

            <button
              onClick={() => window.print()}
              className="rounded bg-red-600 px-5 py-3 text-sm font-medium transition hover:bg-red-700"
            >
              Print
            </button>
          </div>
        </div>

        {/* Introduction */}
        <section className="space-y-6 text-zinc-300">
          <p>
            Rukolix is an African streaming and entertainment technology
            platform focused on making African stories easier to discover,
            access, stream, and experience.
          </p>

          <p>
            We are building a digital entertainment ecosystem that connects
            audiences with African films and entertainment while creating new
            opportunities for filmmakers, producers, creators, distributors,
            brands, and entertainment partners.
          </p>

          <p>
            As Rukolix continues to develop its technology, content ecosystem,
            audience, and market presence, we welcome discussions with
            investors, strategic partners, sponsors, brands, institutions, and
            organizations that share our vision for the future of African
            entertainment.
          </p>
        </section>

        {/* Opportunity Banner */}
        <section className="mt-12 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
          <div className="border-l-4 border-red-600 p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-500">
              Investment & Partnership
            </p>

            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
              Help Build the Next Generation of African Entertainment
            </h2>

            <p className="mt-4 max-w-3xl leading-relaxed text-zinc-300">
              Rukolix is open to conversations with individuals and
              organizations interested in supporting the growth of an African
              technology and entertainment platform through investment,
              sponsorship, strategic partnerships, or other forms of support.
            </p>
          </div>
        </section>

        <div className="mt-16 space-y-14">
          {/* SECTION A */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section A: About Rukolix
            </h2>

            <div className="space-y-5 text-zinc-300">
              <p>
                Rukolix is designed as a digital streaming and entertainment
                platform built around African audiences and African stories.
              </p>

              <p>
                Our long-term objective is to develop a platform where African
                audiences can discover quality entertainment while content
                owners can gain access to digital distribution, audience
                discovery, content performance insights, and new commercial
                opportunities.
              </p>

              <p>
                Rukolix is being developed with a strong focus on technology,
                entertainment, audience engagement, and the global African
                diaspora.
              </p>
            </div>
          </section>

          {/* SECTION B */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section B: Why Invest in Rukolix
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Investment in Rukolix may support the development and expansion
                of an African-focused entertainment technology ecosystem.
              </p>

              <p>
                Areas in which investment may contribute to the growth of
                Rukolix include:
              </p>

              <ul className="list-disc space-y-3 pl-6">
                <li>Platform technology and infrastructure.</li>
                <li>Content acquisition and licensing.</li>
                <li>Original African content development.</li>
                <li>Marketing and audience acquisition.</li>
                <li>Creator and producer partnerships.</li>
                <li>Product development and innovation.</li>
                <li>Artificial intelligence and entertainment technology.</li>
                <li>Expansion across African markets.</li>
                <li>Global African diaspora audience development.</li>
                <li>Strategic business and distribution partnerships.</li>
              </ul>
            </div>
          </section>

          {/* SECTION C */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section C: Investment Opportunities
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Rukolix may consider different forms of investment and strategic
                funding depending on the stage, structure, and requirements of a
                particular opportunity.
              </p>

              <p>Potential investment structures may include:</p>

              <ul className="list-disc space-y-3 pl-6">
                <li>Strategic investment.</li>
                <li>Equity investment, where formally offered.</li>
                <li>Business partnerships.</li>
                <li>Project-specific financing.</li>
                <li>Content and production financing.</li>
                <li>Technology and infrastructure support.</li>
                <li>Strategic corporate investment.</li>
              </ul>

              <div className="mt-6 rounded-lg border border-zinc-800 bg-zinc-900 p-6">
                <h3 className="mb-3 text-xl font-semibold text-white">
                  Important Investment Notice
                </h3>

                <p className="leading-relaxed text-zinc-400">
                  Information presented on this page does not constitute a
                  public offer, solicitation to purchase securities, or a
                  guarantee of investment returns. Any investment opportunity
                  will be subject to separate discussions, due diligence,
                  appropriate documentation, and applicable laws and
                  regulations.
                </p>
              </div>
            </div>
          </section>

          {/* SECTION D */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section D: What Investment May Support
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Rukolix intends to use capital and strategic resources
                responsibly to support sustainable platform development.
              </p>

              <p>
                Depending on the specific investment arrangement, funding may
                support:
              </p>

              <ul className="list-disc space-y-3 pl-6">
                <li>
                  Development and improvement of Rukolix streaming technology.
                </li>

                <li>
                  Acquisition and licensing of African movies and entertainment
                  content.
                </li>

                <li>
                  Original content development and production through Rukolix
                  Studios.
                </li>

                <li>Development of creator and producer tools.</li>

                <li>Marketing campaigns and audience growth.</li>

                <li>
                  Infrastructure, cloud services, security, and platform
                  reliability.
                </li>

                <li>
                  Expansion into additional African and international markets.
                </li>
              </ul>
            </div>
          </section>

          {/* SECTION E */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section E: Sponsorship Opportunities
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Rukolix also welcomes sponsorship opportunities from brands,
                organizations, institutions, entertainment companies, and
                businesses interested in reaching African audiences through
                entertainment and digital experiences.
              </p>

              <p>Potential sponsorship opportunities may include:</p>

              <ul className="list-disc space-y-3 pl-6">
                <li>Rukolix events and entertainment programs.</li>
                <li>Film premieres and special screenings.</li>
                <li>Original content and productions.</li>
                <li>Creator and filmmaker initiatives.</li>
                <li>Audience engagement campaigns.</li>
                <li>Watch Party and community experiences.</li>
                <li>Rukolix Live events.</li>
                <li>Entertainment and technology campaigns.</li>
                <li>Brand-sponsored content initiatives.</li>
                <li>Educational and filmmaking programs.</li>
              </ul>
            </div>
          </section>

          {/* SECTION F */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section F: Benefits for Sponsors
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Sponsorship arrangements may provide participating brands and
                organizations with opportunities to connect with Rukolix
                audiences and support African entertainment.
              </p>

              <p>Depending on the sponsorship package, benefits may include:</p>

              <ul className="list-disc space-y-3 pl-6">
                <li>Brand visibility across approved Rukolix campaigns.</li>
                <li>Brand placement within eligible sponsored experiences.</li>
                <li>
                  Association with African entertainment and storytelling.
                </li>
                <li>Digital marketing opportunities.</li>
                <li>Event visibility and activation opportunities.</li>
                <li>Co-branded campaigns.</li>
                <li>Audience engagement opportunities.</li>
                <li>Partnership recognition.</li>
              </ul>

              <p className="text-sm text-zinc-500">
                Specific benefits, placement, duration, audience reach, and
                deliverables will depend on the individual sponsorship
                agreement.
              </p>
            </div>
          </section>

          {/* SECTION G */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section G: Strategic Partnerships
            </h2>

            <div className="space-y-5 text-zinc-300">
              <p>
                Rukolix is interested in strategic partnerships that can
                accelerate the development of African entertainment and digital
                distribution.
              </p>

              <p>
                We are open to partnerships with technology companies,
                telecommunications companies, financial institutions, brands,
                film organizations, production companies, distributors,
                educational institutions, media organizations, and other
                relevant partners.
              </p>
            </div>
          </section>

          {/* SECTION H */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section H: Investor Expectations
            </h2>

            <div className="space-y-5 text-zinc-300">
              <p>
                Rukolix seeks investors and strategic partners who understand
                the opportunities and challenges associated with building an
                early-stage technology and entertainment company.
              </p>

              <p>
                Prospective investors should conduct their own independent
                assessment and due diligence before making any investment
                decision.
              </p>

              <p>
                Rukolix does not guarantee specific financial returns, audience
                numbers, profitability, valuation, or future business
                performance.
              </p>
            </div>
          </section>

          {/* SECTION I */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section I: Sponsorship & Investment Process
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Interested investors and sponsors may begin by contacting the
                Rukolix team with information about their interest and proposed
                area of collaboration.
              </p>

              <div className="grid gap-4 md:grid-cols-4">
                <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-5">
                  <span className="text-sm font-bold text-red-500">01</span>
                  <h3 className="mt-2 font-semibold text-white">
                    Initial Contact
                  </h3>
                  <p className="mt-2 text-sm text-zinc-400">
                    Submit an investment or sponsorship enquiry.
                  </p>
                </div>

                <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-5">
                  <span className="text-sm font-bold text-red-500">02</span>
                  <h3 className="mt-2 font-semibold text-white">Discussion</h3>
                  <p className="mt-2 text-sm text-zinc-400">
                    Discuss objectives, opportunities, and expectations.
                  </p>
                </div>

                <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-5">
                  <span className="text-sm font-bold text-red-500">03</span>
                  <h3 className="mt-2 font-semibold text-white">Evaluation</h3>
                  <p className="mt-2 text-sm text-zinc-400">
                    Review the proposed partnership or investment structure.
                  </p>
                </div>

                <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-5">
                  <span className="text-sm font-bold text-red-500">04</span>
                  <h3 className="mt-2 font-semibold text-white">Agreement</h3>
                  <p className="mt-2 text-sm text-zinc-400">
                    Formalize approved terms through appropriate documentation.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION J */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section J: Due Diligence & Confidentiality
            </h2>

            <div className="space-y-5 text-zinc-300">
              <p>
                Prospective investors and strategic partners may request
                additional information about Rukolix during the evaluation
                process, subject to availability and confidentiality
                requirements.
              </p>

              <p>
                Certain business, financial, technical, commercial, or strategic
                information may only be disclosed after appropriate
                confidentiality arrangements have been established.
              </p>

              <p>
                Any formal investment or sponsorship arrangement will be
                governed by its applicable agreement and supporting documents.
              </p>
            </div>
          </section>

          {/* SECTION K */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section K: Our Long-Term Vision
            </h2>

            <div className="space-y-5 text-zinc-300">
              <p>
                Rukolix aims to become a significant African entertainment
                technology platform connecting African stories with audiences
                across the continent and around the world.
              </p>

              <p>
                Our vision extends beyond streaming. We aim to contribute to a
                broader ecosystem where filmmakers, producers, creators,
                distributors, audiences, brands, and technology partners can
                participate in the growth of African entertainment.
              </p>

              <p className="text-xl font-semibold text-white">
                Stream Redefined African Stories.
              </p>
            </div>
          </section>

          {/* Contact */}
          <section>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-8">
              <h2 className="mb-4 text-2xl font-bold">
                Investment & Sponsorship Contact
              </h2>

              <p className="mb-6 leading-relaxed text-zinc-300">
                If you are interested in investing in, sponsoring, or
                strategically partnering with Rukolix, contact our team to begin
                a conversation.
              </p>

              <div className="space-y-2 text-zinc-300">
                <p>
                  <span className="text-zinc-500">Email:</span>{" "}
                  invest@rukolix.com
                </p>

                <p>
                  <span className="text-zinc-500">Partnerships:</span>{" "}
                  partnerships@rukolix.com
                </p>
              </div>

              <div className="mt-6">
                <Link
                  href="/contact"
                  className="inline-flex rounded bg-red-600 px-6 py-3 text-sm font-medium transition hover:bg-red-700"
                >
                  Contact Rukolix
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
