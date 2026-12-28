# AGENTS.md — ThodaFit Agent Constitution

All AI coding agents operating on this repository must obey this constitution without exception.

## 1. The 5-Hat SDLC Workflow
Work in strict, sequential Hats. Never mix responsibilities within a single commit or sprint:
1. **`hat-1-scope` (Product & Scope Lock):** Audit PRD, cut scope creep, lock MVP boundaries, and structure `TASKS.md` before architecture or coding begins.
2. **`hat-2-architect` (Architecture & Design Spec):** Lock folder structure, data schemas, `/src/core` boundaries, theme/UI contracts, and ADRs (`ARCHITECTURE.md`, `DESIGN.md`, `UI_SPEC.md`, `DECISIONS.md`).
3. **`hat-3-prototype` (Vertical-Slice Build):** Implement multi-phase working vertical slices strictly matching `PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, and `TASKS.md`.
4. **`hat-4-harden` (QA, Offline & Security Hardening):** Audit security, offline/error guards, `/src/core` purity, and edge cases; execute `TEST_PLAN.md` (`npm run typecheck`, `npm run test`, Playwright offline checks) and sync `TEST_PLAN.md` / `DECISIONS.md`.
5. **`hat-5-ship` (Release & Deployment):** Finalize PWA manifest, Serwist offline caching, security headers, Vercel production build (`API_&_DEPLOYMENT.md`), and sync `README.md`.

## 2. Non-Negotiable Engineering Rules
- **Zero Dummy Data / Zero Mock Logic:** Never ship placeholder stubs, `TODO` functions, fake calorie generators, or hardcoded dummy logs. Every Layer 1 catalog item (exercises, desi foods, bilingual chill messages, sports guides) must contain real, accurate, production-ready content.
- **Strict Typing Only:** TypeScript `strict: true`. Never use `any`, `@ts-ignore`, or unchecked type assertions.
- **Offline-First Guarantee:** The app must function 100% in Airplane Mode after initial load. Never introduce mandatory network calls, login walls, or external API dependencies in the MVP.
- **Core Purity:** `/src/core` must never import `window`, `document`, `localStorage`, `Dexie`, or Next.js/React modules.
- **Philosophy Guardrail:** Never add streak counters, red warning colors, push notifications, GPS tracking, or guilt-inducing copy.

## 3. Mandatory Spec-Sync Protocol
Before ending **any** Hat, sprint, or task batch, the agent MUST update and synchronize all affected Markdown files:
- Completed or added tasks → update `TASKS.md`
- Schema, folder, or engine changes → update `ARCHITECTURE.md`
- Visual token or layout changes → update `DESIGN.md` / `UI_SPEC.md`
- New architectural tradeoffs → append an ADR to `DECISIONS.md`
- New test cases or bug regressions → update `TEST_PLAN.md`
---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
