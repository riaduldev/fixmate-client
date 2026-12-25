<div align="center">

# FixMate

**Full-stack device & home-appliance repair marketplace**  
Next.js 16 (App Router) · Express 5 · MongoDB · Better Auth (JWKS/JWT) · Stripe Webhooks

[Architecture](#architecture) · [Key Workflows](#key-workflows) · [Demo Accounts](#demo-accounts) · [Quick Start](#quick-start) · [Security & Reliability](#security--reliability) · [API Reference](#api-reference)

[Portfolio](https://riaduldev.vercel.app) · [GitHub](https://github.com/riaduldev) · [LinkedIn](https://www.linkedin.com/in/riaduldev365)

</div>

FixMate connects customers, verified technicians, and marketplace administrators in a single booking-to-payment workflow. Customers browse approved repair listings, request service, message technicians, pay via Stripe only after completion, download PDF invoices, and leave verified reviews.

> **Repositories:** `fix-mate-client` (Next.js App Router) + `fix-mate-server` (Express 5 ESM REST API, MongoDB `fixmate` DB).

---

## Highlights for Reviewers

- **End-to-end RBAC & JWT/JWKS auth:** Better Auth handles sessions and Google OAuth on the client; Express verifies short-lived Bearer JWTs via `jose` against Better Auth's JWKS endpoint.
- **Idempotent Stripe fulfillment:** Checkout, session verification, and webhook handling share a single `fulfillPayment` path backed by unique indexes on `bookingId` and `stripeSessionId`.
- **Defense-in-depth mutations:** Server-side role clamping on sign-up, `role` stripped on `/update-user`, `https:` image validation, ObjectId checks, escaped regex search, and ownership enforcement on every `:id` route.
- **Role-aware analytics & messaging:** Booking-scoped conversations, unread notification polling, invoice PDF downloads, and Recharts dashboards for customers, technicians, and admins.

---

## Architecture

```text
Browser
  ├── Next.js 16 App Router (fix-mate-client)
  │     ├── Better Auth (/api/auth/[...all], JWKS, Google OAuth)
  │     └── authFetch / authFetchResponse ──► Bearer JWT
  │                                               │
  └── Stripe Checkout ◄── Webhook / Verify ───────▼
                                         Express 5 API (fix-mate-server)
                                                │
                                                ▼
                                         MongoDB (fixmate)
                                         user, session, account, verification,
                                         services, bookings, payments, reviews
```

---

## Tech Stack

| Layer | Stack | Notes |
| --- | --- | --- |
| Frontend | Next.js `16.5.3`, React `19.3.1`, TypeScript | App Router, Turbopack, `reactCompiler`, `cacheComponents`, `partialPrefetching` |
| UI & Styling | Tailwind CSS `4.3.3`, shadcn `base-nova` (`@base-ui/react`), Lucide, `next-themes` | CSS-first tokens in `src/app/globals.css` (`@theme inline`; no `tailwind.config.js`) |
| Charts & UX | Recharts, Sonner, `tw-animate-css` | Role dashboards, toasts, accessible loading/error states |
| Auth | Better Auth `1.7.31` + MongoDB adapter | Email/password, Google OAuth, JWT plugin, rate limiting |
| Backend | Express 5 (ESM), `jose`, MongoDB | JWKS token verification, RBAC guards, Stripe webhook, ImgBB uploads |

---

## Key Workflows

| Role | Capabilities |
| --- | --- |
| **Customer** | Search/filter/sort/paginate services; book with address & date; track timeline (`requested` → `accepted` → `in-progress` → `completed` / `rejected` / `cancelled`); pay via Stripe Checkout; download PDF invoices; review paid completed jobs; manage favorites. |
| **Technician** | Create/edit/hide/delete listings (edits reset `approvalStatus` to `pending`); accept/reject requests; set `finalAmount` on completion; message customers; view earnings analytics; display `isVerified` badge. |
| **Admin** | Approve/reject services & toggle availability; manage users, roles, and technician verification; inspect bookings, transactions, and platform analytics. |

---

## Demo Accounts

Use these seeded/staging credentials to test role-based flows (note that dev-only one-click demo sign-in is disabled outside `development`):

| Role | Email | Password |
| --- | --- | --- |
| **Technician** | `xuhocuwywy@mailinator.com` | `Pa$$w0rd!` |
| **Customer** | `feleteg@mailinator.com` | `Pa$$w0rd!` |
| **Admin** | `xesajapo@mailinator.com` | `Pa$$w0rd!` |

> Testing only — Mailinator is a public inbox, so do not reuse these credentials in production.

---

## Project Structure

```text
fix-mate-client/
├── src/
│   ├── app/                  # (auth), (public), dashboard, payment, api/auth/[...all]
│   ├── components/           # Feature & UI components (bookings, services, payments, charts)
│   ├── constants/            # Categories, nav items, filter definitions
│   ├── hooks/                # use-api, use-dialog-focus
│   ├── lib/                  # auth, auth-client, auth-fetch, api wrappers, roles, formatting
│   ├── types/                # Domain contracts
│   └── proxy.ts              # Optimistic /dashboard guard (paired with server layout checks)
├── next.config.ts
└── package.json
```

---

## Routes

| Group | Paths | Access |
| --- | --- | --- |
| Public | `/`, `/about`, `/services`, `/services/[id]`, `/technicians/[id]` | Public |
| Auth | `/sign-in`, `/sign-up` | Public (redirects signed-in users) |
| Customer | `/dashboard/customer`, `.../bookings`, `.../bookings/[id]/messages`, `.../favorites`, `.../payments` | `customer` |
| Technician | `/dashboard/technician`, `.../add-service`, `.../my-services`, `.../requests`, `.../bookings/[id]/messages` | `technician` |
| Admin | `/dashboard/admin`, `.../users`, `.../services`, `.../bookings`, `.../transactions` | `admin` |
| Shared & Billing | `/dashboard/profile`, `/payment/success`, `/payment/cancel` | Signed-in / Customer |

---

## Quick Start

### Prerequisites
- Node.js `20+`, MongoDB (`fixmate` DB), Google OAuth credentials
- Optional: Stripe test keys (`sk_test_...`, `pk_test_...`, `whsec_...`) and server-side `IMAGE_BB_API_KEY`

### 1. Client (`fix-mate-client`)
```bash
npm install
npm run dev          # http://localhost:3000
npx tsc --noEmit     # Type-check
npm run lint         # ESLint
npm run build        # Production build
```

### 2. Server (`fix-mate-server`)
```bash
node index.js        # http://localhost:5000
npm test             # Security suite (requires both apps + Stripe test keys)
```

> **Windows PowerShell:** If `.ps1` execution policy blocks scripts, use `npm.cmd` and `npx.cmd`.

---

## Environment Variables

### Client (`.env` / `.env.local`)
| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_SECRET` | Signing secret (32+ chars) |
| `BETTER_AUTH_URL` | Canonical client origin (must match `Origin` header) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials |
| `MONGODB_URI` | MongoDB connection string |
| `NEXT_PUBLIC_API_URL` | Express API base URL (e.g., `http://localhost:5000`) |

### Server (`fix-mate-server/.env`)
| Variable | Purpose |
| --- | --- |
| `PORT` | Server port (default `5000`) |
| `CLIENT_ORIGIN` / `CLIENT_URL` | Allowed CORS origin & Stripe redirect base |
| `MONGODB_URI` | Shared MongoDB connection string |
| `STRIPE_SECRET_KEY` / `STRIPE_PUBLISHABLE_KEY` / `STRIPE_WEBHOOK_SECRET` | Stripe Checkout & webhook verification |
| `IMAGE_BB_API_KEY` | Server-side ImgBB upload key |

---

## Security & Reliability

- **Auth boundaries:** Better Auth session cookies stay on Next.js; Express validates Bearer JWTs via JWKS and loads current user roles from MongoDB.
- **Privilege protection:** Sign-up clamps roles to `customer` or `technician` (Google OAuth defaults to `customer`); `/update-user` strips `role` and rejects non-`https:` images; `isVerified` is non-writable by users.
- **Rate limiting:** Better Auth rate limiting is explicitly enabled (100 req/min baseline; 10 req/min on email sign-in/sign-up).
- **Payments & reviews:** One review per `completed` + `paid` booking (`409` on duplicate). Webhook signatures are verified with raw JSON bodies.
- **Input hygiene:** Strict 24-hex ObjectId checks, whitelisted enums/sorts, escaped search regex, no mass assignment, and `403` ownership checks on resource routes.

---

## API Reference

- **Public:** `GET /api/services`, `GET /api/services/:id`, `GET /api/technicians/:id`, `GET /api/technicians/:id/services`, `GET /api/technicians/:id/reviews`, `GET /api/reviews/latest`
- **Services:** `GET /api/services/mine`, `POST /api/services`, `PATCH /api/services/:id`, `DELETE /api/services/:id`
- **Bookings & Social:** `POST /api/bookings`, `GET /api/bookings/mine`, `GET /api/bookings/technician`, `PATCH /api/bookings/:id/status`, `PATCH /api/bookings/:id/review`, `GET|POST /api/bookings/:id/messages`
- **Users & Alerts:** `GET /api/users/me`, `GET|POST|DELETE /api/users/favorites`, `GET /api/users/notifications`, `PATCH /api/users/notifications/read-all`
- **Payments & Uploads:** `GET /api/payments/mine`, `POST /api/payments/create-checkout-session`, `GET /api/payments/verify`, `GET /api/payments/:bookingId/invoice`, `POST /api/payments/webhook`, `POST /api/uploads/image`
- **Admin & Analytics:** `/api/admin/{stats,users,services,bookings,transactions}`, `/api/analytics/{admin,technician,customer}`

Most JSON endpoints return `{ statusCode, success, message, data }`; `authFetch` unwraps `data` and throws `ApiError` on failure, while `authFetchResponse` preserves binary responses (such as invoice PDFs).

---

## Troubleshooting

- **`403 INVALID_ORIGIN` (Better Auth):** Align `BETTER_AUTH_URL`, request `Origin`, and `CLIENT_ORIGIN`.
- **`422 USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL`:** Email is already registered in Better Auth's `user` collection.
- **Webhook not fulfilling payments:** Verify `STRIPE_WEBHOOK_SECRET`, raw body parsing on `/api/payments/webhook`, and unique indexes on `payments.bookingId` and `payments.stripeSessionId`.
- **Stale role in API calls:** Confirm Express reads `req.user.role` from MongoDB after JWKS verification rather than trusting client state.

---

## Author

**Riadul Islam**

- Portfolio: [riaduldev.vercel.app](https://riaduldev.vercel.app)
- GitHub: [github.com/riaduldev](https://github.com/riaduldev)
- LinkedIn: [linkedin.com/in/riaduldev365](https://www.linkedin.com/in/riaduldev365)
