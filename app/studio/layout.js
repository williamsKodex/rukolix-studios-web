import { AuthProvider } from "@/context/AuthContext";

export const metadata = {
  title: "Rukolix Studio",
  description:
    "Rukolix Studio is the private content management and distribution dashboard for Rukolix Studios partners and distributors.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StudioRootLayout({ children }) {
  return <AuthProvider>{children}</AuthProvider>;
}
