"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/components/store/app-store";
import {
  fetchAllPayouts,
  fetchPlatformIncomeStatement,
  fetchPlatformTrialBalance,
  payPayout,
  rejectPayout,
  type AccountRow,
  type IncomeStatement,
  type Payout,
} from "@/lib/api/accounting";
import { formatCurrency } from "@/lib/events";
import { useToast } from "@/components/feedback/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const TYPE_ORDER = ["asset", "liability", "equity", "revenue", "expense"];

function money(currency: string, n: number) {
  return formatCurrency(currency, n);
}

export function AdminDashboard() {
  const router = useRouter();
  const { hydrated, user } = useAppStore();
  const { showToast } = useToast();

  const [pnl, setPnl] = useState<IncomeStatement | null>(null);
  const [trialBalance, setTrialBalance] = useState<AccountRow[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [tab, setTab] = useState<"pending" | "all">("pending");
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<number | null>(null);

  const load = useCallback(async (status: "pending" | "all") => {
    const [statement, tb, pays] = await Promise.all([
      fetchPlatformIncomeStatement(),
      fetchPlatformTrialBalance(),
      fetchAllPayouts(status === "pending" ? "pending" : undefined),
    ]);
    setPnl(statement);
    setTrialBalance(tb.data);
    setPayouts(pays);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace("/login?next=/admin");
      return;
    }
    if (user.role !== "admin") {
      showToast("Admin access required");
      router.replace("/#discover");
      return;
    }
    load(tab)
      .catch((e) => showToast(e.message ?? "Could not load admin data"))
      .finally(() => setLoading(false));
  }, [hydrated, user, router, showToast, load, tab]);

  const act = async (id: number, fn: () => Promise<unknown>, msg: string) => {
    setActing(id);
    try {
      await fn();
      showToast(msg);
      await load(tab);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Action failed");
    } finally {
      setActing(null);
    }
  };

  if (loading) {
    return (
      <section className="max-w-6xl mx-auto px-6 py-16 text-center">
        <p className="font-mono text-sm text-basalt/50 dark:text-sand/50">
          Loading admin…
        </p>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div>
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-coral-sunset">
          Platform admin
        </span>
        <h1 className="font-display font-extrabold text-2xl text-basalt dark:text-sand mt-1">
          Accounts &amp; payouts
        </h1>
      </div>

      {/* Platform P&L */}
      {pnl && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Revenue", value: pnl.revenue_total },
            { label: "Expenses", value: pnl.expense_total },
            { label: "Net income", value: pnl.net, accent: true },
          ].map((c) => (
            <div
              key={c.label}
              className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-white/60 dark:bg-basalt/60 p-4"
            >
              <p className="text-[10px] font-mono uppercase tracking-wider text-basalt/50 dark:text-sand/50">
                {c.label}
              </p>
              <p className="font-mono font-bold text-lg mt-1 text-basalt dark:text-sand">
                {money("KES", c.value)}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Payout queue */}
      <div className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-white/60 dark:bg-basalt/60 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-sm text-basalt dark:text-sand">
            Payout requests
          </h2>
          <div className="flex gap-1">
            {(["pending", "all"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-colors ${
                  tab === t
                    ? "bg-teal-ocean text-sand-light dark:bg-brass-gold dark:text-basalt"
                    : "text-basalt/50 dark:text-sand/50 hover:bg-basalt/5 dark:hover:bg-sand/5"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        {payouts.length === 0 ? (
          <p className="text-xs text-basalt/50 dark:text-sand/50">
            No {tab === "pending" ? "pending " : ""}payout requests.
          </p>
        ) : (
          <div className="space-y-2">
            {payouts.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-basalt/10 dark:border-sand/15 bg-white/50 dark:bg-basalt/50 px-4 py-3"
              >
                <div className="text-sm">
                  <span className="font-mono font-bold text-basalt dark:text-sand">
                    #{p.id}
                  </span>
                  <span className="ml-2 text-basalt/70 dark:text-sand/70">
                    {p.event?.title ?? `Event ${p.event_id}`}
                  </span>
                  <span className="ml-2 text-xs text-basalt/50 dark:text-sand/50">
                    {p.requested_by} • {p.created_at?.slice(0, 10)}
                  </span>
                  {p.note && (
                    <span className="block text-xs text-basalt/50 dark:text-sand/50 mt-0.5">
                      {p.note}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-basalt dark:text-brass-gold">
                    {money(p.currency, p.amount)}
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {p.status}
                  </Badge>
                  {p.status === "pending" && (
                    <>
                      <Button
                        variant="coral"
                        size="pill-sm"
                        className="rounded-lg"
                        disabled={acting === p.id}
                        onClick={() =>
                          act(p.id, () => payPayout(p.id), "Payout marked paid")
                        }
                      >
                        Pay
                      </Button>
                      <Button
                        variant="provider"
                        size="pill-sm"
                        className="rounded-lg text-coral-sunset"
                        disabled={acting === p.id}
                        onClick={() =>
                          act(p.id, () => rejectPayout(p.id), "Payout rejected")
                        }
                      >
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Trial balance */}
      <div className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-white/60 dark:bg-basalt/60 p-5">
        <h2 className="font-display font-bold text-sm text-basalt dark:text-sand mb-3">
          Trial balance
        </h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[10px] font-mono uppercase tracking-wider text-basalt/50 dark:text-sand/50 border-b border-basalt/10 dark:border-sand/15">
              <th className="py-2">Code</th>
              <th>Account</th>
              <th>Type</th>
              <th className="text-right">Debit</th>
              <th className="text-right">Credit</th>
              <th className="text-right">Balance</th>
            </tr>
          </thead>
          <tbody>
            {TYPE_ORDER.map((type) =>
              trialBalance
                .filter((r) => r.type === type)
                .map((r) => (
                  <tr
                    key={r.code}
                    className="border-b border-basalt/5 dark:border-sand/10"
                  >
                    <td className="py-2 font-mono text-xs text-basalt/50 dark:text-sand/50">
                      {r.code}
                    </td>
                    <td className="text-basalt dark:text-sand">{r.name}</td>
                    <td className="text-xs text-basalt/50 dark:text-sand/50">{type}</td>
                    <td className="text-right font-mono">
                      {r.debit_total ? money("KES", r.debit_total) : "—"}
                    </td>
                    <td className="text-right font-mono">
                      {r.credit_total ? money("KES", r.credit_total) : "—"}
                    </td>
                    <td className="text-right font-mono font-bold">
                      {money("KES", r.balance)}
                    </td>
                  </tr>
                )),
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-basalt/40 dark:text-sand/40">
        Per-event books live under{" "}
        <Link href="/my-events" className="underline">
          My Events → Books
        </Link>{" "}
        for hosts. Manual journal entries are available via{" "}
        <code className="font-mono">POST /api/admin/journal-entries</code>.
      </p>
    </section>
  );
}
