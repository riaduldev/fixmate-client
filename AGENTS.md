<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## FixMate Client — Agent Notes

- **Package manager & commands:** Use `npm.cmd` / `npx.cmd` on Windows PowerShell (`npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build`). No test runner exists.
- **Next.js 16 + `cacheComponents`:** `next.config.ts` enables `cacheComponents`, `partialPrefetching`, and `reactCompiler`.
  - Wrap `requireUser()` / `requireRole()` calls in `<Suspense>` (as done in `src/app/dashboard/layout.tsx` and the role `layout.tsx` / `page.tsx` files) to avoid Instant Navigation prerender errors.
  - Wrap `useSearchParams()` in `<Suspense>`.
  - For dynamic public Server Components inside `<Suspense>`, call `await connection()` from `next/server` outside `try/catch`.
  - `src/app/layout.tsx` uses `suppressHydrationWarning` on `<body>` to tolerate browser-extension attributes (e.g. Grammarly).
- **Auth & API:**
  - Server session helpers live in `src/lib/session.ts` (`getSessionUser`, `requireUser`, `requireRole`).
  - Client auth uses `authClient` from `src/lib/auth-client.ts`.
  - Protected backend requests use `authFetch` / `useApi` (`src/lib/auth-fetch.ts`, `src/hooks/use-api.ts`), which fetch a short-lived JWT from `/api/auth/token` and send `Authorization: Bearer <token>`.
- **UI & Responsiveness:**
  - Tailwind CSS v4 tokens live in `src/app/globals.css`. shadcn/ui uses `base-nova` (`@base-ui/react`), not Radix.
  - Keep all pages and components responsive across mobile (`320px+`), tablet, and desktop: wrap wide tables in `overflow-x-auto`, stack filter/header grids on small screens (`grid-cols-1 sm:grid-cols-2`), and ensure Recharts / timelines handle narrow viewports cleanly.
