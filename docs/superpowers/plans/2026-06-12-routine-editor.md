# Routine Editor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every routine editable with add, remove, reorder, notes, and set controls while preserving workout history and active sessions.

**Architecture:** A reusable React routine builder handles create and edit modes. A protected Hono `PUT` endpoint updates routine metadata and replaces future template blocks in D1 without deleting blocks referenced by workout history.

**Tech Stack:** React 19, TypeScript, Hono, Zod, Cloudflare D1, Vitest.

---

### Task 1: Editable routine contracts
- [x] Add failing validation and routine-state tests.
- [x] Add update schema, shared input types, and conversion helpers.
- [x] Run focused tests.

### Task 2: Safe D1 update endpoint
- [x] Add `PUT /api/routines/:routineId`.
- [x] Preserve referenced blocks and archive prior template blocks.
- [x] Replace future routine options in one D1 batch.

### Task 3: Reusable routine builder
- [x] Extract the existing create form into a reusable builder component.
- [x] Add edit route and populate from the selected routine.
- [x] Add remove and move-up/move-down controls.
- [x] Add edit buttons to every routine card.

### Task 4: Verification and deployment
- [x] Run tests, lint, and production build.
- [x] Deploy to Cloudflare.
- [x] Verify a temporary routine update through production API.
- [x] Verify desktop and mobile editor interactions in Browser.
