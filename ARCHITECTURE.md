# ARCHITECTURE.md — System & Technical Architecture

## 1. Complete Repository Directory Tree

```text
/
├── public/
│   └── icons/
│       ├── icon-192.png          # PWA manifest icon (192x192, any)
│       ├── icon-512.png          # PWA manifest icon (512x512, any)
│       └── icon-512-maskable.png # PWA maskable icon (512x512)
├── src/
│   ├── app/
│   │   ├── globals.css           # Tailwind v4 entry + 5 data-theme token maps + motif classes
│   │   ├── layout.tsx            # Server shell: next/font, pre-paint theme script, metadata, bottom nav wrapper
│   │   ├── manifest.ts           # Dynamic Next.js Web App Manifest (standalone, icons, start_url: "/")
│   │   ├── sw.ts                 # Serwist Service Worker entry (precaching + safe activation)
│   │   ├── page.tsx              # Tab 1: Today (Client view shell, Today-only register)
│   │   ├── onboarding/
│   │   │   └── page.tsx          # 4-step honest setup wizard
│   │   ├── my-stuff/
│   │   │   └── page.tsx          # Tab 2: Khel Ki Pathshala + Layer 2 customizer
│   │   └── profile/
│   │       └── page.tsx          # Tab 3: Avatars, honest metrics, preferences, JSON backup
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppHeader.tsx     # Slim sticky brand header (pure props: lang, isOnboarding, colorMode, onToggleColorMode)
│   │   │   ├── AppFooter.tsx     # Two-line MuTimer-style footer + native <dialog> Privacy modal + Share fallback
│   │   │   ├── AppShell.tsx      # Max-w-md centered container, Dexie hydration gate, BottomNav visibility
│   │   │   ├── BottomNav.tsx     # Persistent 64px 3-tab nav with safe-area-inset-bottom
│   │   │   ├── ErrorFallback.tsx # Calm neutral error/IndexedDB-unavailable recovery card
│   │   │   ├── PageSkeleton.tsx  # Neutral async Dexie hydration skeleton (prevents route flash)
│   │   │   └── ThemeMotif.tsx    # Lightweight inline SVG/CSS motif accents per theme (h-7)
│   │   ├── avatars/
│   │   │   └── AvatarIcon.tsx    # 5 inline local SVG avatars (no raster images)
│   │   ├── onboarding/
│   │   │   ├── StepMetrics.tsx      # Step 1: name, sex, age, weight kg, cm/ft-in toggle
│   │   │   ├── StepDietActivity.tsx # Step 2: veg/non-veg, weeklyDays brackets, live preview
│   │   │   ├── StepEquipment.tsx    # Step 3: 6 equipment multi-select cards
│   │   │   └── StepTheme.tsx        # Step 4: 5 live sport themes + avatar picker
│   │   ├── today/
│   │   │   ├── TopBar.tsx
│   │   │   ├── ChillMessageBanner.tsx
│   │   │   ├── SickRestCard.tsx
│   │   │   ├── MoveCard.tsx
│   │   │   ├── YogaCoolDownCard.tsx
│   │   │   ├── ShadowBoxingModal.tsx
│   │   │   ├── EatCard.tsx
│   │   │   ├── NaturalSwapCard.tsx
│   │   │   └── WalkAndSleepCard.tsx
│   │   ├── my-stuff/
│   │   │   ├── KhelKiPathshala.tsx        # 4 decoupled starter sport guides (EN/HI)
│   │   │   ├── CustomFoodsSection.tsx     # Add/delete custom foods + hide/unhide/restore defaults
│   │   │   ├── CustomExercisesSection.tsx # Add/delete custom exercises + hide/unhide/restore defaults
│   │   │   └── CustomMessagesSection.tsx  # Add/delete custom chill lines + hide/unhide/restore defaults
│   │   ├── profile/
│   │   │   ├── IdentityCard.tsx           # Name, 5 local SVG avatars, EN/HI toggle
│   │   │   ├── MetricsEditorCard.tsx      # cm/ft-in, kg, age, sex + live maintenance preview
│   │   │   ├── PreferencesEditorCard.tsx  # Diet, weeklyDays brackets, gear, 5 live themes
│   │   │   └── DataBackupCard.tsx         # Export JSON + Import with in-page 2-step confirmation
│   │   └── ui/
│   │       ├── Button.tsx        # Min 44px tap target, semantic tokens, focus-visible ring
│   │       ├── Card.tsx          # Tactile notebook surface with subtle border
│   │       ├── ProgressBar.tsx   # Calm macro bar (neutral over-target state, zero red)
│   │       └── Toggle.tsx        # Accessible switch/pill button
│   ├── core/                     # 100% PORTABLE PURE TYPESCRIPT (zero DOM/React/Next/Dexie/crypto imports)
│   │   ├── catalogs/             # Layer 1 read-only JSON catalogs (prefixed IDs)
│   │   │   ├── exercises.json    # >= 30 items (ex_*)
│   │   │   ├── desi_foods.json   # >= 40 items (food_*)
│   │   │   ├── messages.json     # >= 35 items (msg_*)
│   │   │   └── sports_guide.json # 4 starter sports (sport_*)
│   │   ├── engines/              # Pure deterministic functions (data in -> data out)
│   │   │   ├── bmiBmr.ts
│   │   │   ├── chartGenerator.ts
│   │   │   ├── naturalSwap.ts
│   │   │   ├── shadowBoxing.ts
│   │   │   └── catalogMerger.ts
│   │   ├── i18n/
│   │   │   ├── en.ts
│   │   │   └── hi.ts
│   │   └── types/
│   │       └── models.ts         # Single source of truth for domain types & discriminated unions
│   └── lib/                      # Web-only adapters (swapped for Expo/SQLite later)
│       ├── db.ts                 # Dexie.js (ThodaFitDB v1) schema, transactions & typed helpers
│       ├── backup.ts             # BackupV1 export, runtime validator (<= 5 MB), atomic import
│       ├── audioAdapter.ts       # Web Speech API + Web Audio API bell synthesizer (Phase 3)
│       ├── date.ts               # Local YYYY-MM-DD formatter & DST-safe day-diff calculator
│       ├── id.ts                 # UUID generator adapter (crypto.randomUUID + fallback)
│       └── themeCache.ts         # Non-authoritative localStorage mirror for pre-paint theme/lang only
├── tests/
│   ├── unit/                     # Vitest tests for /src/core/engines, catalogs & purity guard
│   │   ├── audioAdapter.test.ts
│   │   ├── bmiBmr.test.ts
│   │   ├── chartGenerator.test.ts
│   │   ├── naturalSwap.test.ts
│   │   ├── shadowBoxing.test.ts
│   │   ├── catalogMerger.test.ts
│   │   ├── catalogs.test.ts
│   │   ├── corePurity.test.ts
│   │   └── themeCache.test.ts
│   ├── integration/              # Vitest + fake-indexeddb tests for db.ts & backup.ts
│   │   ├── db.test.ts
│   │   └── backup.test.ts
│   └── e2e/                      # Playwright prod E2E & cold-offline checks (port 3001)
│       ├── onboarding-and-today.spec.ts
│       ├── offline-reload.spec.ts
│       └── shadow-boxing-fallback.spec.ts
├── next.config.ts                # Serwist integration (incl. additionalPrecacheEntries), HTTP headers, strict config
├── postcss.config.mjs            # Tailwind CSS v4 PostCSS plugin
├── package.json                  # Scripts (--webpack for Next 16 + Serwist dev/build, typecheck, test, test:e2e)
├── tsconfig.json                 # strict: true, noUncheckedIndexedAccess: true, jsx: react-jsx, @serwist/next/typings
├── vitest.config.ts              # Vitest node config with @/ alias
└── playwright.config.ts          # Playwright E2E config targeting prod server on 127.0.0.1:3001
```

## 2. Shared TypeScript Contracts (`/src/core/types/models.ts`)

All types below are exported from `/src/core/types/models.ts` with zero browser or framework imports. No `any`, no `@ts-ignore`, and strict discriminated unions everywhere.

```ts
// ---- Core Primitives & Discriminated Unions ----

export type Language = "en" | "hi";
export type Sex = "male" | "female";
export type DietType = "veg" | "non_veg";
export type HeightUnit = "cm" | "ft_in";
export type SportTheme = "default" | "army" | "badminton" | "cricket" | "athletics";
export type GuideSportId = "tennis" | "badminton" | "cricket" | "boxing"; // decoupled from SportTheme
export type EquipmentId =
  | "dumbbells"
  | "weight_plate"
  | "resistance_band"
  | "chair"
  | "wall"
  | "floor_only";
export type AvatarId = "panda" | "chai" | "shuttle" | "dumbbell" | "runner";
export type WalkPace = "baby_steps" | "normal" | "fast";
export type ExerciseCategory = "normal" | "low_battery" | "cooldown";
export type SportTag = "general" | "army" | "badminton" | "cricket" | "athletics" | "wrestler";
export type MessageTrigger =
  | "sick_mode"
  | "return_gap"
  | "sweets"
  | "natural_swap"
  | "low_battery"
  | "workout_complete"
  | "long_sleep"
  | "walk_logged"
  | "greeting"
  | "sport_fact";

/** Local calendar date string formatted strictly as YYYY-MM-DD (never UTC ISO). */
export type LocalDateKey = `${number}-${number}-${number}`;

/** Prefixed Layer 1 IDs prevent collisions in flat hiddenDefaultIds[]. */
export type DefaultExerciseId = `ex_${string}`;
export type DefaultFoodId = `food_${string}`;
export type DefaultMessageId = `msg_${string}`;
export type DefaultSportGuideId = `sport_${GuideSportId}`;
export type DefaultCatalogId =
  | DefaultExerciseId
  | DefaultFoodId
  | DefaultMessageId
  | DefaultSportGuideId;

export interface LocalizedText {
  readonly en: string;
  readonly hi: string;
}

// ---- Layer 1 Read-Only Catalog Records ----

export interface Layer1Exercise {
  readonly id: DefaultExerciseId;
  readonly name: LocalizedText;
  readonly description: LocalizedText;
  readonly equipmentIds: readonly EquipmentId[];
  readonly category: ExerciseCategory;
  readonly sportTags: readonly SportTag[];
  readonly repsOrDuration: LocalizedText; // e.g., "10 reps" / "10 बार" or "30 sec"
}

export interface Layer1Food {
  readonly id: DefaultFoodId;
  readonly name: LocalizedText;
  readonly unit: LocalizedText;           // e.g., "1 roti" / "1 रोटी"
  readonly calories: number;
  readonly protein: number;               // grams per 1 unit
  readonly diet: DietType;                // veg strictly excludes eggs
  readonly isSweet: boolean;
  readonly isSupplement: boolean;
  readonly isSwapSource: boolean;         // true for natural whole-food swap candidates
}

export interface Layer1Message {
  readonly id: DefaultMessageId;
  readonly trigger: MessageTrigger;
  readonly sportTheme?: SportTheme;       // set when trigger === "sport_fact"
  readonly text: LocalizedText;
}

export interface Layer1SportGuide {
  readonly id: DefaultSportGuideId;
  readonly sportId: GuideSportId;
  readonly title: LocalizedText;
  readonly scoring: LocalizedText;
  readonly coreRules: readonly [LocalizedText, LocalizedText, LocalizedText];
  readonly lingo: readonly {
    readonly term: LocalizedText;
    readonly meaning: LocalizedText;
  }[];
  readonly etiquette: readonly LocalizedText[];
}

// ---- Layer 2 IndexedDB Records ----

export interface Profile {
  readonly id: "user";
  readonly name: string;
  readonly avatarId: AvatarId;
  readonly heightCm: number;              // stored canonically in cm (100–230)
  readonly weightKg: number;              // stored canonically in kg (30–200)
  readonly age: number;                   // integer 13–100
  readonly sex: Sex;
  readonly diet: DietType;
  readonly weeklyDays: number;            // integer 0–7
  readonly equipmentIds: readonly EquipmentId[];
  readonly sportTheme: SportTheme;
  readonly lang: Language;
  readonly isSickMode: boolean;           // sticky across days until manually cleared
  readonly updatedAt: number;             // epoch ms
}

export interface FoodEntrySnapshot {
  readonly name: LocalizedText | string;  // LocalizedText for Layer 1; string for Layer 2
  readonly unit: LocalizedText | string;
  readonly calories: number;              // per 1 qty
  readonly protein: number;               // grams per 1 qty
  readonly diet: DietType;
  readonly isSweet: boolean;
  readonly isSupplement: boolean;
}

export interface FoodEntry {
  readonly entryId: string;               // UUID injected by /src/lib/date.ts
  readonly foodId: string;                // DefaultFoodId or custom UUID
  readonly qty: number;                   // finite positive number (e.g., 0.5–20)
  readonly timestamp: number;             // epoch ms for within-day ordering ONLY
  readonly snapshot: FoodEntrySnapshot;   // immutable log-time copy for safe history
}

export interface WalkEntry {
  readonly entryId: string;               // UUID injected by /src/lib/date.ts
  readonly minutes: number;               // clamped integer 1–300
  readonly pace: WalkPace;
  readonly timestamp: number;
}

export interface DailyLog {
  readonly date: LocalDateKey;            // primary key
  readonly completedExerciseIds: readonly string[]; // silently preserves normal IDs in Low Battery
  readonly isLowBattery: boolean;
  readonly foodEntries: readonly FoodEntry[];
  readonly walkEntries: readonly WalkEntry[];
  readonly sleepHours: number | null;     // UI slider 4–12; engine safe for 0–16
  readonly lastTrigger: MessageTrigger | null;
  readonly lastTriggerAt: number | null;  // epoch ms for debugging/ordering
}

export interface CustomFood {
  readonly id: string;                    // UUID
  readonly name: string;
  readonly unit: string;
  readonly calories: number;
  readonly protein: number;
  readonly diet: DietType;                // defaults to profile.diet if omitted in form
  readonly isSweet: boolean;
  readonly isSupplement: boolean;
  readonly createdAt: number;
}

export interface CustomExercise {
  readonly id: string;                    // UUID
  readonly name: string;
  readonly description: string;
  readonly equipmentIds: readonly EquipmentId[];
  readonly category: ExerciseCategory;
  readonly sportTags: readonly SportTag[];
  readonly repsOrDuration: string;
  readonly createdAt: number;
}

export interface CustomMessage {
  readonly id: string;                    // UUID
  readonly trigger: MessageTrigger;
  readonly text: string;
  readonly createdAt: number;
}

export interface Preferences {
  readonly id: "prefs";
  readonly hiddenDefaultIds: readonly DefaultCatalogId[];
  readonly colorMode?: ColorMode;         // optional, backward-compatible with v1 backups
}

// ---- Merged Runtime View Models (Produced by catalogMerger.ts) ----

export type MergedExercise =
  | (Layer1Exercise & { readonly source: "layer1" })
  | (Omit<CustomExercise, "createdAt"> & {
      readonly source: "layer2";
      readonly name: string;
      readonly description: string;
      readonly repsOrDuration: string;
    });

export type MergedFood =
  | (Layer1Food & { readonly source: "layer1" })
  | (Omit<CustomFood, "createdAt"> & {
      readonly source: "layer2";
      readonly isSwapSource: false;
    });

export type MergedMessage =
  | (Layer1Message & { readonly source: "layer1" })
  | (Omit<CustomMessage, "createdAt"> & { readonly source: "layer2" });

// ---- Versioned Backup Envelope ----

export interface BackupV1 {
  readonly app: "thodafit";
  readonly schemaVersion: 1;
  readonly exportedAt: string;            // ISO timestamp (metadata only, never date key)
  readonly data: {
    readonly profile: Profile | null;
    readonly dailyLogs: readonly DailyLog[];
    readonly customFoods: readonly CustomFood[];
    readonly customExercises: readonly CustomExercise[];
    readonly customMessages: readonly CustomMessage[];
    readonly preferences: Preferences;
  };
}
```

> **Snapshot Fallback Rule:** If a `FoodEntry` imported from an older/minimal file lacks `snapshot`, the UI looks up `foodId` in the merged catalog (including hidden Layer 1 defaults). If still missing, it renders a neutral localized fallback label (`"Removed item"` / `"हटाया गया आइटम"`) with `0 kcal / 0 g`—never `undefined` or a crash.

## 3. Pure Engine Signatures (`/src/core/engines/*`)

All engines are strictly pure: zero `window`, `document`, `localStorage`, `Dexie`, `React`, `Next.js`, `Date.now()`, or `crypto.randomUUID()` calls. All dates (`LocalDateKey`) and UUIDs are passed in by `/src/lib` or `/src/app`.

### 3.1 `bmiBmr.ts`
```ts
export interface MetricsInput {
  readonly heightCm: number;   // 100–230 (clamped safely)
  readonly weightKg: number;   // 30–200 (clamped safely)
  readonly age: number;        // 13–100 (clamped safely)
  readonly sex: Sex;
  readonly weeklyDays: number; // 0–7 (clamped safely)
}

export interface HealthTargets {
  readonly bmi: number;             // 1 decimal place
  readonly bmr: number;             // rounded integer (Mifflin-St Jeor)
  readonly activityFactor: 1.2 | 1.375 | 1.55 | 1.725;
  readonly dailyCalories: number;   // maintenance-only, rounded to nearest 10
  readonly dailyProteinG: number;   // 1.0 g/kg (<4 days) or 1.2 g/kg (>=4 days), rounded integer
}

export function feetInchesToCm(feet: number, inches: number): number;
export function cmToFeetInches(cm: number): { readonly feet: number; readonly inches: number };
export function calculateHealthTargets(input: MetricsInput): HealthTargets;
```

- **Activity Brackets:** `0–1` → `1.2`, `2–3` → `1.375`, `4–5` → `1.55`, `6–7` → `1.725`.
- **Sleep Safety Helper:** `clampSleepHours(hours: number): number` accepts `0–16` safely without `NaN`; UI slider binds `4–12`.
- **Walk Safety Helper:** `clampWalkMinutes(minutes: number): number` clamps finite inputs to integer `1–300`.

### 3.2 `chartGenerator.ts`
```ts
export interface DailyRoutineInput {
  readonly dateKey: LocalDateKey;            // deterministic daily seed (YYYY-MM-DD)
  readonly sportTheme: SportTheme;
  readonly equipmentIds: readonly EquipmentId[];
  readonly exercises: readonly MergedExercise[]; // output of catalogMerger
  readonly isLowBattery: boolean;
}

export interface DailyRoutine {
  readonly mainExercises: readonly MergedExercise[];     // 3–4 items (normal) or 3–4 stretches (low_battery)
  readonly coolDownPoses: readonly MergedExercise[];     // exactly 2 cooldown poses (fallback to stretches if <2)
  readonly includesWrestlerDrill: boolean;
}

export function generateDailyRoutine(input: DailyRoutineInput): DailyRoutine;
```

- **Deterministic Seed:** Pure string hash (FNV-1a 32-bit) over `${dateKey}:${sportTheme}` feeding a pure mulberry32 PRNG—same day + theme always returns the exact same 3–4 exercises across reloads with zero need to persist generated arrays in IndexedDB.
- **Equipment Pool:** Effective equipment = `new Set([...equipmentIds, "floor_only"])`. An exercise matches if every item in its `equipmentIds` is in the effective set (or it requires `floor_only`). Zero selected equipment falls back cleanly to `floor_only` + `wall`.
- **70-30 Allocation (`isLowBattery === false`):**
  - Target count: `4` if at least `4` matching exercises exist, else `3` (or all available if `< 3`).
  - Pick **1** `sportTheme`-tagged exercise (when `sportTheme !== "default"` and available; otherwise general).
  - If `equipmentIds` includes `"weight_plate"` or `"resistance_band"` and matching `wrestler`-tagged exercises exist, rotate **exactly 1** wrestler drill into one of the remaining slots (never 2–3 on the same day).
  - Fill remaining slots with `general` exercises matching equipment.
- **Low Battery (`isLowBattery === true`):** Returns `3–4` matching `category === "low_battery"` stretches deterministically seeded by `dateKey`.

### 3.3 `naturalSwap.ts`
```ts
export interface NaturalSwapOption {
  readonly foodId: DefaultFoodId;
  readonly name: LocalizedText;
  readonly unit: LocalizedText;
  readonly recommendedQty: number;  // rounded to nearest 0.5 (min 0.5)
  readonly providedProteinG: number;
  readonly providedCalories: number;
}

export interface NaturalSwapResult {
  readonly targetProteinG: number;
  readonly options: readonly NaturalSwapOption[]; // 2–3 whole-food equivalents
}

export function getNaturalFoodSwaps(input: {
  readonly supplementProteinG: number; // qty * snapshot.protein (must be > 0)
  readonly diet: DietType;
  readonly foods: readonly Layer1Food[]; // Layer 1 isSwapSource candidates
}): NaturalSwapResult | null;
```

- **Diet Rule:** `veg` filters strictly `food.diet === "veg"` (zero eggs: `paneer`, `kala chana`, `soya chunks`, `dahi/curd`, `sattu`, `dal`). `non_veg` prioritizes eggs/chicken options alongside veg choices.
- **Proportional Scaling:** `recommendedQty = Math.max(0.5, Math.round((targetProteinG / food.protein) * 2) / 2)`. Returns `null` when `supplementProteinG <= 0` or no valid candidates exist.

### 3.4 `shadowBoxing.ts`
```ts
export type RoundDurationSec = 120 | 180; // 2 min | 3 min
export type ShadowBoxingPhase = "idle" | "running" | "paused" | "finished";

export interface ComboCue {
  readonly id: string;
  readonly label: LocalizedText;   // e.g., "1-2: JAB - CROSS" / "1-2: जैब - क्रॉस"
  readonly shortSpokenEn: string;  // terse cue for SpeechSynthesis
  readonly shortSpokenHi: string;
  readonly holdSec: number;        // 4–6 sec interval
}

export interface ShadowBoxingPlan {
  readonly durationSec: RoundDurationSec;
  readonly cues: readonly ComboCue[]; // deterministic sequence filling durationSec
}

export function buildShadowBoxingPlan(
  durationSec: RoundDurationSec,
  seedKey: string
): ShadowBoxingPlan;

export function getActiveCueAtElapsed(
  plan: ShadowBoxingPlan,
  elapsedSec: number
): { readonly cue: ComboCue; readonly index: number; readonly isNewCue: boolean };
```

- **Standalone Contract:** No `DailyLog` mutation or auto-checked exercise ID. Side-effect playback (synthesized Web Audio bell + `speechSynthesis` with silent visual-only fallback) lives exclusively in `/src/lib/audioAdapter.ts`.

### 3.5 `catalogMerger.ts`
```ts
export interface MergedCatalogs {
  readonly exercises: readonly MergedExercise[];
  readonly foods: readonly MergedFood[];
  readonly messages: readonly MergedMessage[];
}

export function mergeCatalogs(input: {
  readonly layer1Exercises: readonly Layer1Exercise[];
  readonly layer1Foods: readonly Layer1Food[];
  readonly layer1Messages: readonly Layer1Message[];
  readonly customExercises: readonly CustomExercise[];
  readonly customFoods: readonly CustomFood[];
  readonly customMessages: readonly CustomMessage[];
  readonly hiddenDefaultIds: readonly DefaultCatalogId[];
}): MergedCatalogs;

export function selectChillMessage(input: {
  readonly dateKey: LocalDateKey;
  readonly isSickMode: boolean;
  readonly isReturnGap: boolean;        // diffDays >= 3, never true on first-ever visit
  readonly lastTrigger: MessageTrigger | null;
  readonly sportTheme: SportTheme;
  readonly messages: readonly MergedMessage[];
}): MergedMessage | null;
```

## 4. `lastTrigger` Precedence Matrix (`ChillMessageBanner`)

| Priority | Trigger | Condition / When Fired | Persistence |
| :---: | :--- | :--- | :--- |
| 1 | `sick_mode` | `profile.isSickMode === true` (sticky hard override across days) | Derived from `profile.isSickMode` (not overwritten by food/walk logs) |
| 2 | *(Most-recent action)* | User performs an action today, setting `dailyLogs.lastTrigger` + `lastTriggerAt` | Persisted on `dailyLogs[today]` |
| — | *Same-event tie-breaker* | If one interaction could match two triggers: `sweets` > `natural_swap` > `workout_complete` > `low_battery` > `long_sleep` > `walk_logged` | — |
| 3 | `return_gap` | No action trigger today **and** `daysSinceLastLog >= 3` (never on first-ever visit with 0 prior logs) | Computed dynamically from previous `dailyLogs` key |
| 4 | `greeting` / `sport_fact` | No sick mode, no action trigger today, no return gap (deterministic rotation by `LocalDateKey`) | Computed dynamically |

*Note: Logging a sweet while `isSickMode` is true still saves the food entry normally, and `ChillMessageBanner` keeps showing the calm `sick_mode` rest message until the user feels better.*

## 5. `Dexie.js` Schema, Indexes & Atomic Backup Contract

### 5.1 Database Definition (`/src/lib/db.ts` — `ThodaFitDB`, Version `1`)
```ts
db.version(1).stores({
  profile: "id",                                 // singleton "user"
  dailyLogs: "date",                             // YYYY-MM-DD primary key
  customFoods: "id, diet, isSweet, isSupplement",
  customExercises: "id, category",
  customMessages: "id, trigger",
  preferences: "id",                             // singleton "prefs"
});
```

- **Return-gap query:** Query `db.dailyLogs.where("date").below(todayKey).last()` — O(log n) indexed lookup on primary key `date`, zero full-table scan.
- **Singleton guards:** Always write `profile` with `id: "user"` and `preferences` with `id: "prefs"`.
- **Write side effect for pre-paint theme cache:** Whenever `profile.sportTheme` or `profile.lang` is saved to IndexedDB, call `syncThemeCache(profile.sportTheme, profile.lang)` in `/src/lib/themeCache.ts` (wrapped in `try/catch` so private/blocked storage never crashes).

### 5.2 Backup Export / Import Contract (`/src/lib/backup.ts`)
- **Export:** Reads all 6 tables inside a read-only (`"r"`) Dexie transaction, serializes `BackupV1` with `schemaVersion: 1`, triggers download of `thodafit-backup-v1-${todayKey}.json`.
- **Import Validation (strict zero-`any` runtime guards):**
  1. Reject files > **5 MB** (`MAX_BACKUP_BYTES = 5 * 1024 * 1024`).
  2. `JSON.parse` inside `try/catch`.
  3. Validate `isPlainObject(raw)`, `raw.app === "thodafit"`, `raw.schemaVersion === 1`, `isPlainObject(raw.data)`.
  4. Validate every field of `profile` (if non-null), every `dailyLog` (`YYYY-MM-DD` regex, clamped/finite numbers, valid `WalkPace`, valid `FoodEntry` shape), every `custom*` item, and `preferences.hiddenDefaultIds` prefix format.
  5. Return a typed discriminated union `{ ok: true; value: BackupV1 } | { ok: false; reason: "too_large" | "invalid_json" | "bad_version" | "invalid_schema" }`.
- **Atomic Replace-on-Import:** Only after validation passes, execute a single `db.transaction("rw", [...all6Tables], async () => { ... })` that clears all 6 tables and inserts the validated dataset. Any unexpected failure rolls back IndexedDB cleanly with zero partial writes.

## 6. Bundler & Library Compatibility Guard

- **Next.js + `@serwist/next` Bundler Mode:** `@serwist/next` attaches webpack plugin hooks. On Next.js versions that default to Turbopack, `package.json` scripts MUST pass `--webpack` explicitly (`next build --webpack`; Service Worker disabled in `development` so `next dev` stays fast and avoids stale precache bugs during coding). Exact compatible package versions will be verified at install time in Hat 3 Phase 0.
- **Single-Source Styling:** Tailwind CSS v4 + CSS custom properties in `src/app/globals.css`. Avoid redundant SCSS/CSS-in-JS libraries.
- **Zero Forbidden Imports Test:** `tests/unit/corePurity.test.ts` scans all files under `src/core/**` and fails if any file imports `react`, `next`, `dexie`, or references `window`, `document`, `localStorage`, `navigator`, or `crypto.randomUUID`.

---
