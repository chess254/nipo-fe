"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { login, register } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { useAppStore } from "@/components/store/app-store";
import { useToast } from "@/components/feedback/toast-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const inputClass =
  "h-auto border border-basalt/15 dark:border-sand/20 bg-white/70 dark:bg-basalt/80 rounded-xl px-4 py-3 font-medium text-sm text-basalt dark:text-sand focus-visible:ring-0 focus-visible:border-teal-ocean dark:focus-visible:border-brass-gold w-full";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-xs font-mono font-bold uppercase tracking-wider text-basalt/60 dark:text-sand/60 block mb-1.5">
        {label}
      </span>
      {children}
    </label>
  );
}

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { setUser } = useAppStore();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [venueName, setVenueName] = useState("");
  const [role, setRole] = useState<"attendee" | "host">("attendee");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const next = searchParams.get("next");
  const redirectTo = next?.startsWith("/") ? next : "/#discover";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user =
        mode === "login"
          ? await login(email, password)
          : await register({
              name,
              email,
              phone: phone || undefined,
              password,
              password_confirmation: confirm,
              role,
              venue_name: role === "host" ? venueName || undefined : undefined,
            });
      setUser(user);
      showToast(
        mode === "login" ? `Karibu, ${user.name.split(" ")[0]}!` : "Account created — welcome to Nipo!",
      );
      router.push(redirectTo);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 shadow-lg overflow-hidden">
        <div className="bg-basalt dark:bg-black/40 text-sand-light px-6 py-4 flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-wider text-brass-gold font-bold">
            {mode === "login" ? "Welcome Back" : "Join Nipo"}
          </span>
          <div className="flex rounded-full overflow-hidden border border-sand/20">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-wider transition-colors ${
                  mode === m
                    ? "bg-brass-gold text-basalt"
                    : "text-sand/70 hover:text-sand-light"
                }`}
              >
                {m === "login" ? "Sign in" : "Sign up"}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {mode === "register" && (
            <>
              <Field label="Full name">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Amani Otieno"
                  required
                  className={inputClass}
                />
              </Field>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Phone (M-Pesa)">
                  <Input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+254 7XX XXX XXX"
                    className={inputClass}
                  />
                </Field>
                <Field label="I am a">
                  <div className="grid grid-cols-2 gap-2">
                    {(["attendee", "host"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`rounded-xl border-2 px-3 py-3 text-xs font-mono font-bold uppercase tracking-wider transition-all ${
                          role === r
                            ? "border-teal-ocean bg-teal-ocean/10 dark:bg-teal-ocean/25 text-basalt dark:text-sand"
                            : "border-basalt/10 dark:border-sand/15 text-basalt/60 dark:text-sand/60 hover:border-basalt/25"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
              {role === "host" && (
                <Field label="Venue / promoter name">
                  <Input
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                    placeholder="e.g. The Sundowner Deck"
                    required
                    className={inputClass}
                  />
                </Field>
              )}
            </>
          )}

          <Field label="Email">
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className={inputClass}
            />
          </Field>
          <Field label="Password">
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="8+ characters"
              required
              minLength={8}
              className={inputClass}
            />
          </Field>
          {mode === "register" && (
            <Field label="Confirm password">
              <Input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repeat password"
                required
                minLength={8}
                className={inputClass}
              />
            </Field>
          )}

          {mode === "login" && (
            <p className="text-right text-xs font-mono">
              <Link
                href="/forgot-password"
                className="text-teal-ocean dark:text-brass-gold hover:underline"
              >
                Forgot password?
              </Link>
            </p>
          )}

          <Button
            type="submit"
            variant="coral"
            size="pill-lg"
            className="w-full rounded-xl shadow-md"
            disabled={busy}
          >
            {busy
              ? "One moment…"
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </Button>
        </form>
      </div>

      <p className="mt-4 text-center text-xs font-mono text-basalt/50 dark:text-sand/50">
        Demo accounts — host@nipo.demo / fan@nipo.demo (password: password)
      </p>
    </div>
  );
}

export function LoginForm() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md h-[480px] rounded-2xl bg-sand-light dark:bg-basalt-surface border border-basalt/10 dark:border-sand/15 animate-pulse" />
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}
