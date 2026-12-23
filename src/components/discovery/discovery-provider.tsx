"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import type { City } from "@/lib/events";

type DiscoveryContextValue = {
  city: City | "All";
  query: string;
  setCity: (city: City | "All") => void;
  applyFilters: (city: City | "All", query: string) => void;
};

const DiscoveryContext = createContext<DiscoveryContextValue | null>(null);

export function DiscoveryProvider({ children }: { children: ReactNode }) {
  const [city, setCity] = useState<City | "All">("All");
  const [query, setQuery] = useState("");

  const applyFilters = useCallback((nextCity: City | "All", nextQuery: string) => {
    setCity(nextCity);
    setQuery(nextQuery);
  }, []);

  return (
    <DiscoveryContext.Provider value={{ city, query, setCity, applyFilters }}>
      {children}
    </DiscoveryContext.Provider>
  );
}

export function useDiscovery(): DiscoveryContextValue {
  const ctx = useContext(DiscoveryContext);
  if (!ctx) throw new Error("useDiscovery must be used within DiscoveryProvider");
  return ctx;
}
