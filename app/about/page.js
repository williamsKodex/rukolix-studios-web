import React from "react";
import Aboutpage from "./Aboutpage";

export const metadata = {
  title: "About Us",
  description:
    "Learn about Rukolix Studios' mission to redefine African storytelling. Built by Africans for Africans and the diaspora, we connect global audiences with authentic African movies, series, and entertainment.",
  keywords: [
    "About Rukolix Studios",
    "African entertainment company",
    "African streaming company mission",
    "Rukolix Studios history",
    "African stories platform",
  ],
  alternates: {
    canonical: "https://www.studio.rukolix.net/about",
  },
  openGraph: {
    title: "About Rukolix Studios | Redefining African Stories",
    description:
      "Built by Africans for Africans and the diaspora, Rukolix Studios is redefining how African stories reach audiences in a digital-first world.",
    url: "https://www.studio.rukolix.net/about",
    siteName: "Rukolix Studios",
    images: [
      {
        url: "/rukolix-studios-logo.png",
        width: 1200,
        height: 630,
        alt: "About Rukolix Studios",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Rukolix Studios | Redefining African Stories",
    description:
      "Built by Africans for Africans and the diaspora, Rukolix Studios is redefining how African stories reach audiences.",
    images: ["/rukolix-studios-logo.png"],
  },
};

function page() {
  return <Aboutpage />;
}

export default page;
