import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { ThemeProvider } from "@/components/theme-provider";
import ScrollRevealProvider from "@/components/layout/ScrollRevealProvider";

export const metadata = {
  title: "SPŠE API",
  description: "Webové rozhraní pro SPŠE API",
};

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange={false}
    >
      {/* Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden bg-linear-to-br from-gray-50 via-white to-gray-100 dark:from-[#0a0f14] dark:via-[#0f1419] dark:to-[#050a0f]">
        <div className="absolute -top-20 -left-20 w-[800px] h-[800px] rounded-full bg-gray-300/20 dark:bg-gray-500/8 blur-[140px] animate-blob-1" />
        <div className="absolute top-1/3 right-0 w-[700px] h-[700px] rounded-full bg-emerald-300/15 dark:bg-emerald-500/7 blur-[130px] animate-blob-2" />
        <div className="absolute -bottom-20 left-1/4 w-[750px] h-[750px] rounded-full bg-emerald-300/12 dark:bg-emerald-500/6 blur-[135px] animate-blob-3" />
        <div className="absolute bottom-1/3 right-1/4 w-[600px] h-[600px] rounded-full bg-gray-300/15 dark:bg-gray-500/6 blur-[125px] animate-blob-1" style={{ animationDelay: "3s" }} />
        <div className="absolute inset-0 opacity-[0.04] dark:opacity-[0.06] grain-texture pointer-events-none" />
      </div>

      <ScrollRevealProvider />
      <Navbar />
      <main className="pt-16 md:pt-20">
        {children}
      </main>
      <Footer />
    </ThemeProvider>
  );
}
