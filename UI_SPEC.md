# UI_SPEC.md — Screens, Hierarchy & User Flows

## 1. Route Inventory
| Route | Purpose | Access Rule |
| :--- | :--- | :--- |
| `/onboarding` | 4-step honest setup | Auto-redirected here on first visit when `profile` table is empty. |
| `/` | **Tab 1: Today** (Today-only Daily Register) | Default home screen once `profile` exists. No past-day browser in MVP. |
| `/my-stuff` | **Tab 2: My Stuff** (Custom Layer 2 + Khel Ki Pathshala) | Always accessible via bottom nav. |
| `/profile` | **Tab 3: Profile** (Avatar, BMI/Equipment, Backup) | Always accessible via bottom nav or Top Bar avatar tap. |

## 2. Component Hierarchy

### Tab 1: Today (`/`)
```text
TodayPage
├── TopBar (AvatarButton, Greeting, LanguageToggle [EN|हिं], SickModeButton)
├── ChillMessageBanner (Context-triggered EN/HI dialogue or sport fact)
├── [IF isSickMode] -> SickRestCard (Calm rest message + "I'm feeling better" toggle; hides MoveCard only)
├── [ELSE] -> MoveCard
│   ├── Header (Title + LowBatteryToggle + ShadowBoxingButton)
│   ├── ExerciseChecklist (3-4 plain-language items with checkboxes)
│   └── [IF all checked] -> YogaCoolDownCard (2 stretches + selectable 2–3 min meditation timer)
├── EatCard
│   ├── CalmMacroBar (Rough calories + protein, no red states)
│   ├── QuickDesiFoodChips (One-tap buttons for Roti, Dal, Egg, Chai, Gujiya, etc.)
│   ├── NaturalSwapCard (Appears inline when whey/supplement is logged)
│   └── TodayFoodList (Logged items with quick delete)
└── WalkAndSleepCard
    ├── ManualWalkLogger (Minutes input [1–300] + 3 pace pills: Baby Steps / Normal / Fast)
    └── SleepLogger (4–12 hr slider + Save button)
```

### Shadow Boxing Modal (Overlay from MoveCard)

```text
ShadowBoxingModal (Standalone — does not auto-check any exercise)
├── RoundSelector (2 min / 3 min)
├── BigComboDisplay (Large text: "JAB - CROSS" / "DUCK" + countdown)
└── Controls (Start/Pause, Sound/Visual-Only Toggle, Close)
```

### Tab 2: My Stuff (`/my-stuff`)

```text
MyStuffPage
├── SubTabToggle ("Khel Ki Pathshala" | "My Custom Items")
├── [Khel Ki Pathshala]
│   ├── SportPickerPills (Tennis, Badminton, Cricket, Boxing — decoupled from UI themes)
│   └── OneMinuteGuideCard (Scoring, 3 Rules, Lingo, Etiquette)
└── [My Custom Items]
    ├── CustomFoodSection (+ Add minimal form + list + hide/unhide defaults)
    ├── CustomExerciseSection (+ Add minimal form + list + hide/unhide defaults)
    └── CustomMessageSection (+ Add trigger & line + list + hide/unhide defaults)
```

### Tab 3: Profile (`/profile`)

```text
ProfilePage
├── AvatarPicker (5 local SVG avatars + Name input)
├── HonestMetricsForm (Height [cm | ft-in], Weight [kg], Age [13–100], Sex -> live maintenance BMI/BMR)
├── PreferencesForm (Veg/Non-Veg, WeeklyDays, Equipment Multi-Select, 5-Sport Theme Picker)
└── DataBackupCard (Export JSON button, Import JSON file picker)
```

## 3. Core User Flows & Edge-Case UI States

- **First-Time Flow:** `/` checks IndexedDB `profile` → empty → redirects to `/onboarding` → user completes 4 steps → saves `profile` → redirects to `/`.
- **Returning After 3+ Days Gap:** `TodayPage` detects last `dailyLog` date `>= 3` calendar days before today (never on first-ever visit) → triggers `return_gap` chill message without showing missed-day markers.
- **Sticky Sick Mode:** `profile.isSickMode` stays on across days until manually toggled off, hiding `MoveCard` while keeping `EatCard` and `WalkAndSleepCard` visible.
- **Low Battery Toggle:** Swaps `MoveCard` to light stretches while silently preserving any already-checked normal exercise IDs.
- **Zero Equipment Selected:** `chartGenerator` falls back cleanly to `floor_only` and `wall` exercises—never renders an empty workout card.
- **Custom Item in Single Language:** If user adds a custom food in English and switches app to Hindi, the custom item renders its entered name cleanly without blank text.

---