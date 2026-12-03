import { AuthProvider } from "@/context/AuthContext";

export const metadata = {
  title: "Partners",
  description:
    "Discover Rukolix Studios' strategic partners and co-hosted events. We collaborate with continental visionaries and global platforms to bring synchronized African cinema and streaming experiences to audiences everywhere.",
  keywords: [
    "Rukolix Studios partners",
    "African entertainment partnerships",
    "become a Rukolix partner",
    "African streaming platform partners",
    "African cinema collaborations",
  ],
  alternates: {
    canonical: "https://www.studio.rukolix.net/partners",
  },
  openGraph: {
    title: "Partners | Rukolix Studios",
    description:
      "We join forces with continental visionaries and global platforms to bring synchronized African cinema and streaming experiences to audiences everywhere.",
    url: "https://www.studio.rukolix.net/partners",
    siteName: "Rukolix Studios",
    images: [
      {
        url: "/rukolix_pattern_1080p.png",
        width: 1200,
        height: 630,
        alt: "Rukolix Studios Partners",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Partners | Rukolix Studios",
    description:
      "Strategic partnerships powering synchronized African cinema and streaming experiences.",
    images: ["/rukolix_pattern_1080p.png"],
  },
};

export default function PartnersLayout({ children }) {
  return <AuthProvider>{children}</AuthProvider>;
}
