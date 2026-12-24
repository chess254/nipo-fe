import type { EventItem } from "@/lib/events";
import { apiFetch, unwrap } from "./client";
import type { CreateEventPayload } from "./types";

export async function fetchEvents(params?: {
  city?: string;
  genre?: string;
  q?: string;
}): Promise<EventItem[]> {
  const sp = new URLSearchParams({ per_page: "100" });
  if (params?.city && params.city !== "All") sp.set("city", params.city);
  if (params?.genre && params.genre !== "All") sp.set("genre", params.genre);
  if (params?.q) sp.set("q", params.q);

  const json = await apiFetch<{ data: EventItem[] }>(`/events?${sp}`);
  return json.data;
}

// StrictMode/remounts would otherwise fire duplicate GETs — share one
// in-flight promise. Reset on failure so a later mount can retry.
let eventsPromise: Promise<EventItem[]> | null = null;

export function loadEvents(): Promise<EventItem[]> {
  eventsPromise ??= fetchEvents().catch((err) => {
    eventsPromise = null;
    throw err;
  });
  return eventsPromise;
}

export async function getEvent(id: number): Promise<EventItem | null> {
  try {
    const json = await apiFetch<unknown>(`/events/${id}`);
    return unwrap(json) as EventItem;
  } catch {
    return null;
  }
}

export async function createEvent(
  payload: CreateEventPayload,
): Promise<EventItem> {
  const json = await apiFetch<unknown>("/events", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return unwrap(json) as EventItem;
}

/** Events hosted by the authenticated user. */
export async function fetchMyEvents(): Promise<EventItem[]> {
  const json = await apiFetch<{ data: EventItem[] }>("/events/mine");
  return json.data;
}

export async function updateEvent(
  id: number,
  payload: CreateEventPayload,
): Promise<EventItem> {
  const json = await apiFetch<unknown>(`/events/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return unwrap(json) as EventItem;
}

export async function deleteEvent(id: number): Promise<void> {
  await apiFetch(`/events/${id}`, { method: "DELETE" });
}
