"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/components/store/app-store";
import {
  downloadAttendeesCsv,
  fetchAttendees,
  type AttendeeRow,
} from "@/lib/api/checkin";
import { getEvent } from "@/lib/api/events";
import type { EventItem } from "@/lib/events";
import { formatCurrency } from "@/lib/events";
import { useToast } from "@/components/feedback/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function AttendeesClient({ eventId }: { eventId: number }) {
  const router = useRouter();
  const { hydrated, user } = useAppStore();
  const { showToast } = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [rows, setRows] = useState<AttendeeRow[] | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace("/login?next=/my-events");
      return;
    }
    if (user.role !== "host" && user.role !== "admin") {
      showToast("Only hosts can view attendees");
      router.replace("/#discover");
      return;
    }
    Promise.all([getEvent(eventId), fetchAttendees(eventId)])
      .then(([ev, list]) => {
        setEvent(ev);
        setRows(list);
      })
      .catch((e) => showToast(e.message ?? "Could not load attendees"));
  }, [hydrated, user, router, showToast, eventId]);

  const handleCsv = async () => {
    setDownloading(true);
    try {
      await downloadAttendeesCsv(eventId);
    } catch {
      showToast("CSV download failed — try again");
    } finally {
      setDownloading(false);
    }
  };

  const attended = rows?.reduce((sum, r) => sum + r.attended, 0) ?? 0;
  const sold = rows?.reduce((sum, r) => sum + r.quantity, 0) ?? 0;

  if (!hydrated || rows === null) {
    return (
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="h-64 rounded-2xl bg-sand-light dark:bg-basalt-surface border border-basalt/10 dark:border-sand/15 animate-pulse" />
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <Link
            href={`/my-events/${eventId}/gate`}
            className="text-xs font-mono text-basalt/50 dark:text-sand/50 hover:text-teal-ocean dark:hover:text-brass-gold"
          >
            ← Gate console
          </Link>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-basalt dark:text-sand mt-1">
            Attendees{event ? ` — ${event.title}` : ""}
          </h1>
          <p className="text-sm text-basalt/60 dark:text-sand/60 mt-1">
            {rows.length} order{rows.length === 1 ? "" : "s"} • {sold} tickets
            sold • {attended} checked in
          </p>
        </div>
        <Button
          variant="provider"
          size="pill-sm"
          className="rounded-lg self-start sm:self-auto"
          disabled={downloading || rows.length === 0}
          onClick={handleCsv}
        >
          {downloading ? "Preparing…" : "Export CSV"}
        </Button>
      </div>

      {rows.length === 0 ? (
        <div className="text-center py-14 bg-sand-light dark:bg-basalt-surface rounded-2xl border border-dashed border-basalt/20 dark:border-sand/20">
          <p className="font-display font-bold text-lg text-basalt dark:text-sand">
            No paid orders yet.
          </p>
          <p className="text-sm text-basalt/60 dark:text-sand/60 mt-1">
            Attendee details appear here as tickets sell.
          </p>
        </div>
      ) : (
        <div className="bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[760px]">
            <thead>
              <tr className="border-b border-basalt/10 dark:border-sand/15 text-left">
                {["Order", "Buyer", "Contact", "Tier", "Session", "Qty", "Attendees", "Total", "Checked in"].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-4 py-3 font-mono text-[11px] font-bold uppercase tracking-wider text-basalt/50 dark:text-sand/50 whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.order_code}
                  className="border-b border-basalt/5 dark:border-sand/10 last:border-0"
                >
                  <td className="px-4 py-3 font-mono text-xs text-basalt/70 dark:text-sand/70 whitespace-nowrap">
                    {r.order_code}
                  </td>
                  <td className="px-4 py-3 font-medium text-basalt dark:text-sand whitespace-nowrap">
                    {r.buyer ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-basalt/60 dark:text-sand/60">
                    <div>{r.email ?? "—"}</div>
                    <div className="font-mono">{r.phone ?? ""}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-basalt/70 dark:text-sand/70 whitespace-nowrap">
                    {r.tier ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-basalt/70 dark:text-sand/70 whitespace-nowrap">
                    {r.session ?? "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-basalt/70 dark:text-sand/70">
                    {r.quantity}
                  </td>
                  <td className="px-4 py-3 text-xs text-basalt/70 dark:text-sand/70 max-w-[220px] truncate">
                    {r.attendee_names || "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-basalt/70 dark:text-sand/70 whitespace-nowrap">
                    {formatCurrency(r.currency, r.total)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant="mono"
                      className={
                        r.attended > 0
                          ? "bg-teal-ocean/10 dark:bg-teal-ocean/30 text-teal-ocean dark:text-sand-light"
                          : "bg-basalt/5 dark:bg-sand/10 text-basalt/50 dark:text-sand/50"
                      }
                    >
                      {r.attended}/{r.quantity}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
