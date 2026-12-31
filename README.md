# Tripper

Mobile-first trip planner — build day-by-day itineraries with travel times, opening-hours checks, meal placeholders, nearby suggestions, and a map view. Built on OpenStreetMap, no API keys required.

**Live demo:** https://tripper-rho.vercel.app

## Features

- **Trips** — create trips with destination search, dates and a destination photo; edit or delete them; data is stored locally in the browser.
- **Day-by-day itinerary** — add places between stops via the connector "+" button (always visible on touch devices, revealed on hover/focus on desktop), add notes, and jump to a day (scrolls just below the sticky header).
- **Travel times** — walking, cycling and driving estimates between stops (OSRM), with a per-leg travel-mode picker.
- **Opening-hours checks** — warns when a stop is planned outside its opening hours.
- **Meal placeholders & nearby suggestions** — breakfast/lunch/dinner anchors and nearby places from OpenStreetMap (Overpass).
- **Map view** — all stops on an interactive map with popups; planner tabs switch between list and map.
- **Export & share** — export the itinerary as PDF or share it by email.
- **PWA** — installable and works well on small screens.
- **Responsive, mobile-first UI** — Tailwind CSS utilities; compact header on small screens.
- **Accessible** — skip link, landmarks, labelled tabs and dialogs (Radix), contrast-checked colours, per-screen document titles, reduced-motion support.

## Monorepo layout

- `frontend/` — Vite + React 19 PWA (Tailwind CSS)
- `backend/` — Express 5 API (search, destinations, nearby, route; Nominatim, Photon, Overpass and OSRM providers)
- `shared/` — shared TypeScript types and travel helpers (`@tripper/shared`)
- `api/index.js` + `vercel.json` — bundled Vercel function and routing (`scripts/build-api.mjs`)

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

## Deploying to Vercel

The web app and API deploy together as a single Vercel project:

1. Import the repository in Vercel (framework preset: **Other**; root directory: repository root).
2. The settings in `vercel.json` are used as-is: `pnpm install --frozen-lockfile`, build `pnpm run build:api && pnpm --filter @tripper/frontend build`, output `frontend/dist`.
3. `/api/*` is served by `api/index.js` (the Express app, bundled with esbuild by `pnpm run build:api` — commit the regenerated file when backend code changes) and everything else falls back to the SPA, so no environment variables are needed.

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS, Radix UI, Express 5, pnpm workspaces, Jest + React Testing Library, ESLint, Prettier, vite-plugin-pwa.
