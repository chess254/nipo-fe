/* eslint-disable react/jsx-key -- doc tables embed JSX cells in row arrays */
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/components/store/app-store";
import { useToast } from "@/components/feedback/toast-provider";

/* ---------- small doc primitives ---------- */

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="font-display font-bold text-lg text-basalt dark:text-sand mb-3">
        {title}
      </h2>
      <div className="space-y-3 text-sm text-basalt/75 dark:text-sand/75 leading-relaxed">
        {children}
      </div>
    </section>
  );
}

function H3({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-display font-bold text-sm text-basalt dark:text-sand pt-2">
      {children}
    </h3>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return <p>{children}</p>;
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="font-mono text-[12px] bg-basalt/8 dark:bg-sand/10 px-1.5 py-0.5 rounded">
      {children}
    </code>
  );
}

function Pre({ children }: { children: string }) {
  return (
    <pre className="font-mono text-[12px] leading-relaxed bg-basalt text-sand-light dark:bg-basalt-surface dark:text-sand rounded-xl p-4 overflow-x-auto whitespace-pre">
      {children}
    </pre>
  );
}

function Table({
  head,
  rows,
}: {
  head: string[];
  rows: (string | React.ReactNode)[][];
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-basalt/10 dark:border-sand/15">
      <table className="w-full text-xs">
        <thead>
          <tr className="bg-basalt/5 dark:bg-sand/5 text-left">
            {head.map((h) => (
              <th
                key={h}
                className="px-3 py-2 font-mono font-bold uppercase tracking-wider text-[10px] text-basalt/60 dark:text-sand/60"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={i}
              className="border-t border-basalt/10 dark:border-sand/10 align-top"
            >
              {r.map((c, j) => (
                <td key={j} className="px-3 py-2">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-brass-gold/40 bg-brass-gold/10 dark:bg-brass-gold/5 px-4 py-3 text-xs">
      {children}
    </div>
  );
}

const NAV = [
  ["overview", "Overview"],
  ["setup", "Setup & install"],
  ["env", "Environment variables"],
  ["scheduler", "Scheduler & cron"],
  ["queue", "Queue worker"],
  ["mail-sms", "Mail, SMS & notifications"],
  ["payments", "Payment providers"],
  ["accounting", "Accounting & fees"],
  ["ledger-rules", "Ledger rules"],
  ["gate", "Gate check-in & bands"],
  ["documents", "Documents & PDFs"],
  ["security", "Security & roles"],
  ["api", "API map"],
  ["deploy", "Production checklist"],
] as const;

export function AdminDocs() {
  const router = useRouter();
  const { hydrated, user } = useAppStore();
  const { showToast } = useToast();

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace("/login?next=/admin/docs");
      return;
    }
    if (user.role !== "admin") {
      showToast("Admin access required");
      router.replace("/admin");
    }
  }, [hydrated, user, router, showToast]);

  if (!hydrated || user?.role !== "admin") {
    return (
      <section className="max-w-4xl mx-auto px-6 py-16 text-center">
        <p className="font-mono text-sm text-basalt/50 dark:text-sand/50">
          Admin access required…
        </p>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-coral-sunset">
          Admin only
        </span>
        <h1 className="font-display font-extrabold text-3xl text-basalt dark:text-sand mt-1">
          Platform documentation
        </h1>
        <p className="text-sm text-basalt/60 dark:text-sand/60 mt-2 max-w-2xl">
          Everything needed to install, configure, schedule, and operate the
          Nipo platform — backend API, accounting engine, documents, mail,
          and payments.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-10">
        {/* Side nav */}
        <nav className="hidden lg:block">
          <div className="sticky top-24 space-y-1">
            {NAV.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="block text-xs font-mono text-basalt/60 dark:text-sand/60 hover:text-teal-ocean dark:hover:text-brass-gold py-1"
              >
                {label}
              </a>
            ))}
          </div>
        </nav>

        <div className="space-y-12 min-w-0">
          <Section id="overview" title="1. Overview">
            <P>
              Nipo is an event-ticketing platform for East Africa. The stack:
            </P>
            <Table
              head={["Piece", "Tech", "Repo"]}
              rows={[
                ["API backend", "Laravel 13 · PHP 8.3+ · Sanctum tokens", "backend/nipo-be"],
                ["Frontend", "Next.js 16 (App Router, Turbopack)", "repo/nipo-fe"],
                ["Database", "SQLite (dev) / PostgreSQL (prod)", "—"],
                ["Auth", "Bearer tokens via /api/login", "—"],
                ["Accounting", "Double-entry ledger, per-event books", "—"],
                ["Documents", "HTML + PDF (dompdf), QR codes", "—"],
              ]}
            />
            <P>
              Money flow: fans pay via mobile money → the platform keeps a
              commission → hosts are owed the net → admins approve payouts.
              Every shilling is tracked in a balanced journal entry.
            </P>
          </Section>

          <Section id="setup" title="2. Setup & install">
            <H3>Backend</H3>
            <Pre>{`cd backend/nipo-be
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed   # seeds events + demo accounts
php artisan serve            # http://127.0.0.1:8000`}</Pre>
            <H3>Frontend</H3>
            <Pre>{`cd repo/nipo-fe
yarn install
# .env.local:
#   NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
yarn dev                    # http://localhost:3000`}</Pre>
            <H3>Demo accounts</H3>
            <Table
              head={["Role", "Email", "Password"]}
              rows={[
                ["Host", "host@nipo.demo", "password"],
                ["Admin (superadmin)", "admin@nipo.demo", "password"],
                ["Attendee", "fan@nipo.demo", "password"],
              ]}
            />
            <Note>
              Self-registration only allows attendee/host. Promote a user to
              admin via tinker:{" "}
              <Code>
                {"php artisan tinker --execute 'App\\Models\\User::where(\"email\",\"you@x.com\")->update([\"role\" => \"admin\"]);'"}
              </Code>
            </Note>
          </Section>

          <Section id="env" title="3. Environment variables">
            <H3>Core</H3>
            <Table
              head={["Var", "Purpose", "Default"]}
              rows={[
                [<Code>APP_URL</Code>, "API base URL for generated links", "http://localhost:8000"],
                [<Code>FRONTEND_URL</Code>, "Allowed CORS origin (Next.js app)", "http://localhost:3000"],
                [<Code>APP_ENV / APP_DEBUG</Code>, "production / false in prod", "local / true"],
              ]}
            />
            <H3>Infrastructure</H3>
            <Table
              head={["Var", "Dev", "Production"]}
              rows={[
                [<Code>DB_CONNECTION</Code>, "sqlite", "pgsql (recommended)"],
                [<Code>SESSION_DRIVER</Code>, "database", "database or redis"],
                [<Code>CACHE_STORE</Code>, "database", "redis"],
                [<Code>QUEUE_CONNECTION</Code>, "database", "redis"],
              ]}
            />
            <H3>Accounting (also editable in the UI below)</H3>
            <Table
              head={["Env var", "Meaning", "Default"]}
              rows={[
                [<Code>NIPO_COMMISSION_PERCENT</Code>, "Platform cut of each sale", "5"],
                [<Code>NIPO_PROCESSOR_FEE_PERCENT</Code>, "M-Pesa cost borne by platform", "1.5"],
                [<Code>NIPO_VAT_PERCENT</Code>, "VAT on commission → KRA", "16"],
                [<Code>NIPO_PAYOUT_HOLD_DAYS</Code>, "Days after event before payouts unlock", "7"],
                [<Code>NIPO_COMPANY_NAME / KRA_PIN / ADDRESS</Code>, "Seller details on fiscal docs", "—"],
                [<Code>ACCOUNTING_LOCKED_THROUGH</Code>, "Period lock date (YYYY-MM-DD)", "empty = open"],
              ]}
            />
            <Note>
              Values set via the admin UI (this dashboard → Accounting
              settings) are stored in the database and override these env vars.
              Env vars are the fallback for first deploy.
            </Note>
          </Section>

          <Section id="scheduler" title="4. Scheduler & cron">
            <P>
              Two scheduled commands run the order and payout lifecycle.
              Production needs a cron entry hitting the scheduler every
              minute:
            </P>
            <Pre>{`* * * * * cd /path/to/nipo-be && php artisan schedule:run >> /dev/null 2>&1`}</Pre>
            <Table
              head={["Command", "Cadence", "Purpose"]}
              rows={[
                [<Code>orders:expire-pending</Code>, "every 15 min", "Fails stale pending orders, freeing reserved ticket inventory"],
                [<Code>payouts:settle-due</Code>, "daily", "Auto-creates + pays + settles host payouts past the hold period"],
                [<Code>accounting:recognize-revenue</Code>, "daily", "Moves deferred commission 2400→4000 for ended events (accrual mode)"],
              ]}
            />
            <P>
              Inspect the schedule with <Code>php artisan schedule:list</Code>.
              Pending orders hold tickets for 15 minutes
              (<Code>Order::RESERVE_TTL_MINUTES</Code>) — without the scheduler,
              abandoned checkouts block inventory forever.
            </P>
          </Section>

          <Section id="queue" title="5. Queue worker">
            <P>
              Receipt and payout-status emails are queued mailables — they
              send after the DB transaction commits. Run a worker:
            </P>
            <Pre>{`php artisan queue:work --tries=3
# production: supervise it (systemd/supervisor)
# QUEUE_CONNECTION=redis recommended`}</Pre>
            <P>
              In dev, <Code>QUEUE_CONNECTION=database</Code> works with the
              same command. Tests fake mail with <Code>Mail::fake()</Code>.
            </P>
          </Section>

          <Section id="mail-sms" title="6. Mail, SMS & notifications">
            <H3>Email (implemented)</H3>
            <Table
              head={["Mailable", "Sent when", "To"]}
              rows={[
                ["OrderReceipt", "Order payment confirmed", "Buyer"],
                ["PayoutStatus", "Payout paid or rejected", "Host"],
              ]}
            />
            <P>
              Dev default <Code>MAIL_MAILER=log</Code> writes emails to{" "}
              <Code>storage/logs/laravel.log</Code>. Production SMTP:
            </P>
            <Pre>{`MAIL_MAILER=smtp
MAIL_HOST=...
MAIL_PORT=587
MAIL_USERNAME=...
MAIL_PASSWORD=...
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS="noreply@yourdomain.com"
MAIL_FROM_NAME="Nipo"`}</Pre>
            <H3>SMS (not yet integrated)</H3>
            <P>
              No SMS provider is wired today — notifications are email-only.
              To add SMS (Africa&apos;s Talking / Twilio for OTPs or
              payment alerts):
            </P>
            <Table
              head={["Step", "Where"]}
              rows={[
                ["Create SmsChannel + SmsSender contract", "app/Notifications/Channels"],
                ["Hook order receipt", "OrderService::confirmPayment() — next to OrderReceipt mail"],
                ["Hook payout alerts", "PayoutService::pay()/reject() — next to PayoutStatus mail"],
                ["Provider config", "env: SMS_PROVIDER, SMS_API_KEY, SMS_SENDER_ID, SMS_ENABLED=false"],
              ]}
            />
            <Note>
              Keep SMS behind <Code>SMS_ENABLED=false</Code> until the provider
              contract is settled — phone numbers are already collected on
              orders (<Code>orders.phone</Code>) and user profiles.
            </Note>
          </Section>

          <Section id="payments" title="7. Payment providers">
            <H3>M-Pesa (Daraja) — integrated</H3>
            <P>
              With <Code>MPESA_*</Code> env vars set, order placement fires a
              real STK push (<Code>App\Services\MpesaService</Code>). Safaricom
              POSTs the result to <Code>POST /api/webhooks/mpesa</Code> (public,
              keyed on <Code>CheckoutRequestID</Code>) which runs the same{" "}
              <Code>OrderService::confirmPayment()</Code> path — ledger, tickets
              and receipt email are identical to the dev flow.
            </P>
            <Table
              head={["Env var", "Purpose"]}
              rows={[
                ["MPESA_CONSUMER_KEY / SECRET", "Daraja app OAuth credentials"],
                ["MPESA_SHORTCODE", "Till/paybill receiving payments"],
                ["MPESA_PASSKEY", "Lipa Na M-Pesa passkey (sandbox or prod)"],
                ["MPESA_ENV", "sandbox | production"],
                ["MPESA_CALLBACK_URL", "Public HTTPS URL Safaricom calls back"],
              ]}
            />
            <H3>Fallback: simulated STK push</H3>
            <P>
              When <Code>MPESA_*</Code> are unset (or for Airtel Money), orders
              stay <Code>pending</Code> and{" "}
              <Code>POST /api/orders/{"{id}"}/confirm</Code> with{" "}
              <Code>{"{ outcome: 'success' | 'failure' }"}</Code> settles them —
              the dev stand-in for a provider callback.
            </P>
          </Section>

          <Section id="accounting" title="8. Accounting & fees">
            <P>
              Editable right here in the <Link href="/admin" className="underline">admin dashboard → Accounting settings</Link>{" "}
              (persisted in <Code>platform_settings</Code>, overriding env).
              Applies to <strong>new transactions only</strong> — posted
              journal entries are immutable by design.
            </P>
            <Table
              head={["Setting", "What it does"]}
              rows={[
                ["Commission %", "Platform cut of each sale; remainder owed to host"],
                ["Processor fee %", "Estimated M-Pesa cost borne by platform → account 5000"],
                ["VAT %", "Tax on commission → account 2300, remitted to KRA"],
                ["Payout hold days", "Days after last session before payouts unlock"],
                ["VAT treatment", "exclusive: VAT added on top of commission · inclusive: VAT backed out of it"],
                ["Revenue recognition", "cash: commission earned at sale · accrual: deferred to 2400 until event ends"],
                ["Company name / KRA PIN / address", "Seller block on receipts & invoices"],
                ["Period locked through", "Rejects journal entries dated on/before this date"],
              ]}
            />
            <H3>Example split — KES 10,000 ticket @ defaults</H3>
            <Pre>{`DR 1000 Collections          9,850   (gross − 1.5% fee)
DR 5000 Processing fees        150
   CR 1100 Host payable        9,500   (gross − 5% commission)
   CR 4000 Commission            420   (commission − 16% VAT)
   CR 2300 VAT Payable            80`}</Pre>
          </Section>

          <Section id="ledger-rules" title="9. Ledger rules (non-negotiable)">
            <Table
              head={["Rule", "Enforcement"]}
              rows={[
                ["Every entry balances", "debits = credits validated in LedgerService::post()"],
                ["No double-posting", "unique (reference, type) + pre-check inside transaction"],
                ["Immutability", "model guards block edits/deletes on posted entries & lines"],
                ["Corrections", "mirror-image reversing entries only (admin endpoint)"],
                ["Period lock", "entries dated ≤ locked_through are rejected (422)"],
                ["Currency safety", "reports group by currency — never sums mixed currencies"],
                ["Session tracking", "journal lines carry session_id for per-day reporting"],
              ]}
            />
            <P>
              Chart of accounts guide lives in{" "}
              <Code>app/Support/ChartOfAccounts.php</Code> — codes 1xxx assets,
              2xxx liabilities, 4xxx revenue, 5xxx expenses.
            </P>
          </Section>

          <Section id="gate" title="10. Gate check-in & wristbands">
            <P>
              Every paid order issues one <Code>Ticket</Code> per unit with a
              unique <Code>TKT-…</Code> QR — attendees see one pass per person
              on <Code>/tickets</Code>. Buyers can optionally name each
              attendee at checkout (<Code>attendee_names</Code> — all-or-nothing,
              must match quantity); names print on the gate display and attendee
              list. Hosts run the gate console at{" "}
              <Code>/my-events/{"{id}"}/gate</Code> and the attendee roster at{" "}
              <Code>/my-events/{"{id}"}/attendees</Code> (CSV export included).
            </P>
            <H3>Flow</H3>
            <Table
              head={["Step", "Endpoint", "Result"]}
              rows={[
                ["First entry", "POST /events/{id}/checkin {ticket_code}", "Admits + stamps first check-in"],
                ["Issue band", "POST /events/{id}/tickets/band {ticket_code, band_code}", "Binds pool band to ticket"],
                ["Re-entry", "POST /events/{id}/checkin/band {band_code}", "Admits on wristband — no ticket scan"],
                ["Kill band", "POST /events/{id}/bands/{band}/deactivate", "Lost/stolen band dies instantly"],
                ["Band pool", "POST /events/{id}/bands/generate {count, color?}", "Pre-printed unassigned codes"],
                ["Attendee list", "GET /events/{id}/attendees?format=csv", "Paid orders + check-in counts (host/admin)"],
              ]}
            />
            <H3>Rules</H3>
            <Table
              head={["Rule", "Behavior"]}
              rows={[
                ["Payment required", "Only paid orders yield valid tickets — unpaid/void reject"],
                ["Double-scan guard", "Same ticket within 60s → duplicate_scan reject; later scans = re-entry"],
                ["No checkout needed", "Active band IS the proof of entry — re-entry is allowed by design"],
                ["Fake bands", "Codes must exist in the pre-issued pool; one band binds one ticket, can't rebind"],
                ["Refunds", "Full refund voids tickets + voids their bands"],
                ["Audit", "Every scan logged in check_ins with scanned_by/device/gate/reject_reason"],
              ]}
            />
            <H3>Reports</H3>
            <P>
              <Code>GET /events/{"{id}"}/attendance</Code> — issued vs attended,
              unique attendees, scans, re-entries, per-session.{" "}
              <Code>GET /events/{"{id}"}/checkins</Code> — live gate feed.{" "}
              <Code>GET /events/{"{id}"}/attendees</Code> — every paid order&apos;s
              buyer/contact/tier/attendee names + attended count;{" "}
              <Code>?format=csv</Code> streams a spreadsheet.
            </P>
          </Section>

          <Section id="documents" title="11. Documents & PDFs">
            <Table
              head={["Document", "Endpoint", "Formats"]}
              rows={[
                ["Receipt / tax invoice + QR", "GET /api/orders/{id}/receipt", "HTML · ?format=pdf"],
                ["Credit note (refunds)", "GET /api/orders/{id}/credit-note", "HTML · ?format=pdf"],
                ["Settlement statement", "GET /api/events/{id}/statement?from=&to=", "HTML · ?format=pdf"],
                ["Trial balance CSV", "GET /api/admin/reports/trial-balance.csv", "CSV"],
              ]}
            />
            <P>
              PDFs use dompdf; the receipt QR encodes the invoice number
              (SVG, no GD extension needed). Set KRA PIN + company details
              in settings before issuing fiscal invoices.
            </P>
          </Section>

          <Section id="security" title="12. Security & roles">
            <Table
              head={["Role", "Can do"]}
              rows={[
                ["attendee", "Browse, buy tickets, view own orders/receipts"],
                ["host", "Create/manage own events, view own books, request payouts, record expenses, refund own orders"],
                ["admin", "Everything + platform reports, payout approval, chargebacks, manual & reversing journal entries, settings"],
              ]}
            />
            <P>
              Auth is Sanctum bearer tokens (<Code>POST /api/login</Code> →
              token). Registration rejects <Code>admin</Code> role. Password
              reset: <Code>POST /api/forgot-password</Code> emails a link to{" "}
              <Code>{"{FRONTEND_URL}"}/reset-password?token=…&email=…</Code>{" "}
              (always 200 — no account enumeration);{" "}
              <Code>POST /api/reset-password</Code> completes it and revokes all
              existing tokens. Event
              books are gated by owner-or-admin checks per request. Tokens
              should be short-lived in production and rotated on logout
              (logout deletes the token).
            </P>
          </Section>

          <Section id="api" title="13. API map">
            <Table
              head={["Area", "Endpoints"]}
              rows={[
                ["Auth", "POST /register · /login · /logout · GET /user · POST /forgot-password · /reset-password"],
                ["Events", "GET /events · /events/mine · POST /events · GET|PUT|DELETE /events/{id}"],
                ["Event books", "GET /events/{id}/accounts|ledger|reports/*|statement · POST /expenses · GET|POST /payouts"],
                ["Gate", "POST /events/{id}/checkin|checkin/band|tickets/band|bands/generate|bands/{b}/deactivate · GET /events/{id}/bands|attendance|checkins|attendees|tickets/{o}/list"],
                ["Payments", "POST /webhooks/mpesa (public) — Daraja callback; dev fallback POST /orders/{id}/confirm"],
                ["Orders", "GET|POST /orders · POST /orders/{id}/confirm|refund|chargeback · GET /orders/{id}/receipt|credit-note"],
                ["Payouts (admin)", "GET /payouts · POST /payouts/{id}/pay|settle|reject — pay→processing (in transit), settle→paid"],
                ["Admin", "GET /admin/reports/* (incl. by-currency, aged-payables, CSV) · POST /admin/journal-entries · POST .../reverse · GET|PUT /admin/settings"],
              ]}
            />
            <P>
              Auth: <Code>Authorization: Bearer &lt;token&gt;</Code>. Errors
              return <Code>{"{ message }"}</Code> with proper 403/404/422.
              Full details in <Code>backend/nipo-be/README.md</Code>.
            </P>
          </Section>

          <Section id="deploy" title="14. Production checklist">
            <Table
              head={["Area", "Required"]}
              rows={[
                ["App", "APP_ENV=production · APP_DEBUG=false · HTTPS"],
                ["Database", "PostgreSQL + php artisan migrate"],
                ["Cache/Queue/Session", "Redis + queue:work worker (supervisor)"],
                ["Cron", "* * * * * php artisan schedule:run"],
                ["Mail", "Real SMTP — receipts & payout alerts depend on it"],
                ["CORS", "FRONTEND_URL + SANCTUM_STATEFUL_DOMAINS = prod domain"],
                ["Accounting", "Set NIPO_* envs or configure in admin UI; set KRA PIN"],
                ["Payments", "MPESA_* credentials + public HTTPS MPESA_CALLBACK_URL"],
                ["Backups", "DB snapshots; journal entries are immutable — back up often"],
              ]}
            />
            <P>
              Quick verify after deploy:{" "}
              <Code>php artisan schedule:list</Code> shows both jobs,{" "}
              <Code>php artisan test</Code> is green (~75 tests), and a test
              order produces a journal entry + receipt email.
            </P>
          </Section>
        </div>
      </div>
    </section>
  );
}
