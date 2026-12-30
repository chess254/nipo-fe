"use client";

import { useEffect, useState } from "react";
import { fetchOrderTickets, type GateTicket } from "@/lib/api/checkin";
import type { ApiOrder } from "@/lib/api/types";

/**
 * Per-ticket QR passes for a paid order — one scannable code per
 * attendee, which is what the gate console checks in.
 */
export function OrderTicketQrs({ order }: { order: ApiOrder }) {
  const eventId = order.event?.id;
  const [tickets, setTickets] = useState<GateTicket[] | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open || order.status !== "paid" || !eventId) return;
    fetchOrderTickets(eventId, order.id)
      .then(setTickets)
      .catch(() => setTickets([]));
  }, [open, order.status, order.id, eventId]);

  if (order.status !== "paid" || !eventId) return null;

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          setOpen((v) => !v);
        }}
        className="block w-full text-center font-mono text-[11px] font-bold uppercase tracking-wider text-teal-ocean dark:text-brass-gold hover:underline"
      >
        {open ? "Hide gate passes" : `Show gate passes (${order.quantity})`}
      </button>
      {open && (
        <div className="mt-3 rounded-xl border border-basalt/10 dark:border-sand/15 bg-sand-light dark:bg-basalt-surface p-4">
          {tickets === null ? (
            <p className="text-center font-mono text-[11px] text-basalt/50 dark:text-sand/50">
              Loading passes…
            </p>
          ) : tickets.length === 0 ? (
            <p className="text-center text-xs text-basalt/50 dark:text-sand/50">
              No tickets issued for this order.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="rounded-lg bg-white p-2 text-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={t.qr}
                    alt={`Ticket ${t.ticket_code}`}
                    className="w-full aspect-square"
                  />
                  <p className="mt-1 font-mono text-[9px] text-basalt/70 break-all">
                    {t.ticket_code}
                  </p>
                  <p className="font-mono text-[8px] uppercase tracking-wider text-basalt/40">
                    {t.status === "void" ? "VOID" : t.session ?? "All days"}
                  </p>
                </div>
              ))}
            </div>
          )}
          <p className="mt-2 text-center font-mono text-[9px] text-basalt/40 dark:text-sand/40">
            One QR per person — show yours at the gate.
          </p>
        </div>
      )}
    </div>
  );
}
