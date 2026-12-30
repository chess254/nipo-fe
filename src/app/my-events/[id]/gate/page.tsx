import { Suspense } from "react";
import { AppProviders } from "@/components/app-providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { GateClient } from "@/components/host/gate-client";

export const metadata = {
  title: "Gate Check-in — nipo",
};

async function GateLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <GateClient eventId={Number(id)} />;
}

export default function GatePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <AppProviders>
      <SiteHeader />
      <main className="flex-1">
        <Suspense
          fallback={
            <section className="max-w-5xl mx-auto px-6 py-16 text-center">
              <p className="font-mono text-sm text-basalt/50 dark:text-sand/50">
                Loading gate console…
              </p>
            </section>
          }
        >
          <GateLoader params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </AppProviders>
  );
}
