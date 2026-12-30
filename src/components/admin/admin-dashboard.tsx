/* eslint-disable react-hooks/set-state-in-effect -- same data-load pattern as the other clients */
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/components/store/app-store";
import {
  fetchAgedPayables,
  fetchAllPayouts,
  fetchPlatformIncomeStatementByCurrency,
  fetchPlatformTrialBalanceByCurrency,
  payPayout,
  settlePayout,
  postJournalEntry,
  rejectPayout,
  downloadTrialBalanceCsv,
  fetchAdminSettings,
  updateAdminSettings,
  type PlatformSetting,
  type AccountRow,
  type AgedPayables,
  type IncomeStatement,
  type JournalEntryLineInput,
  type Payout,
  type TrialBalanceByCurrency,
} from "@/lib/api/accounting";
import { formatCurrency } from "@/lib/events";
import { useToast } from "@/components/feedback/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const TYPE_ORDER = ["asset", "liability", "equity", "revenue", "expense"];
const BUCKET_LABELS: Record<string, string> = {
  current: "0–7 days",
  "1_30": "8–30 days",
  "31_60": "31–60 days",
  "60_plus": "60+ days",
};

function money(currency: string, n: number) {
  return formatCurrency(currency, n);
}

function TrialBalanceTable({ rows, currency }: { rows: AccountRow[]; currency?: string }) {
  const cur = currency ?? rows[0]?.currency ?? "KES";
  return (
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
          rows
            .filter((r) => r.type === type)
            .map((r) => (
              <tr key={r.code} className="border-b border-basalt/5 dark:border-sand/10">
                <td className="py-2 font-mono text-xs text-basalt/50 dark:text-sand/50">
                  {r.code}
                </td>
                <td className="text-basalt dark:text-sand">{r.name}</td>
                <td className="text-xs text-basalt/50 dark:text-sand/50">{type}</td>
                <td className="text-right font-mono">
                  {r.debit_total ? money(cur, r.debit_total) : "—"}
                </td>
                <td className="text-right font-mono">
                  {r.credit_total ? money(cur, r.credit_total) : "—"}
                </td>
                <td className="text-right font-mono font-bold">
                  {money(cur, r.balance)}
                </td>
              </tr>
            )),
        )}
      </tbody>
    </table>
  );
}

function IncomeCards({ pnl, currency }: { pnl: IncomeStatement; currency: string }) {
  return (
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
            {money(currency, c.value)}
          </p>
        </div>
      ))}
    </div>
  );
}

const KNOWN_ACCOUNTS = [
  "1000", "1100", "1200", "2000", "2300", "3000",
  "4000", "4100", "5000", "5100", "5200",
];

export function AdminDashboard() {
  const router = useRouter();
  const { hydrated, user } = useAppStore();
  const { showToast } = useToast();

  const [tbByCurrency, setTbByCurrency] = useState<TrialBalanceByCurrency>({});
  const [pnlByCurrency, setPnlByCurrency] = useState<Record<string, IncomeStatement>>({});
  const [aged, setAged] = useState<AgedPayables | null>(null);
  const [settings, setSettings] = useState<PlatformSetting[]>([]);
  const [settingsDraft, setSettingsDraft] = useState<Record<string, string>>({});
  const [settingsBusy, setSettingsBusy] = useState(false);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [tab, setTab] = useState<"pending" | "all">("pending");
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<number | null>(null);

  // Manual journal entry form
  const [jeOpen, setJeOpen] = useState(false);
  const [jeMemo, setJeMemo] = useState("");
  const [jeDate, setJeDate] = useState("");
  const [jeCurrency, setJeCurrency] = useState("KES");
  const [jeLines, setJeLines] = useState<JournalEntryLineInput[]>([
    { account_code: "", side: "debit", amount: 0 },
    { account_code: "", side: "credit", amount: 0 },
  ]);

  const load = useCallback(async (status: "pending" | "all") => {
    const [tb, pnl, pays, agedPayables, adminSettings] = await Promise.all([
      fetchPlatformTrialBalanceByCurrency(),
      fetchPlatformIncomeStatementByCurrency(),
      fetchAllPayouts(status === "pending" ? "pending" : undefined),
      fetchAgedPayables(),
      fetchAdminSettings(),
    ]);
    setTbByCurrency(tb.data);
    setPnlByCurrency(pnl.data);
    setPayouts(pays);
    setAged(agedPayables);
    setSettings(adminSettings);
    setSettingsDraft(
      Object.fromEntries(
        adminSettings.map((s) => [s.param, s.value == null ? "" : String(s.value)]),
      ),
    );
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

  const saveSettings = async () => {
    setSettingsBusy(true);
    try {
      const updated = await updateAdminSettings(settingsDraft);
      setSettings(updated);
      showToast("Settings saved — applies to new transactions");
      await load(tab);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not save settings");
    } finally {
      setSettingsBusy(false);
    }
  };

  const submitJournalEntry = async () => {
    if (!jeMemo.trim()) return showToast("Memo is required");
    const lines = jeLines.filter((l) => l.account_code && l.amount > 0);
    if (lines.length < 2) return showToast("Need at least two lines");
    const debits = lines.filter((l) => l.side === "debit").reduce((s, l) => s + l.amount, 0);
    const credits = lines.filter((l) => l.side === "credit").reduce((s, l) => s + l.amount, 0);
    if (Math.abs(debits - credits) > 0.005) {
      return showToast(`Unbalanced: debits ${debits} vs credits ${credits}`);
    }
    try {
      await postJournalEntry({
        memo: jeMemo.trim(),
        entry_date: jeDate || undefined,
        currency: jeCurrency || undefined,
        lines,
      });
      showToast("Journal entry posted");
      setJeOpen(false);
      setJeMemo("");
      setJeLines([
        { account_code: "", side: "debit", amount: 0 },
        { account_code: "", side: "credit", amount: 0 },
      ]);
      await load(tab);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Could not post entry");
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

  const currencies = Object.keys(tbByCurrency).sort();

  return (
    <section className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-coral-sunset">
            Platform admin
          </span>
          <h1 className="font-display font-extrabold text-2xl text-basalt dark:text-sand mt-1">
            Accounts &amp; payouts
          </h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="provider"
            size="pill-sm"
            className="rounded-lg"
            nativeButton={false}
            render={<Link href="/admin/docs" />}
          >
            Docs
          </Button>
          <Button
            variant="provider"
            size="pill-sm"
            className="rounded-lg"
            onClick={() =>
              downloadTrialBalanceCsv().catch((e) => showToast(e.message))
            }
          >
            Export CSV
          </Button>
          <Button
            variant="basalt"
            size="pill-sm"
            className="rounded-lg"
            onClick={() => setJeOpen((v) => !v)}
          >
            {jeOpen ? "Close entry form" : "Manual journal entry"}
          </Button>
        </div>
      </div>

      {/* Platform P&L — per currency */}
      {currencies.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-display font-bold text-sm text-basalt dark:text-sand">
            Profit &amp; loss
          </h2>
          {currencies.map((cur) =>
            pnlByCurrency[cur] ? (
              <div key={cur} className="space-y-2">
                <p className="font-mono text-xs font-bold text-basalt/60 dark:text-sand/60">
                  {cur}
                </p>
                <IncomeCards pnl={pnlByCurrency[cur]} currency={cur} />
              </div>
            ) : null,
          )}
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
                  {p.destination && (
                    <span className="block text-xs text-basalt/60 dark:text-sand/60 mt-0.5">
                      → {p.destination}
                    </span>
                  )}
                  {p.settle_after && p.status === "pending" && (
                    <span className="block text-[10px] font-mono text-amber-600 mt-0.5">
                      hold until {p.settle_after.slice(0, 10)}
                    </span>
                  )}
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
                          act(p.id, () => payPayout(p.id), "Payout approved — in transit")
                        }
                      >
                        Approve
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
                  {p.status === "processing" && (
                    <Button
                      variant="coral"
                      size="pill-sm"
                      className="rounded-lg"
                      disabled={acting === p.id}
                      onClick={() =>
                        act(p.id, () => settlePayout(p.id), "Payout settled")
                      }
                    >
                      Settle
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Aged payables */}
      {aged && (
        <div className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-white/60 dark:bg-basalt/60 p-5">
          <h2 className="font-display font-bold text-sm text-basalt dark:text-sand mb-3">
            Aged payables
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            {Object.entries(BUCKET_LABELS).map(([key, label]) => {
              const byCurrency = aged.pending_payouts.totals[key] ?? {};
              return (
                <div
                  key={key}
                  className="rounded-xl border border-basalt/10 dark:border-sand/15 p-3"
                >
                  <p className="text-[10px] font-mono uppercase tracking-wider text-basalt/50 dark:text-sand/50">
                    {label}
                  </p>
                  {Object.keys(byCurrency).length === 0 ? (
                    <p className="font-mono font-bold text-sm mt-1 text-basalt/40 dark:text-sand/40">
                      —
                    </p>
                  ) : (
                    Object.entries(byCurrency).map(([cur, total]) => (
                      <p key={cur} className="font-mono font-bold text-sm mt-1">
                        {money(cur, total)}
                      </p>
                    ))
                  )}
                </div>
              );
            })}
          </div>
          {aged.unpaid_event_balances.length > 0 && (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[10px] font-mono uppercase tracking-wider text-basalt/50 dark:text-sand/50 border-b border-basalt/10 dark:border-sand/15">
                  <th className="py-2">Event</th>
                  <th>Days since event</th>
                  <th className="text-right">Payable</th>
                </tr>
              </thead>
              <tbody>
                {aged.unpaid_event_balances.slice(0, 10).map((e) => (
                  <tr key={e.event_id} className="border-b border-basalt/5 dark:border-sand/10">
                    <td className="py-2 text-basalt dark:text-sand">{e.event}</td>
                    <td className="text-xs text-basalt/50 dark:text-sand/50">
                      {e.days_since_event}
                    </td>
                    <td className="text-right font-mono font-bold">
                      {money(e.currency, e.payable)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Accounting settings */}
      {settings.length > 0 && (
        <div className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-white/60 dark:bg-basalt/60 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display font-bold text-sm text-basalt dark:text-sand">
                Accounting settings
              </h2>
              <p className="text-[11px] text-basalt/50 dark:text-sand/50 mt-0.5">
                Applies to new transactions — posted ledger entries never change.
              </p>
            </div>
            <Button
              variant="coral"
              size="pill-sm"
              className="rounded-lg"
              disabled={settingsBusy}
              onClick={saveSettings}
            >
              {settingsBusy ? "Saving…" : "Save settings"}
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {settings.map((s) => (
              <label key={s.param} className="block space-y-1">
                <span className="text-xs font-bold text-basalt dark:text-sand">
                  {s.label}
                </span>
                {s.type === "select" && s.options ? (
                  <select
                    value={settingsDraft[s.param] ?? String(s.value ?? "")}
                    onChange={(e) =>
                      setSettingsDraft((d) => ({ ...d, [s.param]: e.target.value }))
                    }
                    className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm dark:bg-input/30"
                  >
                    {s.options.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    type={s.type === "date" ? "date" : s.type === "number" || s.type === "integer" ? "number" : "text"}
                    step={s.type === "number" ? "0.01" : undefined}
                    min={s.min ?? undefined}
                    max={s.max ?? undefined}
                    value={settingsDraft[s.param] ?? ""}
                    onChange={(e) =>
                      setSettingsDraft((d) => ({ ...d, [s.param]: e.target.value }))
                    }
                  />
                )}
                <span className="block text-[11px] text-basalt/50 dark:text-sand/50 leading-snug">
                  {s.description}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Manual journal entry */}
      {jeOpen && (
        <div className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-white/60 dark:bg-basalt/60 p-5 space-y-3">
          <h2 className="font-display font-bold text-sm text-basalt dark:text-sand">
            New journal entry
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <Input
              value={jeMemo}
              onChange={(e) => setJeMemo(e.target.value)}
              placeholder="Memo *"
              className="lg:col-span-2"
            />
            <Input
              type="date"
              value={jeDate}
              onChange={(e) => setJeDate(e.target.value)}
              aria-label="Entry date"
            />
            <Input
              value={jeCurrency}
              onChange={(e) => setJeCurrency(e.target.value.toUpperCase())}
              placeholder="Currency"
              maxLength={3}
            />
          </div>
          {jeLines.map((line, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-center">
              <select
                value={line.account_code}
                onChange={(e) =>
                  setJeLines((ls) =>
                    ls.map((l, j) => (j === i ? { ...l, account_code: e.target.value } : l)),
                  )
                }
                className="col-span-5 rounded-lg border border-basalt/15 dark:border-sand/20 bg-white/60 dark:bg-basalt/60 px-2 py-1.5 text-xs"
              >
                <option value="">Account…</option>
                {KNOWN_ACCOUNTS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={line.side}
                onChange={(e) =>
                  setJeLines((ls) =>
                    ls.map((l, j) =>
                      j === i ? { ...l, side: e.target.value as "debit" | "credit" } : l,
                    ),
                  )
                }
                className="col-span-2 rounded-lg border border-basalt/15 dark:border-sand/20 bg-white/60 dark:bg-basalt/60 px-2 py-1.5 text-xs"
              >
                <option value="debit">Debit</option>
                <option value="credit">Credit</option>
              </select>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={line.amount || ""}
                onChange={(e) =>
                  setJeLines((ls) =>
                    ls.map((l, j) =>
                      j === i ? { ...l, amount: Number(e.target.value) } : l,
                    ),
                  )
                }
                placeholder="Amount"
                className="col-span-4"
              />
              <button
                type="button"
                onClick={() => setJeLines((ls) => ls.filter((_, j) => j !== i))}
                className="col-span-1 text-xs text-coral-sunset"
                aria-label="Remove line"
              >
                ✕
              </button>
            </div>
          ))}
          <div className="flex gap-2">
            <Button
              variant="provider"
              size="pill-sm"
              className="rounded-lg"
              onClick={() =>
                setJeLines((ls) => [...ls, { account_code: "", side: "debit", amount: 0 }])
              }
            >
              + Line
            </Button>
            <Button
              variant="coral"
              size="pill-sm"
              className="rounded-lg"
              onClick={submitJournalEntry}
            >
              Post entry
            </Button>
          </div>
          <p className="text-[10px] text-basalt/40 dark:text-sand/40 font-mono">
            Debits must equal credits. Corrections to posted entries should use a
            reversing entry, not an edit.
          </p>
        </div>
      )}

      {/* Trial balance — per currency */}
      {currencies.length === 0 ? (
        <div className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-white/60 dark:bg-basalt/60 p-5">
          <p className="text-xs text-basalt/50 dark:text-sand/50">
            No ledger activity yet.
          </p>
        </div>
      ) : (
        currencies.map((cur) => (
          <div
            key={cur}
            className="rounded-2xl border border-basalt/10 dark:border-sand/15 bg-white/60 dark:bg-basalt/60 p-5"
          >
            <h2 className="font-display font-bold text-sm text-basalt dark:text-sand mb-1">
              Trial balance — {cur}
            </h2>
            <TrialBalanceTable rows={tbByCurrency[cur] ?? []} currency={cur} />
          </div>
        ))
      )}

      <p className="text-xs text-basalt/40 dark:text-sand/40">
        Per-event books live under{" "}
        <Link href="/my-events" className="underline">
          My Events → Books
        </Link>{" "}
        for hosts. Posted journal entries are immutable — use a reversing entry
        to correct mistakes.
      </p>
    </section>
  );
}
