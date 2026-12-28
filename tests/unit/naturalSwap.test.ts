import { describe, expect, it } from "vitest";
import rawFoods from "@/core/catalogs/desi_foods.json";
import { getNaturalFoodSwaps } from "@/core/engines/naturalSwap";
import type { Layer1Food } from "@/core/types/models";

const foods = rawFoods as unknown as readonly Layer1Food[];

describe("naturalSwap engine", () => {
  it("returns strictly egg-free veg options for veg profiles", () => {
    const swap = getNaturalFoodSwaps({
      supplementProteinG: 24,
      diet: "veg",
      foods,
    });
    expect(swap).not.toBeNull();
    expect(swap!.targetProteinG).toBe(24);
    expect(swap!.options.length).toBeGreaterThanOrEqual(2);
    for (const opt of swap!.options) {
      const source = foods.find((f) => f.id === opt.foodId);
      expect(source?.diet).toBe("veg");
      expect(opt.foodId).not.toContain("egg");
      expect(opt.foodId).not.toContain("chicken");
      expect(opt.foodId).not.toContain("fish");
    }
  });

  it("prioritizes chicken and boiled egg alongside veg options for non_veg", () => {
    const swap = getNaturalFoodSwaps({
      supplementProteinG: 24,
      diet: "non_veg",
      foods,
    });
    expect(swap).not.toBeNull();
    const ids = swap!.options.map((o) => o.foodId);
    expect(ids).toContain("food_grilled_chicken");
    expect(ids).toContain("food_boiled_egg");
  });

  it("scales swap quantities proportionally to qty * protein", () => {
    const single = getNaturalFoodSwaps({
      supplementProteinG: 24,
      diet: "veg",
      foods,
    });
    const double = getNaturalFoodSwaps({
      supplementProteinG: 48,
      diet: "veg",
      foods,
    });
    expect(single).not.toBeNull();
    expect(double).not.toBeNull();
    expect(double!.options[0]!.recommendedQty).toBeGreaterThan(
      single!.options[0]!.recommendedQty
    );
  });

  it("returns null for zero or negative protein", () => {
    expect(
      getNaturalFoodSwaps({ supplementProteinG: 0, diet: "veg", foods })
    ).toBeNull();
    expect(
      getNaturalFoodSwaps({ supplementProteinG: -10, diet: "non_veg", foods })
    ).toBeNull();
  });
});
