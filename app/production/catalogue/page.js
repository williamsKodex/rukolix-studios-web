import React from "react";
import ProductionHero from "../../../Components/production/ProductionHero";
import RootLayout from "@/Components/RootLayouts";
import WhatWeHave from "@/Components/production/WhatWeHave";
import RukolixRows from "@/Components/reusables/RukolixRows";
import GlobalTop10Row from "@/Components/reusables/GlobalTop10Row";
import PlanSelector from "@/Components/production/PlanSelector";

export const metadata = {
  title: "Production Catalogue",
  description:
    "Browse the Rukolix Studios production catalogue featuring African movies, series, and originals. Explore trending titles, top 10 charts, and streaming plans built for African audiences.",
  keywords: [
    "Rukolix production catalogue",
    "African movies catalogue",
    "African series streaming",
    "African film library",
    "Rukolix streaming plans",
    "watch African originals",
  ],
  alternates: {
    canonical: "https://www.studio.rukolix.net/production/catalogue",
  },
  openGraph: {
    title: "Production Catalogue | Rukolix Studios",
    description:
      "Explore trending African movies, series, and originals in the Rukolix Studios production catalogue.",
    url: "https://www.studio.rukolix.net/production/catalogue",
    siteName: "Rukolix Studios",
    images: [
      {
        url: "/rukolix_pattern_1080p.png",
        width: 1200,
        height: 630,
        alt: "Rukolix Studios Production Catalogue",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Production Catalogue | Rukolix Studios",
    description:
      "Explore trending African movies, series, and originals in the Rukolix Studios catalogue.",
    images: ["/rukolix_pattern_1080p.png"],
  },
};

export default function page() {
  const items = [
    {
      id: "1",
      title: "Movie Title",
      image:
        "https://dnm.nflximg.net/api/v6/Fd6HRR9aR42h7t8wvzeXtFryWKk/AAAAQTfD9d37rnzP823vboAFrfNRXae7Ge4fASJ2rcrUy0TW3L_usdqMo_-dsLvLOR4ExrQ4bQjeG1BUv3ia56DBErUqoTY6ENHsxCgvgKudjiIkYbHFJcsH0TIVvn-3hDgx0P0qwvsARNPjaJDEgjkDhJWE9pWuIKTI7cKRIdzFtaViUU2dqPjwncw26AFBoBxnD57Se-VJRB2T0CQldXWKRCG1O9EiJG-IHnLTTBGmg1f3X4KO5LdX.jpg?r=3e8",
      badge: "top10",
    },
    {
      id: "2",
      title: "Movie Title",
      image:
        "https://dnm.nflximg.net/api/v6/Fd6HRR9aR42h7t8wvzeXtFryWKk/AAAAQTfD9d37rnzP823vboAFrfNRXae7Ge4fASJ2rcrUy0TW3L_usdqMo_-dsLvLOR4ExrQ4bQjeG1BUv3ia56DBErUqoTY6ENHsxCgvgKudjiIkYbHFJcsH0TIVvn-3hDgx0P0qwvsARNPjaJDEgjkDhJWE9pWuIKTI7cKRIdzFtaViUU2dqPjwncw26AFBoBxnD57Se-VJRB2T0CQldXWKRCG1O9EiJG-IHnLTTBGmg1f3X4KO5LdX.jpg?r=3e8",
      badge: "top10",
    },
    {
      id: "3",
      title: "Movie Title",
      image:
        "https://dnm.nflximg.net/api/v6/Fd6HRR9aR42h7t8wvzeXtFryWKk/AAAAQTfD9d37rnzP823vboAFrfNRXae7Ge4fASJ2rcrUy0TW3L_usdqMo_-dsLvLOR4ExrQ4bQjeG1BUv3ia56DBErUqoTY6ENHsxCgvgKudjiIkYbHFJcsH0TIVvn-3hDgx0P0qwvsARNPjaJDEgjkDhJWE9pWuIKTI7cKRIdzFtaViUU2dqPjwncw26AFBoBxnD57Se-VJRB2T0CQldXWKRCG1O9EiJG-IHnLTTBGmg1f3X4KO5LdX.jpg?r=3e8",
      badge: "top10",
    },
    {
      id: "4",
      title: "Movie Title",
      image:
        "https://dnm.nflximg.net/api/v6/Fd6HRR9aR42h7t8wvzeXtFryWKk/AAAAQTfD9d37rnzP823vboAFrfNRXae7Ge4fASJ2rcrUy0TW3L_usdqMo_-dsLvLOR4ExrQ4bQjeG1BUv3ia56DBErUqoTY6ENHsxCgvgKudjiIkYbHFJcsH0TIVvn-3hDgx0P0qwvsARNPjaJDEgjkDhJWE9pWuIKTI7cKRIdzFtaViUU2dqPjwncw26AFBoBxnD57Se-VJRB2T0CQldXWKRCG1O9EiJG-IHnLTTBGmg1f3X4KO5LdX.jpg?r=3e8",
      badge: "leavingSoon",
    },
    {
      id: "5",
      title: "Movie Title",
      image:
        "https://dnm.nflximg.net/api/v6/Fd6HRR9aR42h7t8wvzeXtFryWKk/AAAAQTfD9d37rnzP823vboAFrfNRXae7Ge4fASJ2rcrUy0TW3L_usdqMo_-dsLvLOR4ExrQ4bQjeG1BUv3ia56DBErUqoTY6ENHsxCgvgKudjiIkYbHFJcsH0TIVvn-3hDgx0P0qwvsARNPjaJDEgjkDhJWE9pWuIKTI7cKRIdzFtaViUU2dqPjwncw26AFBoBxnD57Se-VJRB2T0CQldXWKRCG1O9EiJG-IHnLTTBGmg1f3X4KO5LdX.jpg?r=3e8",
      badge: "recentlyAdded",
    },
    {
      id: "6",
      title: "Movie Title",
      image:
        "https://dnm.nflximg.net/api/v6/Fd6HRR9aR42h7t8wvzeXtFryWKk/AAAAQTfD9d37rnzP823vboAFrfNRXae7Ge4fASJ2rcrUy0TW3L_usdqMo_-dsLvLOR4ExrQ4bQjeG1BUv3ia56DBErUqoTY6ENHsxCgvgKudjiIkYbHFJcsH0TIVvn-3hDgx0P0qwvsARNPjaJDEgjkDhJWE9pWuIKTI7cKRIdzFtaViUU2dqPjwncw26AFBoBxnD57Se-VJRB2T0CQldXWKRCG1O9EiJG-IHnLTTBGmg1f3X4KO5LdX.jpg?r=3e8",
      badge: "undefined",
    },
    {
      id: "7",
      title: "Movie Title",
      image:
        "https://dnm.nflximg.net/api/v6/Fd6HRR9aR42h7t8wvzeXtFryWKk/AAAAQTfD9d37rnzP823vboAFrfNRXae7Ge4fASJ2rcrUy0TW3L_usdqMo_-dsLvLOR4ExrQ4bQjeG1BUv3ia56DBErUqoTY6ENHsxCgvgKudjiIkYbHFJcsH0TIVvn-3hDgx0P0qwvsARNPjaJDEgjkDhJWE9pWuIKTI7cKRIdzFtaViUU2dqPjwncw26AFBoBxnD57Se-VJRB2T0CQldXWKRCG1O9EiJG-IHnLTTBGmg1f3X4KO5LdX.jpg?r=3e8",
      badge: "recentlyAdded",
    },
    {
      id: "8",
      title: "Movie Title",
      image:
        "https://dnm.nflximg.net/api/v6/Fd6HRR9aR42h7t8wvzeXtFryWKk/AAAAQTfD9d37rnzP823vboAFrfNRXae7Ge4fASJ2rcrUy0TW3L_usdqMo_-dsLvLOR4ExrQ4bQjeG1BUv3ia56DBErUqoTY6ENHsxCgvgKudjiIkYbHFJcsH0TIVvn-3hDgx0P0qwvsARNPjaJDEgjkDhJWE9pWuIKTI7cKRIdzFtaViUU2dqPjwncw26AFBoBxnD57Se-VJRB2T0CQldXWKRCG1O9EiJG-IHnLTTBGmg1f3X4KO5LdX.jpg?r=3e8",
      badge: "leavingSoon",
    },
    // badge: "top10" | "recentlyAdded" | "leavingSoon" | undefined
  ];
  const globalTop10 = [
    {
      id: "movie-01",
      rank: "01",
      title: "Movie One",
      image: "/posters/movie-01.jpg",
      titleColor: "text-white",
    },
    {
      id: "movie-02",
      rank: "02",
      title: "Movie Two",
      image: "/posters/movie-02.jpg",
      titleColor: "text-white",
    },
    {
      id: "movie-03",
      rank: "03",
      title: "Movie Three",
      image: "/posters/movie-03.jpg",
      titleColor: "text-white",
    },
    {
      id: "movie-04",
      rank: "04",
      title: "Movie Four",
      image: "/posters/movie-04.jpg",
      titleColor: "text-white",
    },
    {
      id: "movie-05",
      rank: "05",
      title: "Movie Five",
      image: "/posters/movie-05.jpg",
      titleColor: "text-white",
    },
    {
      id: "outliers",
      rank: "06",
      title: "Outliers",
      image: "/posters/outliers.jpg",
      titleColor: "text-white",
    },
    {
      id: "breaking-in",
      rank: "07",
      title: "Breaking In",
      image: "/posters/breaking-in.jpg",
      titleColor: "text-white",
    },
    {
      id: "catch-a-cheater",
      rank: "08",
      title: "To Catch a Cheater",
      image: "/posters/catch-a-cheater.jpg",
      titleColor: "text-yellow-500",
    },
    {
      id: "swapped",
      rank: "09",
      title: "Swapped",
      image: "/posters/swapped.jpg",
      titleColor: "text-white",
    },
    {
      id: "charlie-chocolate-factory",
      rank: "10",
      title: "Charlie and the Chocolate Factory",
      image: "/posters/charlie-chocolate-factory.jpg",
      titleColor: "text-white",
    },
  ];

  return (
    <RootLayout>
      <ProductionHero />
      <GlobalTop10Row
        title="Global Top 10 Movies"
        dateRangeLabel="8/17/26 - 8/23/26"
        items={globalTop10}
      />
      <WhatWeHave />
      <RukolixRows title="New on Netflix" items={[]} />
      <PlanSelector />
    </RootLayout>
  );
}
