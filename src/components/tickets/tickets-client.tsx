/* eslint-disable react-hooks/set-state-in-effect -- same data-load pattern as the other clients */
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/components/store/app-store";
import { TicketStub, type TicketVariant } from "@/components/tickets/ticket-stub";
import { OrderTicketQrs } from "@/components/tickets/order-ticket-qrs";
import { fetchMyOrders } from "@/lib/api/orders";
import { openCreditNote, openReceipt } from "@/lib/api/accounting";
import type { ApiOrder } from "@/lib/api/types";
import { formatCurrency, type EventItem } from "@/lib/events";
import { useToast } from "@/components/feedback/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const THEME_TO_VARIANT: Record<EventItem["theme"], TicketVariant> = {
  "pattern-coral": "coral",
  "pattern-teal": "teal",
  "pattern-brass": "brass",
};

function cityCode(city: string): string {
  return city
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

export function TicketsClient() {
  const { hydrated, user } = useAppStore();
  const { showToast } = useToast();
  const [orders, setOrders] = useState<ApiOrder[] | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setError(false);
    try {
      setOrders(await fetchMyOrders());
    } catch {
      setError(true);
      setOrders([]);
    }
  }, []);

  useEffect(() => {
    if (hydrated && user) void load();
    if (hydrated && !user) setOrders([]);
  }, [hydrated, user, load]);

  const loading = !hydrated || (user !== null && orders === null);
  const orderList = orders ?? [];

  return (
    <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-10">
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-teal-ocean dark:text-brass-gold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-coral-sunset" />
          Your Wallet
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-basalt dark:text-sand mt-2">
          My Tickets
        </h1>
        <p className="text-basalt/65 dark:text-sand/65 mt-2">
          Offline-ready passes for every drop you&apos;ve copped.
        </p>
      </div>

      {!user ? (
        <div className="text-center py-16 bg-sand-light dark:bg-basalt-surface rounded-2xl border border-dashed border-basalt/20 dark:border-sand/20">
          <p className="font-display font-bold text-lg text-basalt dark:text-sand">
            Sign in to see your passes.
          </p>
          <p className="text-sm text-basalt/60 dark:text-sand/60 mt-1">
            Your tickets live on your account — no more hunting for order codes.
          </p>
          <Button
            variant="coral"
            size="pill-md"
            className="mt-6 rounded-xl"
            nativeButton={false}
            render={<Link href="/login?next=/tickets" />}
          >
            Sign in
          </Button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-[155px] rounded-xl bg-sand-light dark:bg-basalt-surface border border-basalt/10 dark:border-sand/15 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-16 bg-sand-light dark:bg-basalt-surface rounded-2xl border border-dashed border-basalt/20 dark:border-sand/20">
          <p className="font-display font-bold text-lg text-basalt dark:text-sand">
            Couldn&apos;t reach the ticket office.
          </p>
          <p className="text-sm text-basalt/60 dark:text-sand/60 mt-1">
            Check your connection and try again.
          </p>
        </div>
      ) : orderList.length === 0 ? (
        <div className="text-center py-16 bg-sand-light dark:bg-basalt-surface rounded-2xl border border-dashed border-basalt/20 dark:border-sand/20">
          <p className="font-display font-bold text-lg text-basalt dark:text-sand">
            No passes yet.
          </p>
          <p className="text-sm text-basalt/60 dark:text-sand/60 mt-1">
            Your ticket stubs will live here after checkout.
          </p>
          <Button
            variant="coral"
            size="pill-md"
            className="mt-6 rounded-xl"
            nativeButton={false}
            render={<Link href="/#discover" />}
          >
            Find a Drop
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {orderList.map((order) => {
            const ev = order.event;
            if (!ev) return null;
            const status = order.status;
            const statusLabel =
              status === "pending"
                ? "Payment pending"
                : status === "failed"
                  ? "Payment failed"
                  : status === "refunded"
                    ? "Refunded"
                    : null;
            const statusStyle =
              status === "pending"
                ? "bg-brass-gold/90 text-basalt"
                : "bg-coral-sunset/90 text-sand-light";
            return (
              <div key={order.id} className="relative">
                <Link
                  href={`/events/${ev.id}`}
                  className="block focus:outline-none"
                  aria-label={`View ${ev.title}`}
                >
                  <div className={status === "failed" ? "opacity-50" : ""}>
                    <TicketStub
                      variant={THEME_TO_VARIANT[ev.theme] ?? "teal"}
                      cityCode={cityCode(ev.city)}
                      category={ev.city}
                      title={ev.title}
                      tier={order.tier?.name ?? "General Admission"}
                      locationDate={ev.date ?? ""}
                      price={formatCurrency(order.currency, order.total)}
                      code={order.order_code}
                    />
                    {order.session && (
                      <p className="mt-2 text-center font-mono text-[11px] uppercase tracking-wider text-basalt/50 dark:text-sand/50">
                        {order.session.label
                          ? `${order.session.label} — `
                          : ""}
                        {order.session.date}
                        {order.session.time ? ` • ${order.session.time}` : ""}
                      </p>
                    )}
                    <OrderTicketQrs order={order} />
                    {status === "paid" && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          openReceipt(order.id).catch(() =>
                            showToast("Could not open receipt"),
                          );
                        }}
                        className="mt-2 block w-full text-center font-mono text-[11px] font-bold uppercase tracking-wider text-teal-ocean dark:text-brass-gold hover:underline"
                      >
                        View receipt
                      </button>
                    )}
                    {(status === "refunded" ||
                      (order.refunded_amount ?? 0) > 0) && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          openCreditNote(order.id).catch(() =>
                            showToast("Could not open credit note"),
                          );
                        }}
                        className="mt-1 block w-full text-center font-mono text-[11px] font-bold uppercase tracking-wider text-coral-sunset hover:underline"
                      >
                        View credit note
                      </button>
                    )}
                  </div>
                </Link>
                {statusLabel && (
                  <Badge
                    variant="mono"
                    className={`absolute top-3 right-3 z-10 ${statusStyle}`}
                  >
                    {statusLabel}
                  </Badge>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
