### 8. `TEST_PLAN.md`
```markdown
# TEST_PLAN.md — Verification & QA Strategy

## 1. Unit Tests (`Vitest` — `/src/core/engines`)
- **BMI & BMR Math (`bmiBmr.ts`):**
  - Verify accurate BMI and Mifflin-St Jeor BMR calculations for male/female profiles.
  - Verify calorie/protein target outputs for sedentary vs. moderately active baselines.
- **70-30 Chart Generator (`chartGenerator.ts`):**
  - Verify 70% general + 30% sport-tagged distribution when user selects `badminton`, `cricket`, `army`, or `athletics`.
  - Verify strict equipment filtering (e.g., `floor_only` never returns dumbbell or plate exercises).
  - Verify `weight_plate` or `resistance_band` unlocks wrestler drills.
  - Verify `isLowBattery: true` returns only light stretching moves.
- **Natural Swap Engine (`naturalSwap.ts`):**
  - Logging 1 scoop whey (~24g protein) returns chicken/eggs for `non_veg` and paneer/kala chana for `veg`.
- **Two-Layer Merger (`catalogMerger.ts`):**
  - Verify Layer 2 custom items append cleanly and `hiddenDefaultIds` exclude Layer 1 items without mutating the source arrays.

## 2. Integration Tests (IndexedDB + Backup)
- **Onboarding Persistence:** Completing onboarding writes `profile` to `ThodaFitDB` and unlocks `/` on reload.
- **Daily Log Isolation:** Logging food on `2026-12-28` does not mutate `2026-12-27`.
- **Export / Import Round-Trip:** Exporting `thodafit-backup-v1.json`, clearing IndexedDB, and importing the file restores profile, logs, custom items, and hidden IDs identically.

## 3. Offline & Failure Tests (Playwright / DevTools)
- **Full Airplane Mode:** Load app once, enable Offline mode, reload `/`, `/my-stuff`, and `/profile`. Verify zero broken assets, working language switch, and working theme switch.
- **Shadow Boxing Audio Fallback:** Mock missing `window.speechSynthesis`; verify modal still runs round timer, flashes visual combos, and plays Web Audio bell without throwing errors.
- **Corrupted Backup File:** Attempt to import malformed JSON or wrong schema version; verify graceful inline error and untouched existing IndexedDB data.

## 4. Boundary Tests
- **Extreme Inputs:** Height `100cm`–`230cm`, Weight `30kg`–`200kg`, Sleep `0`–`16` hrs—no `NaN` or division-by-zero errors.
- **Empty States:** Zero food logged, zero exercises checked, zero custom items—all cards render calm empty states.

```