import React from "react";
import TeamPage from "./TeamPage";

export const metadata = {
  title: "Our Team",
  description:
    "Meet the team behind Rukolix Studios and discover open roles across tech, creative, production, and operations. Join the team redefining African stories for a global audience.",
  keywords: [
    "Rukolix Studios team",
    "Rukolix leadership",
    "African film production team",
    "join Rukolix Studios",
    "African entertainment careers",
  ],
  alternates: {
    canonical: "https://www.studio.rukolix.net/team",
  },
  openGraph: {
    title: "Our Team | Rukolix Studios",
    description:
      "Meet the people building Rukolix Studios and discover open roles across our teams redefining African stories.",
    url: "https://www.studio.rukolix.net/team",
    siteName: "Rukolix Studios",
    images: [
      {
        url: "/rukolix-studios-logo.png",
        width: 1200,
        height: 630,
        alt: "Rukolix Studios Team",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Our Team | Rukolix Studios",
    description:
      "Meet the people building Rukolix Studios and redefining African stories.",
    images: ["/rukolix-studios-logo.png"],
  },
};

function page() {
  return <TeamPage />;
}

export default page;
