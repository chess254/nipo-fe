/* eslint-disable react-hooks/set-state-in-effect -- today is intentionally set post-mount to avoid prerender/hydration drift */
"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const pad = (n: number) => String(n).padStart(2, "0");

function parseValue(value: string) {
  if (!value) return null;
  const [datePart, timePart] = value.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  const [hh = 0, mm = 0] = (timePart ?? "0:0").split(":").map(Number);
  if (!y || !m || !d) return null;
  return { y, m: m - 1, d, hh, mm };
}

function toValue(y: number, m: number, d: number, hh: number, mm: number) {
  return `${y}-${pad(m + 1)}-${pad(d)}T${pad(hh)}:${pad(mm)}`;
}

function formatDisplay(value: string): string {
  const p = parseValue(value);
  if (!p) return "";
  const date = new Date(p.y, p.m, p.d);
  const datePart = date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const hour12 = p.hh % 12 === 0 ? 12 : p.hh % 12;
  const ampm = p.hh < 12 ? "AM" : "PM";
  return `${datePart} • ${hour12}:${pad(p.mm)} ${ampm}`;
}

const selectTriggerClass =
  "h-8 w-[4.25rem] rounded-lg border border-basalt/15 dark:border-sand/20 bg-white/70 dark:bg-basalt/80 px-2 font-mono text-xs font-semibold text-basalt dark:text-sand shadow-none focus-visible:ring-0 dark:bg-basalt/80";

export function DateTimePicker({
  value,
  onChange,
  min,
  invalid,
  placeholder = "Pick date & time",
}: {
  value: string;
  onChange: (value: string) => void;
  min?: string;
  invalid?: boolean;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const parsed = useMemo(() => parseValue(value), [value]);
  const minDate = useMemo(() => {
    const p = parseValue(min ?? "");
    return p ? new Date(p.y, p.m, p.d) : null;
  }, [min]);

  // Current date can't be read during prerender — set it after mount
  const [today, setToday] = useState<{ y: number; m: number; d: number } | null>(
    null,
  );
  useEffect(() => {
    const n = new Date();
    setToday({ y: n.getFullYear(), m: n.getMonth(), d: n.getDate() });
  }, []);

  const [view, setView] = useState(() => {
    const base = parsed ?? { y: 1970, m: 0, d: 1 };
    return { y: base.y, m: base.m };
  });

  const openPicker = () => {
    const n = new Date();
    const fallback = { y: n.getFullYear(), m: n.getMonth(), d: n.getDate() };
    const base = parsed ?? today ?? fallback;
    setView({ y: base.y, m: base.m });
    setOpen(true);
  };

  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const firstWeekday = new Date(view.y, view.m, 1).getDay();

  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const isSelected = (d: number) =>
    parsed?.y === view.y && parsed?.m === view.m && parsed?.d === d;
  const isToday = (d: number) =>
    today !== null && today.y === view.y && today.m === view.m && today.d === d;
  const isDisabled = (d: number) =>
    minDate !== null && new Date(view.y, view.m, d) < minDate;

  const selectDay = (d: number) => {
    const base = parsed ?? { hh: 19, mm: 0 };
    onChange(toValue(view.y, view.m, d, base.hh, base.mm));
  };

  const setTime = (hh: number, mm: number, ampm: string) => {
    const n = new Date();
    const fallback = {
      y: n.getFullYear(),
      m: n.getMonth(),
      d: n.getDate(),
    };
    const base = parsed ?? today ?? fallback;
    let h24 = hh % 12;
    if (ampm === "PM") h24 += 12;
    onChange(toValue(base.y, base.m, base.d, h24, mm));
  };

  const hour12 = parsed ? (parsed.hh % 12 === 0 ? 12 : parsed.hh % 12) : 12;
  const ampm = !parsed || parsed.hh < 12 ? "AM" : "PM";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openPicker())}
        className={cn(
          "h-auto w-full border rounded-xl px-4 py-3 text-left font-medium text-sm transition-colors",
          invalid
            ? "border-coral-sunset bg-white/70 dark:bg-basalt/80 text-basalt dark:text-sand"
            : "border-basalt/15 dark:border-sand/20 bg-white/70 dark:bg-basalt/80 text-basalt dark:text-sand hover:border-teal-ocean/60 dark:hover:border-brass-gold/60",
        )}
      >

        <svg
          className="mr-2 inline-block h-4 w-4 text-basalt/50 dark:text-sand/50"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <span className={cn(!parsed && "text-basalt/40 dark:text-sand/40")}>
          {parsed ? formatDisplay(value) : placeholder}
        </span>
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div className="absolute left-0 top-full z-50 mt-2 w-72 rounded-2xl border border-basalt/10 dark:border-sand/15 bg-sand-light dark:bg-basalt-surface p-4 shadow-2xl">
            {/* Month nav */}
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setView((v) =>
                    v.m === 0 ? { y: v.y - 1, m: 11 } : { y: v.y, m: v.m - 1 },
                  )
                }
                className="flex h-8 w-8 items-center justify-center rounded-full text-basalt/70 hover:bg-basalt/10 dark:text-sand/70 dark:hover:bg-sand/10 transition-colors"
                aria-label="Previous month"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <span className="font-display font-bold text-sm text-basalt dark:text-sand">
                {MONTHS[view.m]} {view.y}
              </span>
              <button
                type="button"
                onClick={() =>
                  setView((v) =>
                    v.m === 11 ? { y: v.y + 1, m: 0 } : { y: v.y, m: v.m + 1 },
                  )
                }
                className="flex h-8 w-8 items-center justify-center rounded-full text-basalt/70 hover:bg-basalt/10 dark:text-sand/70 dark:hover:bg-sand/10 transition-colors"
                aria-label="Next month"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Day grid */}
            <div className="grid grid-cols-7 gap-1">
              {DAY_LABELS.map((d) => (
                <span
                  key={d}
                  className="py-1 text-center font-mono text-[10px] font-bold uppercase text-basalt/45 dark:text-sand/45"
                >
                  {d}
                </span>
              ))}
              {cells.map((d, i) =>
                d === null ? (
                  <span key={`blank-${i}`} />
                ) : (
                  <button
                    key={d}
                    type="button"
                    disabled={isDisabled(d)}
                    onClick={() => selectDay(d)}
                    className={cn(
                      "mx-auto flex h-8 w-8 items-center justify-center rounded-full font-mono text-xs font-semibold transition-colors",
                      isSelected(d)
                        ? "bg-teal-ocean text-sand-light dark:bg-brass-gold dark:text-basalt shadow-sm"
                        : isToday(d)
                          ? "ring-1 ring-teal-ocean dark:ring-brass-gold text-teal-ocean dark:text-brass-gold hover:bg-teal-ocean/10 dark:hover:bg-brass-gold/10"
                          : "text-basalt/80 dark:text-sand/80 hover:bg-teal-ocean/10 dark:hover:bg-brass-gold/10",
                      isDisabled(d) && "opacity-30 pointer-events-none",
                    )}
                  >
                    {d}
                  </button>
                ),
              )}
            </div>

            {/* Time row */}
            <div className="mt-4 flex items-center gap-2 border-t border-dashed border-basalt/15 dark:border-sand/15 pt-3">
              <Select
                value={String(hour12)}
                onValueChange={(v) =>
                  setTime(Number(v), parsed?.mm ?? 0, ampm)
                }
              >
                <SelectTrigger className={selectTriggerClass} aria-label="Hour">
                  <SelectValue>{(v: string) => pad(Number(v))}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                    <SelectItem key={h} value={String(h)}>
                      {pad(h)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="font-mono text-xs text-basalt/50 dark:text-sand/50">:</span>
              <Select
                value={String(parsed?.mm ?? 0)}
                onValueChange={(v) => setTime(hour12, Number(v), ampm)}
              >
                <SelectTrigger className={selectTriggerClass} aria-label="Minute">
                  <SelectValue>{(v: string) => pad(Number(v))}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => i * 5).map((m) => (
                    <SelectItem key={m} value={String(m)}>
                      {pad(m)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="ml-auto flex rounded-lg border border-basalt/15 dark:border-sand/20 overflow-hidden">
                {["AM", "PM"].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setTime(hour12, parsed?.mm ?? 0, p)}
                    className={cn(
                      "px-2.5 py-1.5 font-mono text-xs font-bold transition-colors",
                      ampm === p
                        ? "bg-teal-ocean text-sand-light dark:bg-brass-gold dark:text-basalt"
                        : "text-basalt/60 dark:text-sand/60 hover:bg-basalt/5 dark:hover:bg-sand/5",
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
