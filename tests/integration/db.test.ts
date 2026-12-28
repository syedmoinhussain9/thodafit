import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { diffCalendarDays, formatLocalDateKey } from "@/lib/date";
import {
  addFoodEntry,
  checkReturnGap,
  clearAllThodaFitData,
  db,
  deleteFoodEntry,
  saveProfile,
  setColorModePreference,
  setDailyLowBattery,
  toggleExerciseCompletion,
  toggleHiddenDefaultId,
} from "@/lib/db";
import type { Profile } from "@/core/types/models";

const SAMPLE_PROFILE: Profile = {
  id: "user",
  name: "Aarav",
  avatarId: "chai",
  heightCm: 174,
  weightKg: 72,
  age: 29,
  sex: "male",
  diet: "veg",
  weeklyDays: 3,
  equipmentIds: ["floor_only", "wall"],
  sportTheme: "badminton",
  lang: "en",
  isSickMode: false,
  updatedAt: 1,
};

beforeEach(async () => {
  await clearAllThodaFitData();
});

describe("Dexie ThodaFitDB integration", () => {
  it("formats local YYYY-MM-DD and calculates DST-safe calendar day differences", () => {
    const key = formatLocalDateKey(new Date(2026, 11, 28, 0, 15, 0));
    expect(key).toBe("2026-12-28");
    expect(diffCalendarDays("2026-12-25", "2026-12-28")).toBe(3);
    expect(diffCalendarDays("2026-12-30", "2027-01-02")).toBe(3);
    expect(diffCalendarDays("2026-12-27", "2026-12-28")).toBe(1);
  });

  it("saves profile and isolates dailyLogs across dates", async () => {
    await saveProfile(SAMPLE_PROFILE);
    const saved = await db.profile.get("user");
    expect(saved?.name).toBe("Aarav");

    await addFoodEntry("2026-12-27", {
      foodId: "food_roti",
      qty: 2,
      snapshot: {
        name: { en: "Whole Wheat Roti", hi: "गेहूँ की रोटी" },
        unit: { en: "1 roti", hi: "1 रोटी" },
        calories: 105,
        protein: 3,
        diet: "veg",
        isSweet: false,
        isSupplement: false,
      },
    });
    const day27 = await db.dailyLogs.get("2026-12-27");
    const day28 = await db.dailyLogs.get("2026-12-28");
    expect(day27?.foodEntries.length).toBe(1);
    expect(day28).toBeUndefined();
  });

  it("triggers return_gap only when prior log is >= 3 calendar days old (never on first visit)", async () => {
    expect(await checkReturnGap("2026-12-28")).toBe(false);

    await addFoodEntry("2026-12-26", {
      foodId: "food_chai",
      qty: 1,
      snapshot: {
        name: "Chai",
        unit: "1 cup",
        calories: 85,
        protein: 2,
        diet: "veg",
        isSweet: false,
        isSupplement: false,
      },
    });
    expect(await checkReturnGap("2026-12-28")).toBe(false);
    expect(await checkReturnGap("2026-12-29")).toBe(true);
  });

  it("silently preserves already-checked normal IDs when toggling Low Battery ON", async () => {
    await toggleExerciseCompletion("2026-12-28", "ex_bodyweight_squat", [
      "ex_bodyweight_squat",
      "ex_pushup_floor",
    ]);
    const afterLowBattery = await setDailyLowBattery("2026-12-28", true);
    expect(afterLowBattery.isLowBattery).toBe(true);
    expect(afterLowBattery.lastTrigger).toBe("low_battery");
    expect(afterLowBattery.completedExerciseIds).toContain("ex_bodyweight_squat");
  });

  it("deletes only the targeted entryId when identical foods are logged twice", async () => {
    await addFoodEntry(
      "2026-12-28",
      {
        foodId: "food_roti",
        qty: 1,
        snapshot: {
          name: "Roti",
          unit: "1 roti",
          calories: 105,
          protein: 3,
          diet: "veg",
          isSweet: false,
          isSupplement: false,
        },
      },
      "entry-a"
    );
    await addFoodEntry(
      "2026-12-28",
      {
        foodId: "food_roti",
        qty: 1,
        snapshot: {
          name: "Roti",
          unit: "1 roti",
          calories: 105,
          protein: 3,
          diet: "veg",
          isSweet: false,
          isSupplement: false,
        },
      },
      "entry-b"
    );

    const updated = await deleteFoodEntry("2026-12-28", "entry-a");
    expect(updated.foodEntries.map((e) => e.entryId)).toEqual(["entry-b"]);
  });

  it("toggles hide and unhide on prefixed default IDs while preserving colorMode", async () => {
    await setColorModePreference("dark");
    const hidden = await toggleHiddenDefaultId("food_roti");
    expect(hidden.hiddenDefaultIds).toEqual(["food_roti"]);
    expect(hidden.colorMode).toBe("dark");
    const restored = await toggleHiddenDefaultId("food_roti");
    expect(restored.hiddenDefaultIds).toEqual([]);
    expect(restored.colorMode).toBe("dark");
  });
});
