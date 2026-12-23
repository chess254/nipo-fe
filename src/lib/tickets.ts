import type { EventItem } from "@/lib/events";

export type StoredTicket = {
  id: string;
  orderCode: string;
  eventId: number;
  title: string;
  city: string;
  neighborhood: string;
  date: string;
  currency: string;
  total: number;
  qty: number;
  tierName: string;
  theme: EventItem["theme"];
  purchasedAt: string;
};
