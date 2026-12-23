import { AppProviders } from "@/components/app-providers";
import { SiteHeader } from "@/components/site-header";
import { Hero } from "@/components/hero/hero";
import { TrustStrip } from "@/components/trust-strip";
import { EventsSection } from "@/components/discovery/events-section";
import { HostCta } from "@/components/host-cta";
import { SiteFooter } from "@/components/site-footer";

export default function Home() {
  return (
    <AppProviders>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <TrustStrip />
        <EventsSection />
        <HostCta />
      </main>
      <SiteFooter />
    </AppProviders>
  );
}
