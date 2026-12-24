# FixMate Client

Next.js 16 (App Router) + React 19 frontend for **FixMate** — a smart device and home appliance repair platform connecting customers, verified technicians, and administrators.

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack, `cacheComponents`, `partialPrefetching`, `reactCompiler`)
- **UI & Styling:** React 19, Tailwind CSS v4 (CSS-first tokens in `src/app/globals.css`), shadcn/ui (`base-nova` / `@base-ui/react`), Lucide icons, Recharts, Sonner toasts
- **Auth:** Better Auth (`1.7.31`) with MongoDB adapter, JWT plugin (JWKS for Express API auth), and Google OAuth

## Getting Started

> **Note:** On Windows PowerShell where `npm.ps1`/`npx.ps1` execution is restricted, use `npm.cmd` and `npx.cmd`.

```powershell
npm.cmd install
npm.cmd run dev       # http://localhost:3000
npm.cmd run lint      # ESLint (flat config)
npx.cmd tsc --noEmit  # TypeScript typecheck
npm.cmd run build     # Production build
npm.cmd run start     # Start production server
```

## Environment Variables (`.env`)

| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_SECRET` | Better Auth signing secret |
| `BETTER_AUTH_URL` | Base URL of the Next.js app (e.g. `http://localhost:3000`) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `MONGODB_URI` | MongoDB connection string for Better Auth (`fixmate` db) |
| `NEXT_PUBLIC_API_URL` | Express API base URL (e.g. `http://localhost:5000`) |
| `IMAGE_BB_API_KEY` | ImgBB API key (if used client-side; uploads also proxy through the server) |

## Routes & Features

- **Public (`/`, `/about`, `/services`, `/services/[id]`, `/technicians/[id]`)**
  - Responsive landing page with hero search, how-it-works steps, category cards, featured services, and testimonials
  - Service catalog with URL-synced search, category, service mode, area, sort, and pagination
  - Service details with rating summary, technician card, and booking request form
  - Public technician profile with verified badge, completed jobs, services, and customer reviews
- **Authentication (`/sign-in`, `/sign-up`)**
  - Email/password and Google OAuth via Better Auth, with role selection (`customer` / `technician`) and open-redirect protection
- **Payments (`/payment/success`, `/payment/cancel`)**
  - Stripe Checkout confirmation and backend verification flow
- **Role Dashboards (`/dashboard/*`)**
  - **Admin (`/dashboard/admin`)**: Overview stats & charts, analytics (`/api/analytics/admin`), user role & verification management, service approval, all bookings, and transactions
  - **Technician (`/dashboard/technician`)**: Overview stats & analytics, add/edit/delete/toggle services, manage booking requests, set final amounts, and booking messaging
  - **Customer (`/dashboard/customer`)**: Overview stats & analytics, track bookings with timeline & reviews, Stripe Checkout payments, payment history, and booking messaging
  - **Shared (`/dashboard/profile`)**: Update profile details, avatar upload, and technician specialty/skills/areas
