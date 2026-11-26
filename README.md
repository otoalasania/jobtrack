# JobTrack

A simple tracker for job applications. Keep every application in one place,
see where each one stands, and don't forget to follow up.

## Features

- Email and password accounts
- Add, edit and delete applications, with a status history for each one
- Search, filter by status and pagination
- Dashboard with stats, upcoming follow-ups and recent activity
- AI autofill: paste a job posting and the form fills itself in (Gemini)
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

## Scripts

| Command            | What it does                        |
| ------------------ | ----------------------------------- |
| `pnpm dev`         | Start the dev server                |
| `pnpm build`       | Production build                    |
| `pnpm lint`        | Run ESLint                          |
| `pnpm db:generate` | Create a migration from the schema  |
| `pnpm db:migrate`  | Apply migrations                    |
| `pnpm db:studio`   | Open Drizzle Studio                 |
