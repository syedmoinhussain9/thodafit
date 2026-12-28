import { describe, expect, it } from "vitest";
import rawExercises from "@/core/catalogs/exercises.json";
import rawFoods from "@/core/catalogs/desi_foods.json";
import rawMessages from "@/core/catalogs/messages.json";
import rawGuides from "@/core/catalogs/sports_guide.json";
import {
  VALID_EQUIPMENT_IDS,
  VALID_GUIDE_SPORTS,
  VALID_MESSAGE_TRIGGERS,
  VALID_SPORT_THEMES,
  type Layer1Exercise,
  type Layer1Food,
  type Layer1Message,
  type Layer1SportGuide,
} from "@/core/types/models";

const exercises = rawExercises as unknown as readonly Layer1Exercise[];
const foods = rawFoods as unknown as readonly Layer1Food[];
const messages = rawMessages as unknown as readonly Layer1Message[];
const guides = rawGuides as unknown as readonly Layer1SportGuide[];

function hasBilingualText(value: { en: string; hi: string }): boolean {
  return value.en.trim().length > 0 && value.hi.trim().length > 0;
}

describe("Layer 1 production catalog validation", () => {
  it("validates exercises.json minimums, prefixes, uniqueness, and coverage", () => {
    expect(exercises.length).toBeGreaterThanOrEqual(30);
    const ids = new Set(exercises.map((e) => e.id));
    expect(ids.size).toBe(exercises.length);

    for (const ex of exercises) {
      expect(ex.id.startsWith("ex_")).toBe(true);
      expect(hasBilingualText(ex.name)).toBe(true);
      expect(hasBilingualText(ex.description)).toBe(true);
      expect(hasBilingualText(ex.repsOrDuration)).toBe(true);
    }

    const eqCoverage = new Set(exercises.flatMap((e) => e.equipmentIds));
    for (const eq of VALID_EQUIPMENT_IDS) {
      expect(eqCoverage.has(eq)).toBe(true);
    }

    expect(
      exercises.filter((e) => e.sportTags.includes("wrestler")).length
    ).toBeGreaterThanOrEqual(4);
    expect(
      exercises.filter((e) => e.category === "low_battery").length
    ).toBeGreaterThanOrEqual(6);
    expect(
      exercises.filter((e) => e.category === "cooldown").length
    ).toBeGreaterThanOrEqual(4);
  });

  it("validates desi_foods.json minimums, prefixes, sweets, supplements, and swap sources", () => {
    expect(foods.length).toBeGreaterThanOrEqual(40);
    const ids = new Set(foods.map((f) => f.id));
    expect(ids.size).toBe(foods.length);

    for (const food of foods) {
      expect(food.id.startsWith("food_")).toBe(true);
      expect(hasBilingualText(food.name)).toBe(true);
      expect(hasBilingualText(food.unit)).toBe(true);
      expect(food.calories).toBeGreaterThanOrEqual(0);
      expect(food.protein).toBeGreaterThanOrEqual(0);
      expect(["veg", "non_veg"]).toContain(food.diet);
    }

    expect(foods.filter((f) => f.isSweet).length).toBeGreaterThanOrEqual(6);
    expect(foods.filter((f) => f.isSupplement).length).toBeGreaterThanOrEqual(2);
    expect(
      foods.filter((f) => f.isSwapSource && f.diet === "veg").length
    ).toBeGreaterThanOrEqual(4);
    expect(
      foods.filter((f) => f.isSwapSource && f.diet === "non_veg").length
    ).toBeGreaterThanOrEqual(2);
  });

  it("validates messages.json minimums, prefixes, all triggers, and all 5 sport themes", () => {
    expect(messages.length).toBeGreaterThanOrEqual(35);
    const ids = new Set(messages.map((m) => m.id));
    expect(ids.size).toBe(messages.length);

    for (const msg of messages) {
      expect(msg.id.startsWith("msg_")).toBe(true);
      expect(hasBilingualText(msg.text)).toBe(true);
    }

    const triggerCoverage = new Set(messages.map((m) => m.trigger));
    for (const trigger of VALID_MESSAGE_TRIGGERS) {
      expect(triggerCoverage.has(trigger)).toBe(true);
    }

    const factThemes = new Set(
      messages
        .filter((m) => m.trigger === "sport_fact")
        .map((m) => m.sportTheme)
    );
    for (const theme of VALID_SPORT_THEMES) {
      expect(factThemes.has(theme)).toBe(true);
    }
  });

  it("validates sports_guide.json has all 4 decoupled starter sports", () => {
    expect(guides.length).toBe(4);
    const ids = new Set(guides.map((g) => g.id));
    expect(ids.size).toBe(4);

    const sports = new Set(guides.map((g) => g.sportId));
    for (const sport of VALID_GUIDE_SPORTS) {
      expect(sports.has(sport)).toBe(true);
    }

    for (const guide of guides) {
      expect(guide.id).toBe(`sport_${guide.sportId}`);
      expect(hasBilingualText(guide.title)).toBe(true);
      expect(hasBilingualText(guide.scoring)).toBe(true);
      expect(guide.coreRules.length).toBe(3);
      for (const rule of guide.coreRules) expect(hasBilingualText(rule)).toBe(true);
      expect(guide.lingo.length).toBeGreaterThanOrEqual(2);
      expect(guide.etiquette.length).toBeGreaterThanOrEqual(2);
    }
  });
});
