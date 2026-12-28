import { describe, expect, it } from "vitest";
import rawExercises from "@/core/catalogs/exercises.json";
import rawFoods from "@/core/catalogs/desi_foods.json";
import rawMessages from "@/core/catalogs/messages.json";
import {
  mergeCatalogs,
  pickHigherPriorityTrigger,
  resolveFoodEntryDisplay,
  selectChillMessage,
} from "@/core/engines/catalogMerger";
import type {
  CustomFood,
  FoodEntry,
  Layer1Exercise,
  Layer1Food,
  Layer1Message,
} from "@/core/types/models";

const layer1Exercises = rawExercises as unknown as readonly Layer1Exercise[];
const layer1Foods = rawFoods as unknown as readonly Layer1Food[];
const layer1Messages = rawMessages as unknown as readonly Layer1Message[];

describe("catalogMerger & precedence engine", () => {
  it("merges Layer 1 + Layer 2 and soft-hides prefixed defaults without mutating inputs", () => {
    const origExLen = layer1Exercises.length;
    const origFoodLen = layer1Foods.length;
    const customFood: CustomFood = {
      id: "custom-food-1",
      name: "Poha Jalebi Combo",
      unit: "1 plate",
      calories: 380,
      protein: 6,
      diet: "veg",
      isSweet: true,
      isSupplement: false,
      createdAt: 1000,
    };

    const merged = mergeCatalogs({
      layer1Exercises,
      layer1Foods,
      layer1Messages,
      customExercises: [],
      customFoods: [customFood],
      customMessages: [],
      hiddenDefaultIds: ["food_roti", "ex_wall_sit"],
    });

    expect(layer1Exercises.length).toBe(origExLen);
    expect(layer1Foods.length).toBe(origFoodLen);
    expect(merged.foods.some((f) => f.id === "food_roti")).toBe(false);
    expect(merged.foods.some((f) => f.id === "custom-food-1")).toBe(true);
    expect(merged.exercises.some((e) => e.id === "ex_wall_sit")).toBe(false);
  });

  it("preserves historical FoodEntry totals and labels via snapshot even after deletion", () => {
    const entry: FoodEntry = {
      entryId: "entry-1",
      foodId: "deleted-custom-id",
      qty: 2,
      timestamp: 1000,
      snapshot: {
        name: "Grandma's Ladoo",
        unit: "1 piece",
        calories: 180,
        protein: 3,
        diet: "veg",
        isSweet: true,
        isSupplement: false,
      },
    };
    const resolved = resolveFoodEntryDisplay({
      entry,
      lang: "hi",
      allLayer1Foods: layer1Foods,
      customFoods: [],
      removedLabel: "हटाया गया आइटम",
    });
    expect(resolved.name).toBe("Grandma's Ladoo");
    expect(resolved.totalCalories).toBe(360);
    expect(resolved.totalProteinG).toBe(6);

    const legacyMissing = resolveFoodEntryDisplay({
      entry: {
        entryId: "entry-2",
        foodId: "non-existent",
        qty: 1,
        timestamp: 1000,
        snapshot: undefined as unknown as FoodEntry["snapshot"],
      },
      lang: "en",
      allLayer1Foods: layer1Foods,
      customFoods: [],
      removedLabel: "Removed item",
    });
    expect(legacyMissing.name).toBe("Removed item");
    expect(legacyMissing.totalCalories).toBe(0);
  });

  it("enforces exact lastTrigger precedence matrix", () => {
    const mergedMessages = mergeCatalogs({
      layer1Exercises: [],
      layer1Foods: [],
      layer1Messages,
      customExercises: [],
      customFoods: [],
      customMessages: [],
      hiddenDefaultIds: [],
    }).messages;

    // Sick mode overrides everything else.
    const sickMsg = selectChillMessage({
      dateKey: "2026-12-28",
      isSickMode: true,
      isReturnGap: true,
      lastTrigger: "sweets",
      sportTheme: "cricket",
      messages: mergedMessages,
    });
    expect(sickMsg?.trigger).toBe("sick_mode");

    // Action trigger beats return_gap.
    const sweetMsg = selectChillMessage({
      dateKey: "2026-12-28",
      isSickMode: false,
      isReturnGap: true,
      lastTrigger: "sweets",
      sportTheme: "cricket",
      messages: mergedMessages,
    });
    expect(sweetMsg?.trigger).toBe("sweets");

    // return_gap beats idle greeting/sport_fact.
    const gapMsg = selectChillMessage({
      dateKey: "2026-12-28",
      isSickMode: false,
      isReturnGap: true,
      lastTrigger: null,
      sportTheme: "cricket",
      messages: mergedMessages,
    });
    expect(gapMsg?.trigger).toBe("return_gap");

    // Same-event tie-breaker.
    expect(pickHigherPriorityTrigger(["walk_logged", "sweets"])).toBe("sweets");
    expect(pickHigherPriorityTrigger(["low_battery", "natural_swap"])).toBe(
      "natural_swap"
    );
  });
});
