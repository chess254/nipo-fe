import { Suspense } from "react";
import { AppProviders } from "@/components/app-providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EventAccountsClient } from "@/components/host/event-accounts-client";

export const metadata = {
  title: "Event Accounts — nipo",
};

async function AccountsLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EventAccountsClient eventId={Number(id)} />;
}

export default function EventAccountsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <AppProviders>
      <SiteHeader />
      <main className="flex-1">
        <Suspense
          fallback={
            <section className="max-w-5xl mx-auto px-6 py-16 text-center">
              <p className="font-mono text-sm text-basalt/50 dark:text-sand/50">
                Loading accounts…
              </p>
            </section>
          }
        >
          <AccountsLoader params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </AppProviders>
  );
}
