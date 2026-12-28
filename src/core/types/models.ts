// Pure shared domain types & discriminated unions for ThodaFit.
// Zero browser, DOM, React, Next.js, Dexie, or crypto imports.

export type Language = "en" | "hi";
export type ColorMode = "light" | "dark";
export type Sex = "male" | "female";
export type DietType = "veg" | "non_veg";
export type HeightUnit = "cm" | "ft_in";
export type SportTheme = "default" | "army" | "badminton" | "cricket" | "athletics";
export type GuideSportId = "tennis" | "badminton" | "cricket" | "boxing";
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
export type SportTag =
  | "general"
  | "army"
  | "badminton"
  | "cricket"
  | "athletics"
  | "wrestler";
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
  readonly repsOrDuration: LocalizedText;
}

export interface Layer1Food {
  readonly id: DefaultFoodId;
  readonly name: LocalizedText;
  readonly unit: LocalizedText;
  readonly calories: number;
  readonly protein: number;
  readonly diet: DietType;
  readonly isSweet: boolean;
  readonly isSupplement: boolean;
  readonly isSwapSource: boolean;
}

export interface Layer1Message {
  readonly id: DefaultMessageId;
  readonly trigger: MessageTrigger;
  readonly sportTheme?: SportTheme;
  readonly text: LocalizedText;
}

export interface SportGuideLingoItem {
  readonly term: LocalizedText;
  readonly meaning: LocalizedText;
}

export interface Layer1SportGuide {
  readonly id: DefaultSportGuideId;
  readonly sportId: GuideSportId;
  readonly title: LocalizedText;
  readonly scoring: LocalizedText;
  readonly coreRules: readonly [LocalizedText, LocalizedText, LocalizedText];
  readonly lingo: readonly SportGuideLingoItem[];
  readonly etiquette: readonly LocalizedText[];
}

// ---- Layer 2 IndexedDB Records ----

export interface Profile {
  readonly id: "user";
  readonly name: string;
  readonly avatarId: AvatarId;
  readonly heightCm: number;
  readonly weightKg: number;
  readonly age: number;
  readonly sex: Sex;
  readonly diet: DietType;
  readonly weeklyDays: number;
  readonly equipmentIds: readonly EquipmentId[];
  readonly sportTheme: SportTheme;
  readonly lang: Language;
  readonly isSickMode: boolean;
  readonly updatedAt: number;
}

export interface FoodEntrySnapshot {
  readonly name: LocalizedText | string;
  readonly unit: LocalizedText | string;
  readonly calories: number;
  readonly protein: number;
  readonly diet: DietType;
  readonly isSweet: boolean;
  readonly isSupplement: boolean;
}

export interface FoodEntry {
  readonly entryId: string;
  readonly foodId: string;
  readonly qty: number;
  readonly timestamp: number;
  readonly snapshot: FoodEntrySnapshot;
}

export interface WalkEntry {
  readonly entryId: string;
  readonly minutes: number;
  readonly pace: WalkPace;
  readonly timestamp: number;
}

export interface DailyLog {
  readonly date: LocalDateKey;
  readonly completedExerciseIds: readonly string[];
  readonly isLowBattery: boolean;
  readonly foodEntries: readonly FoodEntry[];
  readonly walkEntries: readonly WalkEntry[];
  readonly sleepHours: number | null;
  readonly lastTrigger: MessageTrigger | null;
  readonly lastTriggerAt: number | null;
}

export interface CustomFood {
  readonly id: string;
  readonly name: string;
  readonly unit: string;
  readonly calories: number;
  readonly protein: number;
  readonly diet: DietType;
  readonly isSweet: boolean;
  readonly isSupplement: boolean;
  readonly createdAt: number;
}

export interface CustomExercise {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly equipmentIds: readonly EquipmentId[];
  readonly category: ExerciseCategory;
  readonly sportTags: readonly SportTag[];
  readonly repsOrDuration: string;
  readonly createdAt: number;
}

export interface CustomMessage {
  readonly id: string;
  readonly trigger: MessageTrigger;
  readonly text: string;
  readonly createdAt: number;
}

export interface Preferences {
  readonly id: "prefs";
  readonly hiddenDefaultIds: readonly DefaultCatalogId[];
  readonly colorMode?: ColorMode;
}

// ---- Merged Runtime View Models ----

export type MergedExercise =
  | (Layer1Exercise & { readonly source: "layer1" })
  | (Omit<CustomExercise, "createdAt"> & { readonly source: "layer2" });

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

export interface BackupDataV1 {
  readonly profile: Profile | null;
  readonly dailyLogs: readonly DailyLog[];
  readonly customFoods: readonly CustomFood[];
  readonly customExercises: readonly CustomExercise[];
  readonly customMessages: readonly CustomMessage[];
  readonly preferences: Preferences;
}

export interface BackupV1 {
  readonly app: "thodafit";
  readonly schemaVersion: 1;
  readonly exportedAt: string;
  readonly data: BackupDataV1;
}

export type BackupImportErrorReason =
  | "too_large"
  | "invalid_json"
  | "bad_version"
  | "invalid_schema";

export type BackupParseResult =
  | { readonly ok: true; readonly value: BackupV1 }
  | { readonly ok: false; readonly reason: BackupImportErrorReason };

export const VALID_SPORT_THEMES: readonly SportTheme[] = [
  "default",
  "army",
  "badminton",
  "cricket",
  "athletics",
];

export const VALID_GUIDE_SPORTS: readonly GuideSportId[] = [
  "tennis",
  "badminton",
  "cricket",
  "boxing",
];

export const VALID_EQUIPMENT_IDS: readonly EquipmentId[] = [
  "dumbbells",
  "weight_plate",
  "resistance_band",
  "chair",
  "wall",
  "floor_only",
];

export const VALID_AVATAR_IDS: readonly AvatarId[] = [
  "panda",
  "chai",
  "shuttle",
  "dumbbell",
  "runner",
];

export const VALID_WALK_PACES: readonly WalkPace[] = [
  "baby_steps",
  "normal",
  "fast",
];

export const VALID_EXERCISE_CATEGORIES: readonly ExerciseCategory[] = [
  "normal",
  "low_battery",
  "cooldown",
];

export const VALID_SPORT_TAGS: readonly SportTag[] = [
  "general",
  "army",
  "badminton",
  "cricket",
  "athletics",
  "wrestler",
];

export const VALID_MESSAGE_TRIGGERS: readonly MessageTrigger[] = [
  "sick_mode",
  "return_gap",
  "sweets",
  "natural_swap",
  "low_battery",
  "workout_complete",
  "long_sleep",
  "walk_logged",
  "greeting",
  "sport_fact",
];
