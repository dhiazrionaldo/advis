# ADVIS — Deposit Advice OCR & Analytics

Finance teams receive time-deposit advice slips from many banks as PDFs or scans. ADVIS reads them with OCR and AI, extracts the fields (bank, account, amount, rate, term, maturity date), stores them as clean data, and shows a dashboard of the deposit portfolio. That ends the manual retyping into spreadsheets.

<!-- ![ADVIS dashboard](docs/screenshot.png) -->

## Features

- **Upload** deposit advice documents (`/upload`)
- **OCR + AI extraction** through an n8n workflow: intake → OCR → field extraction → validation → database
- **Dashboard** of totals, maturities and per-bank breakdown (`/dashboard`)
- **Reports table** with sorting and filtering (TanStack Table)
- **Auth** (sign-up, login, session) with each user's data scoped to them

## Architecture

```
Upload ─► Next.js API ─► n8n webhook ─► OCR ─► AI extraction ─► validation ─► Supabase
                                                                                  │
                         Dashboard / Reports ◄── /api/deposits/* ◄────────────────┘
```

Design notes are in [`docs/`](docs/): Blueprint, API Reference, Implementation Phase 1 and UI Design System.

## Tech stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · Supabase (Auth + Postgres) · n8n · Zod · TanStack Table

## Getting started

```bash
git clone https://github.com/dhiazrionaldo/advis.git
cd advis
npm install
cp .env.example .env.local
npm run dev
```

Set up the database by following [SETUP.md](SETUP.md).

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase client |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only admin access |

## API

| Route | Purpose |
|---|---|
| `POST /api/auth/signup` · `login` · `logout` · `GET me` | Auth |
| `POST /api/deposits/upload` | Send a document to the extraction pipeline |
| `GET /api/deposits/list` | Extracted deposits |
| `GET /api/deposits/dashboard` | Aggregated metrics |

## Roadmap

- [ ] AI-written insights on the portfolio (maturity alerts, rate comparison)
- [ ] Excel export

## Author

Built by **Dhiaz Rionaldo**, [RTECH INDO](https://www.rtechindo.com).
