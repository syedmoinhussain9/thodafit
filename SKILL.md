# SKILL.md — Stack Conventions & Anti-Patterns

## 1. Framework & TypeScript Conventions
- Use Next.js App Router (`/src/app`) with Client Components (`"use client"`) for IndexedDB-backed interactive views and Server Components only for static shell metadata.
- Export all domain types from `/src/core/types/models.ts`.
- Use discriminated unions for message triggers, sport themes, equipment IDs, and walk paces.

## 2. Folder & Boundary Rules
- `/src/core/catalogs/`: Read-only Layer 1 JSON files (`exercises.json`, `desi_foods.json`, `messages.json`, `sports_guide.json`). Never mutate these at runtime. All IDs must use table prefixes (`ex_`, `food_`, `msg_`, `sport_`).
- `/src/core/engines/`: Pure deterministic functions (`bmiBmr.ts`, `chartGenerator.ts`, `naturalSwap.ts`, `shadowBoxing.ts`, `catalogMerger.ts`). Never call `window`, `document`, `crypto.randomUUID()`, or read the browser clock directly—pass `dateKey` and IDs in from `/src/lib` adapters.
- `/src/core/i18n/`: Static bilingual UI dictionaries (`en.ts`, `hi.ts`).
- `/src/lib/`: Browser-only adapters (`db.ts`, `backup.ts`, `audioAdapter.ts`).
- `/src/components/`: Reusable UI primitives styled exclusively with semantic CSS variables.

## 3. State & IndexedDB (`Dexie.js`) Rules
- **Two-Layer Data Model:** Always merge Layer 1 (bundled JSON) + Layer 2 (`Dexie.js` custom tables minus prefixed `hiddenDefaultIds`) via `catalogMerger.ts` before rendering. Hiding Layer 1 items is non-destructive and reversible (hide & unhide).
- **Single Source of Truth:** IndexedDB is the source of truth for profile, daily logs, and custom items. Use Dexie's `useLiveQuery` for reactive UI updates—do not duplicate DB state into heavy global stores like Redux.
- **Date Keys:** All `dailyLogs` are keyed by local calendar date string `YYYY-MM-DD` (never UTC ISO timestamps, to prevent midnight timezone bugs).

## 4. Theming & Bilingual Rules
- Apply themes via `data-theme="default | army | badminton | cricket | athletics"` on `<html>`.
- Never hardcode Tailwind color classes like `bg-red-500` or `text-slate-900` inside feature components; always use semantic tokens (`bg-surface`, `bg-card`, `text-main`, `bg-accent`).
- Every Layer 1 catalog string must provide `{ en: string; hi: string }` with **casual, everyday conversational Hindi in Devanagari** (no stiff textbook Sanskritized Hindi). Layer 2 user strings accept single-language input and render as-is regardless of active language.

## 5. Prohibited Anti-Patterns
- **NO** WordPress, PHP, Firebase, Supabase, or backend APIs for MVP.
- **NO** warning red colors (`#EF4444`, `#DC2626`, etc.) anywhere in the UI.
- **NO** `navigator.geolocation`, step counters, or browser Notification permission prompts.
- **NO** external audio MP3/WAV files for shadow boxing bells—synthesize cleanly via Web Audio API.
- **NO** mandatory Google Sign-In or account creation screens.

---
