### 4. `PRD.md`

```markdown
# PRD.md — Product Requirements Document

## 1. Problem Statement
Most fitness apps target extreme aesthetics, overwhelm 9-to-5 workers with gram-by-gram food scales, punish missed days with broken streaks and red warnings, and push expensive supplements. Everyday users who simply want to stay healthy, eat normal home-cooked Indian food, and enjoy basic movement abandon these apps within a week.

## 2. Target Users
- Busy working adults (9-to-5 schedules) who want basic home exercise using whatever equipment they already have.
- Casual users interested in functional athletic fitness and sports rules rather than substance-driven bodybuilding.
- Bilingual Indian users comfortable switching between English and Hindi.

## 3. MVP Feature Scope

### 3.1 Honest Onboarding (Zero Login Wall)
- **BMI & BMR Calculator:** Collects height, weight, age, and sex with a blunt disclaimer (*"Enter honest numbers; inflating height only breaks your own calorie math"*). Computes rough daily calorie and protein targets.
- **Diet & Activity Baseline:** Veg / Non-Veg selection and honest weekly exercise frequency.
- **Equipment Selector:** Multi-select (`dumbbells`, `weight_plate`, `resistance_band`, `chair`, `wall`, `floor_only`).
- **Sport Interest & Dynamic Theme:** Choose from `Army/Defense`, `Badminton`, `Cricket`, `Athletics/Olympic`, or `General/Chill`. Immediately themes the UI using lightweight CSS variables and minimal vector accents.

### 3.2 Tab 1: Today (`/` — The Daily Register)
- **Top Bar:** Local SVG avatar + greeting, `EN / हिं` language toggle, and **Sick Mode** thermometer toggle.
  - *Sick Mode:* Hides all workout cards and displays a calm rest card (*"You're sick. Close this app, take your meds, and sleep."*).
- **Chill Message Banner:** Displays context-aware bilingual messages triggered by user actions (ate sweets, long sleep, returned after 3+ days, low battery) or a 1-line sport fact.
- **Move Card:**
  - Generates 3–4 simple home exercises using the **70-30 Rule** (70% general basics + 30% sport-tagged exercises matching user equipment, including 2–3 wrestler plate/band drills when applicable). Uses plain-language descriptions.
  - **Low Battery Mode:** One tap swaps the workout for a 5–7 minute light stretching routine.
  - **Shadow Boxing Mode:** Focused 2–3 minute round timer with synthesized bell and spoken/visual basic combos (*1-2, Jab-Cross, Duck, Uppercut*).
  - **Auto Cool-Down:** Checking off the final exercise reveals 2 basic stretching yoga poses + a 2–3 minute quiet meditation timer.
- **Eat Card (No-Scale Desi Food Log):**
  - Calm, non-alarming calorie and protein progress bar.
  - One-tap chips for everyday items (*Roti, Katori Dal, Boiled Egg, Rice, Chai, Gujiya, etc.*).
  - **Sweets Celebration:** Logging sweets triggers a congratulatory, zero-guilt message.
  - **Natural Food Swap:** Logging whey protein or supplements displays a non-judgmental card showing equivalent natural protein sources (chicken/eggs for non-veg; paneer/kala chana for veg).
- **Walk & Sleep Card:**
  - **Manual Walk:** Duration input + 3 pace options (`Baby Steps`, `Normal`, `Fast`). Zero GPS or pedometer tracking.
  - **Pro-Sleep Log:** Hour slider (4–12 hrs) with positive reinforcement for solid rest.

### 3.3 Tab 2: My Stuff (`/my-stuff`)
- **Layer 2 Customizations:** Minimal-field forms to add custom regional dishes, custom exercises, and custom chill messages, plus toggles to hide unwanted Layer 1 defaults.
- **Khel Ki Pathshala (Sport Basics):** Optional, zero-pressure 1-minute bilingual cheat sheets per sport (Scoring, 3 Core Rules, Court/Field Lingo, First-Timer Etiquette). Initial catalog: Tennis, Badminton, Cricket, Boxing.

### 3.4 Tab 3: Profile (`/profile`)
- **Local Avatars:** 5 lightweight SVG avatars (e.g., Sleeping Panda, Chai Cup, Shuttlecock, Dumbbell, Track Runner).
- **Profile Editor:** Edit BMI/BMR inputs, Veg/Non-Veg, equipment, and sport theme anytime.
- **Data Ownership:** One-click **Export JSON** and **Import JSON** backup.

## 4. Strict Non-Goals (MVP)
- No backend server, user database, or mandatory authentication.
- No GPS, Google Fit / Health Connect, or step-counting sensors.
- No streaks, red warning meters, push notifications, or social leaderboards.
- No bodybuilding/aesthetic physique programming or supplement sales.

## 5. Monetization & Access Rules
- **100% Free & Unlocked:** Every feature is permanently unlocked with zero paywalls.
- **Future Option (Post-MVP):** Optional non-intrusive supporter link or banner ads on secondary tabs only (never during onboarding or Shadow Boxing).

```