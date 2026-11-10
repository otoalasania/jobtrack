@AGENTS.md

# JobTrack
Job application tracker. Next.js 16 App Router, TypeScript, Tailwind,
shadcn/ui (Base UI), Drizzle + Neon Postgres, Better Auth, Zod, pnpm.

## Rules
- Every DB query must filter by userId.
- Validate all input with Zod on the server.
- Server Components by default; "use client" only when needed.
- Never read or print .env files. Never commit secrets.

## Learning mode
I am learning backend. For DB schema, Server Actions, API routes,
auth and state logic: do NOT write full code. Explain, give hints,
review my code. Only write code when I say "write it".
UI and styling: write code normally.

## Commands
pnpm dev | pnpm lint | pnpm db:generate | pnpm db:migrate | pnpm db:studio