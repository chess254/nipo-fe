"use client";

import { useMemo, useState } from "react";
import type { EventItem } from "@/lib/events";
import { useDiscovery } from "@/components/discovery/discovery-provider";
import { useAppStore } from "@/components/store/app-store";
import { CityTabs } from "@/components/discovery/city-tabs";
import { GenreChips } from "@/components/discovery/genre-chips";
import { EventCard } from "@/components/discovery/event-card";
import { CheckoutModal } from "@/components/discovery/checkout-modal";

export function EventsSection() {
  const { city, query } = useDiscovery();
  const { allEvents } = useAppStore();
  const [activeEvent, setActiveEvent] = useState<EventItem | null>(null);
  const [genre, setGenre] = useState("All");

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return allEvents.filter((ev) => {
      const matchesCity = city === "All" || ev.city === city;
      const matchesGenre = genre === "All" || ev.genre === genre;
      const matchesQuery =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.neighborhood.toLowerCase().includes(q) ||
        ev.city.toLowerCase().includes(q) ||
        ev.genre.toLowerCase().includes(q);
      return matchesCity && matchesGenre && matchesQuery;
    });
  }, [allEvents, city, genre, query]);

  return (
    <section
      id="discover"
      className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-teal-ocean dark:text-brass-gold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-coral-sunset" />
            Live Across The Region
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-basalt dark:text-sand mt-2 transition-colors duration-300">
            Trending Drops
          </h2>
        </div>

        <CityTabs />
      </div>

      <div className="mb-8">
        <GenreChips value={genre} onChange={setGenre} />
      </div>

      {filtered.length === 0 ? (
        <div className="col-span-full text-center py-12 bg-sand-light dark:bg-basalt-surface rounded-2xl border border-dashed border-basalt/20 dark:border-sand/20">
          <p className="font-display font-bold text-lg text-basalt dark:text-sand">
            No drops found for that search.
          </p>
          <p className="text-sm text-basalt/60 dark:text-sand/60 mt-1">
            Try &quot;All Cities&quot;, another genre, or clearing your search.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onGetTicket={setActiveEvent}
            />
          ))}
        </div>
      )}

      <CheckoutModal event={activeEvent} onClose={() => setActiveEvent(null)} />
    </section>
  );
}
