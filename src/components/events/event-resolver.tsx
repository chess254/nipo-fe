"use client";

import Link from "next/link";
import { useAppStore } from "@/components/store/app-store";
import { EventDetailClient } from "@/components/events/event-detail-client";
import { EventDetailSkeleton } from "@/components/events/event-detail-skeleton";

export function EventResolver({ eventId }: { eventId: number }) {
  const { hydrated, allEvents } = useAppStore();

  if (!hydrated) return <EventDetailSkeleton />;

  const event = allEvents.find((ev) => ev.id === eventId);
  if (!event) {
    return (
      <div className="flex-1 flex items-center justify-center px-4 py-24">
        <div className="text-center max-w-md">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-coral-sunset">
            404 — Pass Not Found
          </p>
          <h1 className="mt-3 font-display font-extrabold text-3xl text-basalt dark:text-sand">
            This event isn&apos;t on Nipo.
          </h1>
          <p className="mt-3 text-basalt/65 dark:text-sand/65">
            It may have sold out, been removed, or the link is wrong.
          </p>
          <Link
            href="/#discover"
            className="mt-8 inline-flex items-center gap-2 bg-coral-sunset text-sand-light font-display font-bold rounded-full px-6 py-3 shadow-sm hover:bg-coral-dark transition-colors"
          >
            Browse Events
          </Link>
        </div>
      </div>
    );
  }

  return <EventDetailClient event={event} />;
}
