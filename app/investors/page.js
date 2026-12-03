import Footer from "@/Components/home/Footer";
import Header from "@/Components/home/Header";
import CompanyProfileHero from "@/Components/investors/CompanyProfileHero";
import InvestorInfo from "@/Components/investors/InvestorInfo";
import RootLayout from "@/Components/RootLayouts";
import React from "react";

export const metadata = {
  title: "Investor Relations",
  description:
    "Explore Rukolix Studios' company profile and investor information. Rukolix is an African streaming and entertainment technology platform built to make African stories easier to discover and stream worldwide.",
  keywords: [
    "Rukolix Studios investors",
    "Rukolix investor relations",
    "African streaming company profile",
    "invest in African entertainment",
    "African media technology company",
  ],
  alternates: {
    canonical: "https://www.studio.rukolix.net/investors",
  },
  openGraph: {
    title: "Investor Relations | Rukolix Studios",
    description:
      "Company profile and investor information for Rukolix Studios, an African streaming and entertainment technology platform.",
    url: "https://www.studio.rukolix.net/investors",
    siteName: "Rukolix Studios",
    images: [
      {
        url: "/rukolix-studios-logo.png",
        width: 1200,
        height: 630,
        alt: "Rukolix Studios Investor Relations",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Investor Relations | Rukolix Studios",
    description:
      "Company profile and investor information for Rukolix Studios.",
    images: ["/rukolix-studios-logo.png"],
  },
};

export default function page() {
  return (
    <RootLayout>
      <CompanyProfileHero />
      <InvestorInfo />
    </RootLayout>
  );
}
