
import Header from "@/components/header";
import InfoCards from "@/components/infoCards";
import HowItWorks from "@/components/howItWorks";
import CoreApiShowcase from "@/components/coreApiShowcase";
import CreatorGrid from "@/components/creatorGrid";
import FaqSection from "@/components/faqSection";
import CallToAction from "@/components/callToAction";

export default function Home() {
  return (
    <div className="flex flex-col">
      <Header />

      {/* ── Section divider ── */}
      <div className="relative -mt-1 overflow-hidden">
        {/* Thick gradient bar */}
        <div className="h-[3px] w-full bg-linear-to-r from-transparent via-emerald-500/50 to-transparent" />
        {/* Soft glow below */}
        <div className="h-8 w-full bg-linear-to-b from-emerald-500/5 to-transparent" />
      </div>

      <InfoCards />
      <HowItWorks />
      <CoreApiShowcase />
      <CreatorGrid />
      <FaqSection />
      <CallToAction />
    </div>
  );
}