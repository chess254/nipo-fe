import { apiFetch, API_URL, getAuthToken, unwrap } from "./client";

export type AccountRow = {
  code: string;
  name: string;
  type: "asset" | "liability" | "equity" | "revenue" | "expense" | string;
  debit_total?: number;
  credit_total?: number;
  debit?: number;
  credit?: number;
  balance: number;
  currency?: string | null;
};

export type EventAccounts = {
  data: AccountRow[];
  currency: string;
  host_payable: number;
  gross_sales: number;
  refunded_amount: number;
  net_sales: number;
};

export type JournalLine = {
  id: number;
  account_code: string | null;
  account_name: string | null;
  debit: number;
  credit: number;
  currency: string;
  session_id: number | null;
  memo: string | null;
};

export type JournalEntry = {
  id: number;
  entry_number: string;
  event_id: number | null;
  entry_date: string | null;
  memo: string;
  type: string;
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
  destination: string | null;
  settle_after: string | null;
  journal_entry_id: number | null;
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

export type TrialBalanceByCurrency = Record<string, AccountRow[]>;
export type IncomeStatementByCurrency = Record<string, IncomeStatement>;

export type AgedPayables = {
  pending_payouts: {
    totals: Record<string, Record<string, number>>;
    items: Record<string, {
      id: number;
      event: string | null;
      host: string | null;
      amount: number;
      currency: string;
      age_days: number;
    }[]>;
  };
  unpaid_event_balances: {
    event_id: number;
    event: string;
    currency: string;
    payable: number;
    days_since_event: number;
  }[];
  generated_at: string;
};

type Paged<T> = { data: T[] };

export async function fetchEventAccounts(eventId: number): Promise<EventAccounts> {
  return apiFetch<EventAccounts>(`/events/${eventId}/accounts`);
}

export async function fetchEventLedger(
  eventId: number,
  filters?: { type?: string; sessionId?: number; from?: string; to?: string },
): Promise<JournalEntry[]> {
  const params = new URLSearchParams({ per_page: "50" });
  if (filters?.type) params.set("type", filters.type);
  if (filters?.sessionId) params.set("session_id", String(filters.sessionId));
  if (filters?.from) params.set("from", filters.from);
  if (filters?.to) params.set("to", filters.to);
  const json = await apiFetch<Paged<JournalEntry>>(`/events/${eventId}/ledger?${params}`);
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
  destination?: string,
): Promise<Payout> {
  const json = await apiFetch<{ data: Payout }>(`/events/${eventId}/payouts`, {
    method: "POST",
    body: JSON.stringify({ amount, note, destination }),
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

export function openStatement(
  eventId: number,
  format: "html" | "pdf",
  range?: { from?: string; to?: string },
) {
  const params = new URLSearchParams();
  if (format === "pdf") params.set("format", "pdf");
  if (range?.from) params.set("from", range.from);
  if (range?.to) params.set("to", range.to);
  const qs = params.toString();
  const path = `/events/${eventId}/statement${qs ? `?${qs}` : ""}`;
  if (format === "pdf") {
    return downloadDocument(path, `statement-${eventId}.pdf`);
  }
  return openDocument(path);
}

export function openReceipt(orderId: number) {
  return openDocument(`/orders/${orderId}/receipt`);
}

export function openCreditNote(orderId: number, format: "html" | "pdf" = "html") {
  const path = `/orders/${orderId}/credit-note${format === "pdf" ? "?format=pdf" : ""}`;
  if (format === "pdf") {
    return downloadDocument(path, `credit-note-${orderId}.pdf`);
  }
  return openDocument(path);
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

/* ---------------- Admin ---------------- */

export async function fetchPlatformTrialBalance(
  eventId?: number,
): Promise<{ data: AccountRow[] }> {
  const q = eventId ? `?event_id=${eventId}` : "";
  return apiFetch(`/admin/reports/trial-balance${q}`);
}

export async function fetchPlatformTrialBalanceByCurrency(
  eventId?: number,
): Promise<{ data: TrialBalanceByCurrency }> {
  const q = eventId ? `?event_id=${eventId}` : "";
  return apiFetch(`/admin/reports/trial-balance/by-currency${q}`);
}

export async function fetchPlatformIncomeStatement(
  eventId?: number,
): Promise<IncomeStatement> {
  const q = eventId ? `?event_id=${eventId}` : "";
  return apiFetch(`/admin/reports/income-statement${q}`);
}

export async function fetchPlatformIncomeStatementByCurrency(
  eventId?: number,
): Promise<{ data: IncomeStatementByCurrency }> {
  const q = eventId ? `?event_id=${eventId}` : "";
  return apiFetch(`/admin/reports/income-statement/by-currency${q}`);
}

export async function fetchAgedPayables(): Promise<AgedPayables> {
  return apiFetch<AgedPayables>(`/admin/reports/aged-payables`);
}

export function downloadTrialBalanceCsv() {
  return downloadDocument(`/admin/reports/trial-balance.csv`, "trial-balance.csv");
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

/** Confirms an approved (processing) payout actually settled. */
export async function settlePayout(id: number): Promise<Payout> {
  const json = await apiFetch<{ data: Payout }>(`/payouts/${id}/settle`, {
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

export type JournalEntryLineInput = {
  account_code: string;
  side: "debit" | "credit";
  amount: number;
  memo?: string;
};

export async function postJournalEntry(payload: {
  event_id?: number | null;
  entry_date?: string;
  memo: string;
  currency?: string;
  lines: JournalEntryLineInput[];
}): Promise<JournalEntry> {
  const json = await apiFetch<{ data: JournalEntry }>(`/admin/journal-entries`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return unwrap(json);
}

export async function reverseJournalEntry(
  id: number,
  reason?: string,
): Promise<JournalEntry> {
  const json = await apiFetch<{ data: JournalEntry }>(
    `/admin/journal-entries/${id}/reverse`,
    { method: "POST", body: JSON.stringify({ reason }) },
  );
  return unwrap(json);
}

export type PlatformSetting = {
  key: string;
  param: string;
  label: string;
  description: string;
  type: "number" | "integer" | "string" | "date" | "select" | string;
  options?: string[];
  min?: number | null;
  max?: number | null;
  value: string | number | null;
};

export async function fetchAdminSettings(): Promise<PlatformSetting[]> {
  const res = await apiFetch<{ data: PlatformSetting[] }>(`/admin/settings`);
  return res.data;
}

export async function updateAdminSettings(
  values: Record<string, string | number | null>,
): Promise<PlatformSetting[]> {
  const res = await apiFetch<{ data: PlatformSetting[] }>(`/admin/settings`, {
    method: "PUT",
    body: JSON.stringify(values),
  });
  return res.data;
}

export async function fetchChartOfAccounts(): Promise<AccountRow[]> {
  // Derive the chart from an existing trial balance — every account
  // appears once it has activity; for the entry form we also accept
  // the codes directly since the backend validates them anyway.
  const res = await fetchPlatformTrialBalance();
  return res.data;
}
