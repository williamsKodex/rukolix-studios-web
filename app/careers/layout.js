export const metadata = {
  title: "Careers",
  description:
    "Explore open roles at Rukolix Studios across technology, creative, growth, support, people, and operations. Join the team redefining African stories for a global audience.",
  keywords: [
    "Rukolix Studios careers",
    "jobs at Rukolix Studios",
    "African entertainment jobs",
    "African streaming company careers",
    "film production jobs Africa",
  ],
  alternates: {
    canonical: "https://www.studio.rukolix.net/careers",
  },
  openGraph: {
    title: "Careers | Rukolix Studios",
    description:
      "Explore open roles at Rukolix Studios and join the team redefining African stories for a global audience.",
    url: "https://www.studio.rukolix.net/careers",
    siteName: "Rukolix Studios",
    images: [
      {
        url: "/rukolix-studios-logo.png",
        width: 1200,
        height: 630,
        alt: "Careers at Rukolix Studios",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Careers | Rukolix Studios",
    description:
      "Explore open roles at Rukolix Studios and join the team redefining African stories.",
    images: ["/rukolix-studios-logo.png"],
  },
};

export default function CareersLayout({ children }) {
  return children;
}
