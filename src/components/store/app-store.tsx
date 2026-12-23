"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { events, type EventItem } from "@/lib/events";
import { fetchEvents } from "@/lib/api";
import type { StoredTicket } from "@/lib/tickets";

const CUSTOM_EVENTS_KEY = "nipo-custom-events";
const TICKETS_KEY = "nipo-tickets";

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

type AppStoreValue = {
  /** True once localStorage has been read — gate ticket/event lists on this */
  hydrated: boolean;
  /** Host-created events, newest first */
  customEvents: EventItem[];
  /** Every event visible in the app: custom + catalog */
  allEvents: EventItem[];
  tickets: StoredTicket[];
  addCustomEvent: (event: EventItem) => void;
  /** Prepend an event that was just created via the API */
  addApiEvent: (event: EventItem) => void;
  addTickets: (items: Omit<StoredTicket, "id" | "purchasedAt">[]) => void;
};

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [customEvents, setCustomEvents] = useState<EventItem[]>([]);
  const [apiEvents, setApiEvents] = useState<EventItem[] | null>(null);
  const [tickets, setTickets] = useState<StoredTicket[]>([]);

  useEffect(() => {
    setCustomEvents(readStorage<EventItem[]>(CUSTOM_EVENTS_KEY, []));
    setTickets(readStorage<StoredTicket[]>(TICKETS_KEY, []));
    setHydrated(true);
  }, []);

  // Pull the live catalog from the API; the bundled catalog is the fallback
  useEffect(() => {
    let cancelled = false;
    fetchEvents()
      .then((data) => {
        if (!cancelled) setApiEvents(data);
      })
      .catch(() => {
        if (!cancelled) setApiEvents([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(CUSTOM_EVENTS_KEY, JSON.stringify(customEvents));
    }
  }, [customEvents, hydrated]);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
    }
  }, [tickets, hydrated]);

  const addCustomEvent = useCallback((event: EventItem) => {
    setCustomEvents((prev) => [event, ...prev]);
  }, []);

  const addApiEvent = useCallback((event: EventItem) => {
    setApiEvents((prev) => [event, ...(prev ?? [])]);
  }, []);

  const addTickets = useCallback(
    (items: Omit<StoredTicket, "id" | "purchasedAt">[]) => {
      setTickets((prev) => [
        ...items.map((item) => ({
          ...item,
          id: `${item.orderCode}-${item.tierName}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          purchasedAt: new Date().toISOString(),
        })),
        ...prev,
      ]);
    },
    [],
  );

  const allEvents = useMemo(() => {
    const catalog = apiEvents !== null && apiEvents.length > 0 ? apiEvents : events;
    return [...customEvents, ...catalog];
  }, [customEvents, apiEvents]);

  return (
    <AppStoreContext.Provider
      value={{
        hydrated,
        customEvents,
        allEvents,
        tickets,
        addCustomEvent,
        addApiEvent,
        addTickets,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore(): AppStoreValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error("useAppStore must be used within AppStoreProvider");
  return ctx;
}
