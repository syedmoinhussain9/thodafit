# TEST_PLAN.md — Verification & QA Strategy

## Hat 4 Execution Summary (2026-12-28)
- `npm run typecheck` (`tsc --noEmit`): **PASS** (0 errors)
- `npm run test` (`vitest run`): **PASS** (11 files, 40 tests)
- `npm run build` (`next build --webpack`): **PASS** (7 static routes prerendered + Serwist `/sw.js` bundled)
- `npm run test:e2e` (`playwright test` against prod server on `127.0.0.1:3001`): **PASS** (4/4 specs, 8.2s)
- Static Security & Purity Audit: **PASS** (0 `/api/*` routes, 0 tracked `.env*`, 0 `: any` / `as any` / `@ts-ignore` / `TODO`, 0 `dangerouslySetInnerHTML`, 0 `window.alert`/`confirm`, 0 red tokens, 0 `dexie`/`useLiveQuery` leaks into pure components)

## 1. Unit Tests (`Vitest` — `tests/unit/*`)
- **BMI & BMR Math (`bmiBmr.test.ts` — 4 tests):** **PASS**
  - `cm` and `ft/in` → `heightCm` round-trip, Mifflin-St Jeor BMR (`male | female`, `age` 13–100), `weeklyDays` brackets (`0–1`: `1.2`, `2–3`: `1.375`, `4–5`: `1.55`, `6–7`: `1.725`), maintenance calories, protein (`1.0` / `1.2 g/kg`), extreme bounds & `NaN` safety (`0–16 hrs` sleep, `1–300 min` walk).
- **70-30 Chart Generator (`chartGenerator.test.ts` — 5 tests):** **PASS**
  - Deterministic `YYYY-MM-DD` seeding, `3–4` exercises (`2–3` general + `1` sport-tagged), strict equipment filtering with `floor_only` fallback, **1 rotated wrestler drill** for `weight_plate`/`resistance_band`, `low_battery` stretching pool.
- **Natural Swap Engine (`naturalSwap.test.ts` — 4 tests):** **PASS**
  - Strict egg-free `veg` options, `non_veg` eggs/chicken + veg options, proportional `qty × protein` scaling, zero/negative returns `null`.
- **Shadow Boxing Engine (`shadowBoxing.test.ts` — 5 tests):** **PASS**
  - Levels `1–5` valid combo pools (L1 singles/2-step, L5 triple-jab & 6-step bursts), no-immediate-repeat picker, strictly faster intervals & upward `speechRate` (`0.95` → `1.45`), `words` vs `1-2-3` EN/HI formatting, deterministic round plans & phases.
- **Two-Layer Merger & Precedence (`catalogMerger.test.ts` — 3 tests):** **PASS**
  - Immutability, prefixed `hiddenDefaultIds` soft-hide, immutable `FoodEntry.snapshot` survival + legacy fallback + `"Removed item"`, `lastTrigger` precedence matrix.
- **Layer 1 Catalog Validation (`catalogs.test.ts` — 4 tests):** **PASS**
  - `exercises.json` (34), `desi_foods.json` (45), `messages.json` (40), `sports_guide.json` (4) — counts, prefixes, uniqueness, bilingual non-empty fields, equipment/tag/trigger coverage.
- **Audio Adapter Fallback (`audioAdapter.test.ts` — 1 test):** **PASS**
  - Silent degradation with zero throws when `speechSynthesis` / `AudioContext` are absent.
- **Theme Cache Guard (`themeCache.test.ts` — 3 tests):** **PASS**
  - Throwing/blocked `localStorage`, corrupted values (`"invalid-theme"`, `"neon"`), `prefers-color-scheme: dark` fallback, valid round-trip.
- **Core Purity Guard (`corePurity.test.ts` — 1 test):** **PASS**
  - Zero forbidden imports/globals (`react`, `next`, `dexie`, `window`, `document`, `localStorage`, `navigator`, `crypto.randomUUID`, `Date.now`) inside `/src/core`.

## 2. Integration Tests (`Vitest` + `fake-indexeddb` — `tests/integration/*`)
- **IndexedDB (`db.test.ts` — 6 tests):** **PASS**
  - Local `YYYY-MM-DD` & DST-safe day diffs, profile save & daily log isolation, `return_gap` (`>= 3` days, never on first visit), `Low Battery` preserving checked normal IDs, duplicate food delete by `entryId`, `toggleHiddenDefaultId` preserving `colorMode`.
- **Backup & Atomic Rollback (`backup.test.ts` — 4 tests):** **PASS**
  - Full 6-table Export/Import round-trip, rejection of `> 5 MB` / malformed JSON / wrong `schemaVersion` / invalid nested fields, simulated mid-import error atomic rollback leaving existing data untouched, legacy v1 backups without `colorMode` + backups with `colorMode: "dark"` + invalid mode rejection.

## 3. Production E2E, Cold-Offline & Security Header Tests (`Playwright` — `tests/e2e/*`)
- **Security & SW Headers (`offline-reload.spec.ts`):** **PASS**
  - Production CSP omits `'unsafe-eval'`, `ws:`, and `wss:`; `Permissions-Policy` omits unrecognized `notifications`; `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `/sw.js` `Service-Worker-Allowed: /` & `Cache-Control: no-cache`.
- **Cold Offline PWA Launch (`offline-reload.spec.ts`):** **PASS**
  - Completes `/onboarding`, waits for SW ready, reloads once so SW controls page, confirms `/onboarding` & `.woff2` self-hosted fonts exist in Cache Storage, switches `context.setOffline(true)`, performs cold reloads/navigations across `/`, `/my-stuff`, and `/profile` with zero console/page/local-asset errors and persisted Dexie data (`athletics` theme, saved name).
- **Core Flows, `360px` EN/HI, Dark Mode, XSS Escaping & Backup (`onboarding-and-today.spec.ts`):** **PASS**
  - Onboarding `age` / `in=12` calm bounds + `cm ↔ ft/in` conversion, dark mode reload with zero white flash, `360px` EN & HI zero horizontal overflow, `Badminton` / `बैडमिंटन` single-line pill check, `Low Battery` check preservation, sticky `Sick Mode` keeping Eat & Walk/Sleep visible, `Gujiya` sweet celebration + 1×/2× Whey → strict egg-free `veg` Natural Swap (`NaturalSwapCard` region), XSS-like `<b>TestDish</b>` rendered escaped + surviving custom-food delete via `snapshot`, Backup Export → corrupt JSON rejection → Cancel → re-select same file → atomic Restore.
- **Shadow Boxing Audio Fallback (`shadow-boxing-fallback.spec.ts`):** **PASS**
  - Missing `window.speechSynthesis` enters calm visual-only mode, Level `5` + `1-2-3` shows compact legend & bold chips, `Escape` closes and restores focus to trigger button, checklist untouched.

## 4. Post-Deploy Release Verification (2026-12-29)
- **Production Vercel Deploy (`main`):** **PASS** — live over HTTPS (`thodafit`), loads cleanly.
- **Real-Device Android PWA & Airplane Mode Cold Launch:** **PASS** — installed to Home Screen, reloaded online for SW activation, and verified working offline in Airplane Mode.
- **License & Footer Alignment (`35d53b2`):** **RESOLVED** — switched from MIT to verbatim `PolyForm-Noncommercial-1.0.0` + root `NOTICE` file, and updated `AppFooter.tsx` to link directly to `https://github.com/syedmoinhussain9/thodafit`.
- **Deferred / Not Tested Yet:** iOS Safari standalone install / safe-area check (no iOS device on hand) and live `curl -I` header check on the Vercel URL.

---
