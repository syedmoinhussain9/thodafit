import {
  VALID_AVATAR_IDS,
  VALID_EQUIPMENT_IDS,
  VALID_EXERCISE_CATEGORIES,
  VALID_MESSAGE_TRIGGERS,
  VALID_SPORT_TAGS,
  VALID_SPORT_THEMES,
  VALID_WALK_PACES,
  type BackupParseResult,
  type BackupV1,
  type CustomExercise,
  type CustomFood,
  type CustomMessage,
  type DailyLog,
  type DefaultCatalogId,
  type DietType,
  type EquipmentId,
  type FoodEntry,
  type FoodEntrySnapshot,
  type Language,
  type LocalizedText,
  type Preferences,
  type Profile,
  type Sex,
  type SportTag,
  type WalkEntry,
} from "@/core/types/models";
import { isValidLocalDateKey } from "@/lib/date";
import { db } from "@/lib/db";
import { syncColorModeCache, syncThemeCache } from "@/lib/themeCache";

export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
const PREFIXED_ID_REGEX = /^(ex|food|msg|sport)_[a-zA-Z0-9_-]+$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isOneOf<T extends string>(
  value: unknown,
  allowed: readonly T[]
): value is T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value);
}

function isLocalizedText(value: unknown): value is LocalizedText {
  return (
    isPlainObject(value) &&
    typeof value.en === "string" &&
    typeof value.hi === "string"
  );
}

function isNameOrLocalized(value: unknown): value is LocalizedText | string {
  return typeof value === "string" || isLocalizedText(value);
}

function isDietType(value: unknown): value is DietType {
  return value === "veg" || value === "non_veg";
}

function isSex(value: unknown): value is Sex {
  return value === "male" || value === "female";
}

function isLanguage(value: unknown): value is Language {
  return value === "en" || value === "hi";
}

function isEquipmentList(value: unknown): value is readonly EquipmentId[] {
  return (
    Array.isArray(value) &&
    value.every((item) => isOneOf(item, VALID_EQUIPMENT_IDS))
  );
}

function isSportTagList(value: unknown): value is readonly SportTag[] {
  return (
    Array.isArray(value) &&
    value.every((item) => isOneOf(item, VALID_SPORT_TAGS))
  );
}

function isProfile(value: unknown): value is Profile {
  if (!isPlainObject(value)) return false;
  return (
    value.id === "user" &&
    typeof value.name === "string" &&
    isOneOf(value.avatarId, VALID_AVATAR_IDS) &&
    isFiniteNumber(value.heightCm) &&
    isFiniteNumber(value.weightKg) &&
    isFiniteNumber(value.age) &&
    isSex(value.sex) &&
    isDietType(value.diet) &&
    isFiniteNumber(value.weeklyDays) &&
    isEquipmentList(value.equipmentIds) &&
    isOneOf(value.sportTheme, VALID_SPORT_THEMES) &&
    isLanguage(value.lang) &&
    typeof value.isSickMode === "boolean" &&
    isFiniteNumber(value.updatedAt)
  );
}

function isSnapshot(value: unknown): value is FoodEntrySnapshot {
  if (!isPlainObject(value)) return false;
  return (
    isNameOrLocalized(value.name) &&
    isNameOrLocalized(value.unit) &&
    isFiniteNumber(value.calories) &&
    value.calories >= 0 &&
    isFiniteNumber(value.protein) &&
    value.protein >= 0 &&
    isDietType(value.diet) &&
    typeof value.isSweet === "boolean" &&
    typeof value.isSupplement === "boolean"
  );
}

function isFoodEntry(value: unknown): value is FoodEntry {
  if (!isPlainObject(value)) return false;
  return (
    isNonEmptyString(value.entryId) &&
    isNonEmptyString(value.foodId) &&
    isFiniteNumber(value.qty) &&
    value.qty > 0 &&
    isFiniteNumber(value.timestamp) &&
    isSnapshot(value.snapshot)
  );
}

function isWalkEntry(value: unknown): value is WalkEntry {
  if (!isPlainObject(value)) return false;
  return (
    isNonEmptyString(value.entryId) &&
    isFiniteNumber(value.minutes) &&
    value.minutes >= 1 &&
    value.minutes <= 300 &&
    isOneOf(value.pace, VALID_WALK_PACES) &&
    isFiniteNumber(value.timestamp)
  );
}

function isDailyLog(value: unknown): value is DailyLog {
  if (!isPlainObject(value)) return false;
  const dateOk =
    typeof value.date === "string" && isValidLocalDateKey(value.date);
  const completedOk =
    Array.isArray(value.completedExerciseIds) &&
    value.completedExerciseIds.every((id) => typeof id === "string");
  const foodsOk =
    Array.isArray(value.foodEntries) && value.foodEntries.every(isFoodEntry);
  const walksOk =
    Array.isArray(value.walkEntries) && value.walkEntries.every(isWalkEntry);
  const sleepOk =
    value.sleepHours === null ||
    (isFiniteNumber(value.sleepHours) &&
      value.sleepHours >= 0 &&
      value.sleepHours <= 16);
  const triggerOk =
    value.lastTrigger === null ||
    isOneOf(value.lastTrigger, VALID_MESSAGE_TRIGGERS);
  const triggerAtOk =
    value.lastTriggerAt === null || isFiniteNumber(value.lastTriggerAt);

  return (
    dateOk &&
    completedOk &&
    typeof value.isLowBattery === "boolean" &&
    foodsOk &&
    walksOk &&
    sleepOk &&
    triggerOk &&
    triggerAtOk
  );
}

function isCustomFood(value: unknown): value is CustomFood {
  if (!isPlainObject(value)) return false;
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.name) &&
    typeof value.unit === "string" &&
    isFiniteNumber(value.calories) &&
    value.calories >= 0 &&
    isFiniteNumber(value.protein) &&
    value.protein >= 0 &&
    isDietType(value.diet) &&
    typeof value.isSweet === "boolean" &&
    typeof value.isSupplement === "boolean" &&
    isFiniteNumber(value.createdAt)
  );
}

function isCustomExercise(value: unknown): value is CustomExercise {
  if (!isPlainObject(value)) return false;
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.name) &&
    typeof value.description === "string" &&
    isEquipmentList(value.equipmentIds) &&
    isOneOf(value.category, VALID_EXERCISE_CATEGORIES) &&
    isSportTagList(value.sportTags) &&
    typeof value.repsOrDuration === "string" &&
    isFiniteNumber(value.createdAt)
  );
}

function isCustomMessage(value: unknown): value is CustomMessage {
  if (!isPlainObject(value)) return false;
  return (
    isNonEmptyString(value.id) &&
    isOneOf(value.trigger, VALID_MESSAGE_TRIGGERS) &&
    isNonEmptyString(value.text) &&
    isFiniteNumber(value.createdAt)
  );
}

function isPreferences(value: unknown): value is Preferences {
  if (!isPlainObject(value)) return false;
  const colorModeOk =
    value.colorMode === undefined ||
    value.colorMode === "light" ||
    value.colorMode === "dark";
  return (
    value.id === "prefs" &&
    colorModeOk &&
    Array.isArray(value.hiddenDefaultIds) &&
    value.hiddenDefaultIds.every(
      (id): id is DefaultCatalogId =>
        typeof id === "string" && PREFIXED_ID_REGEX.test(id)
    )
  );
}

/**
 * Strictly validates raw JSON backup text with zero `any` or unchecked assertions.
 */
export function parseBackupJson(rawText: string): BackupParseResult {
  const byteLength = new TextEncoder().encode(rawText).byteLength;
  if (byteLength > MAX_BACKUP_BYTES) {
    return { ok: false, reason: "too_large" };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, reason: "invalid_json" };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, reason: "invalid_schema" };
  }

  if (parsed.app !== "thodafit") {
    return { ok: false, reason: "invalid_schema" };
  }

  if (parsed.schemaVersion !== 1) {
    return { ok: false, reason: "bad_version" };
  }

  if (typeof parsed.exportedAt !== "string" || !isPlainObject(parsed.data)) {
    return { ok: false, reason: "invalid_schema" };
  }

  const data = parsed.data;
  const profile = data.profile;
  const dailyLogs = data.dailyLogs;
  const customFoods = data.customFoods;
  const customExercises = data.customExercises;
  const customMessages = data.customMessages;
  const preferences = data.preferences;

  if (
    !(profile === null || isProfile(profile)) ||
    !Array.isArray(dailyLogs) ||
    !dailyLogs.every(isDailyLog) ||
    !Array.isArray(customFoods) ||
    !customFoods.every(isCustomFood) ||
    !Array.isArray(customExercises) ||
    !customExercises.every(isCustomExercise) ||
    !Array.isArray(customMessages) ||
    !customMessages.every(isCustomMessage) ||
    !isPreferences(preferences)
  ) {
    return { ok: false, reason: "invalid_schema" };
  }

  const value: BackupV1 = {
    app: "thodafit",
    schemaVersion: 1,
    exportedAt: parsed.exportedAt,
    data: {
      profile,
      dailyLogs,
      customFoods,
      customExercises,
      customMessages,
      preferences,
    },
  };

  return { ok: true, value };
}

export async function exportBackupV1(): Promise<BackupV1> {
  return db.transaction(
    "r",
    [
      db.profile,
      db.dailyLogs,
      db.customFoods,
      db.customExercises,
      db.customMessages,
      db.preferences,
    ],
    async () => {
      const [
        profile,
        dailyLogs,
        customFoods,
        customExercises,
        customMessages,
        preferences,
      ] = await Promise.all([
        db.profile.get("user"),
        db.dailyLogs.toArray(),
        db.customFoods.toArray(),
        db.customExercises.toArray(),
        db.customMessages.toArray(),
        db.preferences.get("prefs"),
      ]);

      return {
        app: "thodafit",
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        data: {
          profile: profile ?? null,
          dailyLogs,
          customFoods,
          customExercises,
          customMessages,
          preferences: preferences ?? { id: "prefs", hiddenDefaultIds: [] },
        },
      };
    }
  );
}

/**
 * Atomic replace-on-import inside one Dexie "rw" transaction.
 * If anything throws, IndexedDB rolls back cleanly leaving existing data untouched.
 */
export async function importBackupV1(backup: BackupV1): Promise<void> {
  await db.transaction(
    "rw",
    [
      db.profile,
      db.dailyLogs,
      db.customFoods,
      db.customExercises,
      db.customMessages,
      db.preferences,
    ],
    async () => {
      await Promise.all([
        db.profile.clear(),
        db.dailyLogs.clear(),
        db.customFoods.clear(),
        db.customExercises.clear(),
        db.customMessages.clear(),
        db.preferences.clear(),
      ]);

      if (backup.data.profile) {
        await db.profile.put(backup.data.profile);
      }
      if (backup.data.dailyLogs.length > 0) {
        await db.dailyLogs.bulkPut([...backup.data.dailyLogs]);
      }
      if (backup.data.customFoods.length > 0) {
        await db.customFoods.bulkPut([...backup.data.customFoods]);
      }
      if (backup.data.customExercises.length > 0) {
        await db.customExercises.bulkPut([...backup.data.customExercises]);
      }
      if (backup.data.customMessages.length > 0) {
        await db.customMessages.bulkPut([...backup.data.customMessages]);
      }
      await db.preferences.put(backup.data.preferences);
    }
  );

  if (typeof window !== "undefined") {
    if (backup.data.profile) {
      syncThemeCache(backup.data.profile.sportTheme, backup.data.profile.lang);
    }
    if (backup.data.preferences.colorMode) {
      syncColorModeCache(backup.data.preferences.colorMode);
    }
  }
}

export function triggerBackupDownload(backup: BackupV1, todayKey: string): void {
  const json = JSON.stringify(backup, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `thodafit-backup-v1-${todayKey}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
