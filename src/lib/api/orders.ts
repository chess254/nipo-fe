import { apiFetch } from "./client";
import type { ApiOrder, CreateOrderPayload, CreatedOrder } from "./types";

export async function createOrder(
  payload: CreateOrderPayload,
): Promise<CreatedOrder> {
  const json = await apiFetch<{ order: CreatedOrder }>("/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return json.order;
}

/**
 * Resolves a pending order after the STK push completes.
 * Simulates the provider callback — in production the provider
 * webhook settles the order instead.
 */
export async function confirmOrderPayment(
  orderId: number,
  outcome: "success" | "failure",
): Promise<CreatedOrder> {
  const json = await apiFetch<{ order: CreatedOrder }>(
    `/orders/${orderId}/confirm`,
    {
      method: "POST",
      body: JSON.stringify({ outcome }),
    },
  );
  return json.order;
}

/** Orders belonging to the authenticated user (requires a token). */
export async function fetchMyOrders(): Promise<ApiOrder[]> {
  const json = await apiFetch<{ data: ApiOrder[] }>("/orders?per_page=100");
  return json.data;
}
