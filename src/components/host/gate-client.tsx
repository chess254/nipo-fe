/* eslint-disable react-hooks/set-state-in-effect -- same data-load pattern as the other host clients */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/components/store/app-store";
import {
  bindBand,
  deactivateBand,
  fetchAttendance,
  fetchBands,
  fetchCheckIns,
  generateBands,
  scanBand,
  scanTicket,
  type Attendance,
  type Band,
  type CheckInFeedItem,
  type ScanResult,
} from "@/lib/api/checkin";
import { getEvent } from "@/lib/api/events";
import type { EventItem } from "@/lib/events";
import { useToast } from "@/components/feedback/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Mode = "ticket" | "band";

const REJECT_LABELS: Record<string, string> = {
  not_found: "Unknown code",
  wrong_event: "Wrong event",
  unpaid: "Not paid",
  void: "Ticket void / refunded",
  duplicate_scan: "Just scanned — possible double-scan",
  band_unassigned: "Band not issued to anyone",
  band_inactive: "Band deactivated",
};

export function GateClient({ eventId }: { eventId: number }) {
  const router = useRouter();
  const { hydrated, user } = useAppStore();
  const { showToast } = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [attendance, setAttendance] = useState<Attendance | null>(null);
  const [feed, setFeed] = useState<CheckInFeedItem[]>([]);
  const [bands, setBands] = useState<Band[]>([]);
  const [loading, setLoading] = useState(true);

  const [mode, setMode] = useState<Mode>("ticket");
  const [code, setCode] = useState("");
  const [gate, setGate] = useState("");
  const [device, setDevice] = useState("");
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [busy, setBusy] = useState(false);

  const [bandCount, setBandCount] = useState("100");
  const [bandColor, setBandColor] = useState("");
  const [bindTicket, setBindTicket] = useState("");
  const [bindBandCode, setBindBandCode] = useState("");

  const codeRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const [ev, att, scans, pool] = await Promise.all([
      getEvent(eventId),
      fetchAttendance(eventId),
      fetchCheckIns(eventId),
      fetchBands(eventId),
    ]);
    setEvent(ev);
    setAttendance(att);
    setFeed(scans);
    setBands(pool);
  }, [eventId]);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace("/login?next=/my-events");
      return;
    }
    if (user.role !== "host" && user.role !== "admin") {
      showToast("Only hosts can run the gate console");
      router.replace("/#discover");
      return;
    }
    load()
      .catch((e) => showToast(e.message ?? "Could not load gate console"))
      .finally(() => setLoading(false));
    codeRef.current?.focus();
  }, [hydrated, user, router, showToast, load]);

  // Live feed — refresh every 15s while the console is open.
  useEffect(() => {
    if (loading) return;
    const t = setInterval(() => {
      fetchCheckIns(eventId).then(setFeed).catch(() => {});
      fetchAttendance(eventId).then(setAttendance).catch(() => {});
    }, 15000);
    return () => clearInterval(t);
  }, [loading, eventId]);

  const submitScan = async (raw?: string) => {
    const value = (raw ?? code).trim();
    if (!value || busy) return;
    setBusy(true);
    try {
      const meta = {
        ...(gate.trim() ? { gate: gate.trim() } : {}),
        ...(device.trim() ? { device: device.trim() } : {}),
      };
      const result =
        mode === "ticket"
          ? await scanTicket(eventId, value, meta)
          : await scanBand(eventId, value, meta);
      setLastResult(result);
      setCode("");
      codeRef.current?.focus();
      // Refresh stats + feed after every scan.
      fetchAttendance(eventId).then(setAttendance).catch(() => {});
      fetchCheckIns(eventId).then(setFeed).catch(() => {});
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Scan failed");
    } finally {
      setBusy(false);
    }
  };

  const submitBind = async () => {
    if (!bindTicket.trim() || !bindBandCode.trim()) {
      return showToast("Enter both ticket and band codes");
    }
    setBusy(true);
    try {
      await bindBand(eventId, bindTicket.trim(), bindBandCode.trim());
      showToast("Band issued to ticket");
      setBindTicket("");
      setBindBandCode("");
      setBands(await fetchBands(eventId));
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Bind failed");
    } finally {
      setBusy(false);
    }
  };

  const submitGenerate = async () => {
    const count = Number(bandCount);
    if (!count || count < 1 || count > 500) {
      return showToast("Count must be 1–500");
    }
    setBusy(true);
    try {
      const created = await generateBands(
        eventId,
        count,
        bandColor.trim() || undefined,
      );
      showToast(`Generated ${created} band codes`);
      setBands(await fetchBands(eventId));
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setBusy(false);
    }
  };

  const submitDeactivate = async (band: Band) => {
    setBusy(true);
    try {
      await deactivateBand(eventId, band.id);
      showToast(`Band ${band.code} deactivated`);
      setBands(await fetchBands(eventId));
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Deactivate failed");
    } finally {
      setBusy(false);
    }
  };

  if (!hydrated || loading || !event) {
    return (
      <section className="max-w-5xl mx-auto px-6 py-16 text-center">
        <p className="font-mono text-sm text-basalt/50 dark:text-sand/50">
          Loading gate console…
        </p>
      </section>
    );
  }

  const admitted = lastResult?.result === "admitted";

  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-coral-sunset">
            Gate operations
          </span>
          <h1 className="font-display font-extrabold text-3xl text-basalt dark:text-sand mt-1">
            {event.title}
          </h1>
          <p className="text-sm text-basalt/60 dark:text-sand/60 mt-1">
            Scan tickets for entry, wristbands for re-entry.{" "}
            <Link
              href={`/my-events/${eventId}/accounts`}
              className="underline text-teal-ocean dark:text-brass-gold"
            >
              Books
            </Link>{" "}
            ·{" "}
            <Link
              href={`/events/${eventId}`}
              className="underline text-teal-ocean dark:text-brass-gold"
            >
              Event page
            </Link>
          </p>
        </div>
      </div>

      {/* Attendance stats */}
      {attendance && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            ["Tickets issued", attendance.tickets_issued],
            ["Unique attendees", attendance.unique_attendees],
            ["Total scans", attendance.total_scans],
            ["Re-entries", attendance.re_entries],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-basalt/10 dark:border-sand/15 bg-sand-light dark:bg-basalt-surface px-4 py-3"
            >
              <p className="font-mono text-[10px] uppercase tracking-wider text-basalt/50 dark:text-sand/50">
                {label}
              </p>
              <p className="font-display font-extrabold text-2xl text-basalt dark:text-sand">
                {value}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* Scan console */}
        <div className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-sand-light dark:bg-basalt-surface p-6 space-y-4">
          <div className="flex gap-2">
            {(["ticket", "band"] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setCode("");
                  setLastResult(null);
                  codeRef.current?.focus();
                }}
                className={`px-4 py-2 rounded-lg font-mono text-xs font-bold uppercase tracking-wider border transition-colors ${
                  mode === m
                    ? "bg-teal-ocean text-sand-light border-teal-ocean"
                    : "border-basalt/20 dark:border-sand/20 text-basalt/60 dark:text-sand/60 hover:border-teal-ocean/50"
                }`}
              >
                {m === "ticket" ? "Ticket QR" : "Wristband"}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submitScan();
            }}
            className="space-y-3"
          >
            <Input
              ref={codeRef}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={
                mode === "ticket"
                  ? "Scan or type ticket code (TKT-…)"
                  : "Scan or type band code (NIPB-…)"
              }
              className="font-mono text-lg"
              autoComplete="off"
              autoFocus
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                value={gate}
                onChange={(e) => setGate(e.target.value)}
                placeholder="Gate (e.g. Gate A)"
              />
              <Input
                value={device}
                onChange={(e) => setDevice(e.target.value)}
                placeholder="Device / phone id"
              />
            </div>
            <Button
              type="submit"
              variant="coral"
              size="pill-md"
              className="w-full rounded-xl"
              disabled={busy || !code.trim()}
            >
              {busy ? "Scanning…" : mode === "ticket" ? "Check in" : "Verify band"}
            </Button>
          </form>

          {lastResult && (
            <div
              className={`rounded-xl border p-4 ${
                admitted
                  ? "border-emerald-500/40 bg-emerald-500/10"
                  : "border-coral-sunset/40 bg-coral-sunset/10"
              }`}
            >
              <div className="flex items-center gap-2">
                <Badge
                  variant="mono"
                  className={
                    admitted
                      ? "bg-emerald-600 text-white"
                      : "bg-coral-sunset text-sand-light"
                  }
                >
                  {admitted ? "ADMITTED" : "REJECTED"}
                </Badge>
                <span className="font-mono text-[10px] uppercase tracking-wider text-basalt/50 dark:text-sand/50">
                  via {lastResult.via}
                  {lastResult.gate ? ` · ${lastResult.gate}` : ""}
                </span>
              </div>
              {admitted ? (
                <p className="mt-2 font-display font-bold text-basalt dark:text-sand">
                  {lastResult.attendee ?? "Guest"}
                  {lastResult.tier ? ` — ${lastResult.tier}` : ""}
                </p>
              ) : (
                <p className="mt-2 text-sm text-coral-sunset font-medium">
                  {REJECT_LABELS[lastResult.reject_reason ?? ""] ??
                    lastResult.reject_reason ??
                    "Not admitted"}
                </p>
              )}
              <p className="mt-1 font-mono text-[10px] text-basalt/40 dark:text-sand/40">
                {lastResult.ticket_code ?? lastResult.band_code}
                {lastResult.band_color ? ` · band ${lastResult.band_color}` : ""}
              </p>
            </div>
          )}

          {/* Recent activity */}
          <div>
            <h3 className="font-display font-bold text-sm text-basalt dark:text-sand mb-2">
              Recent scans
            </h3>
            <div className="max-h-72 overflow-y-auto space-y-1.5">
              {feed.length === 0 && (
                <p className="text-xs text-basalt/50 dark:text-sand/50">
                  No scans yet.
                </p>
              )}
              {feed.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-lg bg-basalt/5 dark:bg-sand/5 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <span
                      className={`font-mono font-bold ${
                        item.result === "admitted"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-coral-sunset"
                      }`}
                    >
                      {item.result === "admitted" ? "IN" : "OUT"}
                    </span>{" "}
                    <span className="text-basalt/80 dark:text-sand/80 truncate">
                      {item.attendee ?? item.ticket_code ?? item.band_code ?? "—"}
                    </span>
                    <span className="text-basalt/40 dark:text-sand/40">
                      {" "}
                      · {item.via}
                      {item.band_color ? ` · ${item.band_color}` : ""}
                      {item.gate ? ` · ${item.gate}` : ""}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-basalt/40 dark:text-sand/40 shrink-0">
                    {item.scanned_at
                      ? new Date(item.scanned_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : ""}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Wristband tools */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-sand-light dark:bg-basalt-surface p-5 space-y-3">
            <h3 className="font-display font-bold text-sm text-basalt dark:text-sand">
              Issue wristband
            </h3>
            <p className="text-xs text-basalt/60 dark:text-sand/60">
              After admitting a ticket, bind a band code so the guest can
              re-enter by band.
            </p>
            <Input
              value={bindTicket}
              onChange={(e) => setBindTicket(e.target.value)}
              placeholder="Ticket code (TKT-…)"
              className="font-mono"
            />
            <Input
              value={bindBandCode}
              onChange={(e) => setBindBandCode(e.target.value)}
              placeholder="Band code (NIPB-…)"
              className="font-mono"
            />
            <Button
              variant="provider"
              size="pill-sm"
              className="w-full rounded-lg"
              disabled={busy}
              onClick={submitBind}
            >
              Bind band to ticket
            </Button>
          </div>

          <div className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-sand-light dark:bg-basalt-surface p-5 space-y-3">
            <h3 className="font-display font-bold text-sm text-basalt dark:text-sand">
              Band pool
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <Input
                value={bandCount}
                onChange={(e) => setBandCount(e.target.value)}
                placeholder="Count"
                inputMode="numeric"
              />
              <Input
                value={bandColor}
                onChange={(e) => setBandColor(e.target.value)}
                placeholder="Color (e.g. red)"
              />
            </div>
            <Button
              variant="provider"
              size="pill-sm"
              className="w-full rounded-lg"
              disabled={busy}
              onClick={submitGenerate}
            >
              Generate codes
            </Button>
            <p className="font-mono text-[10px] text-basalt/40 dark:text-sand/40">
              {bands.filter((b) => b.status === "unassigned").length} unassigned
              · {bands.filter((b) => b.status === "active").length} active ·{" "}
              {bands.filter((b) => b.status === "deactivated").length}{" "}
              deactivated
            </p>
            <div className="max-h-56 overflow-y-auto space-y-1">
              {bands.slice(0, 50).map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-basalt/5 dark:bg-sand/5 px-2.5 py-1.5 text-[11px]"
                >
                  <span className="font-mono truncate">
                    {b.code}
                    {b.color ? ` · ${b.color}` : ""}
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    <Badge
                      variant="mono"
                      className={
                        b.status === "active"
                          ? "bg-emerald-600/90 text-white"
                          : b.status === "unassigned"
                            ? "bg-basalt/15 text-basalt dark:bg-sand/15 dark:text-sand"
                            : "bg-coral-sunset/80 text-sand-light"
                      }
                    >
                      {b.status}
                    </Badge>
                    {b.status === "active" && (
                      <button
                        type="button"
                        onClick={() => submitDeactivate(b)}
                        className="font-mono text-[10px] text-coral-sunset hover:underline"
                      >
                        kill
                      </button>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
