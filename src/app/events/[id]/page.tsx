import { Suspense } from "react";
import type { Metadata } from "next";
import { AppProviders } from "@/components/app-providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EventDetailClient } from "@/components/events/event-detail-client";
import { EventResolver } from "@/components/events/event-resolver";
import { EventDetailSkeleton } from "@/components/events/event-detail-skeleton";
import { events, getEventById } from "@/lib/events";

export function generateStaticParams() {
  return events.map((event) => ({ id: String(event.id) }));
}

export async function generateMetadata({
  params,
}: PageProps<"/events/[id]">): Promise<Metadata> {
  const { id } = await params;
  const event = getEventById(Number(id));
  if (!event) return { title: "Event — nipo" };
  return {
    title: `${event.title} — nipo`,
    description: event.description,
  };
}

export default function EventPage({
  params,
}: PageProps<"/events/[id]">) {
  return (
    <AppProviders>
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<EventDetailSkeleton />}>
          <EventDetail params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </AppProviders>
  );
}

async function EventDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const eventId = Number(id);
  const event = getEventById(eventId);

  // Catalog events render straight from the server; anything else may be a
  // host-created event living in localStorage, so resolve it on the client.
  if (event) return <EventDetailClient event={event} />;
  return <EventResolver eventId={eventId} />;
}
