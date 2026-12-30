"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/components/store/app-store";
import { deleteEvent, fetchMyEvents } from "@/lib/api/events";
import { formatCurrency, type EventItem } from "@/lib/events";
import { useToast } from "@/components/feedback/toast-provider";
import { EventArt } from "@/components/events/event-art";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function MyEventsClient() {
  const router = useRouter();
  const { hydrated, user, removeApiEvent } = useAppStore();
  const { showToast } = useToast();
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);

  const isHost = user?.role === "host";

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace("/login?next=/my-events");
      return;
    }
    if (!isHost) {
      showToast("Only host accounts can manage events");
      router.replace("/#discover");
      return;
    }
    fetchMyEvents()
      .then(setEvents)
      .catch(() => setEvents([]));
  }, [hydrated, user, isHost, router, showToast]);

  const handleDelete = useCallback(
    async (event: EventItem) => {
      if (!window.confirm(`Delete "${event.title}"? This can't be undone.`))
        return;
      setDeleting(event.id);
      try {
        await deleteEvent(event.id);
        removeApiEvent(event.id);
        setEvents((prev) => prev?.filter((e) => e.id !== event.id) ?? prev);
        showToast("Event deleted");
      } catch {
        showToast("Couldn't delete the event — try again");
      } finally {
        setDeleting(null);
      }
    },
    [removeApiEvent, showToast],
  );

  if (!hydrated || (user && !isHost) || events === null) {
    return (
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-40 rounded-2xl bg-sand-light dark:bg-basalt-surface border border-basalt/10 dark:border-sand/15 animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-teal-ocean dark:text-brass-gold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-coral-sunset" />
            Host Dashboard
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-basalt dark:text-sand mt-2">
            My Events
          </h1>
          <p className="text-basalt/65 dark:text-sand/65 mt-2">
            {events.length} event{events.length === 1 ? "" : "s"} on the
            calendar.
          </p>
        </div>
        <Button
          variant="coral"
          size="pill-md"
          className="rounded-xl self-start sm:self-auto"
          nativeButton={false}
          render={<Link href="/create-event" />}
        >
          + Create Event
        </Button>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-16 bg-sand-light dark:bg-basalt-surface rounded-2xl border border-dashed border-basalt/20 dark:border-sand/20">
          <p className="font-display font-bold text-lg text-basalt dark:text-sand">
            No events yet.
          </p>
          <p className="text-sm text-basalt/60 dark:text-sand/60 mt-1">
            Publish your first drop and start selling passes.
          </p>
          <Button
            variant="coral"
            size="pill-md"
            className="mt-6 rounded-xl"
            nativeButton={false}
            render={<Link href="/create-event" />}
          >
            Create Event
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((event) => (
            <div
              key={event.id}
              className="bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 shadow-sm overflow-hidden flex flex-col"
            >
              <div className="relative h-32">
                <EventArt event={event} className="absolute inset-0" />
                <div className="absolute top-3 left-3 flex gap-2">
                  <Badge
                    variant="mono"
                    className="bg-basalt/80 text-sand-light"
                  >
                    {event.city}
                  </Badge>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-display font-extrabold text-lg text-basalt dark:text-sand leading-tight">
                  {event.title}
                </h3>
                <p className="font-mono text-xs text-basalt/60 dark:text-sand/60 mt-1.5">
                  {event.date} • {event.neighborhood}
                </p>
                <p className="text-xs text-basalt/50 dark:text-sand/50 mt-1">
                  {event.tiers.length} tier{event.tiers.length === 1 ? "" : "s"} •{" "}
                  from {event.currency} {event.unitPrice.toLocaleString()}
                </p>
                {event.tickets_sold !== undefined && (
                  <p className="text-xs font-mono font-semibold text-teal-ocean dark:text-brass-gold mt-1.5">
                    {event.tickets_sold} sold
                    {event.paid_revenue
                      ? ` • ${formatCurrency(event.currency, event.paid_revenue)} revenue`
                      : ""}
                  </p>
                )}
                <div className="mt-4 pt-4 border-t border-dashed border-basalt/15 dark:border-sand/15 flex items-center gap-2">
                  <Button
                    variant="basalt"
                    size="pill-sm"
                    className="flex-1 rounded-lg"
                    nativeButton={false}
                    render={<Link href={`/events/${event.id}`} />}
                  >
                    View
                  </Button>
                  <Button
                    variant="provider"
                    size="pill-sm"
                    className="rounded-lg"
                    nativeButton={false}
                    render={<Link href={`/my-events/${event.id}/accounts`} />}
                  >
                    Books
                  </Button>
                  <Button
                    variant="provider"
                    size="pill-sm"
                    className="rounded-lg"
                    nativeButton={false}
                    render={<Link href={`/my-events/${event.id}/attendees`} />}
                  >
                    Attendees
                  </Button>
                  <Button
                    variant="provider"
                    size="pill-sm"
                    className="rounded-lg"
                    nativeButton={false}
                    render={<Link href={`/my-events/${event.id}/gate`} />}
                  >
                    Gate
                  </Button>
                  <Button
                    variant="provider"
                    size="pill-sm"
                    className="flex-1 rounded-lg"
                    nativeButton={false}
                    render={<Link href={`/create-event?edit=${event.id}`} />}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="provider"
                    size="pill-sm"
                    className="rounded-lg text-coral-sunset hover:text-coral-dark"
                    disabled={deleting === event.id}
                    onClick={() => handleDelete(event)}
                  >
                    {deleting === event.id ? "…" : "Delete"}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
