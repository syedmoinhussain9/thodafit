# DECISIONS.md — Architectural Decision Records (ADRs)

## ADR-001: 100% Offline-First, Zero-Backend MVP
- **Context:** Fitness apps with cloud logins add friction, server costs, and privacy concerns.
- **Decision:** Run the entire MVP locally in the browser using IndexedDB (`Dexie.js`) and `Serwist` service worker caching.
- **Consequences:** Zero hosting/database cost, instant load times, and complete user privacy. Cross-device sync is deferred to optional Phase 2 BYOC Google Drive.

## ADR-002: Two-Layer Data Model (Read-Only JSON + IndexedDB Overrides)
- **Context:** Fixed food/exercise catalogs miss regional Indian dishes and personal humor, but mutating bundled files breaks app updates.
- **Decision:** Keep bundled catalogs read-only in `/src/core/catalogs` (Layer 1, using prefixed IDs `ex_`, `food_`, `msg_`, `sport_`) and store user additions + non-destructive, reversible `hiddenDefaultIds` in IndexedDB (Layer 2), merged at runtime.
- **Consequences:** Safe catalog updates via Vercel deploys without ever overwriting user customizations or colliding IDs across tables.

## ADR-003: Portable `/src/core` for Future Expo Android Port
- **Context:** ThodaFit launches as a Web PWA first, then ports to Google Play via React Native + Expo.
- **Decision:** Isolate all types, catalogs, i18n, and engines in `/src/core` with zero DOM/browser imports.
- **Consequences:** Core logic transfers verbatim to Android; only storage (`Dexie` → `expo-sqlite`) and audio (`Web Speech` → `expo-speech`) adapters need swapping.

## ADR-004: Zero-Guilt, Zero-Red, Zero-Sensor UX
- **Context:** Streaks, red meters, and GPS/step nagging alienate busy 9-to-5 users.
- **Decision:** Ban warning red tokens, omit streak counters, use manual pace-based walk logging, celebrate sweets, and provide Sick Mode + Low Battery Mode.
- **Consequences:** Distinct, humane brand identity aligned with *"0.1% better every day."*

## ADR-005: Bilingual Scope Lock (English + Hindi Only)
- **Context:** India has many regional languages, but translating and maintaining 10+ catalogs stalls MVP velocity.
- **Decision:** Ship `en` and `hi` in MVP using **casual, everyday conversational Hindi in Devanagari** (friendly, warm, non-preachy, natural Hinglish words like *वॉक*, *रोटी*, *कसरत* where people actually use them — zero stiff textbook Sanskritized Hindi). Allow users to type Layer 2 custom items in any language/script they prefer.
- **Consequences:** Fast MVP delivery with approachable copy and clean offline Devanagari typography.

## ADR-006: Optional BYOC Cloud Sync via Google Drive `appDataFolder` (Phase 2)
- **Context:** Users switching devices or clearing browser cache need a backup option without us hosting their personal health data.
- **Decision:** Use manual JSON Export/Import in MVP, and add optional client-side Google Drive `appDataFolder` sync in Phase 2.
- **Consequences:** User owns 100% of their data; zero backend database maintenance.

## ADR-007: Atomic Replace-on-Import Transaction & Strict Runtime Validation
- **Context:** A corrupted, oversized, or partially valid backup file must never wipe or leave half-imported user health logs in IndexedDB.
- **Decision:** Validate backup files (`<= 5 MB`, `app === "thodafit"`, `schemaVersion === 1`, strict runtime type guards with zero `any`) completely in memory first, then clear and write all 6 tables inside one atomic Dexie `"rw"` transaction.
- **Consequences:** Failed or aborted imports roll back automatically; existing user data stays 100% intact.

## ADR-008: Immutable `FoodEntry.snapshot` for Safe History
- **Context:** Users can delete custom foods or hide Layer 1 defaults, which would otherwise break past `dailyLogs` macro totals or render `undefined` labels.
- **Decision:** Assign each logged food entry a unique `entryId` UUID and store an immutable log-time `snapshot` (`name`, `unit`, `calories`, `protein`, `diet`, `isSweet`, `isSupplement`), with graceful catalog lookup / `"Removed item"` fallback for legacy entries.
- **Consequences:** Editing or removing catalog items never mutates yesterday's logged calories or crashes rendering, and deleting one of two identical items removes only the chosen entry.

## ADR-009: Deterministic `YYYY-MM-DD` Routine Seeding (No Persisted Routine Arrays)
- **Context:** Reloading Today should show the same 3–4 exercises, without storing generated exercise arrays in IndexedDB or needing manual resets when users change equipment/themes.
- **Decision:** Hash `${dateKey}:${sportTheme}` (FNV-1a → mulberry32 PRNG) inside pure `chartGenerator.ts` so daily routines stay stable per local calendar date and immediately reflect equipment/theme changes.
- **Consequences:** Leaner IndexedDB schema, simpler backups, and predictable unit tests.

## ADR-010: Pre-Paint `themeCache` Mirror & Async Dexie Hydration Gate
- **Context:** IndexedDB is asynchronous, which causes a brief wrong-theme flash or accidental `/onboarding` redirect flash on reload.
- **Decision:** Mirror only `sportTheme` (and `lang`) into a non-authoritative `localStorage` key read by a tiny synchronous `<head>` inline script (wrapped in `try/catch`). Render neutral skeleton cards while `useLiveQuery` is pending (`undefined`), redirecting to `/onboarding` only on explicit `null`.
- **Consequences:** Zero theme/route flicker while keeping IndexedDB as the single authoritative source of truth.

## ADR-011: `lastTrigger` Precedence Matrix
- **Context:** Users may toggle Sick Mode, return after 3+ days, and log food or walks on the same day.
- **Decision:** Keep `profile.isSickMode` as a hard top-priority override for `ChillMessageBanner`; otherwise show the most recent action trigger (`dailyLogs.lastTrigger`, with deterministic same-event tie-breaker `sweets > natural_swap > workout_complete > low_battery > long_sleep > walk_logged`), falling back to `return_gap` (`>= 3` calendar days) and then `greeting`/`sport_fact`.
- **Consequences:** Predictable, calm messaging with zero guilt-inducing conflicts.

## ADR-012: Pure `shadowBoxing` State Machine + Web Audio/Speech Adapter
- **Context:** Mobile browsers vary wildly in `window.speechSynthesis` voices and autoplay policies; bundling MP3 bells hurts offline weight and licensing simplicity.
- **Decision:** Keep combo sequencing and cue timing pure in `/src/core/engines/shadowBoxing.ts`, synthesize round bells via Web Audio API in `/src/lib/audioAdapter.ts`, and auto-fallback to high-contrast visual cues if SpeechSynthesis is missing or muted.
- **Consequences:** Tiny zero-asset offline footprint and reliable behavior across iOS Safari, Android Chrome, and desktop.

## ADR-013: Build-Time `next/font/google` Self-Hosting & Serwist `--webpack` Build Mode
- **Context:** Airplane Mode forbids runtime Google Fonts CDN fetches, and `@serwist/next` relies on webpack plugin hooks that conflict with Turbopack defaults.
- **Decision:** Load `Inter` and `Noto Sans Devanagari` via `next/font/google` (self-hosted automatically at build time) and explicitly pass `--webpack` on Next.js build scripts when `@serwist/next` runs (keeping SW disabled during local dev).
- **Consequences:** Crisp offline Devanagari rendering with zero external requests and reliable Service Worker precache generation.

## ADR-014: Phase 0 Locked Versions & `serwist@9.6.0` Config Placement
- **Context:** Scaffolding Phase 0 installed `next@16.5.3`, `react@19.3.1`, `react-dom@19.3.1`, `tailwindcss@4.3.5`, `@tailwindcss/postcss@4.3.5`, `@serwist/next@9.6.0`, `serwist@9.6.0`, and `typescript@5.9.3`. Strict TypeScript rejected `additionalPrecacheEntries` inside `new Serwist({...})` in `src/app/sw.ts`.
- **Decision:** Keep `--webpack` on both `dev` and `build` scripts (`next dev --webpack`, `next build --webpack`), declare `additionalPrecacheEntries` inside `withSerwistInit` in `next.config.ts` (keyed by `VERCEL_GIT_COMMIT_SHA ?? "phase-0"`), set `types: ["@serwist/next/typings"]` with `webworker` lib in `tsconfig.json`, and gitignore generated `public/sw.js*`.
- **Consequences:** Zero TypeScript errors, clean webpack production build producing a 42 KB `public/sw.js` precaching all routes, icons, manifest, and self-hosted `.woff2` fonts.

## ADR-015: Phase 1 Core Dependencies & Isolated `src/lib/id.ts` Adapter
- **Context:** Phase 1 installed `dexie@4.4.7`, `dexie-react-hooks@4.4.0` (peer `react: >=16`, React 19 compatible), `vitest@5.1.2`, and `fake-indexeddb@6.2.9`. Keeping UUID creation separate from `src/lib/date.ts` makes the pure/platform boundary cleaner for future Expo swapping (`expo-crypto`).
- **Decision:** Place UUID generation in `src/lib/id.ts` (`crypto.randomUUID()` with safe fallback), run Vitest via `vitest.config.ts` with `@/` alias, and enforce inline TypeScript type narrowing inside `src/lib/backup.ts` (zero `any` or unchecked casts). Note: Vitest v5 prints a harmless notice about ESM syntax in `vitest.config.ts` under CJS package type; kept as `.ts` for simplicity.
- **Consequences:** All 9 test files (33 tests) pass in ~550 ms, `src/core` remains 100% pure and verified by `corePurity.test.ts`, and production build stays clean.

## ADR-016: Native `<dialog>` for `ShadowBoxingModal` & Compact `EatCard` Chip Filter
- **Context:** Building a custom accessible focus trap and Escape/backdrop handler in React is brittle, and showing all 45 desi foods as raw chips creates a tall wall on `360px` phones.
- **Decision:** Use the native HTML `<dialog>` element opened via `showModal()` (with `overscroll-behavior: contain` on `dialog:modal` and `dialog::backdrop`, explicit `onCancel` sync, and focus return fallback) for `ShadowBoxingModal`. Add a compact `Popular / Veg / Sweets / All` filter + bilingual search input inside `EatCard` (custom Layer 2 foods always surface in `Popular`).
- **Consequences:** Built-in top-layer modal semantics and inert background with minimal JS, and effortless 1-tap logging on compact mobile screens.

## ADR-017: In-Page Backup Confirmation, Draft Protection & Deferred ObjectURL Revoke
- **Context:** `window.confirm`/`window.alert` clash with ThodaFit's calm register UX, reactive `useLiveQuery` re-renders must not overwrite in-progress metric form edits, and synchronous `URL.revokeObjectURL()` can cancel JSON downloads on mobile Safari.
- **Decision:** Use an in-page two-step confirmation panel inside `DataBackupCard.tsx`, reset `IdentityCard` / `MetricsEditorCard` via an `importVersion` key incremented only on successful backup restore (lazy `useState` init prevents clobbering during normal theme/gear edits), and defer `URL.revokeObjectURL()` by 1000 ms in `src/lib/backup.ts`.
- **Consequences:** Zero native browser alert/confirm dialogs, rock-solid form editing alongside live Dexie queries, and reliable offline backup downloads across mobile browsers.

## ADR-018: Dev-Only CSP Relaxation for `next dev --webpack` & Explicit `db.open()` Guard
- **Context:** Fresh `npm run dev` loads stayed stuck on `PageSkeleton` with no `GET /onboarding` request. Live inspection proved 5 of 6 `next dev --webpack` client chunks (`webpack.js`, `main-app.js`, `app-pages-internals.js`, `app/layout.js`, `app/page.js`) call `eval()`/`new Function()` and `main-app.js` opens a `webpack-hmr` WebSocket, both blocked by the production-strict CSP (`script-src 'self' 'unsafe-inline'; connect-src 'self'`).
- **Decision:** Allow `'unsafe-eval'` in `script-src` and `ws: wss:` in `connect-src` strictly when `process.env.NODE_ENV !== "production"` inside `next.config.ts`. Also add an explicit `typeof indexedDB === "undefined"` check and `await db.open()` inside `AppShell.tsx`'s `useLiveQuery` `try/catch` so blocked/unavailable storage resolves straight to `ErrorFallback`.
- **Consequences:** Dev hydration and HMR work cleanly while production remains strictly locked (`eval()` hits = `0` across all 11 prod chunks, zero `'unsafe-eval'` or `ws:` in prod headers).

## ADR-019: `next/script` `beforeInteractive` & Stale Browser/SW Diagnosis for `PersistentHeader`/`PPR`
- **Context:** React 19 warned about raw `<script dangerouslySetInnerHTML={...} />` in `src/app/layout.tsx:52`, and the user's browser reported `Cannot read properties of undefined (reading 'PPR')` referencing `src/components/layout/PersistentHeader.tsx:51:100`.
- **Decision:** Replace the raw `<script>` with `<Script id="thodafit-theme-cache" strategy="beforeInteractive">{PRE_PAINT_THEME_SCRIPT}</Script>` from `next/script`. Confirmed via disk scan, `git log --all`, `public/sw.js`, and fresh headless Chromium (`chrome-headless-shell-1259`) on clean `.next` that `PersistentHeader.tsx` does not exist anywhere in this repo — the `PPR` error came from stale browser cache / an earlier Service Worker registered on `localhost:3000`.
- **Consequences:** Zero console errors, zero runtime exceptions, and zero CSP errors across both `dev` and `prod` in fresh headless Chromium while preserving pre-paint `data-theme` application. Note for `/hat-4-harden`: Chromium flagged `notifications` as an unrecognized feature inside `Permissions-Policy`.

## ADR-020: Slim Sticky `AppHeader` Branding & Quiet Scrollable `AppFooter`
- **Context:** The original headerless shell felt unanchored on desktop viewports (`1280px`) and showed only small subtitle branding during `/onboarding`, with no quiet local-only version line at the bottom of the register.
- **Decision:** Add pure-props `AppHeader.tsx` (`sticky top-0`, `h-12`, semantic theme surface/border/accent tokens, inline SVG mark, non-link on `/onboarding` and `<Link href="/">` on main tabs) and non-sticky `AppFooter.tsx` (`ThodaFit v0.1.0` local-only note, zero links), plus trim `ThemeMotif` from `h-10` to `h-7` and add `scroll-padding-top`.
- **Consequences:** Consistent edge-to-edge brand framing across desktop and mobile (`360px`), 19px clean clearance above `BottomNav`, zero horizontal overflow, and full theme reactivity with zero Dexie coupling inside layout chrome.

## ADR-021: Orthogonal `data-mode="light" | "dark"`, MuTimer-Style Footer & `KhelKiPathshala` 2×2 Grid
- **Context:** Users wanted a low-glare dark mode without duplicating sport theme logic, a cleaner MuTimer-style footer (`© 2026 S. M. Hussain`, Privacy Policy, Share App, GitHub), and the `Badminton` pill was wrapping mid-word (`Badminto / n`) inside the `max-w-md` container because `sm:grid-cols-4` fired at `640px` viewport width despite the fixed `416px` card width.
- **Decision:** Store optional `colorMode?: "light" | "dark"` on `Preferences` (zero Dexie schema bump, backward-compatible with `schemaVersion: 1` backups), mirror to `themeCache` with `prefers-color-scheme: dark` pre-paint fallback (`data-mode`), add Sun/Moon toggle in `AppHeader` (hiding tagline pill on `< 640px`), replace `AppFooter` with two-line centered attribution (`© 2026 S. M. Hussain`, omitting "open-source" while repo is private), native `<dialog>` Privacy modal, `navigator.share` → clipboard → manual fallback, public GitHub profile link (`https://github.com/syedmoinhussain9`), and lock `KhelKiPathshala` pills to `grid-cols-2` + `whitespace-nowrap`.
- **Consequences:** All 10 theme × mode combinations render cleanly with zero flash, `Badminton` stays on one line across `360px` and `1280px`, and legacy v1 backups remain valid.

## ADR-022: Level 1–5 Real Combo Engine & `Words`/`1-2-3` Coach Callouts for Shadow Boxing
- **Context:** Single disconnected moves on a ~4s timer felt too slow and unrealistic beyond day-1 beginners.
- **Decision:** Upgrade pure `shadowBoxing.ts` to 5 intensity/skill levels (default `2: Rhythm`) with structured multi-punch combinations using standard boxing numbering (`1–6`, Body, Slip/Duck/Roll/Feint/Step), no-immediate-repeat RNG selection, dynamic `ms` burst intervals (`base`: L1 `3200ms` → L5 `680ms` + slight per-extra-step scaling), and level-scaled TTS `speechRate` (`0.95` → `1.45`). Drive bursts on a dedicated `setTimeout` chain independent of the 1s round countdown so level/callout switches apply smoothly mid-round with zero garbled speech overlap.
- **Consequences:** Level 5 fires crisp rapid bursts (`1-1-1`, `1-1-5-2-3`, `1-2-Body 3-6-2`, `1-2-3-4-Roll-2`) with scannable bold punch chips and optional compact number legend, while Level 1 remains calm for beginners.

## ADR-023: Hat 4 Hardening — Offline RSC Prefetch Fix, Header Cleanup & Playwright E2E
- **Context:** Hat 4 production E2E auditing (`@playwright/test@1.66.1`, Chromium v1260, `127.0.0.1:3001`) surfaced 3 real issues: (1) Chromium logged `[security:warning] Unrecognized feature: 'notifications'` in `Permissions-Policy`; (2) Next.js `<Link>` background `?_rsc=` prefetches and `navigationPreload: true` produced 9 `net::ERR_FAILED` console errors during cold offline navigation; (3) `MoveCard` duplicated the `Desi Akhada Drill` badge in both card header and drill row, and browser extensions injecting `<body>` attributes caused harmless hydration warnings.
- **Decision:** Remove `notifications=()` from `Permissions-Policy` in `next.config.ts`; add `suppressHydrationWarning` on `<body>` in `src/app/layout.tsx`; add `prefetch={false}` on internal `<Link>` elements (`BottomNav`, `TopBar`, `AppHeader`) and set `navigationPreload: false` in `src/app/sw.ts`; remove the duplicate `MoveCard` header badge; tighten `TopBar` vertical padding (`px-4 pb-3.5 pt-2.5`); give `NaturalSwapCard` semantic `<section aria-label>`; and add `tests/unit/themeCache.test.ts` plus `tests/e2e/{offline-reload,onboarding-and-today,shadow-boxing-fallback}.spec.ts`.
- **Consequences:** Cold-offline PWA launch across `/`, `/my-stuff`, and `/profile` (with `/onboarding` and `.woff2` fonts verified in Cache Storage) passes with **zero** console, page, or network errors. All 40 Vitest tests and 4/4 Playwright specs are green.

## ADR-024: Switch Repository License from MIT to PolyForm Noncommercial 1.0.0
- **Context:** Ahead of `/hat-5-ship` and public release of `thodafit`, MIT permitted unrestricted commercial resale of the web PWA by third parties. The author wants `thodafit` free for personal, educational, and noncommercial use while retaining commercial rights and keeping the source code publicly inspectable.
- **Decision:** Replace `LICENSE` with the verbatim, unmodified canonical **PolyForm Noncommercial License 1.0.0** text (preserving PolyForm's branding requirement without custom inline edits), add a separate root `NOTICE` file containing the plain-text `Required Notice: Copyright (c) 2026 S. M. Hussain (https://github.com/syedmoinhussain9/thodafit)` line, set `"license": "PolyForm-Noncommercial-1.0.0"` in `package.json`, update `AppFooter.tsx` to link directly to `https://github.com/syedmoinhussain9/thodafit`, update bilingual footer copy in `src/core/i18n/{en,hi}.ts` to accurate "free for personal use · source available" wording (avoiding "open-source"), and document license and contribution terms in `README.md`.
- **Consequences:** License text stays legally intact and SPDX-compliant, users see accurate noncommercial source-available attribution and direct repo links, and third-party commercial use/resale requires written permission.

---