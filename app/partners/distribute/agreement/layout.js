import { AuthProvider } from "@/context/AuthContext";

export const metadata = {
  title: "Distribution Agreement",
  description:
    "Read the Rukolix Studios Distribution Agreement covering distribution rights, revenue sharing, content requirements, and responsibilities for content owners submitting films and series for distribution.",
  keywords: [
    "Rukolix distribution agreement",
    "Rukolix content distribution terms",
    "film distribution agreement Africa",
    "Rukolix revenue sharing",
    "content owner terms Rukolix",
  ],
  alternates: {
    canonical: "https://www.studio.rukolix.net/partners/distribute/agreement",
  },
  openGraph: {
    title: "Distribution Agreement | Rukolix Studios",
    description:
      "Rukolix Studios Distribution Agreement covering distribution rights, revenue sharing, and content owner responsibilities.",
    url: "https://www.studio.rukolix.net/partners/distribute/agreement",
    siteName: "Rukolix Studios",
    images: [
      {
        url: "/rukolix-studios-logo.png",
        width: 1200,
        height: 630,
        alt: "Rukolix Studios Distribution Agreement",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Distribution Agreement | Rukolix Studios",
    description:
      "Rukolix Studios Distribution Agreement covering distribution rights, revenue sharing, and responsibilities.",
    images: ["/rukolix-studios-logo.png"],
  },
};

export default function AgreementLayout({ children }) {
  return <AuthProvider>{children}</AuthProvider>;
}
