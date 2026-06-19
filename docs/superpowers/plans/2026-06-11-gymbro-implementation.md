# GYMBRO Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy a responsive personal workout tracker with a populated exercise catalog, alternative routine blocks, set logging, and progress charts.

**Architecture:** A React SPA calls a Hono API in the same Cloudflare Worker. D1 stores the normalized exercise catalog, routine templates, workout sessions, and individual sets; pure TypeScript modules calculate progress metrics and initialize workout drafts.

**Tech Stack:** React 19, TypeScript, Vite, Hono, Zod, Recharts, Cloudflare Workers, D1, Vitest.

---

### Task 1: Domain rules and tests

- [ ] Add failing tests for load conversion, estimated one-rep max, volume, and progress points.
- [ ] Add failing tests for selecting exactly one alternative per routine block.
- [ ] Implement the minimal domain modules and run `npm test`.

### Task 2: D1 schema and seed data

- [ ] Create normalized D1 migrations with indexes and foreign keys.
- [ ] Create a deterministic catalog importer for Free Exercise DB.
- [ ] Seed the user's Push, Pull, and Legs templates and baseline set history.
- [ ] Apply migrations with `npm run db:local` and verify row counts.

### Task 3: Worker API

- [ ] Add failing validation tests for workout save payloads.
- [ ] Implement bootstrap, exercise search, workout save/complete, history, and progress endpoints.
- [ ] Generate Worker binding types and verify TypeScript.

### Task 4: Responsive application

- [ ] Build the shell, dashboard, routine picker, active workout, exercise catalog, history, and progress views.
- [ ] Add local draft persistence and API synchronization.
- [ ] Match the approved dark/lime desktop and mobile design reference.

### Task 5: Verification and deployment

- [ ] Run tests, lint, type checking, and production build.
- [ ] Verify API and D1 behavior locally.
- [ ] Verify desktop and mobile flows in the browser.
- [ ] Create the remote D1 database, apply migrations, deploy the Worker, and smoke-test the public URL.
