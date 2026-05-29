import { Audience } from "@/components/landing/audience";
import { Benefits } from "@/components/landing/benefits";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Pricing } from "@/components/landing/pricing";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <Audience />
        <Benefits />
        <Pricing />
      </main>
      <SiteFooter />
    </>
  );
}
