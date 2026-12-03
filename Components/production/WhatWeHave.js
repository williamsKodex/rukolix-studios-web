"use client";

import Image from "next/image";
import { Play } from "lucide-react";

/**
 * MostPopularMovies
 *
 * Recreates the "Most Popular Movies" hero panel:
 * a fanned stack of three rotated poster cards on the left,
 * and a heading + copy + pill CTA on the right, on a near-black background.
 *
 * NOTE: Replace the placeholder image paths below (/posters/*.jpg) with your
 * own licensed poster art — actual movie poster artwork is copyrighted and
 * can't be reproduced here.
 */
export default function WhatWeHave() {
  return (
    <section className="w-full bg-black py-20">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-16 px-6 md:flex-row md:items-center md:justify-center">
        {/* Poster stack */}
        <div className="relative h-[340px] w-[300px] shrink-0 md:h-[380px] md:w-[340px]">
          {/* ambient glow behind the stack */}
          <div className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-700/20 blur-[80px]" />

          {/* Back-left card: "The Legend of Hanuman" */}
          <div className="absolute left-0 top-16 h-64 w-44 -rotate-12 overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/10 md:h-72 md:w-52">
            <div className="relative h-full w-full">
              <Image
                src="https://dnm.nflximg.net/api/v6/Fd6HRR9aR42h7t8wvzeXtFryWKk/AAAAQTfD9d37rnzP823vboAFrfNRXae7Ge4fASJ2rcrUy0TW3L_usdqMo_-dsLvLOR4ExrQ4bQjeG1BUv3ia56DBErUqoTY6ENHsxCgvgKudjiIkYbHFJcsH0TIVvn-3hDgx0P0qwvsARNPjaJDEgjkDhJWE9pWuIKTI7cKRIdzFtaViUU2dqPjwncw26AFBoBxnD57Se-VJRB2T0CQldXWKRCG1O9EiJG-IHnLTTBGmg1f3X4KO5LdX.jpg?r=3e8"
                alt="The Legend of Hanuman poster"
                fill
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              {/* <span className="absolute bottom-3 left-3 right-3 font-serif text-lg font-bold uppercase leading-tight text-white drop-shadow">
                The Legend of Hanuman
              </span> */}
            </div>
          </div>

          {/* Back-right card: "The Lion King" */}
          <div className="absolute right-0 top-0 h-60 w-40 rotate-12 overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/10 md:h-64 md:w-48">
            <div className="relative h-full w-full">
              <Image
                src="https://dnm.nflximg.net/api/v6/Fd6HRR9aR42h7t8wvzeXtFryWKk/AAAAQQpU2ivxTbTML4kj5pUcXDMU3N-WiSBRI01iDU2eFmscMu-IiWxEozTcJd_kVwdKPMiDliqfNAOJwcPb05n6LeczXTKo5HbxKZHfdJzGoqhdMImWMP3LKChC_Grj-uMI8HV7dNHl47XJkd3zWwEHLpFr0mVO6-6M7B3du5DiWV6Ifr7-gi31yLoGYBcAeBv2-RgHk2PM-Xx9awf948SN3yrhE4EwdswvCoG_eTfPb9cHRBS5_FM.jpg?r=ba5"
                alt="The Lion King poster"
                fill
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              {/* <span className="absolute left-3 top-3 text-[10px] font-semibold uppercase tracking-widest text-white/90">
                Disney
              </span>
              <span className="absolute bottom-3 left-3 right-3 font-serif text-base font-bold uppercase leading-tight text-white drop-shadow">
                The Lion King
              </span> */}
            </div>
          </div>

          {/* Front card: "Avatar: The Way of Water" */}
          <div className="absolute bottom-0 left-1/2 h-64 w-48 -translate-x-1/2 overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/10 md:h-72 md:w-56">
            <div className="relative h-full w-full">
              <Image
                src="https://dnm.nflximg.net/api/v6/Fd6HRR9aR42h7t8wvzeXtFryWKk/AAAAQSZCALK4atr0VOIBJBQzhiMyzvvly4QcVJwGGieK4auao6cl1Tn7ca-2UC2ve15HKy0frF3X_nyoUx3a96ood2DEhEPAI_aC4XvEdCeiapPnq7kGlzPVSw6XODNzUzBcirqws5MyEcqADUiMtXLBB1BYLL8PdsL4S5rIbVgpaeiCbdzZwC71t0AAnlQ9U4DgQ-BokNIlty-CQBsfqBAEDyipN-ysdidYxvxFA7AxkO_2aZdEXtpF.jpg?r=302"
                alt="Avatar: The Way of Water poster"
                fill
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              {/* <span className="absolute bottom-3 left-3 right-3 font-serif text-xl font-extrabold uppercase leading-tight text-white drop-shadow">
                Avatar
                <span className="block text-xs font-semibold tracking-wide text-white/90">
                  The Way of Water
                </span>
              </span> */}
            </div>
          </div>
        </div>

        {/* Copy + CTA */}
        <div className="max-w-sm text-center md:text-left">
          <h2 className="font-serif text-3xl font-bold text-white md:text-4xl">
            Most Popular Movies
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-gray-400">
            Lorem Impsum, Dolor Sit Amet, Consectetur Adiscing Elit, Cras Erat
            Sapien, Ornare Outs, Felis Eu, Atiqam Tempor,
          </p>
          <button className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-fuchsia-600 to-pink-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-600/30 transition hover:brightness-110">
            <Play className="h-4 w-4 fill-white" />
            Watch for Free
          </button>
        </div>
      </div>
    </section>
  );
}
