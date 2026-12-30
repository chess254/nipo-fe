// 127.0.0.1 is used because `php artisan serve` binds IPv4 loopback only —
// `localhost` can resolve to ::1 first and fail in some browsers.
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api";

const TOKEN_KEY = "nipo-auth-token";
const USER_KEY = "nipo-auth-user";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getAuthUser<T>(): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function setAuth(user: unknown, token: string) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function apiFetch<T>(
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

  const json = (await res.json().catch(() => null)) as {
    message?: string;
  } | null;
  if (res.status === 401 && token) {
    // Stale/expired token — clear it so the UI drops back to logged-out
    clearAuth();
  }
  if (!res.ok) {
    throw new ApiError(
      res.status,
      json?.message ?? `Request failed (${res.status})`,
    );
  }
  return json as T;
}

/** Laravel JsonResource wraps single resources in `data`. */
export function unwrap<T>(json: T | { data: T }): T {
  return json && typeof json === "object" && "data" in json
    ? (json as { data: T }).data
    : (json as T);
}
