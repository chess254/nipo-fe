/* eslint-disable react-hooks/set-state-in-effect -- minDateTime is set post-mount to avoid prerender drift */
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CITIES, GENRES, type City, type EventItem, type Genre } from "@/lib/events";
import { useAppStore } from "@/components/store/app-store";
import { useToast } from "@/components/feedback/toast-provider";
import { createEvent, getEvent, updateEvent } from "@/lib/api/events";
import { EventArt } from "@/components/events/event-art";
import { formatCurrency } from "@/lib/events";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CITY_CURRENCY: Record<string, string> = {
  Nairobi: "KES",
  Mombasa: "KES",
  Kampala: "UGX",
  Kigali: "RWF",
  "Dar es Salaam": "TZS",
};

const THEMES: { id: EventItem["theme"]; label: string }[] = [
  { id: "pattern-coral", label: "Coral Sunset" },
  { id: "pattern-teal", label: "Ocean Teal" },
  { id: "pattern-brass", label: "Brass Gold" },
];

type SessionDraft = { startsAt: string; label: string };
type TierDraft = {
  name: string;
  price: string;
  perks: string;
  capacity: string;
  /** "" = all days, otherwise index into the sessions list */
  sessionIndex: string;
};

const EMPTY_TIER: TierDraft = {
  name: "",
  price: "",
  perks: "",
  capacity: "",
  sessionIndex: "",
};

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <span className="text-xs font-mono font-bold uppercase tracking-wider text-basalt/60 dark:text-sand/60 block mb-1.5">
        {label}
        {hint && (
          <span className="ml-2 font-normal normal-case tracking-normal text-basalt/40 dark:text-sand/40">
            {hint}
          </span>
        )}
      </span>
      {children}
      {error && (
        <p className="mt-1.5 text-xs font-medium text-coral-sunset">{error}</p>
      )}
    </div>
  );
}

const inputClass =
  "h-auto border bg-white/70 dark:bg-basalt/80 rounded-xl px-4 py-3 font-medium text-sm text-basalt dark:text-sand focus-visible:ring-0 focus:border-teal-ocean dark:focus:border-brass-gold";

function fieldInputClass(hasError: boolean) {
  return `${inputClass} ${
    hasError
      ? "border-coral-sunset focus:border-coral-sunset dark:focus:border-coral-sunset"
      : "border-basalt/15 dark:border-sand/20 focus-visible:border-teal-ocean dark:focus-visible:border-brass-gold"
  }`;
}

/** ISO timestamp → "YYYY-MM-DDTHH:mm" for the date-time picker */
function toPickerValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** "2026-07-18T16:00" → "Sat, 18 Jul • 4:00 PM" */
function formatEventDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const datePart = d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const timePart = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${datePart} • ${timePart}`;
}

export function CreateEventForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const { hydrated, user, addApiEvent, updateApiEvent } = useAppStore();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const [editing, setEditing] = useState<EventItem | null>(null);
  const [editLoading, setEditLoading] = useState(!!editId);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState<City>("Nairobi");
  const [neighborhood, setNeighborhood] = useState("");
  const [genre, setGenre] = useState<Genre>("Music");
  const [dateValue, setDateValue] = useState("");
  const [venue, setVenue] = useState("");
  const [address, setAddress] = useState("");
  const [doorsOpen, setDoorsOpen] = useState("");
  const [ageLimit, setAgeLimit] = useState("18+");
  const [lineup, setLineup] = useState("");
  const [theme, setTheme] = useState<EventItem["theme"]>("pattern-coral");
  const [tiers, setTiers] = useState<TierDraft[]>([EMPTY_TIER]);
  const [extraSessions, setExtraSessions] = useState<SessionDraft[]>([]);
  const [eventCapacity, setEventCapacity] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const currency = CITY_CURRENCY[city] ?? "KES";
  const previewId =
    editing?.id ?? 900000 + title.length * 31 + city.length * 7;
  const dateDisplay = useMemo(() => formatEventDate(dateValue), [dateValue]);
  const [minDateTime, setMinDateTime] = useState("");

  // Load the event for edit mode and verify ownership
  useEffect(() => {
    if (!editId || !hydrated || !user) return;
    let cancelled = false;
    getEvent(Number(editId)).then((ev) => {
      if (cancelled) return;
      if (!ev || ev.host_id !== user.id) {
        showToast("You can only edit your own events");
        router.replace("/my-events");
        return;
      }
      setEditing(ev);
      setTitle(ev.title);
      setDescription(ev.description ?? "");
      setCity(ev.city as City);
      setNeighborhood(ev.neighborhood);
      setGenre(ev.genre as Genre);
      setVenue(ev.venue);
      setAddress(ev.address ?? "");
      setDoorsOpen(ev.doorsOpen === "TBA" ? "" : (ev.doorsOpen ?? ""));
      setAgeLimit(ev.ageLimit ?? "");
      setLineup(ev.lineup.join("\n"));
      setTheme(ev.theme);
      // Multi-day events: session[0] maps to the primary date picker,
      // the rest become extra session rows. Tier session_id resolves
      // back to its index in the sessions array.
      const evSessions = ev.sessions ?? [];
      if (evSessions.length > 1) {
        setExtraSessions(
          evSessions.slice(1).map((s) => ({
            startsAt: s.starts_at ? toPickerValue(s.starts_at) : "",
            label: s.label ?? "",
          })),
        );
      }
      const sessionIndexOf = (sessionId?: number | null) => {
        if (sessionId == null) return "";
        const idx = evSessions.findIndex((s) => s.id === sessionId);
        return idx >= 0 ? String(idx) : "";
      };
      setTiers(
        ev.tiers.map((t) => ({
          name: t.name,
          price: String(t.price),
          capacity: t.capacity != null ? String(t.capacity) : "",
          sessionIndex: sessionIndexOf(t.session_id),
          // Strip perks the form adds automatically so they don't duplicate
          perks: t.perks
            .filter((p) => p !== "Digital pass" && p !== "Mobile money checkout")
            .join(", "),
        })),
      );
      setEventCapacity(ev.capacity != null ? String(ev.capacity) : "");
      if (evSessions[0]?.starts_at) {
        setDateValue(toPickerValue(evSessions[0].starts_at));
      } else if (ev.starts_at) {
        const d = new Date(ev.starts_at);
        if (!Number.isNaN(d.getTime())) {
          const pad = (n: number) => String(n).padStart(2, "0");
          setDateValue(
            `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`,
          );
        }
      }
      setEditLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [editId, hydrated, user, router, showToast]);

  // Hosting requires a signed-in host account
  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace("/login?next=/create-event");
    } else if (user.role !== "host") {
      showToast("Only host accounts can create events");
      router.replace("/#discover");
    }
  }, [hydrated, user, router, showToast]);

  // Date.now() can't run during prerender — set the picker's min on mount
  useEffect(() => {
    const d = new Date(Date.now() + 60_000);
    const pad = (n: number) => String(n).padStart(2, "0");
    setMinDateTime(
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`,
    );
  }, []);

  const minPrice = useMemo(
    () =>
      Math.min(
        ...tiers
          .map((t) => Number(t.price))
          .filter((n) => Number.isFinite(n) && n > 0),
        Infinity,
      ),
    [tiers],
  );

  // Display labels for the per-tier day selector — index 0 is the
  // primary date picker, extras follow in order.
  const sessionLabels = useMemo(() => {
    const labels = ["Day 1"];
    extraSessions.forEach((s, i) =>
      labels.push(s.label.trim() || `Day ${i + 2}`),
    );
    return labels;
  }, [extraSessions]);

  const updateTier = (i: number, patch: Partial<TierDraft>) => {
    setTiers((prev) => prev.map((t, idx) => (idx === i ? { ...t, ...patch } : t)));
  };

  const clearError = (key: string) =>
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

  const validate = (): Record<string, string> => {
    const next: Record<string, string> = {};

    if (title.trim().length < 3)
      next.title = "Give your event a title (3+ characters)";
    if (!neighborhood.trim()) next.neighborhood = "Neighborhood is required";

    if (!dateValue) {
      next.date = "Pick a date and time";
    } else {
      const d = new Date(dateValue);
      if (Number.isNaN(d.getTime())) {
        next.date = "That date doesn't look right";
      } else if (d.getTime() <= Date.now()) {
        next.date = "Events must be scheduled in the future";
      }
    }

    if (!venue.trim()) next.venue = "Venue is required";

    const touchedTiers = tiers.filter(
      (t) => t.name.trim() || t.price.trim() || t.perks.trim(),
    );
    if (touchedTiers.length === 0) {
      next.tiers = "Add at least one ticket tier";
    } else {
      const bad = touchedTiers.some(
        (t) => !t.name.trim() || !(Number(t.price) > 0),
      );
      if (bad) next.tiers = "Each tier needs a name and a price above 0";
      const badCapacity = touchedTiers.some(
        (t) => t.capacity.trim() !== "" && !(Number(t.capacity) > 0),
      );
      if (badCapacity) next.tiers = "Capacity must be a number above 0";
      const sessionCount = 1 + extraSessions.filter((s) => s.startsAt).length;
      const badSession = touchedTiers.some(
        (t) =>
          t.sessionIndex !== "" &&
          (!Number.isInteger(Number(t.sessionIndex)) ||
            Number(t.sessionIndex) < 0 ||
            Number(t.sessionIndex) >= sessionCount),
      );
      if (badSession) next.tiers = "A tier points at a date that doesn't exist";
    }

    extraSessions.forEach((s, i) => {
      if (!s.startsAt) {
        next[`session-${i}`] = "Pick a date & time for this day";
      } else {
        const d = new Date(s.startsAt);
        if (Number.isNaN(d.getTime()) || d.getTime() <= Date.now()) {
          next[`session-${i}`] = "Sessions must be in the future";
        }
      }
    });

    if (eventCapacity.trim() !== "" && !(Number(eventCapacity) > 0)) {
      next.capacity = "Total capacity must be a number above 0";
    }

    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      showToast("Fix the highlighted fields to publish");
      return;
    }

    const validTiers = tiers.filter(
      (t) => t.name.trim() && Number(t.price) > 0,
    );

    const lineupItems = lineup
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const id = Date.now();
    const parsedTiers = validTiers.map((t, i) => ({
      id: `tier-${i}`,
      name: t.name.trim(),
      price: Math.round(Number(t.price)),
      perks: t.perks
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean)
        .concat(["Digital pass", "Mobile money checkout"]),
    }));

    const event: EventItem = {
      id,
      title: title.trim(),
      city,
      neighborhood: neighborhood.trim(),
      genre,
      date: dateDisplay,
      currency,
      unitPrice: Math.min(...parsedTiers.map((t) => t.price)),
      verified: false,
      theme,
      tag: "New Drop",
      description:
        description.trim() ||
        "A fresh drop on Nipo. Details and set times coming soon — grab your pass early.",
      venue: venue.trim(),
      address: address.trim() || `${neighborhood.trim()}, ${city}`,
      doorsOpen: doorsOpen.trim() || "TBA",
      ageLimit: ageLimit.trim() || "All ages",
      lineup: lineupItems.length > 0 ? lineupItems : ["Lineup TBA"],
      tiers: parsedTiers,
    };

    // Sessions: index 0 is the primary date, extras follow in order —
    // tier session_index refers to this combined array.
    const sessionPayload = [
      { starts_at: new Date(dateValue).toISOString() },
      ...extraSessions
        .filter((s) => s.startsAt)
        .map((s) => ({
          starts_at: new Date(s.startsAt).toISOString(),
          label: s.label.trim() || undefined,
        })),
    ];

    const apiTiers = parsedTiers.map((t, i) => {
      const draft = validTiers[i];
      return {
        name: t.name,
        price: t.price,
        perks: t.perks,
        capacity: draft.capacity.trim() ? Math.round(Number(draft.capacity)) : undefined,
        session_index:
          draft.sessionIndex !== "" ? Number(draft.sessionIndex) : undefined,
      };
    });

    const payload = {
      title: event.title,
      city: event.city,
      neighborhood: event.neighborhood,
      genre: event.genre,
      description: event.description,
      venue: event.venue,
      address: event.address,
      doors_open: event.doorsOpen === "TBA" ? undefined : event.doorsOpen,
      age_limit: event.ageLimit,
      lineup: event.lineup,
      theme: event.theme,
      currency: event.currency,
      starts_at: new Date(dateValue).toISOString(),
      capacity: eventCapacity.trim() ? Math.round(Number(eventCapacity)) : undefined,
      sessions: sessionPayload,
      tiers: apiTiers,
    };

    // Events live on the API — if it's unreachable we can't publish
    try {
      if (editing) {
        const updated = await updateEvent(editing.id, payload);
        updateApiEvent(updated);
        showToast("Event updated");
        router.push(`/events/${editing.id}`);
        return;
      }

      const created = await createEvent(payload);
      addApiEvent(created);
      showToast("Event published — it's live on Nipo!");
      router.push(`/events/${created.id}`);
      return;
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Couldn't reach the server",
      );
      return;
    }
  };

  if (editLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-64 rounded-2xl bg-sand-light dark:bg-basalt-surface border border-basalt/10 dark:border-sand/15 animate-pulse"
            />
          ))}
        </div>
        <div className="h-96 rounded-2xl bg-sand-light dark:bg-basalt-surface border border-basalt/10 dark:border-sand/15 animate-pulse" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Form column */}
      <div className="lg:col-span-2 space-y-6">
        <section className="bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 p-6 sm:p-8 shadow-sm space-y-5">
          <h2 className="font-display font-extrabold text-xl text-basalt dark:text-sand">
            The Basics
          </h2>
          <Field label="Event title" error={errors.title}>
            <Input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clearError("title");
              }}
              placeholder="e.g. Amapiano Sundowner"
              aria-invalid={!!errors.title}
              className={fieldInputClass(!!errors.title)}
            />
          </Field>
          <Field label="Description" hint="optional">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="What should people expect? Lineup, vibe, vibe..."
              className={`${inputClass} w-full resize-y`}
            />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Field label="City">
              <Select
                value={city}
                onValueChange={(v) => setCity(v as City)}
              >
                <SelectTrigger className={`${fieldInputClass(false)} w-full`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CITIES.filter((c) => c !== "All").map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Neighborhood" error={errors.neighborhood}>
              <Input
                value={neighborhood}
                onChange={(e) => {
                  setNeighborhood(e.target.value);
                  clearError("neighborhood");
                }}
                placeholder="e.g. Westlands"
                aria-invalid={!!errors.neighborhood}
                className={fieldInputClass(!!errors.neighborhood)}
              />
            </Field>
            <Field label="Genre">
              <Select
                value={genre}
                onValueChange={(v) => setGenre(v as Genre)}
              >
                <SelectTrigger className={`${fieldInputClass(false)} w-full`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GENRES.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
        </section>

        <section className="bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 p-6 sm:p-8 shadow-sm space-y-5">
          <h2 className="font-display font-extrabold text-xl text-basalt dark:text-sand">
            When &amp; Where
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Date & time" error={errors.date}>
              <DateTimePicker
                value={dateValue}
                onChange={(v) => {
                  setDateValue(v);
                  clearError("date");
                }}
                min={minDateTime}
                invalid={!!errors.date}
              />
            </Field>
            <Field label="Doors open" hint="optional">
              <Input
                value={doorsOpen}
                onChange={(e) => setDoorsOpen(e.target.value)}
                placeholder="e.g. 3:30 PM"
                className={inputClass}
              />
            </Field>
            <Field label="Venue" error={errors.venue}>
              <Input
                value={venue}
                onChange={(e) => {
                  setVenue(e.target.value);
                  clearError("venue");
                }}
                placeholder="e.g. The Sundowner Deck"
                aria-invalid={!!errors.venue}
                className={fieldInputClass(!!errors.venue)}
              />
            </Field>
            <Field label="Address" hint="optional">
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, landmark, gate code..."
                className={inputClass}
              />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Age limit">
              <Input
                value={ageLimit}
                onChange={(e) => setAgeLimit(e.target.value)}
                placeholder="18+"
                className={inputClass}
              />
            </Field>
            <Field label="Event capacity" hint="optional — total tickets across all tiers">
              <Input
                type="number"
                min={1}
                value={eventCapacity}
                onChange={(e) => {
                  setEventCapacity(e.target.value);
                  clearError("capacity");
                }}
                placeholder="Unlimited"
                aria-invalid={!!errors.capacity}
                className={fieldInputClass(!!errors.capacity)}
              />
              {errors.capacity && (
                <p className="mt-1.5 text-xs font-medium text-coral-sunset">
                  {errors.capacity}
                </p>
              )}
            </Field>
            <Field label="Lineup" hint="one per line, optional">
              <textarea
                value={lineup}
                onChange={(e) => setLineup(e.target.value)}
                rows={2}
                placeholder={"DJ Name\nBand Name"}
                className={`${inputClass} w-full resize-y`}
              />
            </Field>
          </div>

          {/* Multi-day sessions — index 0 is the Date & time field above */}
          <div className="border-t border-dashed border-basalt/15 dark:border-sand/15 pt-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-basalt/60 dark:text-sand/60">
                More dates
                <span className="ml-2 font-normal normal-case tracking-normal text-basalt/40 dark:text-sand/40">
                  optional — for multi-day events
                </span>
              </span>
              {extraSessions.length < 29 && (
                <Button
                  type="button"
                  variant="provider"
                  size="provider"
                  onClick={() =>
                    setExtraSessions((prev) => [...prev, { startsAt: "", label: "" }])
                  }
                >
                  + Add a day
                </Button>
              )}
            </div>
            {extraSessions.length > 0 && (
              <div className="space-y-3">
                {extraSessions.map((s, i) => {
                  const sessionNum = i + 2; // day 1 is the primary picker
                  return (
                    <div
                      key={i}
                      className="rounded-xl border border-basalt/10 dark:border-sand/15 bg-white/50 dark:bg-basalt/50 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-basalt/50 dark:text-sand/50">
                          Day {sessionNum}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setExtraSessions((prev) =>
                              prev.filter((_, idx) => idx !== i),
                            )
                          }
                          className="text-xs font-mono text-coral-sunset hover:text-coral-dark font-bold"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <DateTimePicker
                          value={s.startsAt}
                          onChange={(v) =>
                            setExtraSessions((prev) =>
                              prev.map((p, idx) =>
                                idx === i ? { ...p, startsAt: v } : p,
                              ),
                            )
                          }
                          min={minDateTime}
                          invalid={!!errors[`session-${i}`]}
                        />
                        <Input
                          value={s.label}
                          onChange={(e) =>
                            setExtraSessions((prev) =>
                              prev.map((p, idx) =>
                                idx === i ? { ...p, label: e.target.value } : p,
                              ),
                            )
                          }
                          placeholder={`Label (e.g. Day ${sessionNum} — Main Stage)`}
                          className={inputClass}
                        />
                      </div>
                      {errors[`session-${i}`] && (
                        <p className="text-xs font-medium text-coral-sunset">
                          {errors[`session-${i}`]}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 p-6 sm:p-8 shadow-sm space-y-5">
          <h2 className="font-display font-extrabold text-xl text-basalt dark:text-sand">
            Ticket Tiers
          </h2>
          <p className="text-xs text-basalt/60 dark:text-sand/60 -mt-3">
            Perks are comma-separated and optional — digital pass &amp; mobile
            money checkout are added automatically.
          </p>
          <div className="space-y-4">
            {tiers.map((tier, i) => {
              const tierInvalid =
                !!errors.tiers &&
                (tier.name.trim() !== "" || tier.price.trim() !== "") &&
                (!tier.name.trim() || !(Number(tier.price) > 0));
              return (
              <div
                key={i}
                className={`rounded-xl border p-4 space-y-3 ${
                  tierInvalid
                    ? "border-coral-sunset/60 bg-coral-sunset/5"
                    : "border-basalt/10 dark:border-sand/15 bg-white/50 dark:bg-basalt/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-basalt/50 dark:text-sand/50">
                    Tier {i + 1}
                  </span>
                  {tiers.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setTiers((prev) => prev.filter((_, idx) => idx !== i))
                      }
                      className="text-xs font-mono text-coral-sunset hover:text-coral-dark font-bold"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    value={tier.name}
                    onChange={(e) => {
                      updateTier(i, { name: e.target.value });
                      clearError("tiers");
                    }}
                    placeholder="e.g. Early Bird"
                    aria-invalid={tierInvalid}
                    className={fieldInputClass(tierInvalid)}
                  />
                  <Input
                    type="number"
                    min={0}
                    value={tier.price}
                    onChange={(e) => {
                      updateTier(i, { price: e.target.value });
                      clearError("tiers");
                    }}
                    placeholder={`Price (${currency})`}
                    aria-invalid={tierInvalid}
                    className={fieldInputClass(tierInvalid)}
                  />
                  <Input
                    value={tier.perks}
                    onChange={(e) => updateTier(i, { perks: e.target.value })}
                    placeholder="Perks, comma separated"
                    className={fieldInputClass(false)}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    type="number"
                    min={1}
                    value={tier.capacity}
                    onChange={(e) => {
                      updateTier(i, { capacity: e.target.value });
                      clearError("tiers");
                    }}
                    placeholder="Capacity (blank = unlimited)"
                    aria-invalid={tierInvalid}
                    className={fieldInputClass(tierInvalid)}
                  />
                  <Select
                    value={tier.sessionIndex || "all"}
                    onValueChange={(v) =>
                      updateTier(i, { sessionIndex: v === "all" ? "" : String(v) })
                    }
                  >
                    <SelectTrigger className={`${fieldInputClass(false)} w-full`}>
                      <SelectValue>
                        {(v: string) => {
                          if (v == null || v === "all") return "All days";
                          const label = sessionLabels[Number(v)];
                          return label ? `${label} only` : "All days";
                        }}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All days</SelectItem>
                      {sessionLabels.map((label, idx) => (
                        <SelectItem key={idx} value={String(idx)}>
                          {label} only
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              );
            })}
          </div>
          {errors.tiers && (
            <p className="text-xs font-medium text-coral-sunset">{errors.tiers}</p>
          )}
          {tiers.length < 4 && (
            <Button
              type="button"
              variant="provider"
              size="provider"
              onClick={() => setTiers((prev) => [...prev, EMPTY_TIER])}
            >
              + Add another tier
            </Button>
          )}
        </section>

        <section className="bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 p-6 sm:p-8 shadow-sm">
          <h2 className="font-display font-extrabold text-xl text-basalt dark:text-sand mb-4">
            Poster Style
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTheme(t.id)}
                className={`rounded-xl overflow-hidden border-2 transition-all ${
                  theme === t.id
                    ? "border-teal-ocean dark:border-brass-gold"
                    : "border-transparent hover:border-basalt/25 dark:hover:border-sand/25"
                }`}
              >
                <EventArt
                  event={{ id: previewId, theme: t.id }}
                  className="h-20 w-full"
                />
                <span className="block text-xs font-semibold text-basalt dark:text-sand py-2 text-center bg-sand-light dark:bg-basalt-surface">
                  {t.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        <Button
          type="submit"
          variant="coral"
          size="pill-lg"
          className="w-full rounded-xl shadow-md"
        >
          {editing ? "Save Changes" : "Publish Event"}
        </Button>
      </div>

      {/* Live preview column */}
      <div className="lg:col-span-1">
        <div className="lg:sticky lg:top-28 bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 shadow-lg overflow-hidden">
          <div className="relative h-40">
            <EventArt
              event={{ id: previewId, theme }}
              className="absolute inset-0"
            />
            <div className="absolute top-3 left-3">
              <span className="bg-basalt/80 backdrop-blur-sm text-sand-light font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                New Drop
              </span>
            </div>
          </div>
          <div className="p-5">
            <h3 className="font-display font-extrabold text-xl text-basalt dark:text-sand leading-tight min-h-7">
              {title.trim() || "Your event title"}
            </h3>
            <p className="font-mono text-xs text-basalt/60 dark:text-sand/60 mt-1.5">
              {dateDisplay || "Date TBD"} •{" "}
              {neighborhood.trim() ? `${neighborhood.trim()}, ` : ""}
              {city}
            </p>
            {venue.trim() && (
              <p className="text-xs text-basalt/60 dark:text-sand/60 mt-1">
                {venue.trim()}
              </p>
            )}
            <div className="mt-4 pt-4 border-t border-dashed border-basalt/15 dark:border-sand/15 flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase text-basalt/50 dark:text-sand/50">
                From
              </span>
              <span className="font-mono font-bold text-base text-basalt dark:text-brass-gold">
                {Number.isFinite(minPrice) && minPrice > 0
                  ? formatCurrency(currency, minPrice)
                  : `${currency} —`}
              </span>
            </div>
            <Badge
              variant="mono"
              className="mt-4 bg-teal-ocean/10 dark:bg-teal-ocean/30 text-teal-ocean dark:text-sand-light font-bold"
            >
              {tiers.filter((t) => t.name.trim() && Number(t.price) > 0).length}{" "}
              tier
              {tiers.filter((t) => t.name.trim() && Number(t.price) > 0).length === 1
                ? ""
                : "s"}
            </Badge>
          </div>
        </div>
      </div>
    </form>
  );
}
