import { AppProviders } from "@/components/app-providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EventAccountsClient } from "@/components/host/event-accounts-client";

export const metadata = {
  title: "Event Accounts — nipo",
};

export default async function EventAccountsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <AppProviders>
      <SiteHeader />
      <main className="flex-1">
        <EventAccountsClient eventId={Number(id)} />
      </main>
      <SiteFooter />
    </AppProviders>
  );
}
