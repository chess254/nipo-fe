/* eslint-disable react-hooks/set-state-in-effect -- auth hydration restores cached user post-mount by design */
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
import { loadEvents } from "@/lib/api/events";
import { fetchMe } from "@/lib/api/auth";
import { getAuthToken, getAuthUser } from "@/lib/api/client";
import type { ApiUser } from "@/lib/api/types";

type ApiStatus = "loading" | "online" | "offline";

type AppStoreValue = {
  /** True once localStorage has been read */
  hydrated: boolean;
  /** Whether the live catalog fetch from the API succeeded */
  apiStatus: ApiStatus;
  /** Every event visible in the app: API catalog (or bundled fallback) */
  allEvents: EventItem[];
  /** Signed-in user, or null for guests */
  user: ApiUser | null;
  /** Prepend an event that was just created via the API */
  addApiEvent: (event: EventItem) => void;
  /** Replace an event in the catalog after an edit */
  updateApiEvent: (event: EventItem) => void;
  /** Remove an event from the catalog after deletion */
  removeApiEvent: (id: number) => void;
  setUser: (user: ApiUser | null) => void;
};

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [apiEvents, setApiEvents] = useState<EventItem[] | null>(null);
  const [apiStatus, setApiStatus] = useState<ApiStatus>("loading");
  const [user, setUserState] = useState<ApiUser | null>(null);

  useEffect(() => {
    // Ticket/order data lives on the API — drop legacy localStorage keys
    localStorage.removeItem("nipo-tickets");
    localStorage.removeItem("nipo-buyer-phone");
    localStorage.removeItem("nipo-custom-events");

    // Restore the cached user, then validate the token against the API
    setUserState(getAuthUser<ApiUser>());
    setHydrated(true);

    if (getAuthToken()) {
      fetchMe().then((me) => {
        // fetchMe returns null on 401 (client clears stored auth too)
        setUserState(me);
      });
    }
  }, []);

  // Pull the live catalog from the API; the bundled catalog is the fallback
  useEffect(() => {
    let cancelled = false;
    loadEvents()
      .then((data) => {
        if (cancelled) return;
        setApiEvents(data);
        setApiStatus("online");
        console.info(`[nipo] API online — ${data.length} events loaded`);
      })
      .catch((err) => {
        if (cancelled) return;
        setApiEvents([]);
        setApiStatus("offline");
        console.warn("[nipo] API unreachable, using bundled catalog:", err);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const addApiEvent = useCallback((event: EventItem) => {
    setApiEvents((prev) => [event, ...(prev ?? [])]);
  }, []);

  const updateApiEvent = useCallback((event: EventItem) => {
    setApiEvents((prev) =>
      prev ? prev.map((ev) => (ev.id === event.id ? event : ev)) : prev,
    );
  }, []);

  const removeApiEvent = useCallback((id: number) => {
    setApiEvents((prev) => (prev ? prev.filter((ev) => ev.id !== id) : prev));
  }, []);

  const setUser = useCallback((u: ApiUser | null) => {
    setUserState(u);
  }, []);

  const allEvents = useMemo(() => {
    return apiEvents !== null && apiEvents.length > 0 ? apiEvents : events;
  }, [apiEvents]);

  return (
    <AppStoreContext.Provider
      value={{
        hydrated,
        apiStatus,
        allEvents,
        user,
        addApiEvent,
        updateApiEvent,
        removeApiEvent,
        setUser,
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
