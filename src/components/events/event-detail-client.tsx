"use client";

import { useState } from "react";
import Link from "next/link";
import {
  formatCurrency,
  type EventItem,
  type TicketTier,
} from "@/lib/events";
import { useToast } from "@/components/feedback/toast-provider";
import { EventArt } from "@/components/events/event-art";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckoutModal } from "@/components/discovery/checkout-modal";

const INFO_ICONS = {
  calendar:
    "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  pin: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z",
  clock: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  users: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z",
} as const;

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof INFO_ICONS;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 w-8 h-8 rounded-lg bg-teal-ocean/10 dark:bg-teal-ocean/30 text-teal-ocean dark:text-brass-gold flex items-center justify-center shrink-0">
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d={INFO_ICONS[icon]}
          />
        </svg>
      </span>
      <div>
        <p className="text-[11px] font-mono uppercase tracking-wider text-basalt/50 dark:text-sand/50">
          {label}
        </p>
        <p className="text-sm font-semibold text-basalt dark:text-sand">
          {value}
        </p>
      </div>
    </div>
  );
}

export function EventDetailClient({ event }: { event: EventItem }) {
  const { showToast } = useToast();
  const sessionById = new Map(
    (event.sessions ?? []).map((s) => [s.id, s]),
  );
  const [tier, setTier] = useState<TicketTier>(
    () =>
      event.tiers.find((t) => t.available == null || t.available > 0) ??
      event.tiers[0],
  );
  const [checkoutEvent, setCheckoutEvent] = useState<EventItem | null>(null);
  const [checkoutTier, setCheckoutTier] = useState<string | undefined>();

  const tierSessionLabel = (t: TicketTier) =>
    t.session_id != null
      ? (sessionById.get(t.session_id)?.label ?? "Session")
      : null;

  const openCheckout = () => {
    setCheckoutEvent({ ...event, unitPrice: tier.price });
    setCheckoutTier(tier.name);
  };

  return (
    <div className="pb-24">
      {/* Generative poster hero */}
      <div className="relative">
        <EventArt event={event} className="absolute inset-0" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-44 sm:pb-56">
          <Link
            href="/#discover"
            className="inline-flex items-center gap-1.5 text-sand-light/90 hover:text-sand-light font-mono text-xs font-bold uppercase tracking-wider transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Discovery
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="bg-basalt/80 backdrop-blur-sm text-sand-light font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
              {event.genre}
            </span>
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

          <h1 className="mt-4 font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-sand-light max-w-3xl leading-[1.05]">
            {event.title}
          </h1>
          <p className="mt-4 font-mono text-sm sm:text-base text-sand-light/90 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d={INFO_ICONS.calendar} />
              </svg>
              {event.date}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d={INFO_ICONS.pin} />
              </svg>
              {event.neighborhood}, {event.city}
            </span>
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-28 sm:-mt-32 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 p-6 sm:p-8 shadow-sm">
              <h2 className="font-display font-extrabold text-2xl text-basalt dark:text-sand">
                About this event
              </h2>
              <p className="mt-4 text-basalt/75 dark:text-sand/75 leading-relaxed">
                {event.description}
              </p>
            </section>

            <section className="bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 p-6 sm:p-8 shadow-sm">
              <h2 className="font-display font-extrabold text-2xl text-basalt dark:text-sand">
                Lineup
              </h2>
              <ul className="mt-4 space-y-3">
                {event.lineup.map((item, i) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 text-basalt/80 dark:text-sand/80"
                  >
                    <span className="w-7 h-7 rounded-full bg-teal-ocean/10 dark:bg-teal-ocean/30 text-teal-ocean dark:text-brass-gold font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 p-6 sm:p-8 shadow-sm">
              <h2 className="font-display font-extrabold text-2xl text-basalt dark:text-sand">
                Venue
              </h2>
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <InfoRow icon="pin" label="Venue" value={event.venue} />
                <InfoRow icon="calendar" label="Date" value={event.date} />
                <InfoRow icon="clock" label="Doors open" value={event.doorsOpen} />
                <InfoRow icon="users" label="Age limit" value={event.ageLimit} />
              </div>
              <p className="mt-5 text-sm text-basalt/65 dark:text-sand/65 flex items-start gap-2">
                <svg className="w-4 h-4 mt-0.5 shrink-0 text-coral-sunset" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d={INFO_ICONS.pin} />
                </svg>
                {event.address}
              </p>
              {(event.sessions?.length ?? 0) > 1 && (
                <div className="mt-5">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-basalt/50 dark:text-sand/50 mb-2">
                    Dates
                  </p>
                  <ul className="space-y-1.5">
                    {event.sessions!.map((s) => (
                      <li
                        key={s.id}
                        className="text-sm font-medium text-basalt dark:text-sand flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-ocean dark:bg-brass-gold shrink-0" />
                        {s.label ? `${s.label} — ` : ""}
                        {s.date}
                        {s.time ? ` • ${s.time}` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {event.host && (
                <p className="mt-3 text-xs font-mono uppercase tracking-wider text-basalt/50 dark:text-sand/50">
                  Hosted by{" "}
                  <span className="text-basalt dark:text-sand font-semibold normal-case tracking-normal">
                    {event.host.venue_name || event.host.name}
                  </span>
                </p>
              )}
              <Button
                variant="basalt"
                size="pill-sm"
                className="mt-6"
                onClick={() =>
                  showToast("Opening directions in your maps app!")
                }
              >
                Get Directions
              </Button>
            </section>
          </div>

          {/* Right column — ticket card */}
          <div className="lg:col-span-1">
            <div className="bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 shadow-lg overflow-hidden lg:sticky lg:top-28">
              <div className="bg-basalt dark:bg-black/40 text-sand-light px-6 py-4 flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-brass-gold font-bold">
                  Tickets
                </span>
                <Badge variant="mono" className="bg-teal-ocean/40 text-sand-light">
                  {event.city}
                </Badge>
              </div>

              <div className="p-6">
                <p className="text-xs font-mono uppercase tracking-wider text-basalt/50 dark:text-sand/50 mb-3">
                  Select your pass
                </p>
                <div className="space-y-2.5">
                  {event.tiers.map((t) => {
                    const active = t.id === tier.id;
                    const soldOut = t.available === 0;
                    const sessionLabel = tierSessionLabel(t);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        disabled={soldOut}
                        onClick={() => setTier(t)}
                        className={`w-full text-left rounded-xl border-2 p-4 transition-all ${
                          soldOut
                            ? "border-basalt/10 dark:border-sand/15 bg-basalt/5 dark:bg-basalt/40 opacity-60 cursor-not-allowed"
                            : active
                              ? "border-teal-ocean bg-teal-ocean/10 dark:bg-teal-ocean/25"
                              : "border-basalt/10 dark:border-sand/15 bg-white/50 dark:bg-basalt/50 hover:border-basalt/25 dark:hover:border-sand/25"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-display font-bold text-basalt dark:text-sand">
                            {t.name}
                          </span>
                          <span className="font-mono font-bold text-basalt dark:text-brass-gold">
                            {formatCurrency(event.currency, t.price)}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-3">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-basalt/45 dark:text-sand/45">
                            {sessionLabel ? `${sessionLabel} only` : "All days"}
                          </span>
                          {t.available != null && (
                            <span
                              className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                                soldOut
                                  ? "text-coral-sunset"
                                  : t.available <= 10
                                    ? "text-brass-gold"
                                    : "text-basalt/45 dark:text-sand/45"
                              }`}
                            >
                              {soldOut ? "Sold out" : `${t.available} left`}
                            </span>
                          )}
                        </div>
                        <ul className="mt-2 space-y-1">
                          {t.perks.map((perk) => (
                            <li
                              key={perk}
                              className="text-xs text-basalt/60 dark:text-sand/60 flex items-center gap-1.5"
                            >
                              <svg className="w-3 h-3 text-teal-ocean dark:text-brass-gold shrink-0" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                              {perk}
                            </li>
                          ))}
                        </ul>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-dashed border-basalt/15 dark:border-sand/15 pt-4">
                  <span className="text-xs font-mono uppercase text-basalt/50 dark:text-sand/50">
                    {tier.name}
                  </span>
                  <span className="font-mono font-bold text-lg text-basalt dark:text-brass-gold">
                    {formatCurrency(event.currency, tier.price)}
                  </span>
                </div>

                <Button
                  variant="coral"
                  size="pill-lg"
                  className="w-full mt-5 rounded-xl shadow-md"
                  disabled={tier.available === 0}
                  onClick={openCheckout}
                >
                  {tier.available === 0 ? "Sold Out" : "Get Tickets"}
                </Button>
                <p className="mt-3 text-center text-[11px] text-basalt/50 dark:text-sand/50 font-mono">
                  Instant M-Pesa &amp; Airtel Money checkout
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CheckoutModal
        event={checkoutEvent}
        tierName={checkoutTier}
        onClose={() => {
          setCheckoutEvent(null);
          setCheckoutTier(undefined);
        }}
      />
    </div>
  );
}
