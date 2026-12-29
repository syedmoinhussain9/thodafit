import type { EquipmentId, SportTheme, WalkPace } from "@/core/types/models";

export interface Dictionary {
  readonly app: {
    readonly name: string;
    readonly tagline: string;
    readonly shortTagline: string;
    readonly offlineNote: string;
    readonly switchToDark: string;
    readonly switchToLight: string;
    readonly footerCopyright: string;
    readonly privacyLink: string;
    readonly shareLink: string;
    readonly githubLink: string;
    readonly linkCopied: string;
    readonly shareUnavailable: string;
    readonly privacyTitle: string;
    readonly privacyPoints: readonly [string, string, string, string];
  };
  readonly nav: {
    readonly today: string;
    readonly myStuff: string;
    readonly profile: string;
  };
  readonly common: {
    readonly save: string;
    readonly cancel: string;
    readonly back: string;
    readonly next: string;
    readonly finish: string;
    readonly add: string;
    readonly delete: string;
    readonly hide: string;
    readonly show: string;
    readonly close: string;
    readonly start: string;
    readonly pause: string;
    readonly reset: string;
    readonly removedItem: string;
    readonly kcal: string;
    readonly protein: string;
    readonly mins: string;
    readonly hrs: string;
  };
  readonly themes: Record<SportTheme, string>;
  readonly equipment: Record<EquipmentId, string>;
  readonly walkPaces: Record<WalkPace, string>;
  readonly onboarding: {
    readonly badge: string;
    readonly title: string;
    readonly disclaimer: string;
    readonly nameLabel: string;
    readonly namePlaceholder: string;
    readonly heightLabel: string;
    readonly weightLabel: string;
    readonly ageLabel: string;
    readonly sexLabel: string;
    readonly male: string;
    readonly female: string;
    readonly dietLabel: string;
    readonly veg: string;
    readonly nonVeg: string;
    readonly vegNote: string;
    readonly weeklyDaysLabel: string;
    readonly equipmentLabel: string;
    readonly themeLabel: string;
    readonly maintenanceNote: string;
    readonly invalidHeight: string;
    readonly invalidWeight: string;
    readonly invalidAge: string;
    readonly invalidInches: string;
  };
  readonly today: {
    readonly greetingPrefix: string;
    readonly sickModeToggle: string;
    readonly sickCardTitle: string;
    readonly sickCardBody: string;
    readonly feelingBetter: string;
    readonly moveTitle: string;
    readonly lowBatteryOn: string;
    readonly lowBatteryOff: string;
    readonly shadowBoxingBtn: string;
    readonly wrestlerBadge: string;
    readonly coolDownTitle: string;
    readonly coolDownHint: string;
    readonly meditationTitle: string;
    readonly eatTitle: string;
    readonly eatEmpty: string;
    readonly roughBaselineNote: string;
    readonly naturalSwapTitle: string;
    readonly naturalSwapSubtitle: string;
    readonly walkSleepTitle: string;
    readonly walkLabel: string;
    readonly walkMinutesLabel: string;
    readonly walkEmpty: string;
    readonly walkBoundsNote: string;
    readonly sleepLabel: string;
    readonly sleepSaved: string;
  };
  readonly shadowBoxing: {
    readonly title: string;
    readonly round2: string;
    readonly round3: string;
    readonly readyLabel: string;
    readonly doneLabel: string;
    readonly soundOn: string;
    readonly visualOnly: string;
    readonly ttsUnavailable: string;
    readonly standaloneNote: string;
    readonly levelLabel: string;
    readonly calloutLabel: string;
    readonly calloutWords: string;
    readonly calloutNumbers: string;
    readonly numberLegend: string;
    readonly levelNames: Record<1 | 2 | 3 | 4 | 5, string>;
    readonly levelHints: Record<1 | 2 | 3 | 4 | 5, string>;
  };
  readonly myStuff: {
    readonly guidesTab: string;
    readonly customTab: string;
    readonly scoring: string;
    readonly rules: string;
    readonly lingo: string;
    readonly etiquette: string;
    readonly foodsSection: string;
    readonly exercisesSection: string;
    readonly messagesSection: string;
    readonly customEmpty: string;
    readonly hiddenLabel: string;
    readonly defaultsToggleLabel: string;
    readonly invalidNumber: string;
    readonly requiredField: string;
  };
  readonly profile: {
    readonly avatarTitle: string;
    readonly metricsTitle: string;
    readonly preferencesTitle: string;
    readonly backupTitle: string;
    readonly exportBtn: string;
    readonly importBtn: string;
    readonly exportDone: string;
    readonly importDone: string;
    readonly backupHint: string;
    readonly updatedToast: string;
  };
  readonly errors: {
    readonly storageUnavailableTitle: string;
    readonly storageUnavailableBody: string;
    readonly backupInvalid: string;
    readonly backupTooLarge: string;
    readonly backupBadVersion: string;
    readonly backupWriteFailed: string;
  };
}

export const en: Dictionary = {
  app: {
    name: "ThodaFit",
    tagline: "0.1% better every day",
    shortTagline: "0.1% better",
    offlineNote: "Works offline on this device. Zero cloud, zero pressure.",
    switchToDark: "Switch to dark mode",
    switchToLight: "Switch to light mode",
    footerCopyright:
      "© 2026 S. M. Hussain. Designed for everyday consistency. Free for personal use · Source available.",
    privacyLink: "Privacy Policy",
    shareLink: "Share App",
    githubLink: "GitHub",
    linkCopied: "Link copied!",
    shareUnavailable: "Copy this page URL from your browser bar to share.",
    privacyTitle: "Privacy Policy",
    privacyPoints: [
      "Local-only storage: your profile, daily logs, and custom items stay strictly inside this browser's IndexedDB on your device.",
      "Zero tracking & zero ads: no analytics scripts, no cookies, no GPS, no step sensors, and no push notifications.",
      "Zero backend servers: ThodaFit never uploads or sees your health data.",
      "Full data control: export a JSON backup anytime or clear site data from your browser to delete everything.",
    ],
  },
  nav: {
    today: "Today",
    myStuff: "My Stuff",
    profile: "Profile",
  },
  common: {
    save: "Save",
    cancel: "Cancel",
    back: "Back",
    next: "Next",
    finish: "Start My Register",
    add: "Add",
    delete: "Delete",
    hide: "Hide",
    show: "Show",
    close: "Close",
    start: "Start",
    pause: "Pause",
    reset: "Reset",
    removedItem: "Removed item",
    kcal: "kcal",
    protein: "protein",
    mins: "min",
    hrs: "hrs",
  },
  themes: {
    default: "General / Chill",
    army: "Army / Defense",
    badminton: "Badminton",
    cricket: "Cricket",
    athletics: "Athletics / Olympic",
  },
  equipment: {
    dumbbells: "Dumbbells",
    weight_plate: "Weight Plate",
    resistance_band: "Resistance Band",
    chair: "Chair",
    wall: "Wall",
    floor_only: "Floor Only",
  },
  walkPaces: {
    baby_steps: "Baby Steps",
    normal: "Normal",
    fast: "Fast",
  },
  onboarding: {
    badge: "Honest Setup",
    title: "Let's set up your notebook",
    disclaimer:
      "Enter honest numbers; inflating height only breaks your own calorie math.",
    nameLabel: "What should we call you?",
    namePlaceholder: "e.g. Rohan or Priya",
    heightLabel: "Height",
    weightLabel: "Weight (kg)",
    ageLabel: "Age",
    sexLabel: "Biological sex (for BMR formula)",
    male: "Male",
    female: "Female",
    dietLabel: "Default food style",
    veg: "Veg",
    nonVeg: "Non-Veg",
    vegNote: "Veg swaps stay strictly egg-free.",
    weeklyDaysLabel: "How many days a week do you genuinely move?",
    equipmentLabel: "What do you already have at home?",
    themeLabel: "Pick a vibe for your register",
    maintenanceNote:
      "These are calm maintenance baselines — no diet-deficit pressure.",
    invalidHeight: "Please enter a height between 100 and 230 cm.",
    invalidWeight: "Please enter a weight between 30 and 200 kg.",
    invalidAge: "Please enter an age between 13 and 100.",
    invalidInches: "Inches should be between 0 and 11.",
  },
  today: {
    greetingPrefix: "Hey",
    sickModeToggle: "Sick Mode",
    sickCardTitle: "Rest Day — Take It Easy",
    sickCardBody: "You're sick. Close this app, take your meds, and sleep.",
    feelingBetter: "I'm feeling better",
    moveTitle: "Move",
    lowBatteryOn: "Low Battery On",
    lowBatteryOff: "Low Battery",
    shadowBoxingBtn: "Shadow Boxing",
    wrestlerBadge: "Desi Akhada Drill",
    coolDownTitle: "Easy Cool-Down",
    coolDownHint: "Nice one. Two slow stretches and a quiet breath before you wrap up.",
    meditationTitle: "Quiet Timer",
    eatTitle: "Eat",
    eatEmpty: "Log your first roti, chai, or snack whenever you're ready.",
    roughBaselineNote: "Rough maintenance estimate — never a strict rule.",
    naturalSwapTitle: "Natural Protein Swap",
    naturalSwapSubtitle: "Rough home-food equivalents for the protein you logged:",
    walkSleepTitle: "Walk & Sleep",
    walkLabel: "Manual Walk",
    walkMinutesLabel: "Minutes (1–300)",
    walkEmpty: "No walk logged yet — even 5 slow minutes count.",
    walkBoundsNote: "Walk duration stays between 1 and 300 minutes.",
    sleepLabel: "Sleep Hours",
    sleepSaved: "Saved for today.",
  },
  shadowBoxing: {
    title: "Shadow Boxing",
    round2: "2 min",
    round3: "3 min",
    readyLabel: "Tap Start when ready",
    doneLabel: "Round done — catch your breath!",
    soundOn: "Voice & Bell",
    visualOnly: "Visual & Bell",
    ttsUnavailable: "Voice unavailable — visual cues active.",
    standaloneNote: "Just for fun & stamina. Doesn't tick off your checklist.",
    levelLabel: "Level",
    calloutLabel: "Callouts",
    calloutWords: "Words",
    calloutNumbers: "1-2-3",
    numberLegend: "1 Jab · 2 Cross · 3 L-Hook · 4 R-Hook · 5 L-Upper · 6 R-Upper",
    levelNames: {
      1: "Beginner",
      2: "Rhythm",
      3: "Flow",
      4: "Sharp",
      5: "Fight Pace",
    },
    levelHints: {
      1: "Calm singles & 2-punch basics",
      2: "Steady 2–3 punch combos",
      3: "3–4 punch double-jab flow",
      4: "4–5 punch angles & level changes",
      5: "Fast 3–6 punch bursts & triple jabs",
    },
  },
  myStuff: {
    guidesTab: "Khel Ki Pathshala",
    customTab: "My Custom Items",
    scoring: "Scoring",
    rules: "3 Core Rules",
    lingo: "Court / Field Lingo",
    etiquette: "First-Timer Etiquette",
    foodsSection: "Foods",
    exercisesSection: "Exercises",
    messagesSection: "Chill Lines",
    customEmpty: "Nothing custom yet — add your ghar ka khana or moves anytime.",
    hiddenLabel: "Hidden",
    defaultsToggleLabel: "Built-in Defaults",
    invalidNumber: "Enter a valid number (0 or higher).",
    requiredField: "Please fill in this field.",
  },
  profile: {
    avatarTitle: "Choose Avatar",
    metricsTitle: "Honest Numbers",
    preferencesTitle: "Food, Gear & Vibe",
    backupTitle: "Backup & Data Ownership",
    exportBtn: "Export JSON Backup",
    importBtn: "Import JSON Backup",
    exportDone: "Backup file downloaded.",
    importDone: "Backup restored cleanly.",
    backupHint:
      "Your data lives 100% on this device. Export a JSON copy anytime you switch phones.",
    updatedToast: "Saved.",
  },
  errors: {
    storageUnavailableTitle: "Local storage isn't available",
    storageUnavailableBody:
      "This browser mode may be blocking offline storage or running out of space. Try opening ThodaFit in a normal tab.",
    backupInvalid:
      "That file doesn't look like a valid ThodaFit backup. Your current data is untouched.",
    backupTooLarge:
      "That file is over 5 MB. Pick a regular ThodaFit JSON backup. Your data is untouched.",
    backupBadVersion:
      "That backup uses a newer or unsupported version. Your current data is untouched.",
    backupWriteFailed:
      "Could not save the backup cleanly. Your previous data is untouched.",
  },
};
