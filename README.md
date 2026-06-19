# Gymbro

Gymbro is a responsive workout tracker for logging routines, exercises, sets, reps, weights, training time, and progress charts.

Production app: https://gymbro.juanjosegalvizrozo3.workers.dev

## Features

- Responsive React app for desktop and mobile.
- Exercise database seeded through Cloudflare D1 migrations.
- Push, Pull, and Legs routine tracking.
- Workout drafts that keep running if the page is refreshed or reopened.
- Set logging with weight, unit, reps, RIR, completion, and failure flags.
- Routine editor for adding, removing, and reordering exercises.
- Custom exercise and routine creation.
- Progress charts and workout history from completed sessions.
- Cancel active workout flow that excludes cancelled sessions from stats.

## Tech Stack

- React 19
- TypeScript
- Vite
- Hono
- Cloudflare Workers
- Cloudflare D1
- Recharts
- Vitest

## Local Development

```bash
npm install
npm run dev
```

## Checks

```bash
npm test
npm run lint
npm run build
```

## Cloudflare

The app expects a D1 database binding named `DB` and an `APP_TOKEN` secret for API access.

```bash
npm run db:local
npm run deploy
```

Do not commit `.dev.vars`, `.wrangler`, `dist`, or other local/generated files.
