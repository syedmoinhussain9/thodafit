# TASKS.md — Phased Vertical-Slice Implementation Checklist

## Hat 3 — Prototype (`hat-3-prototype`: Multi-Phase Vertical-Slice Build)

### Phase 0: Project Scaffold & Offline Shell
- [x] Initialize Next.js (App Router) with strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) and Tailwind CSS v4.
- [x] Configure `next/font/google` build-time self-hosted `Inter` and `Noto Sans Devanagari` fonts (verified `.woff2` precached in `public/sw.js`).
- [x] Configure `Serwist` (`src/app/sw.ts`, `src/app/manifest.ts`, `public/icons/*`, `--webpack` scripts, SW disabled in dev) and `next.config.ts` security headers/CSP.
- [x] Implement the complete 5 `data-theme` CSS variable palettes (`default`, `army`, `badminton`, `cricket`, `athletics` with `#B85A3A` + `--accent-soft-text`) and lightweight inline vector `ThemeMotif.tsx` in `globals.css` with zero warning-red tokens.
- [x] Build `AppShell.tsx` (pre-paint `themeCache.ts` `<head>` script), `BottomNav.tsx` (`100dvh`, `safe-area-inset-bottom`, `scroll-padding-bottom`, `>= 44px` targets), and honest minimal Phase-0 shells for `/`, `/onboarding`, `/my-stuff`, and `/profile`.
- [x] Configure Vitest & Playwright configs (`vitest.config.ts` in Phase 1; `playwright.config.ts` in Hat 4).
- [x] Add async Dexie hydration skeleton + `ErrorFallback.tsx` (completed in Phase 2) and `AvatarIcon.tsx` (5 local SVGs, completed in Phase 2).

### Phase 1: Runnable Core (`/src/core` + `Dexie.js`)
- [x] Configure Vitest (`vitest.config.ts`) and `fake-indexeddb` with `npm run test` / `npm run test:watch`.
- [x] Define all strict interfaces and discriminated unions in `/src/core/types/models.ts` (prefixed IDs: `ex_`, `food_`, `msg_`, `sport_`, `FoodEntry.snapshot` + `entryId`, `BackupV1`).
- [x] Author bilingual UI dictionaries in `/src/core/i18n/en.ts` and `/src/core/i18n/hi.ts` (casual conversational Devanagari Hindi).
- [x] Author production Layer 1 bilingual JSON catalogs meeting locked minimums:
  - [x] `exercises.json` (34 items: all 6 equipment types, all 5 themes/general, 5 wrestler plate/band drills, 7 `low_battery` stretches, 4 `cooldown` yoga poses).
  - [x] `desi_foods.json` (45 items: everyday Indian home foods, 7 sweets, 3 supplements, `isSwapSource` tags).
  - [x] `messages.json` (40 items: all 10 triggers + 10 `sport_fact` items covering all 5 themes).
  - [x] `sports_guide.json` (4 starter sports: `tennis`, `badminton`, `cricket`, `boxing`).
- [x] Implement pure engines (zero browser/React/`Dexie`/`crypto.randomUUID()`/`Date.now()` calls): `bmiBmr.ts` (`cm`/`ft-in`, `age` 13–100, maintenance brackets, `1.0`/`1.2 g/kg` protein, sleep/walk clamps), `chartGenerator.ts` (FNV-1a/mulberry32 deterministic `YYYY-MM-DD` seed, 70-30 rule, `floor_only` fallback, 1 rotated wrestler drill), `naturalSwap.ts` (strict veg excluding eggs, proportional `qty × protein`), `shadowBoxing.ts` (pure cue sequence & elapsed selector), `catalogMerger.ts` (non-destructive soft-hide + `FoodEntry.snapshot` fallback + `selectChillMessage` precedence).
- [x] Implement `/src/lib/date.ts` (local `YYYY-MM-DD`, DST-safe `diffCalendarDays`), `/src/lib/id.ts` (UUID adapter), `/src/lib/db.ts` (`ThodaFitDB` v1 stores/indexes + typed CRUD + `return_gap` query), and `/src/lib/backup.ts` (≤ 5 MB guard, strict zero-`any` runtime validation, atomic Dexie `"rw"` replace-on-import).
- [x] Write and pass Vitest unit & integration test suites (`tests/unit/*`, `tests/integration/*` — 9 files, 33 tests passing).

### Phase 2: Honest Onboarding Flow (`/onboarding`)
- [x] Build 4-step modular onboarding wizard (`StepMetrics` with `cm`/`ft-in` toggle, `kg`, `age` 13–100, honest disclaimer → `StepDietActivity` Veg/Non-Veg & `weeklyDays` brackets + live maintenance preview → `StepEquipment` picker → `StepTheme` 5-theme live preview + 5 local SVG avatars + `EN / हिं` toggle).
- [x] Wire Dexie hydration gate in `AppShell.tsx` (`PageSkeleton` while pending, `ErrorFallback` on storage error, auto-redirect `/` → `/onboarding` when empty and `/onboarding` → `/` once saved, `BottomNav` hidden on `/onboarding`, `themeCache` synced on save).
- [x] Update `/` to an honest Phase-2 ready state (greeting, saved name, avatar, active theme, calculated BMI/BMR/maintenance calorie & protein readout, `EN / हिं` badge).

### Phase 3: Tab 1 — Today Register (`/`, Today-Only)
- [x] Build `TopBar` (local SVG avatar linking to `/profile`, greeting, `EN / हिं` toggle persisted to Dexie, sticky `profile.isSickMode` toggle hiding `MoveCard` only).
- [x] Build `ChillMessageBanner` wired to `selectChillMessage` precedence (`sick_mode`, `sweets`, `natural_swap`, `workout_complete`, `low_battery`, `long_sleep >= 8 hrs`, `walk_logged`, `return_gap >= 3` calendar days and never on first visit, `greeting`, `sport_fact`).
- [x] Build `SickRestCard` (calm rest card + `"I'm feeling better"` toggle while keeping `EatCard` and `WalkAndSleepCard` visible).
- [x] Build `MoveCard` (deterministic 70-30 checklist, `LowBatteryToggle` preserving checked normal IDs silently, auto-expanding `YogaCoolDownCard` + selectable `2–3 min` meditation timer with chime).
- [x] Build `/src/lib/audioAdapter.ts` (Web Speech API + Web Audio API synthesized round bell, graceful missing-API fallback + unit test) and standalone native `<dialog>` `ShadowBoxingModal` (no auto-checked exercise, `Escape` + focus restore, audio/speech cleanup).
- [x] Build `EatCard` (calm macro bars with neutral `--progress-over`, compact `Popular/Veg/Sweets/All` chip filter + search for 45 foods, immutable `FoodEntry.snapshot` logging, sweets celebration trigger, inline proportional `NaturalSwapCard` for supplements, historical display fallback).
- [x] Build `WalkAndSleepCard` (manual duration `1–300 min` + 3 pace pills, `4–12 hr` sleep slider with `long_sleep` trigger).
- [x] Wire `src/app/page.tsx` via `useLiveQuery` with midnight `todayKey` refresh on `visibilitychange`/focus.

### Phase 4: Tab 2 (`My Stuff`) & Tab 3 (`Profile`)
- [x] Build `Khel Ki Pathshala` 1-minute sport guide reader inside `/my-stuff` (4 decoupled starter guides: `tennis`, `badminton`, `cricket`, `boxing` in EN/HI).
- [x] Build Layer 2 customizer forms in `/my-stuff` (`CustomFoodsSection`, `CustomExercisesSection`, `CustomMessagesSection`, plus **hide, unhide, and restore-all** toggles for Layer 1 defaults).
- [x] Build `/profile` (`IdentityCard` with 5 SVG avatars + `EN/हिं`, `MetricsEditorCard` with `cm`/`ft-in` & non-clobbering draft state, `PreferencesEditorCard` with live 5-theme switching, `DataBackupCard` with Export/Import + in-page two-step restore confirmation — zero empty Phase 2 Drive placeholder).

## Maintenance Sprint — 2026-12-28
- [x] Fix dev hydration blocker leaving fresh `/` stuck on `PageSkeleton`: gate `'unsafe-eval'` and `ws: wss:` in `next.config.ts` strictly behind `NODE_ENV !== "production"` (production CSP stays strict), and add explicit `typeof indexedDB === "undefined"` + `await db.open()` guard inside `AppShell.tsx`.
- [x] Resolve `RootLayout` React 19 script warning (`next/script` `strategy="beforeInteractive"`) and verify zero `reading 'PPR'` / `PersistentHeader` errors on clean `.next` + fresh headless Chromium (`dev` and `prod` redirect `/` → `/onboarding` cleanly with pre-paint `athletics` theme).
- [x] Add sticky pure-props `AppHeader.tsx` (`ThodaFit` brand mark + `0.1% better` / `0.1% बेहतर` pill, non-link on `/onboarding`, link to `/` on main tabs), quiet scrollable `AppFooter.tsx` (`v0.1.0` local-only note), trimmed `ThemeMotif` height (`h-7`), `scroll-padding-top`, and bilingual `i18n` keys.
- [x] Add orthogonal Light/Dark mode (`data-mode="light" | "dark"`, optional `preferences.colorMode`, pre-paint `themeCache` + `prefers-color-scheme` fallback, Sun/Moon toggle in `AppHeader`, calm dark palettes across all 5 themes), MuTimer-style `AppFooter` (`© 2026 S. M. Hussain`, native `<dialog>` Privacy Policy, Share App fallback, public GitHub link), and fix `Badminton` pill wrap in `KhelKiPathshala.tsx` (`grid-cols-2` + `whitespace-nowrap`).
- [x] Upgrade Shadow Boxing to Levels 1–5 with real multi-punch combinations (`1–6`, Body, Slip/Duck/Roll/Feint), no-immediate-repeat bursts, level-scaled intervals (`3.2s` → `0.68s` base) & TTS rates (`0.95` → `1.45`), `Words` vs `1-2-3` coach callouts, bold punch chips, mid-round switching, and compact legend.

## Hat 4 — Harden (`hat-4-harden`: QA, Offline & Security Hardening)
- [x] Write and pass Vitest unit & integration tests for all `/src/core/engines`, `themeCache` blocked/corrupt guards, `Dexie.js` daily log isolation, and backup round-trips / atomic rollback (`11` files, `40` tests passing).
- [x] Verify `/src/core` has zero forbidden imports (`window`, `document`, `localStorage`, `Dexie`, React, Next.js, `crypto.randomUUID()`, `Date.now()`).
- [x] Harden headers (`Permissions-Policy` removing unrecognized `notifications`), `body suppressHydrationWarning`, `MoveCard` duplicate badge cleanup, `TopBar` vertical padding polish, `prefetch={false}` + `navigationPreload: false` eliminating offline `?_rsc=` errors, and semantic `NaturalSwapCard` region.
- [x] Execute full `TEST_PLAN.md` via Playwright against production build on port `3001` (`4/4` specs passing: security & `/sw.js` headers, cold-offline launch across `/`, `/my-stuff`, `/profile`, precached `/onboarding` & `.woff2` fonts, core flows + `360px` EN/HI overflow + dark mode + XSS escaping + `snapshot` survival + backup Export/Import, and `ShadowBoxingModal` audio fallback + `Escape`/focus restore).
- [x] Verify `npm run typecheck`, `npm run test`, `npm run build`, and `npm run test:e2e` pass with zero errors.

## Maintenance Sprint — 2026-12-29
- [x] Replace `LICENSE` with verbatim unmodified PolyForm Noncommercial License 1.0.0 (`SPDX: PolyForm-Noncommercial-1.0.0`), add root `NOTICE` file with `Required Notice:` line, and set `"license": "PolyForm-Noncommercial-1.0.0"` in `package.json`.
- [x] Update `AppFooter.tsx` GitHub URL directly to `https://github.com/syedmoinhussain9/thodafit` (removing private-repo swap comment) and update EN/HI `footerCopyright` copy in `src/core/i18n/{en,hi}.ts` to accurate "free for personal use · source available" wording (keeping `AppFooter.tsx` pure props only).
- [x] Add **License** and **Contributing** sections to `README.md` and sync `DECISIONS.md` (ADR-024), `UI_SPEC.md`, and `TASKS.md`.

## Hat 5 — Ship (`hat-5-ship`: Production Build & Vercel Release)
- [x] Verify `package.json` (`"version": "0.1.0"`, `"license": "PolyForm-Noncommercial-1.0.0"`, `--webpack` build scripts), `next.config.ts` security & `/sw.js` headers, `src/app/manifest.ts`, `public/icons/*`, zero required environment variables, and clean `.gitignore` / zero debug logs / zero tracked build artifacts.
- [x] Confirm `LICENSE` (verbatim PolyForm Noncommercial 1.0.0) and `NOTICE` are untouched and intact.
- [x] Run clean-slate release verification after clearing `.next` and local `public/sw.js*`: `npm run typecheck`, `npm run test`, `npm run build`, and `npm run test:e2e` all green with zero errors.
- [x] Sync release documentation (`README.md`, `API_&_DEPLOYMENT.md`, `TASKS.md`).
- [ ] *(Manual post-push)* Push `main` to `syedmoinhussain9/thodafit`, import/deploy on Vercel (Next.js preset, zero env vars), and run `curl -I` checks for `/` and `/sw.js`.
- [ ] *(Manual post-push)* Verify real-phone HTTPS standalone install + Airplane Mode cold launch across `/`, `/my-stuff`, and `/profile`.

## Post-MVP (Deferred — Strictly Outside MVP)
- [ ] Add optional Google Drive `appDataFolder` BYOC sync adapter (`driveSyncAdapter.ts`) in Profile.
- [ ] Port UI shell to React Native + Expo reusing `/src/core` verbatim.

---