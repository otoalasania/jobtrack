# JobTrack

A simple tracker for job applications. Keep every application in one place,
see where each one stands, and don't forget to follow up.

![JobTrack: dashboard, table, board and status history](docs/demo.gif)

## Features

- Try it without signing up: one click makes a demo account with sample jobs
- Email and password accounts, with password reset by email
- Table view (sortable, 25–100 rows per page) and a drag-and-drop board view
- Add and edit applications in a side panel, with a status history for each one
  and notes on every step (who you talked to, how it went)
- Select rows to change their status, delete them or export them as CSV
- Import from CSV, Excel or a paste from Google Sheets; AI cleans every row
- AI autofill: paste a job posting and the form fills itself in (Gemini)
- Dashboard with stats, applications per week, a funnel and upcoming follow-ups
- Search across company, role, location, source and notes
- Settings: change your name or password, download all your data (CSV or JSON),
  delete your account
- Dark mode, and a layout that works on phones
- "Today" follows your own time zone, so follow-ups and dates don't jump a day
- Rate limits on AI calls and demo accounts
- REST API, see [docs/API.md](docs/API.md)

## Stack

Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Drizzle ORM,
Neon Postgres, Better Auth, Zod and the Vercel AI SDK.

## Getting started

You need Node 20+, pnpm and a [Neon](https://neon.tech) database.

```bash
pnpm install
cp .env.example .env.local   # then fill in the values
pnpm db:migrate
pnpm dev
```

Open http://localhost:3000 and create an account.

AI autofill is optional. Without `GOOGLE_GENERATIVE_AI_API_KEY` the rest of
the app works as usual and the autofill button shows a short message instead.

Password reset emails go through [Resend](https://resend.com). Set
`RESEND_API_KEY` (and `EMAIL_FROM` once you have your own domain). Without a
key, the reset link is printed in the terminal, which is enough for local dev.

## Scripts

| Command            | What it does                        |
| ------------------ | ----------------------------------- |
| `pnpm dev`         | Start the dev server                |
| `pnpm build`       | Production build                    |
| `pnpm lint`        | Run ESLint                          |
| `pnpm typecheck`   | Check types (run `next typegen` first on a fresh clone) |
| `pnpm test`        | Unit tests (Vitest)                 |
| `pnpm test:e2e`    | Browser tests against a running `pnpm dev` (Playwright, uses Chrome) |
| `pnpm db:generate` | Create a migration from the schema  |
| `pnpm db:migrate`  | Apply migrations                    |
| `pnpm db:studio`   | Open Drizzle Studio                 |

Lint, type check and unit tests run on every push through GitHub Actions
(`.github/workflows/ci.yml`).
