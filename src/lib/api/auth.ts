import { apiFetch, clearAuth, setAuth, unwrap } from "./client";
import type { ApiUser, AuthResponse, RegisterPayload } from "./types";

export async function login(
  email: string,
  password: string,
): Promise<ApiUser> {
  const json = await apiFetch<AuthResponse>("/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setAuth(json.user, json.token);
  return json.user;
}

export async function register(
  payload: RegisterPayload,
): Promise<ApiUser> {
  const json = await apiFetch<AuthResponse>("/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  setAuth(json.user, json.token);
  return json.user;
}

export async function forgotPassword(email: string): Promise<string> {
  const json = await apiFetch<{ message: string }>("/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
  return json.message;
}

export async function resetPassword(
  email: string,
  token: string,
  password: string,
  passwordConfirmation: string,
): Promise<void> {
  await apiFetch("/reset-password", {
    method: "POST",
    body: JSON.stringify({
      email,
      token,
      password,
      password_confirmation: passwordConfirmation,
    }),
  });
}

export async function fetchMe(): Promise<ApiUser | null> {
  try {
    return unwrap(await apiFetch<ApiUser | { data: ApiUser }>("/user"));
  } catch {
    return null;
  }
}

export async function logout(): Promise<void> {
  try {
    await apiFetch("/logout", { method: "POST" });
  } finally {
    clearAuth();
  }
}
