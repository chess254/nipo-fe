import { AppProviders } from "@/components/app-providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TicketsClient } from "@/components/tickets/tickets-client";

export const metadata = {
  title: "My Tickets — nipo",
};

export default function TicketsPage() {
  return (
    <AppProviders>
      <SiteHeader />
      <main className="flex-1">
        <TicketsClient />
      </main>
      <SiteFooter />
    </AppProviders>
  );
}
