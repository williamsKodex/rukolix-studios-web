import React from "react";
import ArtisManagementPage from "./ArtisManagementPage";
import RootLayout from "@/Components/RootLayouts";

export const metadata = {
  title: "Artist Management",
  description:
    "Rukolix Studios Artist Management supports African talent with career development, brand partnerships, event bookings, and industry representation. Discover how we help artists thrive.",
  keywords: [
    "Rukolix artist management",
    "African talent management",
    "African artist representation",
    "artist bookings Africa",
    "African entertainment talent agency",
  ],
  alternates: {
    canonical: "https://www.studio.rukolix.net/artist-management",
  },
  openGraph: {
    title: "Artist Management | Rukolix Studios",
    description:
      "Career development, brand partnerships, and representation for African talent, powered by Rukolix Studios.",
    url: "https://www.studio.rukolix.net/artist-management",
    siteName: "Rukolix Studios",
    images: [
      {
        url: "/rukolix-studios-logo.png",
        width: 1200,
        height: 630,
        alt: "Rukolix Studios Artist Management",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Artist Management | Rukolix Studios",
    description:
      "Career development, brand partnerships, and representation for African talent.",
    images: ["/rukolix-studios-logo.png"],
  },
};

function page() {
  return (
    <div>
      <RootLayout>
        <ArtisManagementPage />
      </RootLayout>
    </div>
  );
}

export default page;
