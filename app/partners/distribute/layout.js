import { AuthProvider } from "@/context/AuthContext";

export const metadata = {
  title: "Become a Distributor",
  description:
    "Bring your films and stories to Rukolix Studios and connect with audiences across Africa and beyond. Join our digital distribution platform designed for distributors, producers, and content owners.",
  keywords: [
    "Rukolix distribution",
    "become a Rukolix distributor",
    "African film distribution platform",
    "distribute African movies",
    "content distribution Africa",
  ],
  alternates: {
    canonical: "https://www.studio.rukolix.net/partners/distribute",
  },
  openGraph: {
    title: "Become a Distributor | Rukolix Studios",
    description:
      "Bring your films and stories to Rukolix Studios and connect with audiences across Africa and beyond.",
    url: "https://www.studio.rukolix.net/partners/distribute",
    siteName: "Rukolix Studios",
    images: [
      {
        url: "/rukolix_pattern_1080p.png",
        width: 1200,
        height: 630,
        alt: "Rukolix Studios Distribution",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Become a Distributor | Rukolix Studios",
    description:
      "Bring your films and stories to Rukolix Studios and connect with audiences across Africa and beyond.",
    images: ["/rukolix_pattern_1080p.png"],
  },
};

export default function DistributeLayout({ children }) {
  return <AuthProvider>{children}</AuthProvider>;
}
