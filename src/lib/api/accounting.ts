import { apiFetch, API_URL, getAuthToken, unwrap } from "./client";

export type AccountRow = {
  code: string;
  name: string;
  type: "asset" | "liability" | "equity" | "revenue" | "expense" | string;
  debit_total?: number;
  credit_total?: number;
  balance: number;
};

export type EventAccounts = {
  data: AccountRow[];
  currency: string;
  host_payable: number;
};

export type JournalLine = {
  id: number;
  account_code: string | null;
  account_name: string | null;
  debit: number;
  credit: number;
  currency: string;
  memo: string | null;
};

export type JournalEntry = {
  id: number;
  entry_number: string;
  event_id: number | null;
  entry_date: string | null;
  memo: string;
  status: "posted" | "void" | string;
  posted_by: string | null;
  lines: JournalLine[];
  created_at: string | null;
};

export type Payout = {
  id: number;
  event_id: number;
  event?: { id: number; title: string };
  amount: number;
  currency: string;
  status: "pending" | "paid" | "rejected" | string;
  note: string | null;
  paid_at: string | null;
  requested_by: string | null;
  created_at: string | null;
};

export type IncomeStatement = {
  revenue: AccountRow[];
  expenses: AccountRow[];
  revenue_total: number;
  expense_total: number;
  net: number;
};

type Paged<T> = { data: T[] };

export async function fetchEventAccounts(eventId: number): Promise<EventAccounts> {
  return apiFetch<EventAccounts>(`/events/${eventId}/accounts`);
}

export async function fetchEventLedger(eventId: number): Promise<JournalEntry[]> {
  const json = await apiFetch<Paged<JournalEntry>>(`/events/${eventId}/ledger?per_page=50`);
  return json.data;
}

export async function fetchIncomeStatement(eventId: number): Promise<IncomeStatement> {
  return apiFetch<IncomeStatement>(`/events/${eventId}/reports/income-statement`);
}

export async function fetchEventPayouts(eventId: number): Promise<Payout[]> {
  const json = await apiFetch<Paged<Payout>>(`/events/${eventId}/payouts`);
  return json.data;
}

export async function requestPayout(
  eventId: number,
  amount: number,
  note?: string,
): Promise<Payout> {
  const json = await apiFetch<{ data: Payout }>(`/events/${eventId}/payouts`, {
    method: "POST",
    body: JSON.stringify({ amount, note }),
  });
  return unwrap(json);
}

export async function recordExpense(
  eventId: number,
  amount: number,
  description: string,
): Promise<JournalEntry> {
  const json = await apiFetch<{ data: JournalEntry }>(`/events/${eventId}/expenses`, {
    method: "POST",
    body: JSON.stringify({ amount, description }),
  });
  return unwrap(json);
}

/**
 * Downloads an authenticated API document (HTML receipt/statement or
 * PDF) by fetching it with the bearer token and opening a blob URL —
 * plain <a href> can't attach Authorization headers.
 */
export async function downloadDocument(path: string, filename: string) {
  const token = getAuthToken();
  const res = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "*/*" },
  });
  if (!res.ok) throw new Error(`Document request failed (${res.status})`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Opens an authenticated HTML API document in a new tab. */
export async function openDocument(path: string) {
  const token = getAuthToken();
  const res = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Document request failed (${res.status})`);
  const html = await res.text();
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function openStatement(eventId: number, format: "html" | "pdf") {
  const path = `/events/${eventId}/statement${format === "pdf" ? "?format=pdf" : ""}`;
  if (format === "pdf") {
    return downloadDocument(path, `statement-${eventId}.pdf`);
  }
  return openDocument(path);
}

export function openReceipt(orderId: number) {
  return openDocument(`/orders/${orderId}/receipt`);
}

/* ---------------- Admin ---------------- */

export async function fetchPlatformTrialBalance(
  eventId?: number,
): Promise<{ data: AccountRow[] }> {
  const q = eventId ? `?event_id=${eventId}` : "";
  return apiFetch(`/admin/reports/trial-balance${q}`);
}

export async function fetchPlatformIncomeStatement(
  eventId?: number,
): Promise<IncomeStatement> {
  const q = eventId ? `?event_id=${eventId}` : "";
  return apiFetch(`/admin/reports/income-statement${q}`);
}

export async function fetchAllPayouts(status?: string): Promise<Payout[]> {
  const q = status ? `?status=${status}` : "";
  const json = await apiFetch<Paged<Payout>>(`/payouts${q}`);
  return json.data;
}

export async function payPayout(id: number): Promise<Payout> {
  const json = await apiFetch<{ data: Payout }>(`/payouts/${id}/pay`, {
    method: "POST",
  });
  return unwrap(json);
}

export async function rejectPayout(id: number, note?: string): Promise<Payout> {
  const json = await apiFetch<{ data: Payout }>(`/payouts/${id}/reject`, {
    method: "POST",
    body: JSON.stringify({ note }),
  });
  return unwrap(json);
}
