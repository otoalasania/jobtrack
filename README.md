<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
  <img src="docs/logo-light.svg" alt="JobTrack" height="48">
</picture>

<p><strong>Your job search, finally organized.</strong><br>
Track every application in a table or on a board, never miss a follow-up,<br>
and bring the spreadsheet you already have.</p>

<p>
  <a href="https://jobtrack-tau-rouge.vercel.app"><strong>Live demo →</strong></a>
  &nbsp;·&nbsp;
  <a href="https://jobtrack-tau-rouge.vercel.app">Try it without signing up</a>
  &nbsp;·&nbsp;
  <a href="docs/API.md">REST API</a>
</p>

[![CI](https://github.com/otoalasania/jobtrack/actions/workflows/ci.yml/badge.svg)](https://github.com/otoalasania/jobtrack/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-black.svg)](LICENSE)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Postgres](https://img.shields.io/badge/Postgres-Neon-00e599?logo=postgresql&logoColor=white)
[![Vercel](https://img.shields.io/badge/deployed_on-Vercel-black?logo=vercel)](https://jobtrack-tau-rouge.vercel.app)

<img src="docs/demo.gif" alt="A walk through JobTrack: the dashboard, searching the table, dragging a card on the board and adding a note" width="800">

</div>

> **Built with AI.** An experiment in AI-driven development: I directed the work with
> [Claude Code](https://claude.com/claude-code), acting as product owner and tech lead
> (planning, reviewing every change, design feedback, testing), and the AI wrote the code.
> More about the process on [my portfolio](https://www.otoalasania.com/work/jobtrack).

## Features

**Track**
- A fast, sortable table and a drag and drop board, over the same data
- A status history for every job, with notes on each step (who you talked to, how it went)
- Follow-up dates, highlighted when they're close, in your own time zone
- Search across company, role, location, source and notes
- Select rows to change their status, delete them or export them as CSV

**Bring your data**
- Import CSV, Excel or a paste from Google Sheets; AI cleans every row, links included
- Paste a job posting and the form fills itself in (Gemini)

**Understand**
- A dashboard with your weekly pace, a funnel from applied to offer, and what's coming up

**Everything else**
- One-click demo account with sample data, no sign-up needed
- Email and password accounts, password reset, change password, delete account
- Download all your data as CSV or JSON
- Light and dark themes, and a layout that works on phones
- A REST API, see [docs/API.md](docs/API.md)

## Screenshots

| Dashboard | Board, dark theme |
| --- | --- |
| <img src="docs/dashboard.png" alt="Dashboard with weekly applications, upcoming follow-ups and status charts"> | <img src="docs/board-dark.png" alt="Board with a column for each status, in the dark theme"> |

## Design

A retro look: hard borders, hard shadows, grape and lime, and one font, [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono).
Every status has its own color, and it's the same on the board, in the table, in the charts and in the logo.
All colors live in one place, `src/app/globals.css`.

## How it works

```mermaid
flowchart LR
  B[Browser] -->|pages| RSC[Server Components]
  B -->|forms, drag and drop| SA[Server Actions]
  B -->|JSON| API[REST API]
  RSC & SA & API --> AUTH[Better Auth session]
  AUTH --> DATA[Data layer<br/>every query scoped to the user]
  DATA --> DB[(Neon Postgres<br/>Drizzle ORM)]
  SA -->|import, autofill| AI[Gemini via AI SDK]
```

- **Pages are Server Components.** They read the session and query the database directly; only the interactive parts are client components.
- **Every write is a Server Action** that checks the session and validates its input with Zod on the server, whatever the client sent.
- **Every query filters by the signed-in user**, in one data layer (`src/lib/data`), so no screen can leak another user's rows.
- **Status changes are recorded** in a `status_history` table in the same transaction, which powers the timeline and the funnel.
- **AI calls and demo accounts are rate limited** with a counter in Postgres, since serverless functions share no memory.

## Tech stack

| | |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Actions), React 19, TypeScript |
| UI | [Tailwind CSS 4](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com) on Base UI |
| Data | [Neon](https://neon.tech) Postgres, [Drizzle ORM](https://orm.drizzle.team) |
| Auth | [Better Auth](https://better-auth.com) |
| Validation | [Zod](https://zod.dev), React Hook Form |
| AI | [Vercel AI SDK](https://ai-sdk.dev) with Gemini |
| Email | [Resend](https://resend.com) |
| Tests | [Vitest](https://vitest.dev), [Playwright](https://playwright.dev), GitHub Actions |

## Getting started

You need Node 20+, [pnpm](https://pnpm.io) and a free [Neon](https://neon.tech) database.

```bash
git clone https://github.com/otoalasania/jobtrack.git
cd jobtrack
pnpm install
cp .env.example .env.local   # then fill in the values below
pnpm db:migrate
pnpm dev
```

Open http://localhost:3000 and click **Try the demo**, or create an account.

| Variable | Needed | What it's for |
| --- | --- | --- |
| `DATABASE_URL` | yes | Neon connection string |
| `BETTER_AUTH_SECRET` | yes | Random string that signs sessions (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | yes | Where the app runs, e.g. `http://localhost:3000` |
| `GOOGLE_GENERATIVE_AI_API_KEY` | no | AI import cleaning and autofill. Without it, everything else works |
| `AI_DAILY_LIMIT` | no | Most AI requests per day for the whole app, retries included. Default 200, `0` turns AI off |
| `RESEND_API_KEY` | no | Password reset emails. Without it, the link is printed in the terminal |
| `EMAIL_FROM` | no | Sender address once you have your own domain |

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Type check (run `pnpm exec next typegen` first on a fresh clone) |
| `pnpm test` | Unit tests |
| `pnpm test:e2e` | Browser tests against a running `pnpm dev` (uses your Chrome) |
| `pnpm db:generate` | Create a migration from the schema |
| `pnpm db:migrate` | Apply migrations |
| `pnpm db:studio` | Browse the database in Drizzle Studio |

## Project structure

```
src/
├── app/            routes: landing, (auth), (app) dashboard/applications/settings, api
├── actions/        Server Actions: every write goes through here
├── components/     shared UI (shadcn/ui in components/ui)
├── db/             Drizzle schema
└── lib/
    ├── data/       database queries, all scoped to a user
    ├── import/     CSV / Excel / paste parsing
    ├── ai/         Gemini prompts for autofill and import cleaning
    └── validations/  Zod schemas
e2e/                Playwright tests
drizzle/            SQL migrations
```

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
