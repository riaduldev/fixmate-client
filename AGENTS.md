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

### Commands (Windows PowerShell)
- `npm.cmd install` — install deps (execution policy blocks `npm.ps1`/`npx.ps1`; use `.cmd`).
- `npm.cmd run dev` — dev server on http://localhost:3000 (Turbopack).
- `npm.cmd run lint` — ESLint (flat config, `eslint.config.mjs`).
- `npx.cmd tsc --noEmit` — TypeScript typecheck.
- `npm.cmd run build` — production build.
- `npm.cmd run start` — production server.
- `npm.cmd run seed` — `scripts/seed.js` (ES module).
- No test runner exists.

### Framework quirks
- Next.js 16.5.3 (App Router), React 19, Tailwind CSS v4.
- `next.config.ts`: `cacheComponents`, `partialPrefetching`, `reactCompiler`, `turbopack` CSS loader.
  - Wrap `requireUser()` / `requireRole()` calls in `<Suspense>` (see `src/app/dashboard/layout.tsx`) to avoid Instant Navigation prerender errors.
  - Wrap `useSearchParams()` in `<Suspense>`.
  - Dynamic public Server Components inside `<Suspense>`: call `await connection()` from `next/server` outside `try/catch`.
  - Root `<body>` uses `suppressHydrationWarning` (`src/app/layout.tsx:30`) for browser-extension attributes.
- Images: `next.config.ts` allows any HTTPS host (`remotePatterns`).
- shadcn/ui is `base-nova` (`@base-ui/react`), not Radix; icon library is lucide. Alias `@/*` -> `./src/*`.
- Tailwind v4 tokens live in `src/app/globals.css` (CSS-first, `@import "tailwindcss"`, `@theme inline`). No separate `tailwind.config.js`.

### Auth & API
- Better Auth (MongoDB adapter, JWT plugin, Google OAuth). Server: `src/lib/auth.ts`; client: `src/lib/auth-client.ts` (`createAuthClient`, `jwtClient`, `inferAdditionalFields`).
- Session helpers (`src/lib/session.ts`, server-only — never import from a Client Component): `getSessionUser`, `requireUser`, `requireRole(role)`.
  - `requireRole` redirects mismatched roles to their own dashboard via `src/lib/roles.ts` (`ROLE_DASHBOARD`, `normalizeRole`); `/dashboard/profile` is open to all signed-in roles.
- Protected backend requests use `authFetch` / `useApi` (`src/lib/auth-fetch.ts`, `src/hooks/use-api.ts`): fetch a short-lived JWT from `/api/auth/token` and send `Authorization: Bearer <token>`. The Express API verifies against JWKS; the session cookie never leaves Next.js.
- `API_BASE_URL` = `NEXT_PUBLIC_API_URL` (default `http://localhost:5000`). Responses are envelopes `{ statusCode, success, message, data }`; `ApiError` thrown on non-2xx. Use `authFetchResponse` for binary bodies (e.g. invoice PDF).
- Env vars: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `MONGODB_URI`, `NEXT_PUBLIC_API_URL`, `IMAGE_BB_API_KEY`. No `.env.example`.

### Routing
- Roles: `customer`, `technician`, `admin`. Dashboards at `/dashboard/{customer,technician,admin}`; shared `/dashboard/profile`; public under `/`, `/services`, `/technicians`, `/sign-in`, `/sign-up`; payments `/payment/success`, `/payment/cancel`.

### Responsiveness
- Keep pages responsive (320px+): wrap wide tables in `overflow-x-auto`, stack grids on small screens (`grid-cols-1 sm:grid-cols-2`), ensure Recharts/timelines handle narrow viewports.
