"use client";

import { useState } from "react";
import Link from "next/link";
import { forgotPassword } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { useToast } from "@/components/feedback/toast-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const inputClass =
  "h-auto border border-basalt/15 dark:border-sand/20 bg-white/70 dark:bg-basalt/80 rounded-xl px-4 py-3 font-medium text-sm text-basalt dark:text-sand focus-visible:ring-0 focus-visible:border-teal-ocean dark:focus-visible:border-brass-gold w-full";

export function ForgotPasswordForm() {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-sand-light dark:bg-basalt-surface rounded-2xl border border-basalt/10 dark:border-sand/15 shadow-lg overflow-hidden">
        <div className="bg-basalt dark:bg-black/40 text-sand-light px-6 py-4">
          <span className="font-mono text-xs uppercase tracking-wider text-brass-gold font-bold">
            Reset your password
          </span>
        </div>

        {sent ? (
          <div className="p-6 text-center space-y-4">
            <p className="text-sm text-basalt/70 dark:text-sand/70 leading-relaxed">
              If an account exists for <strong>{email}</strong>, a reset link is
              on its way. Check your inbox — the link expires in 60 minutes.
            </p>
            <Link href="/login">
              <Button variant="provider" size="provider" className="w-full rounded-xl">
                Back to sign in
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <p className="text-sm text-basalt/70 dark:text-sand/70">
              Enter the email on your account and we&apos;ll send you a reset
              link.
            </p>
            <label className="block">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-basalt/60 dark:text-sand/60 block mb-1.5">
                Email
              </span>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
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
              {busy ? "Sending…" : "Send reset link"}
            </Button>
            <p className="text-center text-xs font-mono text-basalt/50 dark:text-sand/50">
              Remembered it?{" "}
              <Link href="/login" className="text-teal-ocean dark:text-brass-gold hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
