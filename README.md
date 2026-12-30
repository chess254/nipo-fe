# Nipo — Frontend

Next.js 16 (App Router, Turbopack) customer-facing app for the Nipo
event-ticketing platform. Talks to the Laravel API in
`backend/nipo-be`.

> **Note:** this is not the Next.js version you may know — check
> `node_modules/next/dist/docs/` for breaking-change guidance before
> writing framework code (see `AGENTS.md`).

## Requirements

- Node 20+ and Yarn (or npm/pnpm)
- The backend API running (`backend/nipo-be`, default `http://127.0.0.1:8000`)

## Setup

```bash
yarn install
cp .env.example .env.local    # if present, else create it
```

`.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
```

Run both servers:

```bash
# terminal 1 — backend
cd ../backend/nipo-be && php artisan serve

# terminal 2 — frontend
yarn dev                      # http://localhost:3000
```

## Demo accounts

| Role     | Email          | Password |
|----------|----------------|----------|
| Host     | host@nipo.demo | password |
| Admin    | admin@nipo.demo| password |
| Attendee | fan@nipo.demo  | password |

## Key areas

| Route | Who | What |
|-------|-----|------|
| `/` `/#discover` | everyone | Event catalog, filters |
| `/events/[id]` | everyone | Event detail + checkout |
| `/login` `/register` | guests | Auth (attendee/host only) |
| `/tickets` | signed-in | Ticket passes, receipts, credit notes |
| `/my-events` | host/admin | Host's events + sales aggregates |
| `/my-events/[id]/accounts` | host/admin | Per-event books: ledger, payouts, expenses, statement PDF |
| `/my-events/[id]/gate` | host/admin | Gate console: ticket/band scans, wristband pool, attendance |
| `/admin` | admin only | Platform P&L, payout queue, aged payables, trial balance, settings, manual journal entries |
| `/admin/docs` | admin only | Platform setup & operations documentation |

## API layer

`src/lib/api/` wraps every backend call:

- `client.ts` — `apiFetch` (bearer token from localStorage), `unwrap`
- `events.ts`, `orders.ts`, `accounting.ts`, `checkin.ts`, `auth.ts`, `types.ts`

Authenticated documents (receipt/statement PDFs, credit notes) can't
use `<a href>` (no Authorization header) — use
`downloadDocument()` / `openDocument()` in `accounting.ts`, which fetch
with the token and open a blob URL.

## Accounting settings (admin)

`/admin` → "Accounting settings" edits commission %, processor fee %,
VAT %, payout hold days, company/KRA details, and the period lock —
backed by `GET|PUT /api/admin/settings` (DB overrides; env vars are
the fallback). Changes apply to new transactions only.

## Commands

```bash
yarn dev          # dev server (Turbopack)
yarn build        # production build
yarn tsc --noEmit # typecheck
yarn lint         # eslint
```

## Deployment

- Frontend → Vercel (or any Node host): set `NEXT_PUBLIC_API_URL` to
  the production API origin.
- Backend must allow the frontend origin via `FRONTEND_URL` +
  `SANCTUM_STATEFUL_DOMAINS` (see backend README).
