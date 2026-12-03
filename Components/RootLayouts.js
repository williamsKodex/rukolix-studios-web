import Header from "@/Components/home/Header";
import Footer from "@/Components/home/Footer";
import { AuthProvider } from "@/context/AuthContext";

export default function RootLayout({ children }) {
  return (
    <div className="flex flex-col min-h-screen">
      <AuthProvider>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </AuthProvider>
    </div>
  );
}
