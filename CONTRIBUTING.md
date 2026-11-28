# Contributing

Thanks for wanting to help! Bug reports, ideas and pull requests are all welcome.

## Found a bug or have an idea?

Open an [issue](https://github.com/otoalasania/jobtrack/issues/new/choose). For bugs, the steps to
reproduce it and what you expected help a lot.

## Making a change

1. Fork the repo and create a branch from `main`.
2. Set up the project as described in the [README](README.md#getting-started).
3. Make your change. A few house rules:
   - Every database query filters by the signed-in user (see `src/lib/data`).
   - Every Server Action and API route validates its input with Zod on the server.
   - Server Components by default; add `"use client"` only where it's needed.
4. Check that everything passes:
   ```bash
   pnpm lint
   pnpm exec next typegen && pnpm typecheck
   pnpm test
   ```
   If you touched a main flow, `pnpm test:e2e` (with `pnpm dev` running) is worth a run too.
5. If you changed the database schema, add a migration with `pnpm db:generate`.
6. Open a pull request and describe what changed and why. Screenshots help for UI changes.

## Commit messages

Short, lowercase, and saying what the change does: `add a dark mode toggle`, `fix dates on import`.
