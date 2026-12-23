"use client";

import Link from "next/link";
import { formatCurrency, type EventItem } from "@/lib/events";
import { EventArt } from "@/components/events/event-art";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type EventCardProps = {
  event: EventItem;
  onGetTicket: (event: EventItem) => void;
};

export function EventCard({ event, onGetTicket }: EventCardProps) {
  return (
    <article className="bg-sand-light dark:bg-basalt-surface rounded-2xl overflow-hidden border border-basalt/10 dark:border-sand/15 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group">
      {/* Generative poster header */}
      <Link
        href={`/events/${event.id}`}
        className="h-44 relative flex flex-col justify-between"
        aria-label={`View details for ${event.title}`}
      >
        <EventArt event={event} className="absolute inset-0" />
        <div className="relative p-4 flex flex-col justify-between h-full">
        <div className="flex justify-between items-start">
          <span className="bg-basalt/80 backdrop-blur-sm text-sand-light font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
            {event.tag}
          </span>
          {event.verified && (
            <Badge
              variant="mono"
              className="bg-brass-gold text-basalt font-bold px-2.5 py-1 rounded-full shadow-sm"
            >
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              Verified Host
            </Badge>
          )}
        </div>
        <div className="text-sand-light">
          <span className="inline-block bg-black/30 backdrop-blur-sm font-mono text-[11px] font-semibold px-2 py-0.5 rounded">
            {event.city} • {event.neighborhood}
          </span>
        </div>
        </div>
      </Link>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-display font-bold text-xl text-basalt dark:text-sand group-hover:text-teal-ocean dark:group-hover:text-brass-gold transition-colors">
            <Link href={`/events/${event.id}`} className="hover:underline underline-offset-4">
              {event.title}
            </Link>
          </h3>
          <p className="font-mono text-xs text-basalt/65 dark:text-sand/65 mt-1.5 flex items-center gap-1.5">
            <svg
              className="w-3.5 h-3.5 text-coral-sunset"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            {event.date}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-dashed border-basalt/15 dark:border-sand/15 flex items-center justify-between">
          <div>
            <span className="block text-[10px] font-mono uppercase text-basalt/50 dark:text-sand/50">
              From
            </span>
            <span className="font-mono font-bold text-base text-basalt dark:text-brass-gold">
              {formatCurrency(event.currency, event.unitPrice)}
            </span>
          </div>
          <Button
            variant="coral"
            size="pill-sm"
            onClick={() => onGetTicket(event)}
          >
            Get Ticket
          </Button>
        </div>
      </div>
    </article>
  );
}
