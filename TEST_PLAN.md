# TEST_PLAN.md — Verification & QA Strategy

## 1. Unit Tests (`Vitest` — `/src/core/engines`)
- **BMI & BMR Math (`bmiBmr.ts`):**
  - Verify accurate `cm` and `ft/in` → `heightCm` conversion, BMI, and Mifflin-St Jeor BMR calculations for `male | female` profiles (`age` 13–100).
  - Verify maintenance-only calorie targets for `weeklyDays` brackets (`0–1`: `1.2`, `2–3`: `1.375`, `4–5`: `1.55`, `6–7`: `1.725`) and protein targets (`1.0 g/kg`, `1.2 g/kg` when `weeklyDays >= 4`).
- **70-30 Chart Generator (`chartGenerator.ts`):**
  - Verify 3–4 daily exercises (`2–3` general + `1` sport-tagged) when user selects `badminton`, `cricket`, `army`, or `athletics`.
  - Verify output is deterministic for a given local `YYYY-MM-DD` date key and always includes `floor_only` in the fallback pool.
  - Verify strict equipment filtering (e.g., `floor_only` never returns dumbbell or plate exercises).
  - Verify selecting `weight_plate` or `resistance_band` rotates **1 wrestler drill** into the daily 3–4 exercises (never crowding out basics with 2–3 drills in one day).
  - Verify `isLowBattery: true` returns only `low_battery` stretching moves.
- **Natural Swap Engine (`naturalSwap.ts`):**
  - Logging 1 scoop whey (~24g protein) returns chicken/eggs (plus veg options) for `non_veg` and strictly egg-free options (paneer, kala chana, soya chunks, dahi, sattu, dal) for `veg`.
  - Verify swap quantities scale proportionally with logged protein (`qty × protein`).
- **Two-Layer Merger (`catalogMerger.ts`):**
  - Verify Layer 2 custom items append cleanly and prefixed `hiddenDefaultIds` (`ex_`, `food_`, `msg_`, `sport_`) soft-hide Layer 1 items without mutating source arrays or colliding across tables.
- **Core Purity Guard:**
  - Verify zero forbidden imports (`window`, `document`, `localStorage`, `Dexie`, `react`, `next`, `crypto.randomUUID`) inside `/src/core`.

## 2. Integration Tests (IndexedDB + Backup)
- **Onboarding Persistence:** Completing onboarding writes `profile` to `ThodaFitDB` and unlocks `/` on reload.
- **Daily Log Isolation & Triggers:** Logging food on `2026-12-28` does not mutate `2026-12-27`; `return_gap` fires at `>= 3` calendar days since previous log (never on first-ever visit); `profile.isSickMode` stays sticky across days and overrides `ChillMessageBanner` while hiding `MoveCard` only; `Low Battery` preserves already-checked normal exercise IDs silently; `ShadowBoxingModal` stays standalone (no auto-checked exercise).
- **Historical `FoodEntry.snapshot` Safety:** Logging a custom food, then deleting it (or hiding a Layer 1 food), leaves past `dailyLogs` macro totals and display names intact; deleting one of two identical food entries removes only the targeted `entryId`.
- **Export / Import Round-Trip & Atomic Rollback:** Exporting `thodafit-backup-v1.json`, clearing IndexedDB, and importing restores all 6 tables identically. Files `> 5 MB`, invalid JSON, wrong `schemaVersion`, or invalid field shapes are rejected before any DB write; a simulated write error inside the `"rw"` transaction leaves existing data untouched.

## 3. Offline & Failure Tests (Playwright / DevTools)
- **Full Airplane Mode:** Load app once, enable Offline mode, reload `/`, `/my-stuff`, and `/profile`. Verify zero broken assets, self-hosted `Inter` + `Noto Sans Devanagari` fonts rendering, working language switch, and working theme switch.
- **Pre-Paint Theme Cache Fallback:** Clear/block `localStorage` and reload `/`; app safely defaults without throwing and hydrates theme from IndexedDB with zero `/onboarding` flash.
- **Shadow Boxing Audio Fallback:** Mock missing `window.speechSynthesis`; verify modal still runs round timer, flashes visual combos, closes on `Escape`, and plays Web Audio bell without throwing errors.
- **Corrupted Backup File:** Attempt to import malformed JSON or wrong schema version; verify graceful inline error and untouched existing IndexedDB data.
- **Mobile Viewport & Devanagari Layout:** At `360px` width in both `EN` and `हिं`, verify zero horizontal overflow, unclipped Devanagari matras on pills/buttons, `>= 44px` tap targets, and bottom-nav safe-area clearance.

## 4. Boundary Tests
- **Extreme Inputs:** Height `100cm`–`230cm`, Weight `30kg`–`200kg`, Age `13`–`100`, Walk `1`–`300` min, Sleep engine `0`–`16` hrs (UI slider clamped to `4`–`12` hrs)—no `NaN` or division-by-zero errors.
- **Empty States:** Zero food logged, zero exercises checked, zero custom items—all cards render calm empty states.

---