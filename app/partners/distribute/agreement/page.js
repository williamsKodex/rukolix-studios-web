"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/Components/home/Header";

// Joining now goes through the Studio partner onboarding, where the
// agreement is signed and recorded.
//
// KEEP IN STEP: partners sign a copy of this agreement's text stored in the
// backend (rukolix-studio-backend/config/partner_onboarding.php). When you
// change the wording here, update that copy and bump its version.
const DISTRIBUTION_REQUEST_PATH = "/studio/onboarding?type=distributor";

export default function DistributionAgreementPage() {
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);

  function handleContinue() {
    if (!agreed) return;

    router.push(DISTRIBUTION_REQUEST_PATH);
  }

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      {/* Top Brand Bar */}
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10 mt-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(220,38,38,0.18),transparent_35%)]" />

        <div className="relative mx-auto max-w-7xl px-6 py-20 lg:py-28">
          <div className="max-w-4xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-red-400">
              Rukolix Distribution Program
            </div>

            <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-7xl">
              DISTRIBUTOR.
              <br />
              <span className="text-red-500">AGREEMENT.</span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg">
              Before requesting distribution on Rukolix, please read the
              following Distribution Agreement carefully. It explains how your
              content may be distributed, the rights you grant, revenue sharing,
              content requirements, and your responsibilities as a content
              owner.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 lg:grid-cols-[280px_1fr] lg:py-20">
        {/* Side Navigation */}
        <aside className="hidden lg:block">
          <div className="sticky top-8 rounded-2xl border border-white/10 bg-zinc-950 p-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-500">
              Agreement
            </p>

            <nav className="mt-6 space-y-3 text-sm text-zinc-500">
              <a href="#overview" className="block hover:text-white">
                01 — Overview
              </a>
              <a href="#rights" className="block hover:text-white">
                02 — Distribution Rights
              </a>
              <a href="#exclusive" className="block hover:text-white">
                03 — Exclusive Distribution
              </a>
              <a href="#non-exclusive" className="block hover:text-white">
                04 — Non-Exclusive Distribution
              </a>
              <a href="#revenue" className="block hover:text-white">
                05 — Revenue Sharing
              </a>
              <a href="#content-owner" className="block hover:text-white">
                06 — Content Owner Responsibilities
              </a>
              <a href="#rukolix" className="block hover:text-white">
                07 — Rukolix Responsibilities
              </a>
              <a href="#approval" className="block hover:text-white">
                08 — Review & Approval
              </a>
              <a href="#takedown" className="block hover:text-white">
                09 — Removal & Termination
              </a>
              <a href="#ip" className="block hover:text-white">
                10 — Intellectual Property
              </a>
              <a href="#acceptance" className="block hover:text-white">
                11 — Acceptance
              </a>
            </nav>
          </div>
        </aside>

        {/* Agreement */}
        <article className="max-w-4xl">
          {/* Notice */}
          <div className="mb-10 rounded-2xl border border-red-500/20 bg-red-500/[0.06] p-6">
            <div className="flex gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-600 font-bold">
                !
              </div>

              <div>
                <h2 className="font-bold text-white">
                  Please read before continuing
                </h2>

                <p className="mt-2 text-sm leading-7 text-zinc-400">
                  You must read and accept this Distribution Agreement before
                  you can submit a request to distribute content through
                  Rukolix. Submitting a request does not automatically mean your
                  content will be accepted.
                </p>
              </div>
            </div>
          </div>

          {/* Agreement Header */}
          <div className="mb-14 border-b border-white/10 pb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-500">
              Distribution Agreement
            </p>

            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              Rukolix Content Distribution Agreement
            </h2>

            <p className="mt-4 text-sm text-zinc-500">
              Last Updated: September 13, 2026
            </p>
          </div>

          <div className="space-y-16 text-zinc-300">
            {/* 01 */}
            <section id="overview">
              <SectionNumber number="01" title="Overview" />

              <div className="space-y-5 leading-8">
                <p>
                  This Distribution Agreement governs the submission, licensing,
                  distribution, promotion, monetization, and availability of
                  movies, series, documentaries, short films, and other eligible
                  audiovisual content submitted to Rukolix by a content owner,
                  producer, filmmaker, distributor, creator, studio, or
                  authorized representative ("Content Owner").
                </p>

                <p>
                  Rukolix is a digital entertainment and streaming platform
                  focused on discovering, distributing, and promoting African
                  stories and entertainment for audiences in Africa and the
                  diaspora.
                </p>

                <p>
                  By requesting distribution, the Content Owner confirms that
                  they have read and understood this Agreement and agree to
                  comply with its terms.
                </p>
              </div>
            </section>

            {/* 02 */}
            <section id="rights">
              <SectionNumber number="02" title="Distribution Rights" />

              <div className="space-y-5 leading-8">
                <p>
                  The Content Owner may choose either an{" "}
                  <strong className="text-white">Exclusive</strong> or{" "}
                  <strong className="text-white">Non-Exclusive</strong>{" "}
                  distribution for a Title.
                </p>

                <p>
                  The exact rights granted to Rukolix will depend on the
                  distribution option selected, the terms approved by Rukolix,
                  and any applicable written agreement between Rukolix and the
                  Content Owner.
                </p>

                <p>
                  Rukolix does not acquire ownership of the underlying
                  intellectual property merely because content is submitted for
                  distribution.
                </p>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                  <p className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
                    Important
                  </p>

                  <p className="mt-3 text-sm leading-7 text-zinc-400">
                    Rukolix may review, negotiate, modify, approve, or reject
                    the proposed arrangement before content is published.
                  </p>
                </div>
              </div>
            </section>

            {/* 03 */}
            <section id="exclusive">
              <SectionNumber number="03" title="Exclusive Distribution" />

              <div className="space-y-5 leading-8">
                <p>
                  Under an Exclusive Distribution, the Content Owner grants
                  Rukolix exclusive distribution rights for the agreed content
                  for the period stated in the applicable agreement.
                </p>

                <p>
                  During the applicable exclusivity period, the Content Owner is
                  restricted from licensing or distributing the same content
                  through another platform or distributor where such activity
                  conflicts with the exclusive rights granted to Rukolix.
                </p>

                <p>
                  The specific duration, platforms, media rights, and other
                  limitations of exclusivity is defined in the title published.
                </p>

                <DistributionCard
                  title="Exclusive"
                  description="Rukolix receives agreed exclusive distribution rights for the applicable content."
                  accent="red"
                />
              </div>
            </section>

            {/* 04 */}
            <section id="non-exclusive">
              <SectionNumber number="04" title="Non-Exclusive Distribution" />

              <div className="space-y-5 leading-8">
                <p>
                  Under a Non-Exclusive Distribution arrangement, the Content
                  Owner may distribute or license the same content to other
                  platforms, distributors, broadcasters, or services, provided
                  that doing so does not violate any separate agreement.
                </p>

                <p>
                  Rukolix may distribute and monetize the approved content
                  during the agreed distribution period while the Content Owner
                  remains free to work with other distribution partners.
                </p>

                <DistributionCard
                  title="Non-Exclusive"
                  description="The same content may be distributed through Rukolix and other approved platforms at the same time."
                  accent="white"
                />
              </div>
            </section>

            {/* 05 */}
            <section id="revenue">
              <SectionNumber number="05" title="Revenue Sharing" />

              <div className="space-y-6 leading-8">
                <p>
                  Revenue generated from eligible content distributed through
                  Rukolix may be shared between Rukolix and the Content Owner
                  according to the distribution arrangement approved for that
                  content.
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <RevenueCard
                    title="Exclusive"
                    owner="60%"
                    rukolix="40%"
                    description="Default proposed revenue allocation."
                  />

                  <RevenueCard
                    title="Non-Exclusive"
                    owner="40%"
                    rukolix="60%"
                    description="Default proposed revenue allocation."
                  />
                </div>

                <p className="text-sm text-zinc-500">
                  Revenue percentages may be adjusted by Rukolix based on the
                  commercial terms approved for a particular title, partnership,
                  or agreement. The final percentage applicable to your content
                  will be confirmed before or as part of the applicable
                  distribution agreement.
                </p>
              </div>
            </section>

            {/* 06 */}
            <section id="content-owner">
              <SectionNumber
                number="06"
                title="Content Owner Responsibilities"
              />

              <div className="space-y-5 leading-8">
                <p>
                  By requesting distribution, the Content Owner represents and
                  warrants that they have the legal authority to submit the
                  content and grant the requested distribution rights.
                </p>

                <ul className="list-disc space-y-3 pl-6">
                  <li>
                    You own or control the necessary rights to the content.
                  </li>

                  <li>
                    You have obtained all required permissions, releases,
                    licenses, and consents relating to the content.
                  </li>

                  <li>
                    The content does not knowingly infringe another person's
                    copyright, trademark, privacy, publicity, or other rights.
                  </li>

                  <li>
                    You will provide accurate information about the content and
                    its ownership.
                  </li>

                  <li>
                    You will provide requested metadata, artwork, subtitles,
                    trailers, credits, and other required materials.
                  </li>

                  <li>
                    You will notify Rukolix if your rights to distribute the
                    content change.
                  </li>

                  <li>
                    You will not submit content that contains unlawful,
                    fraudulent, malicious, or unauthorized material.
                  </li>
                </ul>

                <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/[0.05] p-6">
                  <p className="font-semibold text-yellow-400">
                    Rights verification
                  </p>

                  <p className="mt-2 text-sm leading-7 text-zinc-400">
                    Rukolix may request documents or additional information
                    reasonably necessary to verify ownership, licensing
                    authority, identity, or distribution rights.
                  </p>
                </div>
              </div>
            </section>

            {/* 07 */}
            <section id="rukolix">
              <SectionNumber number="07" title="Rukolix Responsibilities" />

              <div className="space-y-5 leading-8">
                <p>
                  Rukolix may, subject to the applicable agreement and platform
                  policies:
                </p>

                <ul className="list-disc space-y-3 pl-6">
                  <li>
                    Host and make approved content available through Rukolix.
                  </li>

                  <li>
                    Promote approved content through Rukolix marketing channels.
                  </li>

                  <li>
                    Display titles, artwork, trailers, descriptions, credits,
                    and related metadata.
                  </li>

                  <li>
                    Monetize eligible content through subscriptions,
                    advertising, rentals, purchases, or other available
                    monetization methods.
                  </li>

                  <li>
                    Provide performance and revenue information through
                    available creator or distributor tools where applicable.
                  </li>

                  <li>
                    Use reasonable technical and operational measures to deliver
                    the content to users.
                  </li>
                </ul>

                <p>
                  Rukolix does not guarantee a specific number of views,
                  streams, subscribers, revenue, downloads, or other performance
                  results.
                </p>
              </div>
            </section>

            {/* 08 */}
            <section id="approval">
              <SectionNumber number="08" title="Review & Approval" />

              <div className="space-y-5 leading-8">
                <p>
                  All distribution requests are subject to review by Rukolix.
                  Submission of a request does not guarantee acceptance or
                  publication.
                </p>

                <p>
                  Rukolix may evaluate content based on ownership, completeness,
                  technical quality, legal rights, content suitability, platform
                  standards, audience considerations, commercial viability, and
                  other relevant factors.
                </p>

                <p>
                  Rukolix may request corrections, additional documentation,
                  replacement files, metadata, artwork, or other information
                  before approving content.
                </p>

                <p>
                  Rukolix may reject a distribution request without being
                  required to publish the submitted content.
                </p>
              </div>
            </section>

            {/* 09 */}
            <section id="takedown">
              <SectionNumber number="09" title="Removal & Termination" />

              <div className="space-y-5 leading-8">
                <p>
                  Rukolix may suspend or remove content where it reasonably
                  believes that the content violates applicable law, platform
                  policies, intellectual-property rights, the applicable
                  distribution agreement, or the rights of another party.
                </p>

                <p>
                  A Content Owner may request removal of content subject to the
                  terms of the applicable distribution agreement and any
                  outstanding contractual obligations.
                </p>

                <p>
                  Where an agreement contains a defined distribution period,
                  exclusivity period, notice requirement, or termination
                  procedure, those provisions will apply.
                </p>

                <p>
                  Termination of distribution does not automatically eliminate
                  obligations or liabilities that arose before termination.
                </p>
              </div>
            </section>

            {/* 10 */}
            <section id="ip">
              <SectionNumber
                number="10"
                title="Intellectual Property & Protection"
              />

              <div className="space-y-5 leading-8">
                <p>
                  The Content Owner retains ownership of the underlying
                  intellectual property in their content unless a separate
                  written agreement expressly provides otherwise.
                </p>

                <p>
                  Rukolix retains ownership of its platform, software,
                  trademarks, branding, technology, interfaces, recommendation
                  systems, and other Rukolix intellectual property.
                </p>

                <p>
                  The Content Owner grants Rukolix only the rights necessary for
                  Rukolix to perform the approved distribution and promotional
                  activities described in the applicable agreement.
                </p>

                <p>
                  Neither party receives ownership of the other party's
                  intellectual property merely because a distribution
                  relationship exists.
                </p>
              </div>
            </section>

            {/* 11 */}
            <section id="acceptance">
              <SectionNumber number="11" title="Acceptance & Submission" />

              <div className="space-y-5 leading-8">
                <p>
                  Before submitting a Distribution Request, you must confirm
                  that you have read and understood this Agreement.
                </p>

                <p>By checking the acceptance box below, you confirm that:</p>

                <ul className="list-disc space-y-3 pl-6">
                  <li>You have read this Distribution Agreement.</li>

                  <li>
                    You understand the difference between Exclusive and
                    Non-Exclusive distribution.
                  </li>

                  <li>
                    You understand that submission does not guarantee
                    acceptance.
                  </li>

                  <li>You have the authority to submit the content.</li>

                  <li>
                    The information you provide to Rukolix will be accurate and
                    complete.
                  </li>

                  <li>
                    You agree to comply with the applicable distribution terms
                    if your request is approved.
                  </li>
                </ul>
              </div>
            </section>
          </div>

          {/* Acceptance Box */}
          <section className="mt-20">
            <div className="overflow-hidden rounded-3xl border border-red-500/30 bg-gradient-to-br from-red-950/40 via-zinc-950 to-black">
              <div className="border-b border-white/10 p-8 sm:p-10">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-red-500" />

                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-400">
                    Required before submission
                  </p>
                </div>

                <h2 className="mt-5 text-2xl font-bold sm:text-3xl">
                  Ready to request distribution?
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400">
                  Confirm that you have read and understood the Distribution
                  Agreement. You will then be able to proceed to the
                  Distribution Request form.
                </p>
              </div>

              <div className="p-8 sm:p-10">
                <label className="flex cursor-pointer items-start gap-4">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-1 h-5 w-5 shrink-0 accent-red-600"
                  />

                  <span className="text-sm leading-7 text-zinc-300">
                    I confirm that I have read and understood the Rukolix
                    Distribution Agreement and agree to the terms applicable to
                    my Distribution Request.
                  </span>
                </label>

                <button
                  type="button"
                  onClick={handleContinue}
                  disabled={!agreed}
                  className={`mt-8 w-full rounded-xl px-6 py-4 text-sm font-bold transition sm:w-auto ${
                    agreed
                      ? "bg-red-600 text-white hover:bg-red-700"
                      : "cursor-not-allowed bg-zinc-800 text-zinc-600"
                  }`}
                >
                  Continue to partner onboarding →
                </button>

                <p className="mt-5 text-xs leading-6 text-zinc-600">
                  Your request will still be subject to Rukolix review and
                  approval. This acceptance does not itself constitute final
                  approval of your content or distribution request.
                </p>
              </div>
            </div>
          </section>

          {/* Footer Contact */}
          <div className="mt-16 border-t border-white/10 pt-8">
            <p className="text-sm text-zinc-500">
              Questions about distribution?
            </p>

            <p className="mt-2 text-sm text-zinc-300">
              Contact{" "}
              <a
                href="mailto:legal@rukolix.net"
                className="text-red-400 hover:text-red-300"
              >
                legal@rukolix.net
              </a>{" "}
              or{" "}
              <a
                href="mailto:support@rukolix.net"
                className="text-red-400 hover:text-red-300"
              >
                support@rukolix.net
              </a>
              .
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}

/* --------------------------------
   Reusable Components
--------------------------------- */

function SectionNumber({ number, title }) {
  return (
    <div className="mb-7">
      <div className="mb-3 flex items-center gap-3">
        <span className="text-xs font-bold tracking-[0.2em] text-red-500">
          {number}
        </span>

        <div className="h-px w-10 bg-red-600" />
      </div>

      <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
        {title}
      </h2>
    </div>
  );
}

function DistributionCard({ title, description, accent }) {
  return (
    <div
      className={`rounded-2xl border p-6 ${
        accent === "red"
          ? "border-red-500/30 bg-red-500/[0.06]"
          : "border-white/10 bg-white/[0.03]"
      }`}
    >
      <div className="flex items-center justify-between gap-5">
        <h3 className="text-lg font-bold text-white">{title}</h3>

        <span
          className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
            accent === "red"
              ? "bg-red-600 text-white"
              : "border border-white/10 bg-white/5 text-zinc-300"
          }`}
        >
          Distribution
        </span>
      </div>

      <p className="mt-4 text-sm leading-7 text-zinc-400">{description}</p>
    </div>
  );
}

function RevenueCard({ title, owner, rukolix, description }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-white">{title}</h3>

        <span className="rounded-full bg-red-600/10 px-3 py-1 text-xs font-bold text-red-400">
          Revenue
        </span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-zinc-600">
            Content Owner
          </p>

          <p className="mt-1 text-3xl font-black text-white">{owner}</p>
        </div>

        <div>
          <p className="text-xs uppercase tracking-wider text-zinc-600">
            Rukolix
          </p>

          <p className="mt-1 text-3xl font-black text-red-500">{rukolix}</p>
        </div>
      </div>

      <p className="mt-5 text-xs leading-6 text-zinc-500">{description}</p>
    </div>
  );
}
