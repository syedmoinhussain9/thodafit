import Dexie, { type Table } from "dexie";
import { pickHigherPriorityTrigger } from "@/core/engines/catalogMerger";
import type {
  ColorMode,
  CustomExercise,
  CustomFood,
  CustomMessage,
  DailyLog,
  DefaultCatalogId,
  FoodEntry,
  LocalDateKey,
  MessageTrigger,
  Preferences,
  Profile,
  WalkEntry,
} from "@/core/types/models";
import { diffCalendarDays, formatLocalDateKey } from "@/lib/date";
import { createId } from "@/lib/id";
import { syncColorModeCache, syncThemeCache } from "@/lib/themeCache";

export class ThodaFitDatabase extends Dexie {
  profile!: Table<Profile, "user">;
  dailyLogs!: Table<DailyLog, LocalDateKey>;
  customFoods!: Table<CustomFood, string>;
  customExercises!: Table<CustomExercise, string>;
  customMessages!: Table<CustomMessage, string>;
  preferences!: Table<Preferences, "prefs">;

  constructor() {
    super("ThodaFitDB");
    this.version(1).stores({
      profile: "id",
      dailyLogs: "date",
      customFoods: "id, diet, isSweet, isSupplement",
      customExercises: "id, category",
      customMessages: "id, trigger",
      preferences: "id",
    });
  }
}

export const db = new ThodaFitDatabase();

export function createEmptyDailyLog(date: LocalDateKey): DailyLog {
  return {
    date,
    completedExerciseIds: [],
    isLowBattery: false,
    foodEntries: [],
    walkEntries: [],
    sleepHours: null,
    lastTrigger: null,
    lastTriggerAt: null,
  };
}

export async function getOrCreateDailyLog(
  dateKey: LocalDateKey = formatLocalDateKey()
): Promise<DailyLog> {
  const existing = await db.dailyLogs.get(dateKey);
  return existing ?? createEmptyDailyLog(dateKey);
}

/**
 * Returns true if the most recent prior dailyLog is >= 3 calendar days before `todayKey`.
 * Never returns true on a first-ever visit with zero prior logs.
 */
export async function checkReturnGap(
  todayKey: LocalDateKey = formatLocalDateKey()
): Promise<boolean> {
  const previous = await db.dailyLogs.where("date").below(todayKey).last();
  if (!previous) return false;
  return diffCalendarDays(previous.date, todayKey) >= 3;
}

export async function saveProfile(profile: Profile): Promise<void> {
  const normalized: Profile = { ...profile, id: "user", updatedAt: Date.now() };
  await db.profile.put(normalized);
  if (typeof window !== "undefined") {
    syncThemeCache(normalized.sportTheme, normalized.lang);
  }
}

export async function setDailyLowBattery(
  dateKey: LocalDateKey,
  isLowBattery: boolean
): Promise<DailyLog> {
  return db.transaction("rw", db.dailyLogs, async () => {
    const current = (await db.dailyLogs.get(dateKey)) ?? createEmptyDailyLog(dateKey);
    const now = Date.now();
    const updated: DailyLog = {
      ...current,
      isLowBattery,
      lastTrigger: isLowBattery ? "low_battery" : current.lastTrigger,
      lastTriggerAt: isLowBattery ? now : current.lastTriggerAt,
    };
    await db.dailyLogs.put(updated);
    return updated;
  });
}

export async function toggleExerciseCompletion(
  dateKey: LocalDateKey,
  exerciseId: string,
  activeRoutineIds: readonly string[]
): Promise<DailyLog> {
  return db.transaction("rw", db.dailyLogs, async () => {
    const current = (await db.dailyLogs.get(dateKey)) ?? createEmptyDailyLog(dateKey);
    const exists = current.completedExerciseIds.includes(exerciseId);
    const nextCompleted = exists
      ? current.completedExerciseIds.filter((id) => id !== exerciseId)
      : [...current.completedExerciseIds, exerciseId];

    const allActiveDone =
      activeRoutineIds.length > 0 &&
      activeRoutineIds.every((id) => nextCompleted.includes(id));
    const shouldCelebrate = !exists && allActiveDone;

    const updated: DailyLog = {
      ...current,
      completedExerciseIds: nextCompleted,
      lastTrigger: shouldCelebrate ? "workout_complete" : current.lastTrigger,
      lastTriggerAt: shouldCelebrate ? Date.now() : current.lastTriggerAt,
    };
    await db.dailyLogs.put(updated);
    return updated;
  });
}

export async function addFoodEntry(
  dateKey: LocalDateKey,
  entryInput: Omit<FoodEntry, "entryId" | "timestamp">,
  customId?: string
): Promise<DailyLog> {
  return db.transaction("rw", db.dailyLogs, async () => {
    const current = (await db.dailyLogs.get(dateKey)) ?? createEmptyDailyLog(dateKey);
    const now = Date.now();
    const entry: FoodEntry = {
      entryId: customId ?? createId(),
      foodId: entryInput.foodId,
      qty: entryInput.qty,
      timestamp: now,
      snapshot: entryInput.snapshot,
    };

    const candidateTriggers: MessageTrigger[] = [];
    if (entry.snapshot.isSweet) candidateTriggers.push("sweets");
    if (entry.snapshot.isSupplement) candidateTriggers.push("natural_swap");
    const winningTrigger = pickHigherPriorityTrigger(candidateTriggers);

    const updated: DailyLog = {
      ...current,
      foodEntries: [...current.foodEntries, entry],
      lastTrigger: winningTrigger ?? current.lastTrigger,
      lastTriggerAt: winningTrigger ? now : current.lastTriggerAt,
    };
    await db.dailyLogs.put(updated);
    return updated;
  });
}

export async function deleteFoodEntry(
  dateKey: LocalDateKey,
  entryId: string
): Promise<DailyLog> {
  return db.transaction("rw", db.dailyLogs, async () => {
    const current = (await db.dailyLogs.get(dateKey)) ?? createEmptyDailyLog(dateKey);
    const updated: DailyLog = {
      ...current,
      foodEntries: current.foodEntries.filter((entry) => entry.entryId !== entryId),
    };
    await db.dailyLogs.put(updated);
    return updated;
  });
}

export async function addWalkEntry(
  dateKey: LocalDateKey,
  walk: Omit<WalkEntry, "entryId" | "timestamp">,
  customId?: string
): Promise<DailyLog> {
  return db.transaction("rw", db.dailyLogs, async () => {
    const current = (await db.dailyLogs.get(dateKey)) ?? createEmptyDailyLog(dateKey);
    const now = Date.now();
    const entry: WalkEntry = {
      entryId: customId ?? createId(),
      minutes: walk.minutes,
      pace: walk.pace,
      timestamp: now,
    };
    const updated: DailyLog = {
      ...current,
      walkEntries: [...current.walkEntries, entry],
      lastTrigger: "walk_logged",
      lastTriggerAt: now,
    };
    await db.dailyLogs.put(updated);
    return updated;
  });
}

export async function deleteWalkEntry(
  dateKey: LocalDateKey,
  entryId: string
): Promise<DailyLog> {
  return db.transaction("rw", db.dailyLogs, async () => {
    const current = (await db.dailyLogs.get(dateKey)) ?? createEmptyDailyLog(dateKey);
    const updated: DailyLog = {
      ...current,
      walkEntries: current.walkEntries.filter((entry) => entry.entryId !== entryId),
    };
    await db.dailyLogs.put(updated);
    return updated;
  });
}

export async function saveSleepHours(
  dateKey: LocalDateKey,
  hours: number
): Promise<DailyLog> {
  return db.transaction("rw", db.dailyLogs, async () => {
    const current = (await db.dailyLogs.get(dateKey)) ?? createEmptyDailyLog(dateKey);
    const now = Date.now();
    const isLongSleep = hours >= 8;
    const updated: DailyLog = {
      ...current,
      sleepHours: hours,
      lastTrigger: isLongSleep ? "long_sleep" : current.lastTrigger,
      lastTriggerAt: isLongSleep ? now : current.lastTriggerAt,
    };
    await db.dailyLogs.put(updated);
    return updated;
  });
}

export async function toggleHiddenDefaultId(
  id: DefaultCatalogId
): Promise<Preferences> {
  return db.transaction("rw", db.preferences, async () => {
    const current: Preferences = (await db.preferences.get("prefs")) ?? {
      id: "prefs",
      hiddenDefaultIds: [],
    };
    const exists = current.hiddenDefaultIds.includes(id);
    const updated: Preferences = {
      ...current,
      id: "prefs",
      hiddenDefaultIds: exists
        ? current.hiddenDefaultIds.filter((item) => item !== id)
        : [...current.hiddenDefaultIds, id],
    };
    await db.preferences.put(updated);
    return updated;
  });
}

export async function setColorModePreference(
  mode: ColorMode
): Promise<Preferences> {
  return db.transaction("rw", db.preferences, async () => {
    const current: Preferences = (await db.preferences.get("prefs")) ?? {
      id: "prefs",
      hiddenDefaultIds: [],
    };
    const updated: Preferences = {
      ...current,
      id: "prefs",
      colorMode: mode,
    };
    await db.preferences.put(updated);
    if (typeof window !== "undefined") {
      syncColorModeCache(mode);
    }
    return updated;
  });
}

export async function clearAllThodaFitData(): Promise<void> {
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
    }
  );
}
