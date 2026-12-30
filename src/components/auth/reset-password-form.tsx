/* eslint-disable react-hooks/set-state-in-effect -- token/email are read from the URL post-mount */
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { resetPassword } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { useToast } from "@/components/feedback/toast-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const inputClass =
  "h-auto border border-basalt/15 dark:border-sand/20 bg-white/70 dark:bg-basalt/80 rounded-xl px-4 py-3 font-medium text-sm text-basalt dark:text-sand focus-visible:ring-0 focus-visible:border-teal-ocean dark:focus-visible:border-brass-gold w-full";

function ResetPasswordFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setEmail(searchParams.get("email") ?? "");
    setToken(searchParams.get("token") ?? "");
  }, [searchParams]);

  const missing = !token || !email;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      showToast("Passwords don't match");
      return;
    }
    setBusy(true);
    try {
      await resetPassword(email, token, password, confirm);
      showToast("Password updated — sign in with your new password");
      router.push("/login");
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Reset failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 shadow-lg overflow-hidden">
        <div className="bg-basalt dark:bg-black/40 text-sand-light px-6 py-4">
          <span className="font-mono text-xs uppercase tracking-wider text-brass-gold font-bold">
            Choose a new password
          </span>
        </div>

        {missing ? (
          <div className="p-6 text-center space-y-4">
            <p className="text-sm text-basalt/70 dark:text-sand/70 leading-relaxed">
              This reset link is invalid or incomplete. Request a fresh one.
            </p>
            <Link href="/forgot-password">
              <Button variant="provider" size="provider" className="w-full rounded-xl">
                Request a new link
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <p className="text-xs font-mono text-basalt/50 dark:text-sand/50 truncate">
              Resetting for {email}
            </p>
            <label className="block">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-basalt/60 dark:text-sand/60 block mb-1.5">
                New password
              </span>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="8+ characters"
                required
                minLength={8}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-basalt/60 dark:text-sand/60 block mb-1.5">
                Confirm password
              </span>
              <Input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repeat password"
                required
                minLength={8}
                className={inputClass}
              />
            </label>
            <Button
              type="submit"
              variant="coral"
              size="pill-lg"
              className="w-full rounded-xl shadow-md"
              disabled={busy}
            >
              {busy ? "Updating…" : "Update password"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

export function ResetPasswordForm() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md h-[380px] rounded-2xl bg-sand-light dark:bg-basalt-surface border border-basalt/10 dark:border-sand/15 animate-pulse" />
      }
    >
      <ResetPasswordFormInner />
    </Suspense>
  );
}
