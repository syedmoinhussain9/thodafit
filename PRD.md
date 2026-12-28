# PRD.md — Product Requirements Document

## 1. Problem Statement
Most fitness apps target extreme aesthetics, overwhelm 9-to-5 workers with gram-by-gram food scales, punish missed days with broken streaks and red warnings, and push expensive supplements. Everyday users who simply want to stay healthy, eat normal home-cooked Indian food, and enjoy basic movement abandon these apps within a week.

## 2. Target Users
- Busy working adults (9-to-5 schedules) who want basic home exercise using whatever equipment they already have.
- Casual users interested in functional athletic fitness and sports rules rather than substance-driven bodybuilding.
- Bilingual Indian users comfortable switching between English and Hindi.

## 3. MVP Feature Scope

### 3.1 Honest Onboarding (Zero Login Wall)
- **BMI & BMR Calculator:** Collects height (supports both `cm` and `ft/in`, converted to `heightCm` before saving), weight (`kg` only), age (`13–100`), and sex (`male | female` for Mifflin-St Jeor) with a blunt disclaimer (*"Enter honest numbers; inflating height only breaks your own calorie math"*). Computes a **maintenance-only** rough daily calorie and protein baseline (zero diet-deficit pressure).
- **Diet & Activity Baseline:** Veg / Non-Veg selection (`veg` strictly excludes eggs) and honest weekly exercise frequency (`weeklyDays` brackets: `0–1` = `1.2`, `2–3` = `1.375`, `4–5` = `1.55`, `6–7` = `1.725`). Protein target = `1.0 g/kg` (`1.2 g/kg` when `weeklyDays >= 4`), rounded cleanly.
- **Equipment Selector:** Multi-select (`dumbbells`, `weight_plate`, `resistance_band`, `chair`, `wall`, `floor_only`). `floor_only` is always implicitly included in the fallback pool so a workout is never empty.
- **Sport Interest & Dynamic Theme:** Choose from 5 canonical themes: `default` (General/Chill), `army` (Army/Defense), `badminton` (Badminton), `cricket` (Cricket), or `athletics` (Athletics/Olympic). Immediately themes the UI using lightweight CSS variables and minimal vector accents.

### 3.2 Tab 1: Today (`/` — The Daily Register)
- **Today-Only Scope:** Tab 1 manages the current local calendar day (`YYYY-MM-DD`). No past-day calendar history browser is included in MVP.
- **Top Bar:** Local SVG avatar + greeting, `EN / हिं` language toggle, and **Sick Mode** thermometer toggle.
  - *Sick Mode:* Stored on `profile.isSickMode` so it stays sticky across days until manually toggled off. Hides `MoveCard` only and displays a calm rest card (*"You're sick. Close this app, take your meds, and sleep."*), while keeping `EatCard` and `WalkAndSleepCard` visible.
- **Chill Message Banner:** Displays context-aware bilingual messages triggered by the most recent event (`sweets`, `long_sleep` when `>= 8 hrs`, `return_gap` when `>= 3` calendar days since the last `dailyLog`—never on first-ever visit, `low_battery`, `sick_mode`, `natural_swap`, `workout_complete`, `walk_logged`, `greeting`) or a 1-line `sport_fact`.
- **Move Card:**
  - Generates 3–4 simple home exercises using the **70-30 Rule** (2–3 general basics + 1 sport-tagged exercise matching user equipment), deterministic by local `YYYY-MM-DD` so reloading the day never reshuffles the list. `floor_only` is always in the fallback pool. When `weight_plate` or `resistance_band` is selected, **1 wrestler drill** rotates into the daily 3–4 exercises (never crowding out basic movement). Uses plain-language descriptions.
  - **Low Battery Mode:** One tap swaps the workout for a 5–7 minute light stretching routine while silently preserving any already-checked normal exercise IDs.
  - **Shadow Boxing Mode:** Standalone focused 2–3 minute round timer with synthesized bell, **Levels 1–5** (default `2: Rhythm`) calling real multi-punch boxing combinations (*1–6 numbering, Body, Slip/Duck/Roll/Feint/Step*) with level-scaled pacing (`~3.2s` → `~0.7s` base) and **`Words` vs `1-2-3`** coach callouts. Does not auto-check any exercise on `dailyLogs`.
  - **Auto Cool-Down:** Checking off the final exercise reveals 2 basic stretching yoga poses + a selectable **2–3 minute** quiet meditation timer.
- **Eat Card (No-Scale Desi Food Log):**
  - Calm, non-alarming calorie and protein progress bar.
  - One-tap chips for everyday items (*Roti, Katori Dal, Boiled Egg, Rice, Chai, Gujiya, etc.*).
  - **Sweets Celebration:** Logging sweets triggers a congratulatory, zero-guilt message.
  - **Natural Food Swap:** Logging whey protein or supplements displays a non-judgmental card showing equivalent natural protein sources, scaled proportionally to the logged supplement protein (`qty × protein`). Strict `veg` excludes eggs (`paneer`, `kala chana`, `soya chunks`, `dahi/curd`, `sattu`, `dal`); `non_veg` uses eggs/chicken plus veg options.
- **Walk & Sleep Card:**
  - **Manual Walk:** Duration input (`1–300 min`) + 3 pace options (`Baby Steps`, `Normal`, `Fast`). Zero GPS or pedometer tracking.
  - **Pro-Sleep Log:** Hour slider (`4–12 hrs`; engine safely handles `0–16 hrs`) with positive reinforcement for solid rest (`>= 8 hrs` triggers `long_sleep`).

### 3.3 Tab 2: My Stuff (`/my-stuff`)
- **Layer 2 Customizations:** Minimal-field forms to add custom regional dishes, custom exercises, and custom chill messages, plus toggles to **hide and unhide/restore** unwanted Layer 1 defaults (non-destructive soft-hide).
- **Khel Ki Pathshala (Sport Basics):** Optional, zero-pressure 1-minute bilingual cheat sheets per sport (Scoring, 3 Core Rules, Court/Field Lingo, First-Timer Etiquette). Starter catalog: `tennis`, `badminton`, `cricket`, `boxing` — explicitly decoupled from the 5 UI sport themes.

### 3.4 Tab 3: Profile (`/profile`)
- **Local Avatars:** 5 lightweight SVG avatars (e.g., Sleeping Panda, Chai Cup, Shuttlecock, Dumbbell, Track Runner).
- **Profile Editor:** Edit BMI/BMR inputs (`cm` / `ft-in`, `kg`, `age`, `sex`), Veg/Non-Veg, `weeklyDays`, equipment, and sport theme anytime.
- **Data Ownership:** One-click **Export JSON** and **Import JSON** backup (no empty Phase 2 Drive placeholder slot in MVP).

### 3.5 Layer 1 Catalog Minimums & Tone Lock
All Layer 1 JSON catalogs must ship with complete, accurate, production-ready bilingual content (`{ en, hi }`). Hindi copy must use **casual, everyday conversational Hindi in Devanagari** (friendly, warm, non-preachy, natural Hinglish words like *वॉक*, *रोटी*, *कसरत* where people actually use them — zero stiff textbook Sanskritized phrasing).
- **`exercises.json`:** ≥ 30 items covering all 6 equipment types, all 5 themes/general tags, ≥ 4 wrestler plate/band drills, ≥ 6 `low_battery` stretches, and ≥ 4 `cooldown` yoga poses.
- **`desi_foods.json`:** ≥ 40 items covering everyday Indian home foods, ≥ 6 sweets, and ≥ 2 supplements.
- **`messages.json`:** ≥ 35 items covering all context triggers plus `sport_fact` items for all 5 themes.
- **`sports_guide.json`:** 4 starter sports (`tennis`, `badminton`, `cricket`, `boxing`) with complete Scoring, 3 Core Rules, Court/Field Lingo, and First-Timer Etiquette.

## 4. Strict Non-Goals (MVP)
- No backend server, user database, or mandatory authentication.
- No GPS, Google Fit / Health Connect, or step-counting sensors.
- No streaks, red warning meters, push notifications, or social leaderboards.
- No past-day calendar history browser on Tab 1 (Today-only in MVP).
- No empty Phase 2 UI placeholders (e.g., Drive sync buttons/slots) in MVP.
- No bodybuilding/aesthetic physique programming or supplement sales.

## 5. Monetization & Access Rules
- **100% Free & Unlocked:** Every feature is permanently unlocked with zero paywalls.
- **Future Option (Post-MVP):** Optional non-intrusive supporter link or banner ads on secondary tabs only (never during onboarding or Shadow Boxing).

---