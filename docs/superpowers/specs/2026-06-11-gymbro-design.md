# GYMBRO Design

## Goal

Create a responsive personal workout tracker for desktop and mobile, deployed as a full-stack Cloudflare Worker with D1 persistence.

## Product behavior

- The dashboard shows the next routines, recent volume, personal records, and strength trends.
- Push, Pull, and Legs routines are preloaded from the user's supplied routine.
- A routine block can be fixed or contain alternatives. Alternative blocks allow exactly one exercise per workout.
- Every set stores load, unit (`kg`, `lb`, or `plates`), reps, RIR/failure, completion, and notes.
- Active workouts autosave locally and to D1. Completed workouts become immutable history entries used by progress charts.
- The exercise library is seeded from the open Free Exercise DB dataset and extended with the user's machine/cable variations.
- Progress uses normalized kilograms for kg/lb loads, estimated one-rep max, volume, and best-set trends. Plate-based loads remain a separate series.

## Architecture

- React 19 + Vite single-page application.
- Cloudflare Worker API built with Hono.
- Cloudflare D1 tables for exercises, routine templates, alternative blocks, sessions, exercises, and sets.
- Cloudflare Workers Static Assets serves the built React app with SPA fallback.
- No public account system in v1. This is a personal deployment and avoids storing credentials in the browser.

## Visual system

Near-black surfaces, off-white text, electric-lime actions, amber records, condensed athletic headings, and large touch targets. Desktop uses a persistent sidebar; mobile uses a bottom navigation and workout-first layout.

## Data safety

All Worker queries use bound D1 prepared statements. Payloads are validated before writes. Workout drafts persist in local storage and are synchronized after each completed set.

## Verification

Unit tests cover load conversion, strength metrics, routine alternative selection, and API payload validation. Build, lint, local D1 migration, API requests, and desktop/mobile browser flows are verified before deployment.
