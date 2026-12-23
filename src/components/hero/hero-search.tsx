"use client";

import { useState } from "react";
import { CITIES, type City } from "@/lib/events";
import { useDiscovery } from "@/components/discovery/discovery-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function HeroSearch() {
  const { applyFilters, city: activeCity } = useDiscovery();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState<City>("All");
  const [prevActiveCity, setPrevActiveCity] = useState(activeCity);

  // Keep the select in sync when a city tab is clicked
  if (prevActiveCity !== activeCity) {
    setPrevActiveCity(activeCity);
    setCity(activeCity);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters(city, query);
    document.getElementById("discover")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-10 max-w-3xl mx-auto bg-sand-light dark:bg-basalt-surface p-2 sm:p-2.5 rounded-2xl sm:rounded-full shadow-lg border border-basalt/10 dark:border-sand/15 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 transition-colors duration-300"
    >
      <div className="flex-1 flex items-center px-4 py-2 gap-3">
        <svg
          className="w-5 h-5 text-teal-ocean dark:text-brass-gold shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <Input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search artists, venues, or neighborhoods..."
          className="h-auto w-full border-0 bg-transparent px-0 py-0 rounded-none text-sm sm:text-base md:text-base font-medium text-basalt dark:text-sand dark:bg-transparent placeholder:text-basalt/45 dark:placeholder:sand/45 focus-visible:ring-0"
        />
      </div>

      <div className="h-px sm:h-8 w-full sm:w-px bg-basalt/10 dark:bg-sand/15" />

      <div className="flex items-center px-4 py-2 gap-2">
        <svg
          className="w-4 h-4 text-coral-sunset shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
        <Select
          value={city}
          onValueChange={(v) => setCity(v as City)}
        >
          <SelectTrigger className="h-auto w-auto gap-1 rounded-none border-0 bg-transparent px-0 py-0 text-sm font-semibold text-basalt dark:text-sand shadow-none focus-visible:ring-0 dark:bg-transparent [&_svg]:text-coral-sunset dark:[&_svg]:text-brass-gold">
            <SelectValue>
              {(v: string) => (v === "All" ? "All Cities" : v)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {CITIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c === "All" ? "All Cities" : c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" variant="coral" size="pill-md" className="rounded-xl sm:rounded-full">
        Find Drops
      </Button>
    </form>
  );
}
