import type { EventItem } from "@/lib/events";

export type ApiUser = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: "attendee" | "host" | string;
  bio: string | null;
  avatar_url: string | null;
  venue_name: string | null;
};

export type RegisterPayload = {
  name: string;
  email: string;
  phone?: string;
  password: string;
  password_confirmation: string;
  role?: "attendee" | "host";
  bio?: string;
  venue_name?: string;
};

export type AuthResponse = { user: ApiUser; token: string };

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
  capacity?: number | null;
  sessions?: {
    starts_at: string;
    label?: string;
    sort_order?: number;
  }[];
  tiers: {
    name: string;
    price: number;
    perks?: string[];
    capacity?: number;
    /** Index into sessions[] — omit/null for an all-days pass */
    session_index?: number;
  }[];
};

export type CreateOrderPayload = {
  event_id: number;
  tier_id: number;
  quantity: number;
  provider: "mpesa" | "airtel_money";
  phone: string;
  /** One name per ticket — optional, but all-or-nothing. */
  attendee_names?: string[];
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
  session?: { id: number; label: string | null; date: string | null } | null;
  reserved_until?: string | null;
};

export type ApiOrder = {
  id: number;
  order_code: string;
  invoice_number?: string | null;
  refunded_amount?: number;
  status: string;
  quantity: number;
  unit_price: number;
  total: number;
  currency: string;
  provider: string;
  phone: string;
  user_id?: number | null;
  purchased_at: string | null;
  paid_at?: string | null;
  reserved_until?: string | null;
  session?: {
    id: number;
    label: string | null;
    date: string | null;
    time?: string | null;
  } | null;
  tier: { id: number; name: string } | null;
  event: {
    id: number;
    title: string;
    city: string;
    neighborhood: string;
    theme: EventItem["theme"];
    currency: string;
    date: string | null;
  } | null;
};
