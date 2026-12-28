import { describe, expect, it } from "vitest";
import rawExercises from "@/core/catalogs/exercises.json";
import { mergeCatalogs } from "@/core/engines/catalogMerger";
import { generateDailyRoutine } from "@/core/engines/chartGenerator";
import type { Layer1Exercise } from "@/core/types/models";

const layer1Exercises = rawExercises as unknown as readonly Layer1Exercise[];
const merged = mergeCatalogs({
  layer1Exercises,
  layer1Foods: [],
  layer1Messages: [],
  customExercises: [],
  customFoods: [],
  customMessages: [],
  hiddenDefaultIds: [],
}).exercises;

describe("chartGenerator engine", () => {
  it("is deterministic for a given local YYYY-MM-DD and sportTheme", () => {
    const a = generateDailyRoutine({
      dateKey: "2026-12-28",
      sportTheme: "badminton",
      equipmentIds: ["floor_only", "wall", "dumbbells"],
      exercises: merged,
      isLowBattery: false,
    });
    const b = generateDailyRoutine({
      dateKey: "2026-12-28",
      sportTheme: "badminton",
      equipmentIds: ["floor_only", "wall", "dumbbells"],
      exercises: merged,
      isLowBattery: false,
    });
    expect(a.mainExercises.map((e) => e.id)).toEqual(
      b.mainExercises.map((e) => e.id)
    );
    expect(a.coolDownPoses.map((e) => e.id)).toEqual(
      b.coolDownPoses.map((e) => e.id)
    );
  });

  it("includes 1 sport-tagged exercise and general basics (70-30 rule)", () => {
    const routine = generateDailyRoutine({
      dateKey: "2026-12-28",
      sportTheme: "cricket",
      equipmentIds: ["floor_only", "wall"],
      exercises: merged,
      isLowBattery: false,
    });
    expect(routine.mainExercises.length).toBeGreaterThanOrEqual(3);
    expect(routine.mainExercises.length).toBeLessThanOrEqual(4);
    expect(
      routine.mainExercises.some((ex) => ex.sportTags.includes("cricket"))
    ).toBe(true);
    expect(
      routine.mainExercises.some((ex) => ex.sportTags.includes("general"))
    ).toBe(true);
  });

  it("strictly respects equipment filtering and falls back to floor_only", () => {
    const floorRoutine = generateDailyRoutine({
      dateKey: "2026-12-28",
      sportTheme: "army",
      equipmentIds: [],
      exercises: merged,
      isLowBattery: false,
    });
    expect(floorRoutine.mainExercises.length).toBeGreaterThan(0);
    for (const ex of floorRoutine.mainExercises) {
      expect(ex.equipmentIds).toEqual(["floor_only"]);
    }
  });

  it("rotates exactly 1 wrestler drill when weight_plate or resistance_band is owned", () => {
    const plateRoutine = generateDailyRoutine({
      dateKey: "2026-12-28",
      sportTheme: "badminton",
      equipmentIds: ["floor_only", "weight_plate", "resistance_band"],
      exercises: merged,
      isLowBattery: false,
    });
    const wrestlerCount = plateRoutine.mainExercises.filter((ex) =>
      ex.sportTags.includes("wrestler")
    ).length;
    expect(plateRoutine.includesWrestlerDrill).toBe(true);
    expect(wrestlerCount).toBe(1);
  });

  it("returns only low_battery stretches when isLowBattery is true", () => {
    const lbRoutine = generateDailyRoutine({
      dateKey: "2026-12-28",
      sportTheme: "athletics",
      equipmentIds: ["floor_only", "wall", "chair"],
      exercises: merged,
      isLowBattery: true,
    });
    expect(lbRoutine.mainExercises.length).toBeGreaterThanOrEqual(3);
    expect(lbRoutine.includesWrestlerDrill).toBe(false);
    for (const ex of lbRoutine.mainExercises) {
      expect(ex.category).toBe("low_battery");
    }
    expect(lbRoutine.coolDownPoses.length).toBe(2);
  });
});
