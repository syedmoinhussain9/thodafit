# ARCHITECTURE.md — System & Technical Architecture

## 1. Directory Tree
```text
/src
  /core                       # 100% portable TypeScript (zero browser/React imports)
    /catalogs                 # Layer 1 Read-Only JSON files
      exercises.json
      desi_foods.json
      messages.json
      sports_guide.json
    /engines
      bmiBmr.ts               # BMI, BMR (Mifflin-St Jeor), rough daily targets
      chartGenerator.ts       # 70-30 sport + equipment daily routine builder
      naturalSwap.ts          # Whey/supplement -> Veg/Non-Veg natural food swap
      shadowBoxing.ts         # Deterministic round state & combo generator
      catalogMerger.ts        # Merges Layer 1 defaults + Layer 2 overrides
    /i18n
      en.ts
      hi.ts
    /types
      models.ts               # Strict shared TS interfaces
  /lib                        # Web-only adapters (swapped for Expo/SQLite later)
    db.ts                     # Dexie.js IndexedDB schema & typed helpers
    backup.ts                 # Versioned JSON Export/Import & schema validator
    audioAdapter.ts           # Web Speech API + Web Audio API bell synthesizer
  /components                 # Reusable UI components
  /app                        # Next.js App Router pages
    layout.tsx                # Theme provider, Serwist SW registration, 3-tab nav
    page.tsx                  # Tab 1: Today
    /onboarding/page.tsx      # 4-step honest onboarding
    /my-stuff/page.tsx        # Tab 2: Khel Ki Pathshala + Layer 2 customizer
    /profile/page.tsx         # Tab 3: Profile, theme switcher, backup
```

## 2. Two-Layer Data Model

- **Layer 1 (Bundled Defaults):** Static JSON files in `/src/core/catalogs`. Read-only; updated safely with app releases. Every Layer 1 ID must use a table prefix (`ex_`, `food_`, `msg_`, `sport_`) so flat `hiddenDefaultIds` can never collide across catalogs.
- **Layer 2 (User Data):** Stored in IndexedDB (`Dexie.js`). Holds profile, daily logs, custom foods/exercises/messages, and `hiddenDefaultIds`.
- **Runtime Merge:** `catalogMerger.ts` takes Layer 1 arrays, filters out `hiddenDefaultIds` (non-destructive soft-hide, reversible via unhide/restore), and appends Layer 2 custom records.
- **Historical Log Safety:** Past `dailyLogs.foodEntries` referencing a later-hidden Layer 1 food remain resolvable from the read-only catalog; deleted custom foods should either store lightweight display snapshots or fall back gracefully without crashing.

## 3. IndexedDB Schema (`Dexie.js` — DB Name: `ThodaFitDB`, Version: `1`)

| Table | Primary Key & Indexes | Fields |
| --- | --- | --- |
| `profile` | `id` (always `"user"`) | `name`, `avatarId`, `heightCm`, `weightKg`, `age`, `sex`, `diet` (`veg`|`non_veg`), `weeklyDays`, `equipmentIds[]`, `sportTheme`, `lang` (`en`|`hi`), `isSickMode` (sticky across days), `updatedAt` |
| `dailyLogs` | `date` (`YYYY-MM-DD`) | `completedExerciseIds[]`, `isLowBattery`, `foodEntries[]` (`{ foodId, qty, timestamp }`), `walkEntries[]` (`{ minutes, pace }`), `sleepHours`, `lastTrigger` (most recent event wins) |
| `customFoods` | `id` (UUID) | `name`, `unit`, `calories`, `protein`, `diet` (`veg`|`non_veg`, optional default), `isSweet`, `isSupplement` |
| `customExercises` | `id` (UUID) | `name`, `description`, `equipmentIds[]`, `category` (`normal`|`low_battery`|`cooldown`), `sportTags[]` |
| `customMessages` | `id` (UUID) | `trigger`, `text` |
| `preferences` | `id` (always `"prefs"`) | `hiddenDefaultIds[]` (prefixed IDs: `ex_`, `food_`, `msg_`, `sport_`) |

## 4. Module Boundaries, Offline Fonts & State Management

- **No Global Redux/Zustand:** `useLiveQuery` from `dexie-react-hooks` binds React components directly to IndexedDB tables.
- **Engine Purity:** Every function in `/src/core/engines` is pure (data in → data out). Side effects (audio playback, IndexedDB writes, file downloads, UUID generation via `crypto.randomUUID()`, reading local clock for `YYYY-MM-DD`) live strictly in `/src/lib` and `/src/app`, passing plain values into `/src/core`.
- **Offline Fonts:** `Inter` and `Noto Sans Devanagari` are bundled at build time via `next/font` so Devanagari text renders reliably in Airplane Mode without runtime CDN requests.

---