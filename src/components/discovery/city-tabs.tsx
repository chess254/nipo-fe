"use client";

import { CITIES, type City } from "@/lib/events";
import { useDiscovery } from "@/components/discovery/discovery-provider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export function CityTabs() {
  const { city, setCity } = useDiscovery();

  return (
    <Tabs
      value={city}
      onValueChange={(value) => setCity(value as City)}
      className="data-horizontal:flex-row"
    >
      <TabsList
        variant="default"
        className="group-data-horizontal/tabs:h-auto w-fit justify-start gap-2 overflow-x-auto no-scrollbar rounded-none bg-transparent p-0 pb-1"
      >
        {CITIES.map((c) => (
          <TabsTrigger
            key={c}
            value={c}
            className={cn(
              "h-auto flex-none items-center justify-center gap-1.5 rounded-full border border-basalt/10 dark:border-sand/15 bg-sand-light dark:bg-basalt-surface text-basalt dark:text-sand hover:bg-sand-muted dark:hover:bg-basalt-light hover:text-basalt dark:hover:text-sand px-4 py-2 text-sm font-semibold whitespace-nowrap aria-selected:border-transparent dark:aria-selected:border-transparent aria-selected:bg-basalt dark:aria-selected:bg-coral-sunset aria-selected:text-sand-light dark:aria-selected:text-sand-light",
            )}
          >
            {c === "All" ? "All Cities" : c}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
