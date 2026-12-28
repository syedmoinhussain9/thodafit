import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  exportBackupV1,
  importBackupV1,
  MAX_BACKUP_BYTES,
  parseBackupJson,
} from "@/lib/backup";
import {
  addFoodEntry,
  addWalkEntry,
  clearAllThodaFitData,
  db,
  saveProfile,
  toggleHiddenDefaultId,
} from "@/lib/db";
import type { Profile } from "@/core/types/models";

const PROFILE: Profile = {
  id: "user",
  name: "Priya",
  avatarId: "shuttle",
  heightCm: 162,
  weightKg: 58,
  age: 28,
  sex: "female",
  diet: "veg",
  weeklyDays: 4,
  equipmentIds: ["floor_only", "resistance_band"],
  sportTheme: "athletics",
  lang: "hi",
  isSickMode: false,
  updatedAt: 1000,
};

beforeEach(async () => {
  await clearAllThodaFitData();
});

describe("backup.ts validation and atomic import", () => {
  it("round-trips all 6 tables identically through JSON export and import", async () => {
    await saveProfile(PROFILE);
    await toggleHiddenDefaultId("ex_chair_dip");
    await db.customFoods.put({
      id: "cf-1",
      name: "Makhana",
      unit: "1 bowl",
      calories: 110,
      protein: 3,
      diet: "veg",
      isSweet: false,
      isSupplement: false,
      createdAt: 100,
    });
    await db.customExercises.put({
      id: "ce-1",
      name: "Terrace Walk Stretch",
      description: "Slow shoulder stretch after evening tea.",
      equipmentIds: ["floor_only"],
      category: "low_battery",
      sportTags: ["general"],
      repsOrDuration: "1 min",
      createdAt: 100,
    });
    await db.customMessages.put({
      id: "cm-1",
      trigger: "greeting",
      text: "Chai piyo, relax karo.",
      createdAt: 100,
    });
    await addFoodEntry("2026-12-28", {
      foodId: "cf-1",
      qty: 1,
      snapshot: {
        name: "Makhana",
        unit: "1 bowl",
        calories: 110,
        protein: 3,
        diet: "veg",
        isSweet: false,
        isSupplement: false,
      },
    });
    await addWalkEntry("2026-12-28", { minutes: 20, pace: "normal" });

    const exported = await exportBackupV1();
    const json = JSON.stringify(exported);

    await clearAllThodaFitData();
    expect(await db.profile.get("user")).toBeUndefined();

    const parsed = parseBackupJson(json);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    await importBackupV1(parsed.value);

    expect((await db.profile.get("user"))?.name).toBe("Priya");
    expect((await db.customFoods.toArray()).length).toBe(1);
    expect((await db.customExercises.toArray()).length).toBe(1);
    expect((await db.customMessages.toArray()).length).toBe(1);
    expect((await db.dailyLogs.get("2026-12-28"))?.walkEntries[0]?.minutes).toBe(20);
    expect((await db.preferences.get("prefs"))?.hiddenDefaultIds).toEqual([
      "ex_chair_dip",
    ]);
  });

  it("rejects oversized, malformed, wrong-version, and invalid-schema backups", () => {
    const oversized = " ".repeat(MAX_BACKUP_BYTES + 10);
    expect(parseBackupJson(oversized)).toEqual({ ok: false, reason: "too_large" });

    expect(parseBackupJson("{not json")).toEqual({
      ok: false,
      reason: "invalid_json",
    });

    expect(
      parseBackupJson(
        JSON.stringify({ app: "thodafit", schemaVersion: 2, exportedAt: "", data: {} })
      )
    ).toEqual({ ok: false, reason: "bad_version" });

    expect(
      parseBackupJson(
        JSON.stringify({
          app: "other-app",
          schemaVersion: 1,
          exportedAt: "2026-12-28T00:00:00Z",
          data: {},
        })
      )
    ).toEqual({ ok: false, reason: "invalid_schema" });

    expect(
      parseBackupJson(
        JSON.stringify({
          app: "thodafit",
          schemaVersion: 1,
          exportedAt: "2026-12-28T00:00:00Z",
          data: {
            profile: null,
            dailyLogs: [],
            customFoods: [],
            customExercises: [],
            customMessages: [],
            preferences: { id: "prefs", hiddenDefaultIds: ["bad_prefix_id"] },
          },
        })
      )
    ).toEqual({ ok: false, reason: "invalid_schema" });
  });

  it("rolls back atomically so a mid-import failure leaves existing data untouched", async () => {
    await saveProfile(PROFILE);
    const validBackup = await exportBackupV1();

    const spy = vi
      .spyOn(db.preferences, "put")
      .mockRejectedValueOnce(new Error("Simulated disk quota error"));

    const replacement = {
      ...validBackup,
      data: {
        ...validBackup.data,
        profile: { ...PROFILE, name: "ShouldNotPersist" },
      },
    };

    await expect(importBackupV1(replacement)).rejects.toThrow(
      "Simulated disk quota error"
    );
    spy.mockRestore();

    const after = await db.profile.get("user");
    expect(after?.name).toBe("Priya");
  });

  it("accepts legacy v1 backups without colorMode as well as backups with colorMode: dark", () => {
    const legacy = parseBackupJson(
      JSON.stringify({
        app: "thodafit",
        schemaVersion: 1,
        exportedAt: "2026-12-28T00:00:00Z",
        data: {
          profile: null,
          dailyLogs: [],
          customFoods: [],
          customExercises: [],
          customMessages: [],
          preferences: { id: "prefs", hiddenDefaultIds: [] },
        },
      })
    );
    expect(legacy.ok).toBe(true);

    const withDark = parseBackupJson(
      JSON.stringify({
        app: "thodafit",
        schemaVersion: 1,
        exportedAt: "2026-12-28T00:00:00Z",
        data: {
          profile: null,
          dailyLogs: [],
          customFoods: [],
          customExercises: [],
          customMessages: [],
          preferences: { id: "prefs", hiddenDefaultIds: [], colorMode: "dark" },
        },
      })
    );
    expect(withDark.ok).toBe(true);
    if (withDark.ok) {
      expect(withDark.value.data.preferences.colorMode).toBe("dark");
    }

    const invalidMode = parseBackupJson(
      JSON.stringify({
        app: "thodafit",
        schemaVersion: 1,
        exportedAt: "2026-12-28T00:00:00Z",
        data: {
          profile: null,
          dailyLogs: [],
          customFoods: [],
          customExercises: [],
          customMessages: [],
          preferences: { id: "prefs", hiddenDefaultIds: [], colorMode: "neon" },
        },
      })
    );
    expect(invalidMode).toEqual({ ok: false, reason: "invalid_schema" });
  });
});
