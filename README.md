# FixMate

**FixMate** — a smart device and home appliance repair platform connecting customers with verified technicians and administrators. Customers browse approved services, send repair requests, and pay only after the job is completed. Technicians manage their services and bookings. Administrators approve services, manage users, and oversee platform analytics.

Live: `fix-mate-client` (Next.js) + `fix-mate-server` (Express API).

---

## Table of Contents

| Section | |
|---|---|
| [1. Project Overview](#1-project-overview) | |
| [2. Key Features](#2-key-features) | |
| [3. Technology Stack](#3-technology-stack) | |
| [4. Architecture & Frontend-Backend Communication](#4-architecture--frontend-backend-communication) | |
| [5. Project Folder Structure](#5-project-folder-structure) | |
| [6. Application Routes](#6-application-routes) | |
| [7. Installation & Local Setup](#7-installation--local-setup) | |
| [8. Environment Variables](#8-environment-variables) | |
| [9. Authentication, JWT & Role-Based Access](#9-authentication-jwt--role-based-access) | |
| [10. Backend API Integration](#10-backend-api-integration) | |
| [11. Database & Authentication (Client Perspective)](#11-database--authentication-client-perspective) | |
| [12. Available npm Scripts](#12-available-npm-scripts) | |
| [13. Screenshots](#13-screenshots) | |
| [14. Vercel Deployment](#14-vercel-deployment) | |
| [15. Troubleshooting & Common Issues](#15-troubleshooting--common-issues) | |
| [16. Security Notes](#16-security-notes) | |

---

## 1. Project Overview

FixMate is a full-stack repair-platform application with three user roles:

- **Customers** — browse services, submit repair requests, track booking status, make payments after completion.
- **Technicians** — list approved services, accept/reject booking requests, set final amounts, message customers, manage their profile.
- **Administrators** — approve/reject services, manage users and technicians, view analytics, view all bookings and transactions.

The frontend is built with **Next.js 16.5.3** (App Router, React 19, Turbopack, `reactCompiler`, `cacheComponents`, `partialPrefetching`). The backend is **Express 5 ESM** (`fix-mate-server/index.js`) with MongoDB (`fixmate` database). Auth is handled by **Better Auth 1.7.31** with MongoDB adapter and Google OAuth.

---

## 2. Key Features

### By Role

| Role | Features |
|---|---|
| **Customer** | Browse/search services by category, mode, area, sort; send booking requests with address and preferred date; track booking timeline (requested → accepted/in-progress/completed/rejected/cancelled); view booking history with reviews and payments; Stripe Checkout payment flow; manage favorites; update profile (name, avatar, phone, area, bio). |
| **Technician** | Add/edit/delete/toggle services with category, mode, area, price; manage booking requests (accept/reject, set final amount, complete job); view messages per booking; view earnings and analytics; update specialty, skills, experience, service areas; verification badge (`isVerified`). |
| **Administrator** | Approve/reject technician services; manage user accounts and roles; view platform stats (users, technicians, services, bookings, revenue); view all bookings with filtering; view transactions and payment history; access admin analytics (`/api/analytics/admin`). |

### Public Features

- Responsive landing page with hero search, category cards, featured services (latest 6 approved + available), how-it-works steps, trust points and testimonials.
- Service catalog with URL-synced search, category, mode, area and sort filters; pagination.
- Service detail pages with technician card, rating summary, and booking request form.
- Public technician profiles with verified badge, completed jobs, services and reviews.
- About page with platform mission, values and four-step workflow.

### Authentication

- Email/password and Google OAuth via Better Auth.
- Role selection at sign-up: **customer** or **technician** only (admin is never an option for new sign-ups; the server clamps to `customer` unless exactly `technologist` is requested, and `databaseHooks.user.create.before` enforces this).
- `/update-user` body has `role` stripped server-side so users cannot self-elevate.
- Better Auth requires an `Origin` header matching the server URL (e.g. `Origin: http://localhost:3000`), otherwise a `403 INVALID_ORIGIN` error is returned.
- Duplicate sign-up → `422 USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL`.

### Payments

- Stripe Checkout sessions; payment verified on webhook.
- One idempotent `fulfillPayment(session)` shared across `/create-checkout-session`, `/verify` and `/webhook` via unique indexes on `bookingId` and `stripeSessionId`.
- Payment status: `unpaid` → `paid`.
- Demo payment records are marked `demo: true` and use fake Stripe IDs (`pi_demo_*`, `cs_demo_*`).

---

## 3. Technology Stack

| Layer | Technology | Version / Notes |
|---|---|---|
| **Framework** | Next.js | `16.5.3` (App Router, Turbopack, `reactCompiler`, `cacheComponents`, `partialPrefetching`) |
| **UI Library** | React | `19.3.1` |
| **Styling** | Tailwind CSS | `4.3.3` — **CSS-first**, no `tailwind.config.js`; theme tokens in `src/app/globals.css` |
| **Component Library** | shadcn/ui | `base-nova` → `@base-ui/react` (not Radix); lucide icons |
| **State & Forms** | React Hook Form (implicit via `authClient`) | — |
| **Authentication** | Better Auth | `1.7.31` — MongoDB adapter, JWT plugin, Google OAuth, JWKS for Express API |
| **Charting** | Recharts | `^3.11.3` |
| **Toasts** | Sonner | `^2.0.8` |
| **Animations** | tw-animate-css | `^1.5.0` |
| **Date formatting** | `date-fns` / native `Intl` | via `src/lib/format.ts` |
| **HTTP Client** | native `fetch` + `authFetch`/`authFetchResponse` helpers | — |
| **Icons** | lucide-react | `^1.94.0` |
| **Utilities** | `class-variance-authority` (`cn`), `clsx` | — |
| **Database (client)** | MongoDB (via Better Auth adapter) | `^7.10.1` |
| **Form Validation** | client-side only (no library) + server-side via Better Auth | — |

> **Important**: The client has **no separate `tailwind.config.js`**. All theme tokens (colors, fonts, radii) are defined in `src/app/globals.css` using the `@theme inline` directive. The `tw-animate-css` plugin is imported for pre-built animations.

---

## 4. Architecture & Frontend-Backend Communication

### Directory Boundaries

```
fix-mate-client/
├── src/
│   ├── app/           ← Next.js App Router pages & layouts
│   ├── components/    ← Reusable UI (shadcn/base-nova, lucide)
│   ├── lib/           ← API, auth, session, utils, formatting
│   ├── constants/     ← Shared enum/option values (categories, modes, nav)
│   ├── hooks/         ← Custom hooks (use-api, use-dialog-focus)
│   ├── types/         ← TypeScript interfaces (service, booking, technician, admin)
│   └── app/globals.css ← Tailwind v4 CSS-first tokens
```

### Client → Server API

All authenticated requests go through `authFetch` / `authFetchResponse` (`src/lib/auth-fetch.ts`):

1. Better Auth provides a short-lived JWT via `GET {API_BASE_URL}/api/auth/token`.
2. The JWT is sent as `Authorization: Bearer <token>` header.
3. The Express API (`fix-mate-server`) verifies the token against `{CLIENT_ORIGIN}/api/auth/jwks` using the `jose` library.
4. The server reads the email from the verified token, loads the user from MongoDB, and `req.user.role` is always current.

**Unauthenticated (public) endpoints**: `GET /api/services` (only `approvalStatus:"approved"` + `isAvailable:true`), `GET /api/services/:id`, `GET /api/technicians/:id`, `GET /api/about`, `GET /`.

**Example authenticated call** (from a Server Component or Client Component):

```tsx
import { authFetch } from "@/lib/auth-fetch";

// Fetch the customer's bookings
const bookings = await authFetch("/api/bookings/mine");
```

**Example public call**:

```tsx
import { getServices } from "@/lib/api";

// Fetch filtered services
const { items, totalPages } = await getServices({ category: "Smartphone", sort: "newest", page: 1 });
```

**API response envelope**: All JSON responses use `{ statusCode, success, message, data }` (from `src/utils/ApiResponse.js` on the server). Errors use `ApiError` with a `statusCode` property.

### Key Integration Details

| Aspect | Detail |
|---|---|
| **API Base URL** | `NEXT_PUBLIC_API_URL` env var (default `http://localhost:5000`). Defined in `src/lib/api.ts` and `src/lib/auth-fetch.ts`. |
| **Search/filters** | Forwarded as query params to `GET /api/services?category=&search=&mode=&area=&sort=&page=&limit=` — the server (MongoDB) handles all filtering, sorting and pagination. |
| **Service detail** | `GET /api/services/:id` — also embeds a public `technician` object (`id/name/image/area/bio`). |
| **Technician profile** | `GET /api/technicians/:id` — returns public fields only (no email, no phone, no auth data). |
| **Technician services** | `GET /api/technicians/:id/services` — the technician's approved + available services. |
| **Technician reviews** | `GET /api/technicians/:id/reviews` — reviews of completed + paid bookings. |
| **Bookings** | `POST /api/bookings` (create), `PATCH /api/bookings/:id/status` (status transition), `PATCH /api/bookings/:id/payment` (payment status). |
| **Payments** | `POST /api/payments/create-checkout-session`, `GET /api/payments/verify`, `POST /api/payments/webhook` (Stripe). |
| **Admin endpoints** | `/api/admin/users`, `/api/admin/services`, `/api/admin/bookings`, `/api/admin/transactions`, `/api/analytics/admin`. |
| **Auth token** | `GET {API_BASE_URL}/api/auth/token` — 15-minute short-lived JWT. Obtained via `authClient.$fetch("/token")`. |

---

## 5. Project Folder Structure

```
fix-mate-client/
├── .next/                    ← Next.js build output (generated)
├── node_modules/             ← Dependencies (generated)
├── src/
│   ├── app/                  ← App Router pages & layouts
│   │   ├── (auth)/           ← sign-in / sign-up routes
│   │   ├── (public)/         ← public routes (home, about, services, technicians)
│   │   ├── dashboard/        ← role-protected dashboards (admin / customer / technician)
│   │   │   ├── admin/        ← admin panel (users, services, bookings, transactions, analytics)
│   │   │   ├── customer/     ← customer dashboard (bookings, payments, favorites)
│   │   │   ├── technician/   ← technician dashboard (services, requests, my-services)
│   │   │   └── profile/      ← shared profile update page
│   │   ├── api/              ← API routes (auth)
│   │   ├── payment/          ← payment success / cancel pages
│   │   ├── layout.tsx        ← root layout (suppressHydrationWarning on <body>)
│   │   ├── error.tsx         ← Client Component: receives `retry`, not `reset`
│   │   ├── loading.tsx       ← route-level skeleton
│   │   └── not-found.tsx     ← 404 page with repair-tools illustration
│   ├── components/
│   │   ├── ui/               ← shadcn/base-nova primitives (button, card, input, etc.)
│   │   ├── auth/             ← sign-in / sign-up forms
│   │   ├── home/             ← Hero, Categories, HowItWorks, FeaturedServices, etc.
│   │   ├── services/         ← ServiceCard, Filters, Pagination, BookingRequestForm
│   │   ├── dashboard/        ← DashboardShell, Sidebar, Topbar, role-specific pages
│   │   ├── technicians/      ← TechnicianProfileHeader, TechnicianInfo, TechnicianReviews
│   │   ├── shared/           ← Logo, ThemeToggle
│   │   └── bookings/         ← Booking-related components
│   ├── lib/
│   │   ├── api.ts            ← fetch services / service by ID / technician by ID / featured services
│   │   ├── auth.ts           ← Better Auth server config (MongoDB adapter) — never import from Client!
│   │   ├── auth-client.ts    ← Single authClient (jwt + inferAdditionalFields)
│   │   ├── auth-fetch.ts     ← authenticated fetch + ApiError + authFetch + authFetchResponse
│   │   ├── session.ts        ← server-only: getSessionUser, requireUser, requireRole
│   │   ├── roles.ts          ← UserRole type, ROLE_LABELS, ROLE_DASHBOARD, normalizeRole()
│   │   ├── format.ts         ← formatCurrency, formatDate, formatDateTime
│   │   ├── status-config.ts  ← status → badge color/label mapping
│   │   ├── booking-messages.ts
│   │   ├── image-upload.ts
│   │   ├── initials.ts
│   │   └── utils.ts          ← cn (clsx + tailwind-merge replacement)
│   ├── constants/
│   │   ├── categories.ts     ← 7 categories + icons (must match server seed)
│   │   ├── dashboard-nav.ts  ← nav items per role
│   │   ├── service-filters.ts← service modes & sort options
│   │   └── .gitkeep
│   ├── hooks/
│   │   ├── use-api.ts        ← authenticated API caller (uses authFetch)
│   │   └── use-dialog-focus.ts
│   ├── types/
│   │   ├── service.ts        ← Service, ServicesPage, TechnicianSummary interfaces
│   │   ├── booking.ts        ← BookingStatus type, Booking interface, BookingMessage
│   │   ├── technician.ts     ← TechnicianProfile, TechnicianReview, TechnicianReviews
│   │   ├── admin.ts          ← AdminStats, AdminUser, Payment interfaces
│   │   └── analytics.ts      ← analytics data shapes (Admin/Customer/Technician)
│   └── app/globals.css       ← Tailwind v4 tokens (colors, fonts, radii — CSS-first)
├── scripts/
│   └── seed.js               ← Demo data seeder (users + services + bookings + payments)
├── .env                      ← env vars (gitignored; see section 8)
├── .env.local                ← empty, gitignored (for local overrides)
├── package.json
├── next.config.ts            ← cacheComponents, reactCompiler, turbopack CSS, images.remotePatterns
├── eslint.config.mjs
├── tsconfig.json             ← `@/* → ./src/*` path aliases
└── README.md                 ← this file
```

---

## 6. Application Routes

| Path | Role | Layout | Notes |
|---|---|---|---|
| `/` | Public | `PublicLayout` | Home page — hero, featured services, categories, how-it-works, testimonials |
| `/about` | Public | `PublicLayout` | Platform mission, values, how-it-works CTA |
| `/services` | Public | `PublicLayout` | Service catalog with filters (category, search, mode, area, sort, pagination) |
| `/services/[id]` | Public | `PublicLayout` | Service detail — booking form, technician card, rating |
| `/technicians/[id]` | Public | `PublicLayout` | Technician profile — services, reviews, info |
| `/sign-in` | Auth | `AuthLayout` | Email/password + Google OAuth; role redirect after sign-in |
| `/sign-up` | Auth | `AuthLayout` | Choose role: **customer** or **technician** only (admin never shown) |
| `/dashboard/profile` | All roles | `DashboardLayout` | Update profile (name, avatar, phone, area, bio); shared across roles |
| `/dashboard/customer` | Customer | `DashboardLayout` | Overview, my bookings, payment history, favorites |
| `/dashboard/technician` | Technician | `DashboardLayout` | Overview, add/edit services, manage requests, set final amounts |
| `/dashboard/admin` | Admin | `DashboardLayout` | Users, services approval, all bookings, transactions, analytics |
| `/payment/success` | Customer | — | Stripe Checkout success handler |
| `/payment/cancel` | Customer | — | Stripe Checkout cancellation handler |

### Route Guards

- `/dashboard/*` — requires `requireUser()` (signed-in), then `requireRole(role)` checks `req.user.role`. Mismatched roles redirect to their own dashboard (`/dashboard/{customer,technician,admin}`).
- `/sign-in`, `/sign-up` — open to the public; already-signed-in visitors are redirected to their dashboard.
- `/dashboard/profile` — open to all signed-in roles.

---

## 7. Installation & Local Setup

### Prerequisites

- **Node.js**: `^20` (v20+ recommended for Next.js 16 + Turbopack).
- **MongoDB**: A running MongoDB instance (local or Atlas) with the `fixmate` database.
- **Stripe account** (optional for payments): `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`.
- **Google OAuth** (for Google sign-in): `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.

### Windows PowerShell

> **Note**: Windows PowerShell blocks `npm.ps1`/`npx.ps1` by default. Use `npm.cmd` and `npx.cmd` (with `.cmd` extension).

```powershell
# 1. Install dependencies
npm.cmd install

# 2. Start the development server (Turbopack)
npm.cmd run dev       # http://localhost:3000

# 3. Type-check (TypeScript)
npx.cmd tsc --noEmit

# 4. Lint
npm.cmd run lint      # ESLint (flat config, eslint.config.mjs)

# 5. Build for production
npm.cmd run build     # next build

# 6. Start production server
npm.cmd run start     # next start

# 7. Seed demo data (requires .env + running API server)
npm.cmd run seed      # node scripts/seed.js
```

### Linux / macOS

```bash
npm install
npm run dev          # http://localhost:3000
npm run lint         # ESLint
npx tsc --noEmit     # TypeScript typecheck
npm run build        # Production build
npm run start        # Production server
npm run seed         # Seed demo data
```

---

## 8. Environment Variables

All env vars are stored in `fix-mate-client/.env` (gitignored). Real values live in each app's `.env`; the following names are required:

| Variable | Purpose | Example / Default |
|---|---|---|
| `BETTER_AUTH_SECRET` | Better Auth signing secret (random strong string) | **your-secret-here** (32+ chars, base64 recommended) |
| `BETTER_AUTH_URL` | Base URL of the Next.js app (must match `Origin` header) | `http://localhost:3000` (dev) or your Vercel URL (prod) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | **your-google-client-id** (from Google Cloud Console) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | **your-google-client-secret** (from Google Cloud Console) |
| `MONGODB_URI` | MongoDB connection string (Atlas or local) | `mongodb://localhost:27017` (local) or your Atlas URI |
| `NEXT_PUBLIC_API_URL` | Express API base URL (fix-mate-server) | `http://localhost:5000` (dev) or your Vercel URL (prod) |
| `IMAGE_BB_API_KEY` | ImgBB API key (for image uploads; **currently missing** on server) | *(not set)* |

### `.env` Example (do not commit real secrets)

```env
BETTER_AUTH_SECRET=your-random-secret-here
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
MONGODB_URI=mongodb://localhost:27017
NEXT_PUBLIC_API_URL=http://localhost:5000
IMAGE_BB_API_KEY=your-imgbb-key
```

> **Never publish seeded account passwords in documentation.** The seed script uses `SEED_ADMIN_PASSWORD`, `SEED_TECH_PASSWORD`, `SEED_CUSTOMER_PASSWORD` from the `.env` file. These are **not** included in this README.

---

## 9. Authentication, JWT & Role-Based Access

### Better Auth Configuration (server: `src/lib/auth.ts`)

- **MongoDB adapter** — the `user` collection IS the application's users collection. Never create a duplicate `users` collection.
- **Email & password** — enabled, `minPasswordLength: 6`.
- **Google OAuth** — configured via `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`.
- **Additional user fields** — `role` (default `customer`), `phone`, `area`, `bio`, plus technician profile fields: `specialty`, `skills`, `experience`, `serviceAreas`, `isVerified` (`input: false` — cannot be set by users).
- **Role clamping** — `databaseHooks.user.create.before`: if exactly `technician` is requested → `technician`; otherwise → `customer`. This covers Google OAuth (always creates a `customer`).
- **Role deletion on profile update** — `hooks.before` (`createAuthMiddleware`) deletes `role` from `/update-user` bodies so users cannot self-elevate.
- **JWT plugin** — `plugins: [jwt()]` — the single source of truth for the Express API's JWKS verification.

### Client-Side Auth

- `src/lib/auth-client.ts` — the single `authClient` instance (`createAuthClient` with `jwtClient()` + `inferAdditionalFields<typeof auth>()`).
- Use `authClient.useSession()` to read the current session.
- Use `authClient.signIn.email()`, `authClient.signUp.email()`, `authClient.signIn.social()`, `authClient.updateUser()`, `authClient.signOut()`.
- Protected API calls use `authFetch` / `authFetchResponse` (see section 10).
- Session cookie never leaves the Next.js app; the Express API verifies via JWKS.

### Role Hierarchy

| Role | Dashboard | Notes |
|---|---|---|
| `customer` | `/dashboard/customer` | Default for Google OAuth and new sign-ups. |
| `technician` | `/dashboard/technician` | Requested role may be clamped to `customer` by server hooks. |
| `admin` | `/dashboard/admin` | Promoted only through a trusted admin-only process (not via client form). |

`normalizeRole(user)` in `src/lib/roles.ts` safely falls back to `customer` when the role is missing, `undefined`, or any value other than `"technician"` or `"admin"` (case-insensitive).

---

## 10. Backend API Integration

### Verified Endpoint Groups

| Group | Endpoints | Auth | Description |
|---|---|---|---|
| **Public Services** | `GET /api/services`<br>`GET /api/services/:id` | None (public) | Only `approvalStatus:"approved"` + `isAvailable:true`; query `limit` (1–20, default 6), `category`, `mode`, `area`, `q` (regex), `sort` (`newest` / `price-asc` / `price-desc` / `title-asc`); invalid values ignored. |
| **Technician Public** | `GET /api/technicians/:id`<br>`GET /api/technicians/:id/services`<br>`GET /api/technicians/:id/reviews` | None (public) | Technician profile, their services, their reviews (completed + paid bookings only). |
| **Authentication** | `GET /api/auth/token`<br>`POST /api/auth/sign-up/email`<br>`POST /api/auth/sign-in/email`<br>`POST /api/auth/sign-in/social`<br>`POST /api/auth/update-user` | Bearer JWT (Better Auth) | `GET /api/auth/token` returns short-lived JWT. Sign-up clamps role to `customer` or `technician`. `/update-user` strips `role` from body. |
| **Bookings** | `POST /api/bookings`<br>`PATCH /api/bookings/:id/status`<br>`PATCH /api/bookings/:id/payment` | Bearer JWT | Create booking with `serviceId`, `phone`, `address`, `preferredDate`, `issueDescription`. Status transitions: requested → accepted/in-progress/completed/rejected/cancelled. One active request per customer/service (409). |
| **Payments** | `POST /api/payments/create-checkout-session`<br>`GET /api/payments/verify`<br>`POST /api/payments/webhook` | Bearer JWT (except webhook) | Idempotent `fulfillPayment(session)` via unique indexes on `bookingId` and `stripeSessionId`. |
| **Admin** | `GET /api/admin/users`<br>`GET /api/admin/services`<br>`GET /api/admin/bookings`<br>`GET /api/admin/transactions`<br>`GET /api/analytics/admin` | Bearer JWT (admin role) | Platform-wide stats, user management, service approval, booking filtering, revenue analytics. |

### API Response Format

All server JSON responses follow the envelope:

```json
{
  "statusCode": 200,
  "success": true,
  "message": "OK",
  "data": { ... }
}
```

Errors throw `ApiError` with `{ status, message }` (from `src/lib/auth-fetch.ts` on the client).

### Fetch Helpers (client)

- `authFetch(path, init)` — authenticated fetch, returns `data` from envelope, throws `ApiError` on non-2xx or `success: false`.
- `authFetchResponse(path, init)` — returns raw `Response` (for binary bodies like invoice PDFs), throws `ApiError` on failure.
- `getServices(params)` — convenience wrapper in `src/lib/api.ts` for `GET /api/services` with URLSearchParams.
- `getServiceById(id)` — convenience wrapper for `GET /api/services/:id`.
- `getTechnicianById(id)` — convenience wrapper for `GET /api/technicians/:id`.
- `getFeaturedServices()` — convenience wrapper for latest 6 approved + available services.

---

## 11. Database & Authentication (Client Perspective)

### MongoDB Collections (fix-mate db)

| Collection | Purpose | Notes |
|---|---|---|
| `user` | Better Auth users (email, password hash, role, additional fields) | **This IS the app's users collection** — never create a duplicate. |
| `session` | Better Auth sessions (JWT, cookies) | Managed by Better Auth MongoDB adapter. |
| `account` | OAuth accounts (Google) | Managed by Better Auth. |
| `verification` | Email verification tokens | Managed by Better Auth. |
| `services` | Repair service listings (title, category, price, mode, area, technicianId, approvalStatus, isAvailable, etc.) | Queryable via `GET /api/services`. |
| `bookings` | Repair requests (customerId, serviceId, status, paymentStatus, finalAmount, messages, etc.) | Status lifecycle: requested → accepted/in-progress/completed/rejected/cancelled. |
| `payments` | Payment records (Stripe session/transaction, amount, bookingId, demo flag) | Unique indexes on `bookingId` and `stripeSessionId` for idempotent `fulfillPayment`. |
| `reviews` | Review documents (embedded or separate) | Linked to bookings; counted on technician profiles. |

### Client-Side Auth Summary

- **Session**: Read via `authClient.useSession()` or server-only `getSessionUser()` / `requireUser()` / `requireRole(role)`.
- **Token**: Obtained from `authClient.$fetch("/token")`; sent as `Authorization: Bearer <token>`.
- **Role**: Always read from the server (MongoDB document). Never trust `role` from the client body — it gets stripped on `/update-user`.
- **Google OAuth**: Always creates a `customer` role account (server-side clamp).
- **Origin requirement**: Better Auth requires `Origin` header matching the server URL, otherwise `403 INVALID_ORIGIN`.

---

## 12. Available npm Scripts

| Script | Description |
|---|---|
| `npm.cmd run dev` | Start development server on http://localhost:3000 (Turbopack). |
| `npm.cmd run build` | Production build (`next build`). |
| `npm.cmd run start` | Start production server (`next start`). |
| `npm.cmd run lint` | ESLint — flat config (`eslint.config.mjs`). |
| `npx.cmd tsc --noEmit` | TypeScript type-check (no emit). |
| `npm.cmd run seed` | Seed demo data (users + services + bookings + payments). Requires `.env` with `MONGODB_URI`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_API_URL`, and `SEED_ADMIN_PASSWORD`, `SEED_TECH_PASSWORD`, `SEED_CUSTOMER_PASSWORD`. Run from `fix-mate-client/`. |

> **Server scripts**: `fix-mate-server/` has no test runner (`npm test` is a placeholder `exit 1`). Verification is manual via `curl http://localhost:5000/api/services?limit=6` and `node --check index.js`.

---

## 13. Screenshots

> **No screenshots are included.** This project has no generated screenshot assets documented in the repository. If screenshots are needed, they should be captured from a running `npm.cmd run dev` instance and placed in a `docs/` or `assets/` folder — not committed to the repo without permission.

---

## 14. Vercel Deployment

The client is configured for Vercel with the following environment variables (add these in the Vercel dashboard > Project > Settings > Environment Variables):

| Variable | Value |
|---|---|
| `BETTER_AUTH_SECRET` | Generate a random strong string (e.g. `openssl random 32 | base64`). |
| `BETTER_AUTH_URL` | The Vercel deployment URL (e.g. `https://fix-mate-client.vercel.app`). |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID. |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret. |
| `MONGODB_URI` | MongoDB Atlas connection string (pointing to `fixmate` db). |
| `NEXT_PUBLIC_API_URL` | The FixMate server Vercel URL (e.g. `https://fix-mate-server.vercel.app`). |
| `IMAGE_BB_API_KEY` | ImgBB API key (optional; currently missing on server). |

### Recommended Vercel Settings

- **Framework Preset**: Next.js (auto-detected).
- **Root Directory**: `fix-mate-client/`.
- **Output**: `standalone` is NOT required but recommended for `next start`; otherwise default `.next/` output.
- **Environment Variables**: All vars above must be set in Vercel; **do not** commit real secrets to the repo.

### Server Deployment (fix-mate-server)

- Entrypoint: `node index.js` (listens on `PORT`, default 5000).
- Must have the same `CLIENT_ORIGIN` env var for CORS (`credentials: true`).
- Must have `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` set (webhook currently empty — set via `stripe listen` output).
- MongoDB URI must match the client's.
- `express.raw({ type: "application/json" })` middleware **must** be registered **before** `express.json()` (see `index.js`).

---

## 15. Troubleshooting & Common Issues

| Issue | Cause | Fix |
|---|---|---|
| `403 INVALID_ORIGIN` during sign-in/sign-up | Better Auth `Origin` header not matching server URL | Add `Origin: http://localhost:3000` (or the dev server URL) to request headers. In curl: `-H "Origin: http://localhost:3000"`. |
| `422 USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL` | Duplicate email sign-up | Use a different email, or delete the existing user/session from MongoDB and re-seed. |
| Services not appearing on `/services` | Backend `approvalStatus` not `"approved"` or `isAvailable` not `true` | Ensure services are seeded with `approvalStatus: "approved"` and `isAvailable: true` (admin PATCH). |
| `useSearchParams()` error in Next.js 16 | `useSearchParams()` must be inside `<Suspense>` | Wrap the form/page in `<Suspense>` boundary (see `SignInPage`, `ServicesPage`, `HomePage`). |
| Dynamic data inside Suspense throws during prerender | Forgetting `await connection()` outside try/catch | Add `await connection()` from `next/server` at the top of the async function, **outside** `try/catch` (see `ServiceDetailsPage`, `FeaturedServices`). |
| `params`/`searchParams` are Promises in App Router | Next.js 16 Promises for dynamic params | Always `await` them: `const { id } = await params;` or `const searchParams = await useSearchParams();`. |
| Tailwind classes not applying | CSS-first v4 — tokens in `globals.css`, no `tailwind.config.js` | Ensure `@import "tailwindcss"` and `@theme inline` are at the top of `src/app/globals.css`. |
| `npm.ps1` execution policy blocks npm | Windows PowerShell restriction | Use `npm.cmd` and `npx.cmd` (with `.cmd` extension). |
| Google OAuth redirect loop | `callbackURL` not matching a valid route, or `Origin` mismatch | Use `/dashboard/customer` or `/dashboard/technician` as `callbackURL` for Google; ensure `Origin` header is sent. |
| Image upload not working | `IMAGE_BB_API_KEY` missing on server | Add `IMAGE_BB_API_KEY` to server `.env`; the client proxy requires it for uploads. |
| `STRIPE_WEBHOOK_SECRET` empty | Webhook not configured | Set `STRIPE_WEBHOOK_SECRET` in server `.env` (obtain from `stripe listen --forward-to=CLIENT_ORIGIN/api/payments/webhook`). |
| TypeScript error: Cannot find module `@/* → src/*` | Path aliases not resolved | Ensure `tsconfig.json` has `"@/*": ["./src/*"]` and `next.config.ts` or `jsconfig.json` supports it. Restart IDE/terminal. |

---

## 16. Security Notes

### Client-Side

- **Never trust client-submitted `role`** — the server clamps role on creation and strips it from `/update-user` bodies. The `normalizeRole()` helper safely falls back to `customer` for any unexpected value.
- **Better Auth `Origin` check** — always send `Origin: http://localhost:3000` (dev) or the production URL (prod). Missing origin → `403 INVALID_ORIGIN`.
- **Session cookie** — never exposed to the backend; the Express API verifies via JWKS at `{CLIENT_ORIGIN}/api/auth/jwks`.
- **Form validation** — client-side validation exists (e.g. sign-in/up forms), but server-side Better Auth hooks enforce policies (password min length, role clamping, duplicate detection).
- **API errors** — use `authFetch` / `ApiError` for consistent error handling; never expose raw server error messages to end users.

### Server-Side (`fix-mate-server/`)

- **`express.raw({ type: "application/json" })`** — must be registered **before** `express.json()` (see `index.js` order). Missing this causes webhook body parsing failures.
- **Unique indexes** on `bookingId` and `stripeSessionId` in the `payments` collection ensure idempotent `fulfillPayment` — duplicate webhook payloads are safe.
- **Role-based middleware** (`verifyAdmin`, `verifyTechnician`, `verifyCustomer`) check `req.user.role` (403 if mismatch). Never trust a `role` field sent in request bodies.
- **CORS** — configured with `CLIENT_ORIGIN` and `credentials: true`. Misconfigured CORS will block authenticated requests.
- **MongoDB** — the `fixmate` db is the single source of truth. Collections: `user`, `session`, `account`, `verification`, `services`, `bookings`, `payments`, `reviews`. Never create a separate `users` collection.

### Demo Data

- Seed script (`scripts/seed.js`) creates demo users with passwords from `SEED_*_PASSWORD` env vars. Demo payment records are marked `demo: true` with fake Stripe IDs (`pi_demo_*`, `cs_demo_*`). **Do not use real Stripe keys in demo data.**

---

## Credits

- **Framework**: Next.js 16.5.3 + React 19
- **Auth**: Better Auth 1.7.31 + MongoDB adapter
- **UI**: shadcn/ui (base-nova / @base-ui/react), lucide-react
- **Styling**: Tailwind CSS v4 (CSS-first)
- **Charts**: Recharts
- **Toasts**: Sonner
- **Animations**: tw-animate-css

---

*Generated for FixMate — a full-stack device and home appliance repair platform.*
