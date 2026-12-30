/* eslint-disable react-hooks/set-state-in-effect -- same data-load pattern as the other clients */
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/components/store/app-store";
import {
  fetchEventAccounts,
  fetchEventLedger,
  fetchEventPayouts,
  fetchIncomeStatement,
  openStatement,
  recordExpense,
  requestPayout,
  type EventAccounts,
  type IncomeStatement,
  type JournalEntry,
  type Payout,
} from "@/lib/api/accounting";
import { getEvent } from "@/lib/api/events";
import { formatCurrency, type EventItem } from "@/lib/events";
import { useToast } from "@/components/feedback/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const ACCOUNT_LABELS: Record<string, string> = {
  "1000": "Collections",
  "1100": "Host payable",
  "1200": "Funds held",
  "2000": "Owner equity",
  "2300": "VAT payable",
  "4000": "Commission",
  "4100": "Service fees",
  "5000": "Processing fees",
  "5100": "Refunds",
  "5200": "Expense recoveries",
};

const ENTRY_TYPES = [
  "sale",
  "refund",
  "chargeback",
  "payout",
  "expense",
  "adjustment",
  "reversal",
];

function money(currency: string, n: number) {
  return formatCurrency(currency, n);
}

export function EventAccountsClient({ eventId }: { eventId: number }) {
  const router = useRouter();
  const { hydrated, user } = useAppStore();
  const { showToast } = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [accounts, setAccounts] = useState<EventAccounts | null>(null);
  const [pnl, setPnl] = useState<IncomeStatement | null>(null);
  const [ledger, setLedger] = useState<JournalEntry[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);

  const [payoutAmount, setPayoutAmount] = useState("");
  const [payoutDestination, setPayoutDestination] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseDesc, setExpenseDesc] = useState("");
  const [stmtFrom, setStmtFrom] = useState("");
  const [stmtTo, setStmtTo] = useState("");
  const [ledgerType, setLedgerType] = useState("");
  const [ledgerSession, setLedgerSession] = useState("");
  const [busy, setBusy] = useState(false);

  const currency = accounts?.currency ?? event?.currency ?? "KES";

  const loadLedger = useCallback(async () => {
    const entries = await fetchEventLedger(eventId, {
      type: ledgerType || undefined,
      sessionId: ledgerSession ? Number(ledgerSession) : undefined,
    });
    setLedger(entries);
  }, [eventId, ledgerType, ledgerSession]);

  const load = useCallback(async () => {
    const [ev, acc, statement, pays] = await Promise.all([
      getEvent(eventId),
      fetchEventAccounts(eventId),
      fetchIncomeStatement(eventId),
      fetchEventPayouts(eventId),
    ]);
    setEvent(ev);
    setAccounts(acc);
    setPnl(statement);
    setPayouts(pays);
    await loadLedger();
  }, [eventId, loadLedger]);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace("/login?next=/my-events");
      return;
    }
    if (user.role !== "host" && user.role !== "admin") {
      showToast("Only hosts can view event accounts");
      router.replace("/#discover");
      return;
    }
    load()
      .catch((e) => showToast(e.message ?? "Could not load accounts"))
      .finally(() => setLoading(false));
  }, [hydrated, user, router, showToast, load]);

  // Re-fetch the ledger when type/session filters change.
  useEffect(() => {
    if (loading || !event) return;
    loadLedger().catch(() => {});
  }, [loading, event, loadLedger]);

  const submitPayout = async () => {
    const amount = Number(payoutAmount);
    if (!amount || amount <= 0) return showToast("Enter a payout amount");
    setBusy(true);
    try {
      await requestPayout(
        eventId,
        amount,
        undefined,
        payoutDestination.trim() || undefined,
      );
      showToast("Payout requested — awaiting approval");
      setPayoutAmount("");
      setPayoutDestination("");
      await load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Payout failed");
    } finally {
      setBusy(false);
    }
  };

  const submitExpense = async () => {
    const amount = Number(expenseAmount);
    if (!amount || amount <= 0 || !expenseDesc.trim()) {
      return showToast("Enter an amount and description");
    }
    setBusy(true);
    try {
      await recordExpense(eventId, amount, expenseDesc.trim());
      showToast("Expense recorded");
      setExpenseAmount("");
      setExpenseDesc("");
      await load();
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not record expense");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <section className="max-w-5xl mx-auto px-6 py-16 text-center">
        <p className="font-mono text-sm text-basalt/50 dark:text-sand/50">
          Loading accounts…
        </p>
      </section>
    );
  }

  if (!event || !accounts) {
    return (
      <section className="max-w-5xl mx-auto px-6 py-16 text-center">
        <p className="text-basalt/60 dark:text-sand/60">Event not found.</p>
        <Button
          variant="provider"
          size="pill-sm"
          className="mt-4 rounded-lg"
          nativeButton={false}
          render={<Link href="/my-events" />}
        >
          Back to My Events
        </Button>
      </section>
    );
  }

  const payable = accounts.host_payable;

  return (
    <section className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/my-events"
            className="text-xs font-mono text-basalt/50 dark:text-sand/50 hover:text-teal-ocean dark:hover:text-brass-gold"
          >
            ← My Events
          </Link>
          <h1 className="font-display font-extrabold text-2xl text-basalt dark:text-sand mt-1">
            {event.title}
          </h1>
          <p className="text-xs font-mono text-basalt/50 dark:text-sand/50 mt-1">
            {event.date} • {currency} books
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="date"
            value={stmtFrom}
            onChange={(e) => setStmtFrom(e.target.value)}
            className="rounded-lg border border-basalt/15 dark:border-sand/20 bg-white/60 dark:bg-basalt/60 px-3 py-1.5 text-xs"
            aria-label="Statement from date"
          />
          <input
            type="date"
            value={stmtTo}
            onChange={(e) => setStmtTo(e.target.value)}
            className="rounded-lg border border-basalt/15 dark:border-sand/20 bg-white/60 dark:bg-basalt/60 px-3 py-1.5 text-xs"
            aria-label="Statement to date"
          />
          <Button
            variant="provider"
            size="pill-sm"
            className="rounded-lg"
            onClick={() =>
              openStatement(eventId, "html", {
                from: stmtFrom || undefined,
                to: stmtTo || undefined,
              }).catch((e) => showToast(e.message))
            }
          >
            Print statement
          </Button>
          <Button
            variant="basalt"
            size="pill-sm"
            className="rounded-lg"
            onClick={() =>
              openStatement(eventId, "pdf", {
                from: stmtFrom || undefined,
                to: stmtTo || undefined,
              }).catch((e) => showToast(e.message))
            }
          >
            Download PDF
          </Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: "Gross sales", value: accounts.gross_sales ?? 0 },
          { label: "Refunded", value: accounts.refunded_amount ?? 0 },
          { label: "Host payable", value: payable, accent: true },
          { label: "Commission earned", value: pnl?.revenue_total ?? 0 },
          { label: "Expenses", value: pnl?.expense_total ?? 0 },
          { label: "Net", value: pnl?.net ?? 0 },
        ].map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-white/60 dark:bg-basalt/60 p-4"
          >
            <p className="text-[10px] font-mono uppercase tracking-wider text-basalt/50 dark:text-sand/50">
              {c.label}
            </p>
            <p
              className={`font-mono font-bold text-lg mt-1 ${
                c.accent ? "text-teal-ocean dark:text-brass-gold" : "text-basalt dark:text-sand"
              }`}
            >
              {money(currency, c.value)}
            </p>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-white/60 dark:bg-basalt/60 p-5 space-y-3">
          <h2 className="font-display font-bold text-sm text-basalt dark:text-sand">
            Request payout
          </h2>
          <p className="text-xs text-basalt/55 dark:text-sand/55">
            Available: {money(currency, Math.max(0, payable))}
          </p>
          <div className="flex gap-2">
            <Input
              type="number"
              min={1}
              value={payoutAmount}
              onChange={(e) => setPayoutAmount(e.target.value)}
              placeholder="Amount"
              className="flex-1"
            />
            <Button
              variant="coral"
              size="pill-sm"
              className="rounded-lg"
              disabled={busy}
              onClick={submitPayout}
            >
              Request
            </Button>
          </div>
          <Input
            value={payoutDestination}
            onChange={(e) => setPayoutDestination(e.target.value)}
            placeholder="Payout destination (M-Pesa till / phone)"
            className="text-xs"
          />
          {payouts.length > 0 && (
            <ul className="space-y-1.5 pt-2">
              {payouts.slice(0, 5).map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between text-xs font-mono"
                >
                  <span className="text-basalt/60 dark:text-sand/60">
                    #{p.id} • {p.created_at?.slice(0, 10)}
                    {p.destination ? ` • ${p.destination}` : ""}
                    {p.settle_after && p.status === "pending"
                      ? ` • settles ${p.settle_after.slice(0, 10)}`
                      : ""}
                  </span>
                  <span className="flex items-center gap-2">
                    <span>{money(p.currency, p.amount)}</span>
                    <Badge
                      variant={p.status === "paid" ? "default" : "outline"}
                      className="text-[10px]"
                    >
                      {p.status}
                    </Badge>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-white/60 dark:bg-basalt/60 p-5 space-y-3">
          <h2 className="font-display font-bold text-sm text-basalt dark:text-sand">
            Record expense
          </h2>
          <p className="text-xs text-basalt/55 dark:text-sand/55">
            Deducted from your payable balance.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              min={1}
              value={expenseAmount}
              onChange={(e) => setExpenseAmount(e.target.value)}
              placeholder="Amount"
            />
            <Input
              value={expenseDesc}
              onChange={(e) => setExpenseDesc(e.target.value)}
              placeholder="e.g. Venue deposit"
            />
          </div>
          <Button
            variant="provider"
            size="pill-sm"
            className="rounded-lg"
            disabled={busy}
            onClick={submitExpense}
          >
            Add expense
          </Button>
        </div>
      </div>

      {/* Income statement */}
      {pnl && (pnl.revenue.length > 0 || pnl.expenses.length > 0) && (
        <div className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-white/60 dark:bg-basalt/60 p-5">
          <h2 className="font-display font-bold text-sm text-basalt dark:text-sand mb-3">
            Income statement
          </h2>
          <table className="w-full text-sm">
            <tbody>
              {pnl.revenue.map((r) => (
                <tr key={r.code} className="border-b border-basalt/5 dark:border-sand/10">
                  <td className="py-2 text-basalt/70 dark:text-sand/70">{r.name}</td>
                  <td className="py-2 text-right font-mono text-teal-ocean dark:text-brass-gold">
                    {money(currency, r.balance)}
                  </td>
                </tr>
              ))}
              {pnl.expenses.map((r) => (
                <tr key={r.code} className="border-b border-basalt/5 dark:border-sand/10">
                  <td className="py-2 text-basalt/70 dark:text-sand/70">{r.name}</td>
                  <td className="py-2 text-right font-mono text-coral-sunset">
                    {money(currency, r.balance)}
                  </td>
                </tr>
              ))}
              <tr className="font-bold">
                <td className="py-2">Net</td>
                <td className="py-2 text-right font-mono">{money(currency, pnl.net)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* Ledger */}
      <div className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-white/60 dark:bg-basalt/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h2 className="font-display font-bold text-sm text-basalt dark:text-sand">
            Journal entries
          </h2>
          <div className="flex gap-2">
            <select
              value={ledgerType}
              onChange={(e) => setLedgerType(e.target.value)}
              className="rounded-lg border border-basalt/15 dark:border-sand/20 bg-white/60 dark:bg-basalt/60 px-2 py-1 text-xs"
              aria-label="Filter by entry type"
            >
              <option value="">All types</option>
              {ENTRY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            {(event.sessions?.length ?? 0) > 0 && (
              <select
                value={ledgerSession}
                onChange={(e) => setLedgerSession(e.target.value)}
                className="rounded-lg border border-basalt/15 dark:border-sand/20 bg-white/60 dark:bg-basalt/60 px-2 py-1 text-xs"
                aria-label="Filter by session"
              >
                <option value="">All sessions</option>
                {event.sessions!.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label ?? s.date ?? `Session ${s.id}`}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
        {ledger.length === 0 ? (
          <p className="text-xs text-basalt/50 dark:text-sand/50">
            No entries yet — they appear when orders are paid.
          </p>
        ) : (
          <div className="space-y-3">
            {ledger.map((e) => (
              <details
                key={e.id}
                className="rounded-xl border border-basalt/10 dark:border-sand/15 bg-white/50 dark:bg-basalt/50 p-4"
              >
                <summary className="flex items-center justify-between cursor-pointer list-none">
                  <div>
                    <span className="font-mono text-xs font-bold text-basalt dark:text-sand">
                      {e.entry_number}
                    </span>
                    <Badge variant="outline" className="ml-2 text-[10px]">
                      {e.type}
                    </Badge>
                    <span className="ml-3 text-xs text-basalt/60 dark:text-sand/60">
                      {e.entry_date} • {e.memo}
                    </span>
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    {e.status}
                  </Badge>
                </summary>
                <table className="w-full mt-3 text-xs">
                  <tbody>
                    {e.lines.map((l) => (
                      <tr key={l.id} className="border-t border-basalt/5 dark:border-sand/10">
                        <td className="py-1.5 font-mono text-basalt/60 dark:text-sand/60">
                          {l.account_code} {ACCOUNT_LABELS[l.account_code ?? ""] ?? l.account_name}
                        </td>
                        <td className="py-1.5 text-right font-mono">
                          {l.debit > 0 ? `Dr ${money(l.currency, l.debit)}` : ""}
                          {l.credit > 0 ? `Cr ${money(l.currency, l.credit)}` : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
