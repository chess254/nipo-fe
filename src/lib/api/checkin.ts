import { API_URL, apiFetch, getAuthToken } from "./client";

export type GateTicket = {
  id: number;
  ticket_code: string;
  attendee_name?: string | null;
  status: string;
  session: string | null;
  qr: string;
};

export type ScanResult = {
  id: number;
  result: "admitted" | "rejected" | string;
  reject_reason: string | null;
  via: "ticket" | "band" | string;
  attendee: string | null;
  tier: string | null;
  ticket_code: string | null;
  band_code: string | null;
  band_color: string | null;
  gate: string | null;
  device: string | null;
  scanned_at: string | null;
};

export type Band = {
  id: number;
  code: string;
  color: string | null;
  status: "unassigned" | "active" | "deactivated" | "void" | string;
  session_id: number | null;
  ticket_code: string | null;
  issued_at: string | null;
  deactivated_at: string | null;
};

export type Attendance = {
  tickets_issued: number;
  tickets_valid: number;
  tickets_void: number;
  unique_attendees: number;
  total_scans: number;
  admitted_scans: number;
  rejected_scans: number;
  re_entries: number;
  by_session: {
    session_id: number | null;
    issued: number;
    voided: number;
    attended: number;
  }[];
};

export type CheckInFeedItem = ScanResult & {
  attendee: string | null;
};

function eventPath(eventId: number, suffix: string): string {
  return `/events/${eventId}/${suffix}`;
}

/** Scans a ticket QR at the gate. */
export async function scanTicket(
  eventId: number,
  ticketCode: string,
  meta?: { device?: string; gate?: string },
): Promise<ScanResult> {
  const json = await apiFetch<{ check_in: ScanResult }>(
    eventPath(eventId, "checkin"),
    {
      method: "POST",
      body: JSON.stringify({ ticket_code: ticketCode, ...meta }),
    },
  );
  return json.check_in;
}

/** Scans a wristband — the re-entry path. */
export async function scanBand(
  eventId: number,
  bandCode: string,
  meta?: { device?: string; gate?: string },
): Promise<ScanResult> {
  const json = await apiFetch<{ check_in: ScanResult }>(
    eventPath(eventId, "checkin/band"),
    {
      method: "POST",
      body: JSON.stringify({ band_code: bandCode, ...meta }),
    },
  );
  return json.check_in;
}

/** Binds a band code to a ticket after first admission. */
export async function bindBand(
  eventId: number,
  ticketCode: string,
  bandCode: string,
): Promise<Band> {
  const json = await apiFetch<{ band: Band }>(
    eventPath(eventId, "tickets/band"),
    {
      method: "POST",
      body: JSON.stringify({ ticket_code: ticketCode, band_code: bandCode }),
    },
  );
  return json.band;
}

/** Generates a batch of unassigned band codes for printing. */
export async function generateBands(
  eventId: number,
  count: number,
  color?: string,
): Promise<number> {
  const json = await apiFetch<{ created: number }>(
    eventPath(eventId, "bands/generate"),
    {
      method: "POST",
      body: JSON.stringify({ count, ...(color ? { color } : {}) }),
    },
  );
  return json.created;
}

export async function fetchBands(
  eventId: number,
  status?: string,
): Promise<Band[]> {
  const json = await apiFetch<{ data: Band[] }>(
    eventPath(eventId, `bands${status ? `?status=${status}` : ""}`),
  );
  return json.data;
}

export async function deactivateBand(
  eventId: number,
  bandId: number,
): Promise<Band> {
  const json = await apiFetch<{ band: Band }>(
    eventPath(eventId, `bands/${bandId}/deactivate`),
    { method: "POST" },
  );
  return json.band;
}

export async function fetchAttendance(eventId: number): Promise<Attendance> {
  const json = await apiFetch<{ attendance: Attendance }>(
    eventPath(eventId, "attendance"),
  );
  return json.attendance;
}

export async function fetchCheckIns(eventId: number): Promise<CheckInFeedItem[]> {
  const json = await apiFetch<{ data: CheckInFeedItem[] }>(
    eventPath(eventId, "checkins"),
  );
  return json.data;
}

export type AttendeeRow = {
  order_code: string;
  invoice_number: string | null;
  buyer: string | null;
  email: string | null;
  phone: string | null;
  tier: string | null;
  session: string | null;
  quantity: number;
  attendee_names: string;
  total: number;
  currency: string;
  paid_at: string | null;
  attended: number;
};

/** Host attendee list — every paid order with per-ticket check-in counts. */
export async function fetchAttendees(eventId: number): Promise<AttendeeRow[]> {
  const json = await apiFetch<{ data: AttendeeRow[] }>(
    eventPath(eventId, "attendees"),
  );
  return json.data;
}

/** Downloads the attendee list as CSV (auth via bearer token). */
export async function downloadAttendeesCsv(eventId: number): Promise<void> {
  const token = getAuthToken();
  const res = await fetch(
    `${API_URL}${eventPath(eventId, "attendees")}?format=csv`,
    {
      headers: {
        Accept: "text/csv",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    },
  );
  if (!res.ok) throw new Error(`CSV download failed (${res.status})`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `attendees-${eventId}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Attendee's own tickets with per-ticket QR payloads. */
export async function fetchOrderTickets(
  eventId: number,
  orderId: number,
): Promise<GateTicket[]> {
  const json = await apiFetch<{ data: GateTicket[] }>(
    eventPath(eventId, `tickets/${orderId}/list`),
  );
  return json.data;
}
