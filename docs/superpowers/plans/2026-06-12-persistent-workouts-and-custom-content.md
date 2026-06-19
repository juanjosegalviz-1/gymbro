# Persistent Workouts and Custom Content Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add persistent resumable workouts, a server-backed elapsed timer, custom exercises, and custom routines.

**Architecture:** Cloudflare D1 remains the source of truth. New authenticated Hono endpoints create content and return the complete active workout; React pages use those endpoints and retain localStorage only as an immediate same-device fallback.

**Tech Stack:** React 19, TypeScript, Hono, Zod, Cloudflare Workers, D1, Vitest.

---

### Task 1: Validation and workout helpers

- [x] Add failing tests for custom exercise/routine payloads and persistent draft reconstruction.
- [x] Add Zod schemas and pure elapsed-time/draft helpers.
- [x] Run focused tests until green.

### Task 2: Worker APIs

- [x] Add endpoints to create exercises and routines.
- [x] Make workout start idempotent while one session is active.
- [x] Add an endpoint returning the complete active workout draft.
- [x] Verify endpoint validation and D1 queries.

### Task 3: React creation pages

- [x] Add API methods and shared types.
- [x] Add responsive new-exercise and new-routine forms.
- [x] Add creation buttons to existing pages and refresh application data after saves.

### Task 4: Persistent workout experience

- [x] Restore active drafts from D1 with local fallback.
- [x] Add elapsed timer derived from server `startedAt`.
- [x] Save on debounce and page visibility/page exit.
- [x] Add continue-active-workout actions and prevent duplicate active sessions.

### Task 5: Verification and deployment

- [x] Run tests, lint, and production build.
- [x] Deploy the Worker and assets.
- [x] Exercise production APIs and verify desktop/mobile flows in Browser.
