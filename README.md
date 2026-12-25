# FixMate

**FixMate** is a smart device and home appliance repair platform connecting customers with verified technicians and administrators. Customers browse approved services, send repair requests, and pay only after the job is completed. Technicians manage their services and bookings. Administrators approve services, manage users, and oversee platform analytics.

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
| [10. Payments & Reviews](#10-payments--reviews) | |
| [11. Backend API Integration](#11-backend-api-integration) | |
| [12. Database Collections](#12-database-collections) | |
| [13. Available npm Scripts](#13-available-npm-scripts) | |
| [14. Security Notes](#14-security-notes) | |
| [15. Troubleshooting & Common Issues](#15-troubleshooting--common-issues) | |
| [Credits](#credits) | |

---

## 1. Project Overview

FixMate is a full-stack repair-platform application with three user roles:

- **Customers** - browse services, submit repair requests, track booking status, make payments after completion.
- **Technicians** - list approved services, accept/reject booking requests, set final amounts, message customers, manage their profile.
- **Administrators** - approve/reject services, manage users and roles, view analytics, view all bookings and transactions.

The frontend is built with **Next.js 16.5.3** (App Router, React 19, Turbopack, `reactCompiler`, `cacheComponents`, `partialPrefetching`). The backend is **Express 5 ESM** (`fix-mate-server/index.js`) with MongoDB (`fixmate` database). Auth is handled by **Better Auth 1.7.31** with MongoDB adapter and Google OAuth. The Express API verifies the short-lived JWTs from Better Auth against the Better Auth JWKS endpoint.

---

## 2. Key Features

### By Role

| Role | Features |
|---|---|
| **Customer** | Browse/search services by category, mode, area, search, sort; send booking requests with address and preferred date; track booking timeline (requested -> accepted/in-progress/completed/rejected/cancelled); view booking history with reviews and payments; pay via Stripe Checkout after completion; manage favorites; update profile (name, avatar, phone, area, bio). |
| **Technician** | Add/edit/delete services with category, mode, area, price; manage booking requests (accept/reject, set final amount, complete job); view messages per booking; view earnings and analytics; update specialty, skills, experience, service areas; verification badge (`isVerified`). |
| **Administrator** | Approve/reject services; manage user accounts and roles; view platform stats (users, technicians, services, bookings, revenue); view all bookings with filtering; view transactions and payment history; access admin analytics. |

### Public Features

- Responsive landing page with hero search, category cards, featured services (latest 6 approved + available), how-it-works steps, trust points and testimonials (latest real reviews).
- Service catalog with URL-synced search, category, mode, area and sort filters; pagination.
- Service detail pages with technician card, rating summary, and booking request form.
- Public technician profiles with verified badge, completed jobs, services and reviews.
- About page with platform mission, values and four-step workflow.

### Authentication

- Email/password and Google OAuth via Better Auth.
- Role selection at sign-up: **customer** or **technician** only (admin is never an option; the server clamps to `customer` unless exactly `technician` is requested).
- `/update-user` body has `role` stripped server-side, and a non-https `image` is removed, so users cannot self-elevate or store arbitrary image URLs.
- Better Auth requires an `Origin` header matching the server URL (e.g. `Origin: http://localhost:3000`), otherwise a `403 INVALID_ORIGIN` error is returned.
- Duplicate sign-up -> `422 USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL`.
- Rate limiting on auth endpoints (see section 14).

### Payments & Reviews

- Stripe Checkout sessions; the `customer_email` is prefilled on the checkout form; payment is verified on the webhook.
- Idempotent payment fulfillment shared across checkout, verify and webhook (unique indexes on `bookingId` and `stripeSessionId`).
- Reviews: one review per completed + paid booking (set via `PATCH /api/bookings/:id/review`); latest reviews are public via `GET /api/reviews/latest`.

---

## 3. Technology Stack

| Layer | Technology | Version / Notes |
|---|---|---|
| **Framework** | Next.js | `16.5.3` (App Router, Turbopack, `reactCompiler`, `cacheComponents`, `partialPrefetching`) |
| **UI Library** | React | `19.3.1` |
| **Styling** | Tailwind CSS | `4.3.3` (CSS-first; tokens in `src/app/globals.css` via `@theme inline`; no `tailwind.config.js`) |
| **Component Library** | shadcn/base-nova | `@base-ui/react` (not Radix); lucide icons |
| **Auth** | Better Auth | `1.7.31` + `@better-auth/mongo-adapter` (MongoDB adapter, JWT plugin, Google OAuth) |
| **Charts** | Recharts | `^3.11.3` |
| **Toasts** | Sonner | `^2.0.8` |
| **Animations** | tw-animate-css | `^1.5.0` |
| **Utilities** | `cn`, `class-variance-authority` | `cn` ^0.5.2, `class-variance-authority` ^0.7.1 |
| **Database** | MongoDB | `^7.10.1` (via Better Auth adapter on the server; the client never connects directly) |
| **Theme** | next-themes | `^0.4.6` |
| **HTTP Client** | native `fetch` + `authFetch`/`authFetchResponse` | JWT attached as `Authorization: Bearer <token>` |

> **Important**: The client has **no separate `tailwind.config.js`**. All theme tokens (colors, fonts, radii) are defined in `src/app/globals.css` using the `@theme inline` directive.

---

## 4. Architecture & Frontend-Backend Communication

### Directory Boundaries

The client and server are independent apps (no root manifest/workspace). See section 5 for the folder structure.

### Client -> Server API

All authenticated requests go through `authFetch` / `authFetchResponse` (`src/lib/auth-fetch.ts`):

1. Better Auth provides a short-lived JWT via `GET {API_BASE_URL}/api/auth/token` (via `authClient.$fetch("/token")`).
2. The JWT is sent as `Authorization: Bearer <token>` header.
3. The Express API (`fix-mate-server`) verifies the token against `{CLIENT_ORIGIN}/api/auth/jwks` using the `jose` library.
4. The server reads the email from the verified token, loads the user from MongoDB, and `req.user.role` is always current.

**Unauthenticated (public) endpoints**: `GET /api/services`, `GET /api/services/:id`, `GET /api/technicians/:id`, `GET /api/technicians/:id/services`, `GET /api/technicians/:id/reviews`, `GET /api/reviews/latest`.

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

**API response envelope**: most endpoints return `{ statusCode, success, message, data }` (server `ApiResponse`). `authFetch` unwraps `data` and throws an `ApiError` on non-2xx or `success: false`. Some endpoints (`/health`, notifications, webhook, uploads) use ad-hoc response shapes; the invoice endpoint returns a PDF `Response`.

### Fetch Helpers (client)

- `authFetch(path, init)` - authenticated fetch; returns `data` from the envelope, throws `ApiError` on failure.
- `authFetchResponse(path, init)` - same, but returns the raw `Response` (for binary bodies like invoice PDFs).
- `getServices(params)` - convenience wrapper in `src/lib/api.ts` for `GET /api/services` with URLSearchParams.
- `getServiceById(id)` - wrapper for `GET /api/services/:id`.
- `getFeaturedServices()` - wrapper for the latest 6 approved + available services.
- `getTechnicianById(id)` - wrapper for `GET /api/technicians/:id`.
- `getTechnicianServices(id)` - wrapper for `GET /api/technicians/:id/services`.
- `getLatestReviews(limit = 3)` - wrapper for `GET /api/reviews/latest?limit=N`.
- `getTechnicianReviews(id)` - wrapper for `GET /api/technicians/:id/reviews`.

---

## 5. Project Folder Structure

```
fix-mate-client/
- .env / .env.local (gitignored; names only, see section 8)
- .env.example
- next.config.ts (security headers, images config, cacheComponents, reactCompiler, turbopack CSS)
- package.json, tsconfig.json, eslint.config.mjs, components.json
- src/
  - app/ (route groups (auth), (public), dashboard; root layout, error.tsx, loading.tsx, not-found.tsx, globals.css; api/auth/[...all]/route.ts; payment/success, payment/cancel pages)
  - proxy.ts (Next 16 proxy: /dashboard route guard)
  - components/ (auth, bookings, dashboard, home, payments, services, shared, skeletons, technician, technicians, ui)
  - lib/ (api, auth, auth-client, auth-fetch, auth-redirect, booking-messages, booking-status, favorites, format, image-upload, initials, payment-status, roles, session, status-config, utils)
  - constants/ (categories, dashboard-nav, service-filters)
  - hooks/ (use-api, use-dialog-focus)
  - types/ (admin, analytics, booking, review, service, technician)
```

---

## 6. Application Routes

| Path | Role | Notes |
|---|---|---|
| `/` | Public | Home page: hero, featured services, categories, how-it-works, testimonials |
| `/about` | Public | Platform mission, values, 4-step workflow |
| `/services` | Public | Service catalog with filters (category, search, mode, area, sort, pagination) |
| `/services/[id]` | Public | Service details: booking form, technician card, rating |
| `/technicians/[id]` | Public | Technician profile: services, reviews, info |
| `/sign-in` | Auth | Email/password + Google OAuth; role redirect after sign-in |
| `/sign-up` | Auth | Choose role: customer or technician only (admin never shown) |
| `/dashboard/profile` | All roles | Update profile (name, avatar, phone, area, bio; technician profile fields for technicians) |
| `/dashboard/admin` | Admin | Overview; plus users, services (approval), bookings, transactions |
| `/dashboard/customer` | Customer | Overview; plus bookings, bookings/[id]/messages, favorites, payments |
| `/dashboard/technician` | Technician | Overview; plus add-service, my-services, requests, bookings/[id]/messages |
| `/payment/success` | Customer | Stripe Checkout success handler (verifies the session) |
| `/payment/cancel` | Customer | Stripe Checkout cancellation page |

### Route Guards

- `/dashboard/*` requires `requireUser()` (signed-in), then `requireRole(role)` checks `req.user.role`. Mismatched roles redirect to their own dashboard (`/dashboard/{customer,technician,admin}`). The `src/proxy.ts` proxy also redirects logged-out users hitting `/dashboard/:path*` to `/sign-in?callbackUrl=...`.
- `/sign-in`, `/sign-up` are open to the public; already-signed-in visitors are redirected to their dashboard.
- `/dashboard/profile` is open to all signed-in roles.

---

## 7. Installation & Local Setup

### Prerequisites

- **Node.js**: ^20 (v20+ recommended for Next.js 16 + Turbopack).
- **MongoDB**: A running MongoDB instance (local or Atlas) with the `fixmate` database.
- **Stripe account** (optional for payments): `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`.
- **Google OAuth** (for Google sign-in): `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- **ImgBB** (optional for image uploads): `IMAGE_BB_API_KEY` on the server.

### Windows PowerShell

> **Note**: Windows PowerShell blocks `npm.ps1`/`npx.ps1` by default. Use `npm.cmd` and `npx.cmd` (with `.cmd` extension).

```powershell
# 1. Install dependencies (client)
cd fix-mate-client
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
```

### Linux / macOS

```bash
cd fix-mate-client
npm install
npm run dev          # http://localhost:3000
npm run lint         # ESLint
npx tsc --noEmit     # TypeScript typecheck
npm run build        # Production build
npm run start        # Production server
```

### Server setup

The server (`fix-mate-server/`) is an Express 5 ESM app. Start it with:

```bash
cd fix-mate-server
node index.js        # listens on PORT (default 5000)
```

The server loads its env from `fix-mate-server/.env` (see section 8). To run the automated security test suite (section 13), start both apps first (client on port 3000, server on port 5000).

---

## 8. Environment Variables

All client env vars are stored in `fix-mate-client/.env` (gitignored). Real values live in each app's `.env`; the following names are required:

| Variable | Purpose | Example / Default |
|---|---|---|
| `BETTER_AUTH_SECRET` | Better Auth signing secret (random strong string) | **your-secret-here** (32+ chars, base64 recommended) |
| `BETTER_AUTH_URL` | Base URL of the Next.js app (must match `Origin` header) | `http://localhost:3000` (dev) or your Vercel URL (prod) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | **your-google-client-id** (from Google Cloud Console) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | **your-google-client-secret** (from Google Cloud Console) |
| `MONGODB_URI` | MongoDB connection string (Atlas or local) | `mongodb://localhost:27017` (local) or your Atlas URI |
| `NEXT_PUBLIC_API_URL` | Express API base URL (fix-mate-server) | `http://localhost:5000` (dev) or your server URL (prod) |
| `IMAGE_BB_API_KEY` | ImgBB API key (for image uploads; server-side only) | *(not set)* |

Server env vars (in `fix-mate-server/.env`):

| Variable | Purpose | Default |
|---|---|---|
| `PORT` | Server listen port | `5000` |
| `CLIENT_ORIGIN` | CORS origin (must match the client's URL; `credentials: true`) | - |
| `CLIENT_URL` | Stripe redirect base (falls back to `CLIENT_ORIGIN`) | - |
| `MONGODB_URI` | MongoDB connection string (same as client) | - |
| `IMAGE_BB_API_KEY` | ImgBB API key (image uploads) | - |
| `STRIPE_SECRET_KEY` | Stripe secret key (payments) | - |
| `STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (payments) | - |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | - |

### `.env` Example (do not commit real secrets)

```env
# client
BETTER_AUTH_SECRET=your-random-secret-here
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
MONGODB_URI=mongodb://localhost:27017
NEXT_PUBLIC_API_URL=http://localhost:5000
IMAGE_BB_API_KEY=your-imgbb-key

# server
PORT=5000
CLIENT_ORIGIN=http://localhost:3000
CLIENT_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

---

## 9. Authentication, JWT & Role-Based Access

### Better Auth Configuration (client: `src/lib/auth.ts`)

- **MongoDB adapter** - the `user` collection IS the application's users collection. Never create a duplicate `users` collection.
- **Email & password** - enabled, `minPasswordLength: 6`.
- **Google OAuth** - configured via `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`.
- **Additional user fields** - `role` (default `customer`), `phone`, `area`, `bio`, plus technician profile fields: `specialty`, `skills`, `experience`, `serviceAreas`, `favoriteServiceIds`; `isVerified` is `input: false` (users can never set it).
- **Role clamping** - `databaseHooks.user.create.before`: if exactly `technician` is requested, the role is `technician`; anything else (including a client-sent `admin`) becomes `customer`. This covers Google OAuth (always creates a `customer`).
- **Role deletion on profile update** - `hooks.before` (`createAuthMiddleware`) deletes `role` from `/update-user` bodies so users cannot self-elevate.
- **Image validation on sign-up/update** - `hooks.before` also removes a non-https `image` (only `https:` URLs are accepted) for `/update-user` and `/sign-up/email`.
- **Rate limiting (Better Auth)** - `rateLimit` is explicitly enabled (Better Auth only enables it by default in production): baseline 100 requests/minute/IP; custom rules of 10 requests/minute for `/sign-in/email` and `/sign-up/email`.
- **JWT plugin** - `plugins: [jwt()]`; the single source of truth for the Express API's JWKS verification.

### Client-Side Auth

- `src/lib/auth-client.ts` is the single `authClient` instance (`createAuthClient` with `jwtClient()` + `inferAdditionalFields<typeof auth>()`).
- Use `authClient.useSession()` to read the current session.
- Use `authClient.signIn.email()`, `authClient.signUp.email()`, `authClient.signIn.social()`, `authClient.updateUser()`, `authClient.signOut()`.
- Protected API calls use `authFetch` / `authFetchResponse` (see section 4).
- Session cookie never leaves the Next.js app; the Express API verifies via JWKS.

### Role Hierarchy

| Role | Dashboard | Notes |
|---|---|---|
| `customer` | `/dashboard/customer` | Default for Google OAuth and new sign-ups. |
| `technician` | `/dashboard/technician` | Requested role may be clamped to `customer` by server hooks. |
| `admin` | `/dashboard/admin` | Promoted only through a trusted admin-only process (not via client form). |

`normalizeRole(user)` in `src/lib/roles.ts` safely falls back to `customer` when the role is missing or any value other than `"technician"` or `"admin"`.

---

## 10. Payments & Reviews

### Stripe Checkout

- `POST /api/payments/create-checkout-session` (customer only). Body: `{ bookingId }` (other fields are ignored). The booking must belong to the caller, have status `completed`, not be paid yet, and have a valid `finalAmount > 0`.
- An existing open session for the booking is reused; the `customer_email` is prefilled on the Stripe Checkout form (from the booking's customer email or the signed-in user's email).
- The Checkout session is created with `mode: "payment"`, USD, `unit_amount = round(finalAmount * 100)`, `success_url = {CLIENT_URL}/payment/success?session_id=...`, `cancel_url = {CLIENT_URL}/payment/cancel`, and metadata `{ bookingId, customerEmail }`.
- The session id is stored on the booking (`stripeCheckoutSessionId`) for reuse.

### Payment Verification & Webhook

- `GET /api/payments/verify?session_id=cs_...` (customer only). `session_id` must start with `cs_`; the session is fetched from Stripe; ownership is checked via metadata (`customerEmail`/`customerId` vs the token). If the session is `paid`, the shared fulfillment runs.
- `POST /api/payments/webhook` (no auth; raw JSON body; signature verified with `stripe.webhooks.constructEvent`). Only `checkout.session.completed` triggers fulfillment; all other events are acknowledged.

### Idempotent Payment Fulfillment

- All three paths share `fulfillPayment(session)`: upsert the payment document (unique index on `bookingId`), then flip the booking to `paymentStatus: "paid"` (only if not already paid) and send `payment_success` notifications.
- Unique indexes on `payments.bookingId` and `payments.stripeSessionId` make duplicate webhook events safe: exactly one payment is created per booking.

### Reviews

- `PATCH /api/bookings/:id/review` (customer only). The booking must belong to the caller and be `completed` with `paymentStatus: "paid"`. One review per booking (a second one returns 409). Body: `{ rating: 1-5 (integer), review: 1-300 chars }`.
- `GET /api/reviews/latest?limit=N` (public). Latest reviews whose booking is `completed` + `paid`; `limit` defaults to 3, clamped to 1-6; returns whitelisted fields only (id, rating, review, serviceTitle, customerName, customerImage, createdAt).
- `GET /api/technicians/:id/reviews` (public). Reviews of the technician's completed + paid bookings, with `averageRating`, `reviewCount` and a rating distribution.

---

## 11. Backend API Integration

### Public Endpoints

| Endpoint | Description |
|---|---|
| `GET /api/services` | Only `approvalStatus:"approved"` + `isAvailable:true` are ever returned. Query params (invalid values are ignored): `page` (default 1), `limit` (default 9, clamped 1-24), `category` (exact match), `mode` (only `Home Visit` or `Shop Drop-off`), `area` (exact match), `search` (escaped regex, case-insensitive, matches title or category), `sort` (`newest` default; also `price_asc`, `price_desc`). |
| `GET /api/services/:id` | Details of one approved + available service; attaches the technician's public profile summary. |
| `GET /api/technicians/:id` | Public technician profile (whitelisted fields only; email/phone/auth never returned). |
| `GET /api/technicians/:id/services` | The technician's approved + available services. |
| `GET /api/technicians/:id/reviews` | Reviews of the technician's completed + paid bookings, with average rating and distribution. |
| `GET /api/reviews/latest?limit=N` | Latest completed + paid booking reviews (see section 10). |

### Services (technician-only writes)

| Endpoint | Method | Auth | Notes |
|---|---|---|---|
| `/api/services/mine` | GET | Bearer JWT + technician | Lists the signed-in technician's own services (any approval state). |
| `POST /api/services` | POST | Bearer JWT + technician | Create a service. Body: `title` (a string of at least 5 characters), `category` (whitelist: Smartphone, Laptop & PC, Air Conditioner, Refrigerator, TV, Washing Machine, Electrical), `startingPrice` (finite number > 0), `serviceMode` (Home Visit or Shop Drop-off); optional strings: `description`, `serviceArea`, `estimatedDuration`; `image` must be empty or an https URL. Unknown fields are ignored (no mass assignment); `technicianId`/`approvalStatus` are set server-side (`pending`). |
| `PATCH /api/services/:id` | PATCH | Bearer JWT + technician | Partial update. Only sent fields are checked (`title` (>= 5 characters), `category` whitelist, `startingPrice` (> 0, finite), `serviceMode` whitelist, optional strings, `image` empty/https, `isAvailable` boolean if sent). An empty patch returns 400. Any content change resets `approvalStatus` to `pending`. Ownership enforced (403 if the service belongs to another technician). |
| `DELETE /api/services/:id` | DELETE | Bearer JWT + technician | Ownership enforced; then deletes. |
| `GET /api/services/:id` | GET | None (public) | Only approved + available services are visible. |

### Bookings, Messages, Reviews

| Endpoint | Method | Auth | Notes |
|---|---|---|---|
| `POST /api/bookings` | POST | Bearer JWT + customer | Body: `serviceId` (24-hex), `phone` (6-20 chars), `address` (10-300 chars), `issueDescription` (20-1000 chars), `preferredDate` (YYYY-MM-DD, not in the past). Status is forced to `requested`, `paymentStatus: "unpaid"`. One active request per customer+service (409). Creates a notification for the technician. |
| `GET /api/bookings/mine` | GET | Bearer JWT + customer | Lists the caller's bookings (newest first). |
| `GET /api/bookings/technician` | GET | Bearer JWT + technician | Lists bookings assigned to the caller. |
| `PATCH /api/bookings/:id/status` | PATCH | Bearer JWT + owner (customer or assigned technician; admins bypass) | Status transitions: customer: `requested` -> `cancelled`; technician: `requested` -> `accepted|rejected`, `accepted` -> `in-progress`, `in-progress` -> `completed`. Completing requires `finalAmount` (finite number > 0). Repeating the current status is a 409. Ownership enforced (403 otherwise). |
| `PATCH /api/bookings/:id/review` | PATCH | Bearer JWT + customer (booking owner) | Booking must be `completed` + `paymentStatus:"paid"`; one review per booking (409). Body: `{ rating: 1-5 integer, review: 1-300 chars }`. |
| `GET /api/bookings/:id/messages` | GET | Bearer JWT + participant (booking's customer or assigned technician) | Conversation; marks unread messages read for the participant. |
| `POST /api/bookings/:id/messages` | POST | Bearer JWT + participant | Body: `{ message }` (string, 1-1000 chars after trim). |

### Users (profile, Favorites, Notifications)

| Endpoint | Method | Auth | Notes |
|---|---|---|---|
| `GET /api/users/me` | GET | Bearer JWT | Whitelisted own profile fields (id, name, email, image, role, phone, area, bio, createdAt). |
| `GET /api/users/favorites` | GET | Bearer JWT + customer | Caller's favorites (ids resolved to approved + available services; stale ids dropped). |
| `POST /api/users/favorites/:serviceId` | POST | Bearer JWT + customer | Adds a favorite (idempotent via `$addToSet`). |
| `DELETE /api/users/favorites/:serviceId` | DELETE | Bearer JWT + customer | Removes a favorite (idempotent via `$pull`). |
| `GET /api/users/notifications` | GET | Bearer JWT | Lists the caller's notifications (newest first). |
| `GET /api/users/notifications/unread-count` | GET | Bearer JWT | Returns `{ count }`. |
| `PATCH /api/users/notifications/read-all` | PATCH | Bearer JWT | Marks all the caller's notifications read. |
| `PATCH /api/users/notifications/:id/read` | PATCH | Bearer JWT | Marks one notification read; 404 if the id is not among the caller's notifications. |

### Payments

| Endpoint | Method | Auth | Notes |
|---|---|---|---|
| `GET /api/payments/mine` | GET | Bearer JWT + customer | Caller's payment records (only written by `fulfillPayment`), newest first. |
| `POST /api/payments/create-checkout-session` | POST | Bearer JWT + customer | Body: `{ bookingId }` only; see section 10. |
| `GET /api/payments/verify` | GET | Bearer JWT + customer | Query: `session_id` (must start with `cs_`); see section 10. |
| `GET /api/payments/:bookingId/invoice` | GET | Bearer JWT + customer + booking ownership | Booking must belong to the caller; the payment must exist and be `paid`. Returns a PDF (`application/pdf`). |
| `POST /api/payments/webhook` | POST | None (Stripe signature; raw JSON body) | Only `checkout.session.completed` triggers fulfillment; see section 10. |

### Admin (all routes: Bearer JWT + admin)

| Endpoint | Method | Notes |
|---|---|---|
| `GET /api/admin/stats` | GET | Counters: users, technicians, services by approvalStatus, bookings by status, total revenue from paid payments. |
| `GET /api/admin/users` | GET | All accounts (projection excludes password/hash/token). |
| `PATCH /api/admin/users/:id/role` | PATCH | Body: `role` in {customer, technician, admin}; cannot change your own role. |
| `PATCH /api/admin/users/:id/verify` | PATCH | Body: `isVerified` must be boolean; target must be a technician. |
| `GET /api/admin/services` | GET | All services (any approval state). |
| `PATCH /api/admin/services/:id` | PATCH | Body: optional `approvalStatus` (pending/approved/rejected) and/or `isAvailable` (boolean); an empty patch returns 400. |
| `GET /api/admin/bookings` | GET | All bookings. |
| `GET /api/admin/transactions` | GET | All payment records. |

### Analytics

| Endpoint | Method | Auth | Notes |
|---|---|---|---|
| `GET /api/analytics/admin` | GET | admin | Platform totals, paid revenue, latest 5 bookings, monthly revenue, booking status distribution. |
| `GET /api/analytics/technician` | GET | technician | Caller-scoped: assigned bookings, earnings from paid payments, monthly completed jobs. |
| `GET /api/analytics/customer` | GET | customer | Caller-scoped: booking counts, total paid amount, latest bookings, status distribution. |

### Uploads

| Endpoint | Method | Auth | Notes |
|---|---|---|---|
| `POST /api/uploads/image` | POST | Bearer JWT | Multipart form-data, field `image`. The file must have an `image/*` mimetype, be at most 5 MB, and pass magic-byte sniffing (PNG, JPEG, GIF, WebP, BMP) - spoofed mimetypes are rejected. Requires `IMAGE_BB_API_KEY` on the server; the image is uploaded to ImgBB server-side. |

### Validation & Security Rules (server)

- All path params must be valid 24-hex ObjectIds (400 otherwise).
- Service `category` and `serviceMode` are whitelisted; `sort` is whitelisted (`newest`, `price_asc`, `price_desc`); invalid values are ignored/fall back to defaults.
- `search` is escaped before building the RegExp (no regex injection).
- No mass assignment: unknown body fields are ignored on service create/update; privileged fields (`role`, `isVerified`, `approvalStatus`, `technicianId`) are never taken from request bodies.
- Ownership checks on every `:id` endpoint (403 otherwise): service edit/delete (own services), booking status/messages/review (own bookings; messages only for the two participants), invoice (booking owner), notifications (own notification ids), payment checkout/verify/invoice (booking owner).
- Role guards: `verifyToken` (401 without valid JWT), `verifyAdmin`/`verifyTechnician`/`verifyCustomer` (403 on mismatch).
- Booking status transitions are enforced (see table above); completing requires `finalAmount > 0`.

---

## 12. Database Collections

MongoDB database: `fixmate`.

| Collection | Purpose | Notes |
|---|---|---|
| `user` | Better Auth users (email, password hash, role, additional fields) | **This IS the app's users collection** - never create a duplicate. |
| `session` | Better Auth sessions (JWT, cookies) | Managed by Better Auth MongoDB adapter. |
| `account` | OAuth accounts (Google) | Managed by Better Auth. |
| `verification` | Email verification tokens | Managed by Better Auth. |
| `services` | Repair service listings (title, category, startingPrice, serviceMode, serviceArea, description, image, estimatedDuration, technicianId, approvalStatus, isAvailable) | Queryable via `GET /api/services`. |
| `bookings` | Repair requests (customerId, serviceId, status, paymentStatus, finalAmount, messages, statusHistory) | Status lifecycle: requested -> accepted/in-progress/completed/rejected/cancelled; one active request per customer+service. |
| `payments` | Payment records (Stripe session/transaction, amount, bookingId, paymentStatus, paidAt, stripeSessionId) | Unique indexes on `bookingId` and `stripeSessionId` for idempotent `fulfillPayment`. |
| `reviews` | Review documents (rating, review, bookingId, serviceId, customer info) | Linked to completed + paid bookings; counted on technician profiles and in latest reviews. |

Notifications are embedded on the `user` documents (`notifications` array).

---

## 13. Available npm Scripts

### Client (`fix-mate-client`)

| Script | Description |
|---|---|
| `npm.cmd run dev` | Start development server on http://localhost:3000 (Turbopack). |
| `npm.cmd run build` | Production build (`next build`). |
| `npm.cmd run start` | Start production server (`next start`). |
| `npm.cmd run lint` | ESLint (flat config, `eslint.config.mjs`). |
| `npx.cmd tsc --noEmit` | TypeScript type-check (no emit). |

### Server (`fix-mate-server`)

| Command | Description |
|---|---|
| `node index.js` | Start the server (listens on `PORT`, default 5000). |
| `npm test` | Runs `node tests/security.test.mjs`. Requires both apps running (client on port 3000, server on port 5000) and Stripe test keys (`sk_test_...`) + `STRIPE_WEBHOOK_SECRET` in the server `.env`; test users are created with `@example.com` addresses and deleted afterwards. Payment/webhook tests are skipped without Stripe test keys. |

---

## 14. Security Notes

### Client

- **Never trust client-submitted `role`** - the server clamps role on creation and strips it from `/update-user` bodies. The `normalizeRole()` helper safely falls back to `customer` for any unexpected value.
- **Better Auth `Origin` check** - always send `Origin: http://localhost:3000` (dev) or the production URL (prod). Missing origin -> `403 INVALID_ORIGIN`.
- **Non-https image URLs are rejected** - `hooks.before` removes a non-https `image` from `/update-user` and `/sign-up/email` bodies.
- **Open-redirect guard** - `getSafeRedirectTarget()` in `src/lib/auth-redirect.ts` only allows site-relative callback URLs.
- **Rate limiting on auth** - Better Auth rate limit is explicitly enabled (100 req/min/IP baseline; sign-in/sign-up capped at 10 req/min).
- **Security headers** - `next.config.ts` applies `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and `Strict-Transport-Security: max-age=31536000; includeSubDomains` to every response.
- **No secrets in the client bundle** - only `NEXT_PUBLIC_API_URL` is exposed; server-only secrets (`MONGODB_URI`, `GOOGLE_CLIENT_ID/SECRET`, `IMAGE_BB_API_KEY`, Stripe keys) are never referenced in `src/`.
- **No XSS sinks** - no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or `javascript:` hrefs; user/DB strings are rendered as JSX text.

### Server

- **Security headers** - `index.js` sets the same conservative headers on every response; `x-powered-by` is disabled.
- **API rate limiting** - a fixed-window limiter (300 requests / 60 s / IP) applies to all `/api` routes; the Stripe webhook is exempt (it is signature-verified instead).
- **Request body size** - `express.json({ limit: "100kb" })`; the webhook uses `express.raw({ type: "application/json" })` **before** `express.json()`.
- **JWT verification** - `verifyToken` verifies against `{CLIENT_ORIGIN}/api/auth/jwks` (issuer/audience = `CLIENT_ORIGIN`), reads the email from the verified token, and loads the user from MongoDB so `req.user.role` is current.
- **Role guards** - `verifyAdmin`/`verifyTechnician`/`verifyCustomer` check `req.user.role` (403 on mismatch). Never trust a `role` field from a body.
- **Ownership checks** - every `:id` endpoint verifies the caller owns the record (403 otherwise).
- **Validation / no mass assignment** - service create/update, admin service PATCH, admin role/verify PATCH, booking create/status/review, review, and upload inputs are whitelisted/validated; unknown fields are ignored.
- **Image rules** - service `image` must be empty or an https URL; uploads must pass magic-byte sniffing (PNG, JPEG, GIF, WebP, BMP) and a 5 MB size cap; the mimetype is not trusted.
- **Regex injection** - `search` is escaped before building the RegExp.
- **Webhook** - signature verified with `STRIPE_WEBHOOK_SECRET`; duplicate events cannot create duplicate payments (idempotent `fulfillPayment` + unique indexes).

---

## 15. Troubleshooting & Common Issues

| Issue | Cause | Fix |
|---|---|---|
| `403 INVALID_ORIGIN` during sign-in/sign-up | Better Auth `Origin` header not matching server URL | Add `Origin: http://localhost:3000` (or the dev server URL) to request headers. In curl: `-H "Origin: http://localhost:3000"`. |
| `422 USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL` | Duplicate email sign-up | Use a different email, or delete the existing user/session from MongoDB. |
| Services not appearing on `/services` | Backend `approvalStatus` not `"approved"` or `isAvailable` not `true` | Ensure services are approved with `approvalStatus: "approved"` and `isAvailable: true` (admin PATCH). |
| `useSearchParams()` error in Next.js 16 | `useSearchParams()` must be inside `<Suspense>` | Wrap the form/page in `<Suspense>` boundary (see SignInPage, ServicesPage, HomePage). |
| Dynamic data inside Suspense throws during prerender | Forgetting `await connection()` outside try/catch | Add `await connection()` from `next/server` at the top of the async function, **outside** `try/catch` (see ServiceDetailsPage, FeaturedServices). |
| `params`/`searchParams` are Promises in App Router | Next 16 Promises for dynamic params | Always `await` them: `const { id } = await params;`. |
| Tailwind classes not applying | CSS-first v4 tokens in `globals.css`, no `tailwind.config.js` | Ensure `@import "tailwindcss"` and `@theme inline` are at the top of `src/app/globals.css`. |
| `npm.ps1` execution policy blocks npm | Windows PowerShell restriction | Use `npm.cmd` and `npx.cmd`. |
| Google OAuth redirect loop | `callbackURL` not matching a valid route, or `Origin` mismatch | Use `/dashboard/customer` or `/dashboard/technician` as `callbackURL` for Google; ensure `Origin` header is sent. |
| Image upload not working | `IMAGE_BB_API_KEY` missing on server | Add `IMAGE_BB_API_KEY` to server `.env`; the client proxy requires it for uploads. |
| `STRIPE_WEBHOOK_SECRET` empty | Webhook not configured | Set `STRIPE_WEBHOOK_SECRET` in server `.env` (obtain from `stripe listen --forward-to=CLIENT_ORIGIN/api/payments/webhook`). |
| TypeScript error: Cannot find module `@/*` | Path aliases not resolved | Ensure `tsconfig.json` has `"@/*": ["./src/*"]`. Restart IDE/terminal. |

---

## Credits

- **Framework**: Next.js 16.5.3 + React 19
- **Auth**: Better Auth 1.7.31 + MongoDB adapter
- **UI**: shadcn/base-nova (@base-ui/react), lucide-react
- **Styling**: Tailwind CSS v4 (CSS-first)
- **Charts**: Recharts
- **Toasts**: Sonner
- **Animations**: tw-animate-css

---

*Generated for FixMate - a full-stack device and home appliance repair platform.*
