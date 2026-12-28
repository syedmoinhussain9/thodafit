### 6. `UI_SPEC.md`

```markdown
# UI_SPEC.md — Screens, Hierarchy & User Flows

## 1. Route Inventory
| Route | Purpose | Access Rule |
| :--- | :--- | :--- |
| `/onboarding` | 4-step honest setup | Auto-redirected here on first visit when `profile` table is empty. |
| `/` | **Tab 1: Today** (Daily Register) | Default home screen once `profile` exists. |
| `/my-stuff` | **Tab 2: My Stuff** (Custom Layer 2 + Khel Ki Pathshala) | Always accessible via bottom nav. |
| `/profile` | **Tab 3: Profile** (Avatar, BMI/Equipment, Backup) | Always accessible via bottom nav or Top Bar avatar tap. |

## 2. Component Hierarchy

### Tab 1: Today (`/`)
```text
TodayPage
├── TopBar (AvatarButton, Greeting, LanguageToggle [EN|हिं], SickModeButton)
├── ChillMessageBanner (Context-triggered EN/HI dialogue or sport fact)
├── [IF isSickMode] -> SickRestCard (Calm rest message + "I'm feeling better" toggle)
├── [ELSE] -> MoveCard
│   ├── Header (Title + LowBatteryToggle + ShadowBoxingButton)
│   ├── ExerciseChecklist (3-4 plain-language items with checkboxes)
│   └── [IF all checked] -> YogaCoolDownCard (2 stretches + 2-min meditation timer)
├── EatCard
│   ├── CalmMacroBar (Rough calories + protein, no red states)
│   ├── QuickDesiFoodChips (One-tap buttons for Roti, Dal, Egg, Chai, Gujiya, etc.)
│   ├── NaturalSwapCard (Appears inline when whey/supplement is logged)
│   └── TodayFoodList (Logged items with quick delete)
└── WalkAndSleepCard
    ├── ManualWalkLogger (Minutes input + 3 pace pills: Baby Steps / Normal / Fast)
    └── SleepLogger (4–12 hr slider + Save button)

```

### Shadow Boxing Modal (Overlay from MoveCard)

```text
ShadowBoxingModal
├── RoundSelector (2 min / 3 min)
├── BigComboDisplay (Large text: "JAB - CROSS" / "DUCK" + countdown)
└── Controls (Start/Pause, Sound/Visual-Only Toggle, Close)

```

### Tab 2: My Stuff (`/my-stuff`)

```text
MyStuffPage
├── SubTabToggle ("Khel Ki Pathshala" | "My Custom Items")
├── [Khel Ki Pathshala]
│   ├── SportPickerPills (Tennis, Badminton, Cricket, Boxing)
│   └── OneMinuteGuideCard (Scoring, 3 Rules, Lingo, Etiquette)
└── [My Custom Items]
    ├── CustomFoodSection (+ Add minimal form + list + hide defaults)
    ├── CustomExerciseSection (+ Add minimal form + list + hide defaults)
    └── CustomMessageSection (+ Add trigger & line + list)

```

### Tab 3: Profile (`/profile`)

```text
ProfilePage
├── AvatarPicker (5 local SVG avatars + Name input)
├── HonestMetricsForm (Height, Weight, Age, Sex -> live BMI/BMR display)
├── PreferencesForm (Veg/Non-Veg, Equipment Multi-Select, Sport Theme Picker)
└── DataBackupCard (Export JSON button, Import JSON file picker, Phase 2 Drive slot)

```

## 3. Core User Flows & Edge-Case UI States

* **First-Time Flow:** `/` checks IndexedDB `profile` → empty → redirects to `/onboarding` → user completes 4 steps → saves `profile` → redirects to `/`.
* **Returning After 3+ Days Gap:** `TodayPage` detects last `dailyLog` date > 3 days ago → triggers welcome-back chill message; shifts chart cleanly without showing missed-day markers.
* **Zero Equipment Selected:** `chartGenerator` falls back cleanly to `floor_only` and `wall` exercises—never renders an empty workout card.
* **Custom Item in Single Language:** If user adds a custom food in English and switches app to Hindi, the custom item renders its entered name cleanly without blank text.

```