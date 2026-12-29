# UI_SPEC.md — Screens, Hierarchy, Data Boundaries & State Matrix

## 1. Route Inventory & Persistent Chrome
- **Persistent Top Header (`AppHeader`):** Slim sticky `48px` bar (`safe-area-inset-top`) rendered on all routes with inline SVG mark + `ThodaFit` wordmark (`<Link href="/">` on main tabs; non-link header on `/onboarding`), compact bilingual pill (`0.1% better` / `0.1% बेहतर`, hidden below `640px`), and Sun/Moon Light/Dark mode toggle (`data-mode="light" | "dark"`, `>= 44px`).
- **MuTimer-Style Footer (`AppFooter`):** Two-line non-sticky centered footer (`© 2026 S. M. Hussain. Designed for everyday consistency. Free for personal use · Source available.` / conversational HI equivalent) with inline `Privacy Policy` (native `<dialog>` modal), `Share App` (Web Share → Clipboard → manual hint), and direct `GitHub` repo link (`https://github.com/syedmoinhussain9/thodafit`), clearing `BottomNav` cleanly.

| Route | Purpose | Access Rule | BottomNav |
| :--- | :--- | :--- | :---: |
| `/onboarding` | 4-step honest setup | Shown when `profile` resolves to `null`. Redirects to `/` once saved. | Hidden |
| `/` | **Tab 1: Today** (Today-only Daily Register) | Default home screen once `profile` exists. No past-day browser in MVP. | Visible |
| `/my-stuff` | **Tab 2: My Stuff** (Custom Layer 2 + Khel Ki Pathshala) | Always accessible (redirects to `/onboarding` if no profile). | Visible |
| `/profile` | **Tab 3: Profile** (Avatar, BMI/Equipment, Backup) | Always accessible (redirects to `/onboarding` if no profile). | Visible |

## 2. Modular Component Hierarchy & Data Boundaries

**Rule:** Only route-level pages (and `AppShell`) call Dexie's `useLiveQuery` or write mutations via `/src/lib/db.ts`. Feature/UI components receive **pure typed props + callbacks** so they stay testable and portable.

### Tab 1: Today (`/`)
```text
TodayPage [useLiveQuery: profile, todayLog, prevLog, custom*, preferences]
├── TopBar (props: profile, onToggleLang, onToggleSickMode, onAvatarTap)
├── ChillMessageBanner (props: message, lang)
├── [IF profile.isSickMode] -> SickRestCard (props: lang, onFeelingBetter)  // hides MoveCard only
├── [ELSE] -> MoveCard (props: routine, completedIds, isLowBattery, lang, onToggleExercise, onToggleLowBattery, onOpenShadowBoxing)
│   ├── Header (LowBatteryToggle + ShadowBoxingButton)
│   ├── ExerciseChecklist (3–4 plain-language items, min 44px rows)
│   └── [IF all active items checked] -> YogaCoolDownCard (props: poses, lang) // 2 stretches + selectable 2–3 min meditation timer
├── EatCard (props: foods, todayEntries, targets, diet, swapResult, lang, onLogFood, onDeleteEntry)
│   ├── CalmMacroBar (rough calories + protein, neutral over-target state)
│   ├── QuickDesiFoodChips (one-tap chips: Roti, Dal, Egg, Chai, Gujiya, etc.)
│   ├── NaturalSwapCard (inline when supplement logged; props: swapResult, lang)
│   └── TodayFoodList (renders from FoodEntry.snapshot; delete by entryId)
└── WalkAndSleepCard (props: walkEntries, sleepHours, lang, onAddWalk, onDeleteWalk, onSaveSleep)
    ├── ManualWalkLogger (minutes 1–300 + 3 pace pills: Baby Steps / Normal / Fast)
    └── SleepLogger (4–12 hr slider + Save button)
```

### Overlay: Shadow Boxing Modal (from `MoveCard`)
```text
ShadowBoxingModal [props: isOpen, seedKey, lang, onClose; uses /src/lib/audioAdapter.ts]
├── RoundSelector (2 min / 3 min) + Sound/Visual-Only Toggle
├── LevelSelector (1–5: Beginner, Rhythm [default], Flow, Sharp, Fight Pace)
├── CalloutToggle (Words | 1-2-3 coach numbers + compact key legend)
├── BigComboChips (high-contrast ordered punch/defense chips + countdown)
├── TtsStatusNote (shown calmly if speechSynthesis unavailable/muted)
└── Controls (Start/Pause, Reset, Close; Escape key closes)
```

### Tab 2: My Stuff (`/my-stuff`)
```text
MyStuffPage [useLiveQuery: profile, custom*, preferences]
├── SubTabToggle ("Khel Ki Pathshala" | "My Custom Items")
├── [Khel Ki Pathshala]
│   └── SportGuideReader (props: guides, selectedSportId, lang, onSelectSport) // 4 decoupled sports: tennis, badminton, cricket, boxing
└── [My Custom Items]
    ├── CustomFoodSection (props: layer1Foods, customFoods, hiddenIds, defaultDiet, lang, handlers) // add + delete custom + hide/unhide default
    ├── CustomExerciseSection (props: layer1Exercises, customExercises, hiddenIds, lang, handlers)
    └── CustomMessageSection (props: layer1Messages, customMessages, hiddenIds, lang, handlers)
```

### Tab 3: Profile (`/profile`)
```text
ProfilePage [useLiveQuery: profile]
├── AvatarPicker (props: avatarId, name, lang, onSave) // 5 local SVG avatars
├── HonestMetricsForm (props: profile, lang, onSave) // Height [cm | ft-in], Weight [kg], Age [13–100], Sex -> live maintenance preview
├── PreferencesForm (props: profile, lang, onSave) // Veg/Non-Veg, WeeklyDays 0–7, Equipment[], 5-Theme live picker
└── DataBackupCard (props: lang, onExport, onImportFile) // Zero empty Phase 2 Drive slot
```

## 3. Complete Route & Overlay State Matrix

| Surface | Hydrating / Loading | Empty State | Populated State | Offline State | Error / Validation State |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`/onboarding`** | Calm `--bg-surface` skeleton until `profile` check finishes | Blank step inputs with calm placeholder hints & honest disclaimer | Live BMI/BMR/protein preview, equipment chips, instant 5-theme preview | Identical; writes directly to IndexedDB | Inline muted helper if height outside `100–230 cm` (`3'4"–7'6"`), weight outside `30–200 kg`, age outside `13–100`, or invalid `ft/in` (`in` clamped `0–11`); Next button disabled calmly (zero red border) |
| **`/` (Today)** | Neutral skeleton cards (prevents `/onboarding` flash) | Zero food/walk/sleep logged shows calm *"Log your first roti or step whenever you're ready"* hints; routine still populated (fallback to `floor_only`) | 3–4 deterministic exercises, macro bars, food list, walk entries, sleep readout, contextual `ChillMessageBanner` | Silent full functionality; self-hosted fonts + SW cache | IndexedDB blocked/quota error renders `ErrorFallback` card; missing/deleted historical food falls back to `snapshot` or `"Removed item"`; walk minutes clamped `1–300` with gentle note |
| **`/my-stuff`** | Skeleton tabs while custom tables query | *"No custom items yet — add your ghar ka khana anytime"* + all 4 `Khel Ki Pathshala` guides populated | Custom lists + hide/unhide toggles for Layer 1 defaults | Full read/write offline | Blank required fields show muted inline message; invalid negative/NaN calories or protein rejected gently before save |
| **`/profile`** | Skeleton form card | Cannot stay empty (`profile` required); redirects cleanly to `/onboarding` if missing | Editable avatar, name, metrics (`cm`/`ft-in`), preferences, theme, Export/Import buttons | Full edit + local JSON download/import offline | Invalid/corrupted/>5 MB/wrong-version JSON backup displays calm neutral inline error; IndexedDB unchanged |
| **`ShadowBoxingModal`** | Immediate mount (pure plan from `buildShadowBoxingPlan`) | Idle state showing `2 min / 3 min` selector + `Start` CTA | Active combo banner, countdown timer, Web Audio round bell, optional TTS | Identical (zero external MP3/network calls) | Missing/muted `speechSynthesis` auto-switches to visual-only cues + bell with calm note; never throws |
| **`YogaCoolDownCard`** | Immediate expand on final exercise check | Unexpanded until all active routine items are checked | 2 stretching poses + selectable `2 min / 3 min` meditation timer | Identical offline | Timer cleanup on unmount/Low Battery toggle prevents stray intervals; Web Audio bell skipped gracefully if audio context blocked |

## 4. Core User Flows & Edge-Case Behavior
- **First-Time Flow:** `/` queries `profile` → pending renders skeleton → explicit `null` redirects to `/onboarding` → completing 4 steps saves `profile` + updates `themeCache` → navigates to `/`.
- **Returning After 3+ Days Gap:** `TodayPage` compares `todayKey` against previous `dailyLogs` key via `diffCalendarDays`. If `>= 3` (and a prior log exists), shows `return_gap` message without displaying missed-day warnings.
- **Sticky Sick Mode:** `profile.isSickMode` persists across days until manually toggled off. Hides `MoveCard` only; `EatCard` and `WalkAndSleepCard` remain visible and interactive.
- **Low Battery Toggle:** Swaps `MoveCard` checklist to light stretches while silently preserving any already-checked normal exercise IDs in `dailyLogs.completedExerciseIds`.
- **Zero Equipment Selected:** `chartGenerator` always adds `floor_only` to the effective pool, preventing empty workouts.
- **Height `ft/in` Edge Cases:** Entering `5` ft `12` in normalizes/rejects `inches >= 12` inline (`0–11`), and switching `cm ↔ ft/in` keeps the displayed value synchronized with `feetInchesToCm` / `cmToFeetInches`.
- **Single-Language Custom Items:** Layer 2 user-entered strings render verbatim regardless of whether the app is toggled to `EN` or `हिं`.

---
