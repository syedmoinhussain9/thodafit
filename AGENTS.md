### 2. `AGENTS.md`
```markdown
# AGENTS.md — ThodaFit Agent Constitution

All AI coding agents operating on this repository must obey this constitution without exception.

## 1. The 5-Hat SDLC Workflow
Work in strict, sequential Hats. Never mix responsibilities within a single commit or sprint:
1. **Architect Hat:** Define/update data models, `/src/core` module boundaries, and ADRs (`ARCHITECTURE.md`, `DECISIONS.md`).
2. **Designer Hat:** Define/update theme tokens, bilingual copy, and screen layouts (`DESIGN.md`, `UI_SPEC.md`).
3. **Builder Hat:** Implement vertical slices strictly matching `PRD.md`, `ARCHITECTURE.md`, and `TASKS.md`.
4. **Tester Hat:** Write and execute unit, integration, and offline tests (`TEST_PLAN.md`). Verify `npm run typecheck` and `npm run test` pass with zero errors.
5. **Release Hat:** Verify PWA manifest, Serwist offline caching, and Vercel production build (`API_&_DEPLOYMENT.md`).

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

```