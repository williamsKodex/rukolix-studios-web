"use client";

import Link from "next/link";

export default function ContentPolicyPage() {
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
              <h1 className="text-4xl font-bold">Rukolix Content Policy</h1>

              <p className="mt-3 text-zinc-400">
                Last Updated: September 13, 2026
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
            This Content Policy establishes the standards and requirements
            applicable to movies, series, documentaries, short films, and other
            audiovisual content submitted to Rukolix by distributors, producers,
            filmmakers, studios, creators, organizations, and other authorized
            content partners.
          </p>

          <p>
            The purpose of this policy is to maintain a high-quality,
            trustworthy, legally compliant, and enjoyable content library for
            Rukolix viewers while providing content partners with a clear
            framework for submitting and managing their content.
          </p>

          <p>
            This policy applies to all content submitted through Rukolix or any
            Rukolix content management, distributor, creator, or producer
            services.
          </p>

          <p>
            This Content Policy operates alongside the applicable Distributor
            Agreement or other written agreement between Rukolix and the
            relevant content partner. Where a specific commercial or legal
            matter is governed by a signed agreement, that agreement will
            control to the extent of any conflict.
          </p>
        </section>

        {/* Contact */}
        <section className="mt-12 rounded-lg border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="mb-4 text-2xl font-bold">
            Content & Distribution Support
          </h2>

          <div className="space-y-2 text-zinc-300">
            <p>Support: support@rukolix.com</p>
          </div>
        </section>

        <div className="mt-16 space-y-14">
          {/* SECTION A */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section A: Content Submission Requirements
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Content partners must provide complete and accurate information
                when submitting content to Rukolix. Submission of content does
                not guarantee publication or acceptance on the platform.
              </p>

              <div>
                <h3 className="mb-3 text-xl font-semibold">
                  1. Required Content Information
                </h3>

                <p>
                  Depending on the type of content being submitted, Rukolix may
                  require:
                </p>

                <ul className="mt-4 list-disc space-y-2 pl-6">
                  <li>Content title</li>
                  <li>Synopsis or description</li>
                  <li>Genre</li>
                  <li>Release year</li>
                  <li>Country of production</li>
                  <li>Primary language</li>
                  <li>Subtitle information</li>
                  <li>Runtime</li>
                  <li>Cast information</li>
                  <li>Director information</li>
                  <li>Producer information</li>
                  <li>Production company information</li>
                  <li>Content rating</li>
                  <li>Poster artwork</li>
                  <li>Background or promotional artwork</li>
                  <li>Trailer where applicable</li>
                  <li>Main video file</li>
                  <li>Episode information for series</li>
                  <li>Copyright and ownership information</li>
                  <li>Distribution rights information</li>
                </ul>
              </div>

              <div>
                <h3 className="mb-3 text-xl font-semibold">2. Content Files</h3>

                <p>
                  Submitted video, audio, image, subtitle, and other media files
                  must comply with the technical specifications provided by
                  Rukolix.
                </p>

                <p className="mt-4">
                  Rukolix may reject or return files that are corrupted,
                  incomplete, excessively low quality, improperly formatted, or
                  otherwise unsuitable for streaming.
                </p>
              </div>

              <div>
                <h3 className="mb-3 text-xl font-semibold">
                  3. Accuracy of Submission
                </h3>

                <p>
                  All information provided during submission must be truthful,
                  accurate, current, and complete. Content partners must not
                  deliberately provide misleading information about ownership,
                  cast, production details, release dates, content ratings, or
                  other material information.
                </p>
              </div>
            </div>
          </section>

          {/* SECTION B */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section B: Content Standards
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Content submitted to Rukolix should meet reasonable professional
                standards for quality, presentation, legality, and viewer
                experience.
              </p>

              <div>
                <h3 className="mb-3 text-xl font-semibold">
                  1. Quality Standards
                </h3>

                <ul className="list-disc space-y-2 pl-6">
                  <li>
                    Content should be watchable and technically functional.
                  </li>
                  <li>
                    Audio should be understandable and reasonably balanced.
                  </li>
                  <li>Video should be properly encoded and playable.</li>
                  <li>
                    Artwork should be clear and appropriate for the content.
                  </li>
                  <li>
                    Content Artwork(poster and banner) should not contain cast,
                    director or production name on it.
                  </li>
                  <li>
                    Subtitles should be reasonably accurate where provided.
                  </li>
                  <li>
                    Content should not contain unnecessary technical defects
                    that materially affect the viewing experience.
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="mb-3 text-xl font-semibold">2. Authenticity</h3>

                <p>
                  Content partners must not submit stolen, pirated, unlawfully
                  copied, deceptively altered, or fraudulently represented
                  content.
                </p>
              </div>

              <div>
                <h3 className="mb-3 text-xl font-semibold">
                  3. Content Ratings
                </h3>

                <p>
                  Content partners must provide accurate information regarding
                  mature themes, violence, sexual content, strong language, drug
                  references, frightening scenes, or other material that may
                  require age restrictions.
                </p>

                <p className="mt-4">
                  Rukolix may independently apply or modify content ratings,
                  warnings, age restrictions, or viewing controls where
                  appropriate.
                </p>
              </div>
            </div>
          </section>

          {/* SECTION C */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section C: Content Review & Approval
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Rukolix may review submitted content before making it available
                to viewers.
              </p>

              <div>
                <h3 className="mb-3 text-xl font-semibold">
                  1. Review Process
                </h3>

                <p>
                  Rukolix may review content for legal, technical, editorial,
                  metadata, quality, safety, and platform compliance purposes.
                </p>

                <p className="mt-4">The review may include:</p>

                <ul className="mt-4 list-disc space-y-2 pl-6">
                  <li>Ownership and rights information</li>
                  <li>Copyright concerns</li>
                  <li>Technical quality</li>
                  <li>Content rating</li>
                  <li>Metadata accuracy</li>
                  <li>Artwork and promotional materials</li>
                  <li>Prohibited or restricted content</li>
                  <li>Viewer safety and platform suitability</li>
                </ul>
              </div>

              <div>
                <h3 className="mb-3 text-xl font-semibold">
                  2. Approval Is Not Automatic
                </h3>

                <p>
                  Uploading content to Rukolix does not mean that the content
                  has been approved for publication.
                </p>

                <p className="mt-4">
                  Rukolix may approve, reject, delay, restrict, or return
                  content for corrections or additional information.
                </p>
              </div>

              <div>
                <h3 className="mb-3 text-xl font-semibold">
                  3. Requested Corrections
                </h3>

                <p>
                  Rukolix may request that a content partner correct metadata,
                  replace artwork, provide documentation, improve technical
                  quality, provide additional rights information, or make other
                  reasonable changes before publication.
                </p>
              </div>
            </div>
          </section>

          {/* SECTION D */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section D: Copyright & Content Rights
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Content partners are responsible for ensuring that they have the
                necessary rights and permissions to submit content to Rukolix.
              </p>

              <div>
                <h3 className="mb-3 text-xl font-semibold">
                  1. Ownership or Authorization
                </h3>

                <p>
                  A content partner must either own the content or have obtained
                  sufficient authorization from the relevant rights holders to
                  distribute the content through Rukolix.
                </p>
              </div>

              <div>
                <h3 className="mb-3 text-xl font-semibold">
                  2. Third-Party Rights
                </h3>

                <p>
                  Content partners are responsible for obtaining the necessary
                  permissions for third-party materials contained within their
                  submissions, including where applicable:
                </p>

                <ul className="mt-4 list-disc space-y-2 pl-6">
                  <li>Music and sound recordings</li>
                  <li>Stock footage</li>
                  <li>Photographs</li>
                  <li>Artwork</li>
                  <li>Scripts and literary works</li>
                  <li>Performances</li>
                  <li>Archival footage</li>
                  <li>Trademarks and logos</li>
                  <li>Third-party likenesses</li>
                </ul>
              </div>

              <div>
                <h3 className="mb-3 text-xl font-semibold">
                  3. Rights Documentation
                </h3>

                <p>
                  Rukolix may request evidence of ownership, licensing,
                  authorization, releases, or other rights documentation at any
                  time.
                </p>

                <p className="mt-4">
                  Failure to provide reasonably requested documentation may
                  result in content being delayed, restricted, suspended, or
                  removed.
                </p>
              </div>
            </div>
          </section>

          {/* SECTION E */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section E: Metadata Requirements
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Accurate metadata is essential for content discovery,
                recommendations, search, categorization, age restrictions, and
                the overall viewer experience.
              </p>

              <p>
                Content partners are responsible for ensuring that metadata
                submitted to Rukolix accurately represents the content.
              </p>

              <ul className="list-disc space-y-2 pl-6">
                <li>Titles must accurately identify the content.</li>
                <li>Synopses must accurately describe the content.</li>
                <li>Genres must be reasonably accurate.</li>
                <li>Cast and crew information should be correct.</li>
                <li>
                  Release information must not be intentionally misleading.
                </li>
                <li>Content ratings must be submitted accurately.</li>
                <li>Artwork must represent the relevant content.</li>
                <li>
                  Episode information must be accurate for series content.
                </li>
              </ul>

              <p>
                Rukolix may correct formatting, spelling, categorization, or
                presentation of metadata to maintain consistency across the
                platform.
              </p>
            </div>
          </section>

          {/* SECTION F */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section F: Prohibited Content
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Rukolix does not permit content that violates applicable laws,
                infringes the rights of others, or presents serious risks to
                viewers or the platform.
              </p>

              <p>Prohibited content includes, but is not limited to:</p>

              <ul className="list-disc space-y-2 pl-6">
                <li>Copyright-infringing or pirated content.</li>
                <li>Content submitted without appropriate authorization.</li>
                <li>Child sexual abuse material.</li>
                <li>Non-consensual sexual content.</li>
                <li>Sexual exploitation of minors.</li>
                <li>Content promoting illegal activities.</li>
                <li>Terrorist recruitment or propaganda.</li>
                <li>Fraudulent or deceptive content.</li>
                <li>Content designed primarily to scam or defraud viewers.</li>
                <li>Content containing unlawful threats or exploitation.</li>
                <li>
                  Content that intentionally impersonates individuals in a
                  deceptive manner.
                </li>
                <li>
                  Content that unlawfully infringes another person's
                  intellectual property or other legal rights.
                </li>
                <li>
                  Content that violates applicable laws or regulatory
                  requirements.
                </li>
              </ul>

              <p>
                Rukolix may restrict, reject, or remove content that presents
                other significant legal, safety, or platform risks even if the
                content is not specifically listed above.
              </p>
            </div>
          </section>

          {/* SECTION G */}

          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section G: AI-Generated Content
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Rukolix does not accept AI-generated or AI-produced audiovisual
                content for distribution on the platform. Content submitted to
                Rukolix must be created through genuine human-led creative and
                production processes.
              </p>
              <div>
                <h3 className="mb-3 text-xl font-semibold">
                  1. Prohibition of AI-Generated Content
                </h3>

                <p>
                  Content partners must not submit movies, series,
                  documentaries, short films, or other audiovisual works that
                  are wholly or substantially generated by artificial
                  intelligence.
                </p>

                <p className="mt-4">
                  This includes content in which artificial intelligence has
                  been used to generate substantial portions of the video,
                  scenes, characters, performances, voices, dialogue, narration,
                  or other primary creative elements of the work.
                </p>
              </div>
              <div>
                <h3 className="mb-3 text-xl font-semibold">
                  2. AI-Generated or Synthetic Media
                </h3>

                <p>
                  Content must not contain AI-generated or synthetic media that
                  substantially replaces or simulates human performances,
                  actors, characters, voices, scenes, or other core creative
                  elements of the submitted work.
                </p>
              </div>
              <div>
                <h3 className="mb-3 text-xl font-semibold">
                  3. Disclosure of AI Use
                </h3>

                <p>
                  Rukolix may request information regarding the production
                  process of submitted content where there is reason to believe
                  that artificial intelligence was used to generate substantial
                  creative elements.
                </p>

                <p className="mt-4">
                  Content partners must provide truthful information regarding
                  the production and creation of their submitted content.
                </p>
              </div>
              <div>
                <h3 className="mb-3 text-xl font-semibold">
                  4. Limited Production Assistance
                </h3>

                <p>
                  The use of ordinary digital tools, software features, or
                  limited technology-assisted processes during production does
                  not automatically make content AI-generated. However, such
                  tools must not be used to generate or replace substantial
                  creative elements of the submitted audiovisual work.
                </p>
              </div>
              <p>
                Rukolix reserves the right to reject, restrict, remove, or
                suspend content where it determines that the content violates
                this AI-generated content policy or where the content partner
                has provided materially false or misleading information about
                how the content was created.
              </p>
              ```
            </div>
          </section>

          {/* SECTION H */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section H: Content Takedowns & Removal
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Rukolix may temporarily restrict, suspend, or permanently remove
                content from the platform where there is a legitimate reason to
                do so.
              </p>

              <p>Reasons may include:</p>

              <ul className="list-disc space-y-2 pl-6">
                <li>Copyright or intellectual property complaints.</li>
                <li>Loss or expiration of necessary rights.</li>
                <li>Violation of this Content Policy.</li>
                <li>Violation of applicable law.</li>
                <li>Fraud or misleading information.</li>
                <li>Materially inaccurate metadata.</li>
                <li>Security or safety concerns.</li>
                <li>Failure to provide requested rights documentation.</li>
                <li>Repeated policy violations.</li>
                <li>Other legitimate platform or legal concerns.</li>
              </ul>

              <p>
                Where appropriate, Rukolix may contact the relevant content
                partner before or after a takedown. However, immediate action
                may be taken where Rukolix reasonably believes that immediate
                restriction or removal is necessary.
              </p>
            </div>
          </section>

          {/* SECTION I */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section I: Copyright Complaints
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                If a third party alleges that content available on Rukolix
                infringes their copyright or other intellectual property rights,
                Rukolix may investigate the complaint and take appropriate
                action.
              </p>

              <p>
                Depending on the circumstances, Rukolix may request information
                or documentation from the content partner, temporarily restrict
                the content, remove the content, or take other appropriate
                measures.
              </p>

              <p>
                Content partners must cooperate reasonably with legitimate
                rights investigations and provide relevant documentation when
                requested.
              </p>
            </div>
          </section>

          {/* SECTION J */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section J: Distributor & Content Partner Responsibilities
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Distributors, producers, creators, studios, and other content
                partners are responsible for maintaining the accuracy, legality,
                and integrity of the content they submit.
              </p>

              <p>Content partners are expected to:</p>

              <ul className="list-disc space-y-2 pl-6">
                <li>Submit only content they are authorized to distribute.</li>
                <li>Provide accurate ownership and rights information.</li>
                <li>
                  Maintain all required licenses, permissions, and releases.
                </li>
                <li>Provide accurate metadata and content classifications.</li>
                <li>
                  Respond to reasonable requests from Rukolix concerning their
                  content.
                </li>
                <li>
                  Notify Rukolix of material changes affecting their rights to
                  submitted content.
                </li>
                <li>
                  Notify Rukolix of known copyright or ownership disputes
                  relating to submitted content.
                </li>
                <li>
                  Avoid artificial manipulation of views, watch time, ratings,
                  engagement, or other platform metrics.
                </li>
                <li>
                  Keep account and business information reasonably accurate and
                  current.
                </li>
              </ul>
            </div>
          </section>

          {/* SECTION K */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section K: Artificial Traffic & Platform Manipulation
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Content partners must not attempt to artificially manipulate the
                performance or popularity of their content.
              </p>

              <p>This includes using:</p>

              <ul className="list-disc space-y-2 pl-6">
                <li>Bots</li>
                <li>Automated viewing systems</li>
                <li>Fake accounts</li>
                <li>Click farms</li>
                <li>Fraudulent engagement</li>
                <li>Artificial ratings or reviews</li>
                <li>Other deceptive traffic-generation methods</li>
              </ul>

              <p>
                Rukolix may investigate suspicious activity and take appropriate
                action where manipulation or fraud is suspected.
              </p>
            </div>
          </section>

          {/* SECTION L */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section L: Content Suspension & Termination
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Rukolix may suspend or terminate a content partner's access to
                content submission or distribution services where the partner
                materially violates this policy, applicable agreements, or
                applicable law.
              </p>

              <p>Depending on the circumstances, action may include:</p>

              <ul className="list-disc space-y-2 pl-6">
                <li>Requesting corrective action.</li>
                <li>Rejecting individual content submissions.</li>
                <li>Restricting specific content.</li>
                <li>Temporarily suspending content.</li>
                <li>Removing content.</li>
                <li>Suspending a distributor or content partner account.</li>
                <li>
                  Terminating access to Rukolix content distribution services.
                </li>
                <li>
                  Terminating the applicable relationship in accordance with the
                  relevant agreement.
                </li>
              </ul>

              <p>
                Serious violations may result in immediate suspension or removal
                where reasonably necessary to protect viewers, rights holders,
                Rukolix, or the integrity of the platform.
              </p>
            </div>
          </section>

          {/* SECTION M */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section M: Content Availability & Platform Changes
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Rukolix does not guarantee that approved content will remain
                continuously available on the platform.
              </p>

              <p>
                Content availability may be affected by licensing issues,
                technical limitations, legal requirements, platform changes,
                rights disputes, geographic restrictions, or other legitimate
                circumstances.
              </p>

              <p>
                Rukolix may modify its content management, discovery,
                recommendation, streaming, or presentation systems as the
                platform develops.
              </p>
            </div>
          </section>

          {/* SECTION N */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section N: Policy Enforcement
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Rukolix may enforce this policy using a combination of automated
                systems, technical checks, manual review, content moderation,
                rights verification, and other appropriate processes.
              </p>

              <p>
                Enforcement decisions may take into account the nature and
                severity of the violation, previous violations, potential harm,
                legal requirements, and the circumstances surrounding the
                content.
              </p>

              <p>
                Rukolix may request additional information or documentation
                before making a final decision regarding disputed or restricted
                content.
              </p>
            </div>
          </section>

          {/* SECTION O */}
          <section>
            <h2 className="mb-6 text-3xl font-bold">
              Section O: Changes to This Content Policy
            </h2>

            <div className="space-y-6 text-zinc-300">
              <p>
                Rukolix may update this Content Policy from time to time to
                reflect changes in technology, platform operations, applicable
                laws, industry standards, safety requirements, or content
                management practices.
              </p>

              <p>
                Material changes may be communicated through the Rukolix
                platform, distributor dashboard, email, or other reasonable
                communication channels.
              </p>

              <p>
                Content partners are responsible for reviewing the current
                version of this policy and complying with applicable
                requirements.
              </p>
            </div>
          </section>

          {/* Final Notice */}
          <section>
            <div className="rounded-lg border border-red-900/50 bg-red-950/20 p-8">
              <h2 className="mb-4 text-2xl font-bold">
                Important Notice for Content Partners
              </h2>

              <div className="space-y-4 text-zinc-300">
                <p>
                  Submission of content to Rukolix does not guarantee approval,
                  publication, continued availability, or promotion of the
                  content.
                </p>

                <p>
                  Content partners remain responsible for ensuring that their
                  submissions comply with this Content Policy, applicable laws,
                  and the terms of their agreement with Rukolix.
                </p>

                <p>
                  By submitting content to Rukolix, you acknowledge that you
                  have reviewed and agree to comply with the applicable content
                  requirements and policies.
                </p>
              </div>
            </div>
          </section>

          {/* Footer Contact */}
          <section>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-8">
              <h2 className="mb-4 text-2xl font-bold">
                Content Policy Contact
              </h2>

              <div className="space-y-2 text-zinc-300">
                <p>Support Team: support@rukolix.com</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
