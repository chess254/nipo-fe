import { Suspense } from "react";
import { AppProviders } from "@/components/app-providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AttendeesClient } from "@/components/host/attendees-client";

export const metadata = {
  title: "Attendees — nipo",
};

async function AttendeesLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AttendeesClient eventId={Number(id)} />;
}

export default function AttendeesPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <AppProviders>
      <SiteHeader />
      <main className="flex-1">
        <Suspense
          fallback={
            <section className="max-w-6xl mx-auto px-6 py-16 text-center">
              <p className="font-mono text-sm text-basalt/50 dark:text-sand/50">
                Loading attendees…
              </p>
            </section>
          }
        >
          <AttendeesLoader params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </AppProviders>
  );
}
