"use client";

import { useState } from "react";
import { useAppStore } from "@/components/store/app-store";
import { GENRES } from "@/lib/events";
import { cn } from "@/lib/utils";

export function GenreChips({
  value,
  onChange,
}: {
  value: string;
  onChange: (genre: string) => void;
}) {
  const { allEvents } = useAppStore();
  const [showAll, setShowAll] = useState(false);

  const present = new Set(allEvents.map((ev) => ev.genre));
  const genres = GENRES.filter((g) => present.has(g));
  const visible = showAll ? genres : genres.slice(0, 6);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => onChange("All")}
        className={cn(
          "h-auto rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
          value === "All"
            ? "border-transparent bg-basalt dark:bg-coral-sunset text-sand-light"
            : "border-basalt/10 dark:border-sand/15 bg-sand-light dark:bg-basalt-surface text-basalt dark:text-sand hover:bg-sand-muted dark:hover:bg-basalt-light",
        )}
      >
        All Genres
      </button>
      {visible.map((g) => (
        <button
          key={g}
          type="button"
          onClick={() => onChange(g)}
          className={cn(
            "h-auto rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
            value === g
              ? "border-transparent bg-basalt dark:bg-coral-sunset text-sand-light"
              : "border-basalt/10 dark:border-sand/15 bg-sand-light dark:bg-basalt-surface text-basalt dark:text-sand hover:bg-sand-muted dark:hover:bg-basalt-light",
          )}
        >
          {g}
        </button>
      ))}
      {genres.length > 6 && (
        <button
          type="button"
          onClick={() => setShowAll((s) => !s)}
          className="h-auto rounded-full px-3 py-2 text-xs font-mono font-bold uppercase tracking-wider text-teal-ocean dark:text-brass-gold hover:underline"
        >
          {showAll ? "Less" : `+${genres.length - 6} more`}
        </button>
      )}
    </div>
  );
}
