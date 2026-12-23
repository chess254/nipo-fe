import type { EventItem } from "@/lib/events";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

const TOKEN_KEY = "nipo-auth-token";
const USER_KEY = "nipo-auth-user";

export type ApiUser = { id: number; name: string; email: string };

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getAuthUser(): ApiUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as ApiUser) : null;
  } catch {
    return null;
  }
}

export function setAuth(user: ApiUser, token: string) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAuthToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      (json as { message?: string } | null)?.message ??
      `Request failed (${res.status})`;
    throw new Error(message);
  }
  return json as T;
}

/** Laravel JsonResource wraps single resources in `data`. */
function unwrap<T>(json: T | { data: T }): T {
  return json && typeof json === "object" && "data" in json
    ? (json as { data: T }).data
    : (json as T);
}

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

export async function getEvent(id: number): Promise<EventItem | null> {
  try {
    const json = await apiFetch<unknown>(`/events/${id}`);
    return unwrap(json) as EventItem;
  } catch {
    return null;
  }
}

export type CreateEventPayload = {
  title: string;
  city: string;
  neighborhood: string;
  genre: string;
  description?: string;
  venue: string;
  address?: string;
  doors_open?: string;
  age_limit?: string;
  lineup?: string[];
  theme: EventItem["theme"];
  currency: string;
  starts_at: string;
  tiers: { name: string; price: number; perks?: string[] }[];
};

export async function createEvent(
  payload: CreateEventPayload,
): Promise<EventItem> {
  const json = await apiFetch<unknown>("/events", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return unwrap(json) as EventItem;
}

export type CreateOrderPayload = {
  event_id: number;
  tier_id: number;
  quantity: number;
  provider: "mpesa" | "airtel_money";
  phone: string;
};

export type CreatedOrder = {
  id: number;
  order_code: string;
  status: string;
  quantity: number;
  unit_price: number;
  total: number;
  currency: string;
  provider: string;
  tier: string | null;
  event: string | null;
};

export async function createOrder(
  payload: CreateOrderPayload,
): Promise<CreatedOrder> {
  const json = await apiFetch<{ order: CreatedOrder }>("/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return json.order;
}

export async function login(
  email: string,
  password: string,
): Promise<ApiUser> {
  const json = await apiFetch<{ user: ApiUser; token: string }>("/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setAuth(json.user, json.token);
  return json.user;
}

export async function register(
  name: string,
  email: string,
  password: string,
  passwordConfirmation: string,
): Promise<ApiUser> {
  const json = await apiFetch<{ user: ApiUser; token: string }>("/register", {
    method: "POST",
    body: JSON.stringify({
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
    }),
  });
  setAuth(json.user, json.token);
  return json.user;
}

export async function logout(): Promise<void> {
  try {
    await apiFetch("/logout", { method: "POST" });
  } finally {
    clearAuth();
  }
}
