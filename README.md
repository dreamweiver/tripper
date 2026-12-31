# Tripper

Mobile-first trip planner — build day-by-day itineraries with travel times, opening-hours checks, meal placeholders, nearby suggestions, and a map view. Built on OpenStreetMap, no API keys required.

**Live demo:** https://tripper-rho.vercel.app (deployed on Vercel)

## Features

- **Personal sign-in** — access is protected by a personal account (Google, GitHub, Apple or email) managed by [Clerk](https://clerk.com); the sign-in screen is shown before any trip is visible.
- **Trips** — create trips with destination search, dates and a destination photo; edit or delete them; data is stored locally in the browser.
- **Day-by-day itinerary** — add places between stops via the connector "+" button (always visible on touch devices, revealed on hover/focus on desktop), add notes, and jump to a day (scrolls just below the sticky header).
- **Travel times** — walking, cycling and driving estimates between stops (OSRM), with a per-leg travel-mode picker.
- **Opening-hours checks** — warns when a stop is planned outside its opening hours.
- **Meal placeholders & nearby suggestions** — breakfast/lunch/dinner anchors and nearby places from OpenStreetMap (Overpass).
- **Map view** — all stops on an interactive map with popups; planner tabs switch between list and map.
- **Print, export & share** — print the itinerary (or save it as PDF) from the browser to keep a copy for offline use, or share it by email. Live data such as travel times, opening hours and maps needs an internet connection.
- **PWA** — installable and works well on small screens.
- **Responsive, mobile-first UI** — Tailwind CSS utilities; compact header on small screens.
- **Accessible** — skip link, landmarks, labelled tabs and dialogs (Radix), contrast-checked colours, per-screen document titles, reduced-motion support.

## Monorepo layout

- `frontend/` — Vite + React 19 PWA (Tailwind CSS)
- `backend/` — Express 5 API (search, destinations, nearby, route; Nominatim, Photon, Overpass and OSRM providers)
- `shared/` — shared TypeScript types and travel helpers (`@tripper/shared`)

## Prerequisites

- Node 22+
- pnpm (via `corepack enable`)

## Setup

```bash
pnpm install
```

## Development

```bash
pnpm --filter @tripper/frontend dev   # http://localhost:5173
pnpm --filter @tripper/backend dev    # http://localhost:3001
```

The frontend dev server proxies `/api` to the backend.

### Sign-in (optional)

Sign-in is handled by [Clerk](https://clerk.com), so you log in with your own personal account and Tripper never sees or stores your password. Copy `frontend/.env.example` to `frontend/.env.local` and set `VITE_CLERK_PUBLISHABLE_KEY` (the publishable key from the Clerk dashboard) to enable it; when it is unset the app runs without authentication. On Vercel, add the same variable under Project Settings → Environment Variables and redeploy.

### Trip sync and database migrations

Signed-in trips are synced to a [Neon](https://neon.com) Postgres database, with local storage acting as a cache. The backend needs `DATABASE_URL` (Neon connection string) and `CLERK_SECRET_KEY`; for local work put them in `backend/.env.local`, and on Vercel add them as secret variables.

Apply schema changes (`backend/migrations/*.sql`, applied in order and tracked in `schema_migrations`) with:

```bash
pnpm migrate                                  # uses DATABASE_URL from backend/.env.local
DATABASE_URL='<connection string>' pnpm migrate   # target another branch, e.g. production
```

Re-running is safe; already-applied files are skipped. To change the schema, add a new numbered file such as `002_*.sql` and run the command against each database.

## Quality gate (run before every commit)

```bash
pnpm run check   # lint + format + typecheck + tests
```

## Testing and CI

- Jest + React Testing Library in every package; each package enforces a minimum of **80%** coverage (statements, branches, functions, lines).
- CI (`.github/workflows/ci.yml`) runs lint, format check, typecheck, tests with coverage and build.
- On pull requests, a sticky comment reports total tests, lint errors/warnings and coverage per package (`scripts/ci-report.mjs`). Pull requests from forks only get the job summary.

```bash
pnpm run test:ci     # tests with coverage, writes .ci/*.json
pnpm run lint:ci     # eslint JSON report
pnpm run report:ci   # builds .ci/report.md
```

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS, Radix UI, Express 5, pnpm workspaces, Jest + React Testing Library, ESLint, Prettier, vite-plugin-pwa.
