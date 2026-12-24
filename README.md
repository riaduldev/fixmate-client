<div align="center">

# FixMate Client

**Device & home-appliance repair marketplace — Next.js frontend**

Connects customers, technicians, and marketplace admins across service discovery, bookings, messaging, Stripe payments, and analytics.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?logo=tailwindcss)](https://tailwindcss.com/)
[![Better Auth](https://img.shields.io/badge/Auth-Better_Auth-111827)](https://www.better-auth.com/)

[Quick Start](#installation-and-setup) · [Routes](#routes) · [Environment Variables](#environment-variables) · [API Integration](#backend-api-integration) · [Deployment](#deployment)

</div>

> Companion repository: this repo contains only the Next.js client. The Express REST API, MongoDB-backed repair data, Stripe webhook/verification logic, and ImgBB upload integration live in a separate backend service.

## Table of Contents

- [Features](#features)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Project Structure](#project-structure)
- [Routes](#routes)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Authentication and Roles](#authentication-and-roles)
- [Demo Accounts](#demo-accounts)
- [Backend API Integration](#backend-api-integration)
- [Available Scripts](#available-scripts)
- [Screenshots](#screenshots)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Important Notes](#important-notes)

## Features

### Authentication & Role Security
- Email/password and Google OAuth sign-in via Better Auth (`/api/auth/[...all]`).
- Public registration for `customer` and `technician` roles (`admin` is not publicly selectable).
- Server-enforced dashboard role guards and safe, same-site post-sign-in redirects.
- Development-only one-click demo sign-in backed by server-read `SEED_*_PASSWORD` variables (disabled / `404` outside development).

### Customer Workflow
- Search, filter, sort, paginate, and favorite approved, available services.
- View service listings, public technician profiles, and reviews.
- Request repairs with issue details, address, phone number, and preferred date; track timelines, cancel eligible requests, and message technicians.
- Pay completed bookings via Stripe Checkout, verify results server-side, review payment history, download eligible PDF invoices, and submit post-payment reviews.

### Technician Workflow
- Maintain a public profile (specialty, experience, skills, service areas).
- Create, edit, show/hide, and delete service listings; track admin approval status.
- Accept or reject requests, advance work status, set final completion amounts, and message customers.

### Admin & Marketplace Operations
- Monitor platform metrics, booking status distribution, revenue, and recent activity.
- Search users, update roles, and manage technician verification.
- Approve/reject listings, toggle availability, and audit bookings and transactions.

### Shared Capabilities
- Booking-scoped messaging and periodic unread notification polling (single and bulk mark-as-read).
- Role-specific Recharts analytics dashboards.
- Profile editing with backend image uploads (`POST /api/uploads/image`), persistent light/dark themes (`next-themes`), and responsive layouts.

## Architecture & Tech Stack

| Layer | Choices |
| --- | --- |
| Framework & Language | Next.js 16 (App Router, Turbopack, React Compiler), React 19, TypeScript |
| UI & Styling | Tailwind CSS v4, shadcn/ui `base-nova` (Base UI), `class-variance-authority`, `next-themes`, Lucide icons |
| Data Viz & Toasts | Recharts, Sonner |
| Auth | Better Auth (MongoDB adapter, JWT plugin, Google OAuth) |
| API Layer | Fetch API, Express REST API, `authFetch`, `useApi` |
| Forms & Tooling | Controlled React forms with client validation (no React Hook Form), ESLint, Node.js, npm |

## Project Structure

```text
.
├── public/                 # Static assets
├── scripts/
│   └── seed.js             # Idempotent dev/demo seeder (reads root .env)
├── src/
│   ├── app/
│   │   ├── (auth)/         # /sign-in, /sign-up
│   │   ├── (public)/       # /, /about, /services, /technicians/[id]
│   │   ├── api/            # Better Auth handler & dev-only demo login
│   │   ├── dashboard/      # Customer, technician, admin & profile views
│   │   └── payment/        # Stripe Checkout return pages
│   ├── components/         # Shared UI and domain components
│   ├── constants/          # Navigation and shared constants
│   ├── hooks/              # Client state and API hooks
│   ├── lib/                # Auth, API client, upload, booking & utilities
│   ├── types/              # Shared TypeScript contracts
│   └── proxy.ts            # Optimistic dashboard route guard
├── next.config.ts
├── package.json
└── package-lock.json
```

Route groups like `(public)` and `(auth)` do not appear in URLs. Final authorization checks happen on the server inside dashboard layouts.

## Routes

| Group | Paths |
| --- | --- |
| Public | `/`, `/about`, `/services`, `/services/[id]`, `/technicians/[id]` |
| Auth | `/sign-in`, `/sign-up` |
| Customer | `/dashboard/customer`, `/dashboard/customer/bookings`, `/dashboard/customer/bookings/[id]/messages`, `/dashboard/customer/favorites`, `/dashboard/customer/payments` |
| Technician | `/dashboard/technician`, `/dashboard/technician/add-service`, `/dashboard/technician/my-services`, `/dashboard/technician/requests`, `/dashboard/technician/bookings/[id]/messages` |
| Admin | `/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/services`, `/dashboard/admin/bookings`, `/dashboard/admin/transactions` |
| Shared & Payment | `/dashboard/profile`, `/payment/success`, `/payment/cancel` |

## Installation and Setup

### Prerequisites

- **Node.js** `>= 20.11` (Next.js 16 requires `>= 20.9`; `scripts/seed.js` uses `import.meta.dirname`)
- **npm** (use `npm ci` against `package-lock.json`)
- **MongoDB** reachable by Better Auth
- **FixMate Express API** running and reachable via `NEXT_PUBLIC_API_URL`

### Local Development

```bash
git clone [https://github.com/riaduldev/fixmate-client.git](https://github.com/riaduldev/fixmate-client.git)
cd fixmate-client
npm ci
cp .env.example .env # or create .env using the template below
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). On Windows PowerShell, use `npm.cmd` / `npx.cmd` if `.ps1` execution policies block scripts.

### Optional Seed Data

```bash
npm run seed
```

Idempotently seeds demo users, services, bookings, and a marked demo payment for local testing. Requires MongoDB, the client, the Express API, and `SEED_*_PASSWORD` variables in `.env`. **Never run against production.**

## Environment Variables

Store local values in `.env` (gitignored). Never place secrets in `NEXT_PUBLIC_` variables.

| Variable | Scope | Description |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Server | Signing secret for Better Auth sessions and tokens |
| `BETTER_AUTH_URL` | Server | Canonical app origin (e.g., `http://localhost:3000`) |
| `MONGODB_URI` | Server | MongoDB connection string for Better Auth (`fixmate` database) |
| `GOOGLE_CLIENT_ID` | Server | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Server | Google OAuth client secret |
| `NEXT_PUBLIC_API_URL` | Client (build-time) | Express API base URL (`http(s)://...`, no secrets) |


```dotenv
BETTER_AUTH_SECRET=replace-with-a-long-random-secret
BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=mongodb://127.0.0.1:27017

GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret

NEXT_PUBLIC_API_URL=http://localhost:5000


```

- Rebuild/restart Next.js after changing `NEXT_PUBLIC_API_URL`; it is inlined at build time.
- Profile images upload through `POST /api/uploads/image`; keep ImgBB and Stripe keys strictly on the backend.

## Authentication and Roles

- **Session & JWT flow:** Better Auth stores accounts/sessions in MongoDB. For Express API calls, the client fetches a short-lived JWT from `/api/auth/token` and sends `Authorization: Bearer <token>` (Better Auth cookies are not forwarded to the backend).
- **Roles:** `customer`, `technician`, and `admin`. Profile edits cannot mutate roles; mismatched dashboard routes redirect users to their own dashboard.
- **Demo accounts:** Hidden in production builds; the demo login route returns `404` when `NODE_ENV !== "development"`.

## Demo Accounts

Development / staging reference accounts:

| Role | Email | Password |
| --- | --- | --- |
| Technician | `xuhocuwywy@mailinator.com` | `Pa$$w0rd!` |
| Customer | `feleteg@mailinator.com` | `Pa$$w0rd!` |
| Admin | `xesajapo@mailinator.com` | `Pa$$w0rd!` |


## Backend API Integration

- **Public SSR/data helpers (`src/lib/api.ts`):** Unauthenticated reads for public catalog and technician profiles.
- **Authenticated client (`authFetch`, `useApi`):** Attaches the Better Auth Bearer JWT and unwraps `{ statusCode, success, message, data }`.

| Domain | Endpoints |
| --- | --- |
| Public catalog & pros | `GET /api/services`, `GET /api/services/:id`, `GET /api/technicians/:id`, `GET /api/technicians/:id/services`, `GET /api/technicians/:id/reviews` |
| Technician services | `GET /api/services/mine`, `POST /api/services`, `PATCH` / `DELETE /api/services/:id` |
| Bookings | `POST /api/bookings`, `GET /api/bookings/mine`, `GET /api/bookings/technician`, `PATCH /api/bookings/:id/status` |
| Messages & reviews | `GET` / `POST /api/bookings/:id/messages`, `PATCH /api/bookings/:id/review` |
| Favorites & uploads | `GET /api/users/favorites`, `POST` / `DELETE /api/users/favorites/:serviceId`, `POST /api/uploads/image` |
| Payments | `POST /api/payments/create-checkout-session`, `GET /api/payments/verify?session_id=...`, `GET /api/payments/mine`, `GET /api/payments/:bookingId/invoice` |
| Notifications | `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all` |
| Admin & analytics | `/api/admin/*` (`users`, `services`, `bookings`, `transactions`, `stats`), `/api/analytics/{admin,customer,technician}` |

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Build production bundle |
| `npm run start` | Serve production build |
| `npm run lint` | Run ESLint |
| `npm run seed` | Seed local demo data |
| `npx tsc --noEmit` | Run standalone TypeScript check |

## Screenshots

No screenshots are committed yet. Add captures under `public/screenshots/` and link them here:

- Home page (`public/screenshots/home.png`)
- Service catalog & details (`public/screenshots/services.png`)
- Customer dashboard (`public/screenshots/customer-dashboard.png`)
- Technician dashboard (`public/screenshots/technician-dashboard.png`)
- Admin dashboard (`public/screenshots/admin-dashboard.png`)

## Deployment

Deployable on Vercel with the Next.js preset (no custom `vercel.json` required):

1. Import the repo and configure server env vars (`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `MONGODB_URI`, Google OAuth vars).
2. Set `NEXT_PUBLIC_API_URL` to the deployed Express API URL and redeploy if changed.
3. Configure Google OAuth redirect origins for the deployed URL.
4. On the Express API, set `CLIENT_ORIGIN` to the canonical Better Auth/JWKS origin and `CLIENT_ORIGINS` for allowed CORS origins.
5. Omit `SEED_*_PASSWORD` in production unless operationally required.

## Troubleshooting

| Symptom | Likely Fix |
| --- | --- |
| Empty catalog or dashboards | Verify Express API is up, `NEXT_PUBLIC_API_URL` is valid, and inspect browser/API logs |
| CORS errors | Add the exact frontend origin to backend `CLIENT_ORIGINS` |
| Better Auth origin/DB errors | Verify `BETTER_AUTH_URL` and `MONGODB_URI`, then restart Next.js |
| `401 Unauthorized` on API calls | Re-authenticate and verify JWT/JWKS alignment between Better Auth and Express |
| Payment stuck pending | Check backend Stripe verification/webhooks; `/payment/success` never marks paid client-side |
| `npm run seed` fails | Ensure MongoDB, client, API, and all three `SEED_*_PASSWORD` vars are set |
| Build/install failures | Use Node `>= 20.11`, `npm ci`, then run `npm run lint`, `npx tsc --noEmit`, and `npm run build` |

## Important Notes

- Requires a running Express API and MongoDB instance for full functionality.
- Never commit `.env` or expose backend secrets via `NEXT_PUBLIC_`.
- Demo login signs into existing seeded accounts only; it does not provision users.
