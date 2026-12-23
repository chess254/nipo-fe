"use client";

import { CITIES } from "@/lib/events";
import { useDiscovery } from "@/components/discovery/discovery-provider";

export function CityTabs() {
  const { city, setCity } = useDiscovery();

  return (
    <div
      id="city-tabs"
      className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
    >
      {CITIES.map((c) => {
        const active = city === c;
        return (
          <button
            key={c}
            type="button"
            data-city={c}
            onClick={() => setCity(c)}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
              active
                ? "bg-basalt dark:bg-coral-sunset text-sand-light"
                : "bg-sand-light dark:bg-basalt-surface text-basalt dark:text-sand hover:bg-sand-muted dark:hover:bg-basalt-light border border-basalt/10 dark:border-sand/15"
            }`}
          >
            {c === "All" ? "All Cities" : c}
          </button>
        );
      })}
    </div>
  );
}
