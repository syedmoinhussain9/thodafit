import type {
  DefaultFoodId,
  DietType,
  Layer1Food,
  LocalizedText,
} from "@/core/types/models";

export interface NaturalSwapOption {
  readonly foodId: DefaultFoodId;
  readonly name: LocalizedText;
  readonly unit: LocalizedText;
  readonly recommendedQty: number;
  readonly providedProteinG: number;
  readonly providedCalories: number;
}

export interface NaturalSwapResult {
  readonly targetProteinG: number;
  readonly options: readonly NaturalSwapOption[];
}

function roundToHalf(value: number): number {
  return Math.max(0.5, Math.round(value * 2) / 2);
}

/**
 * Returns 2–3 natural whole-food equivalents scaled proportionally to the logged
 * supplement protein (qty * snapshot.protein). Strict `veg` excludes eggs completely.
 */
export function getNaturalFoodSwaps(input: {
  readonly supplementProteinG: number;
  readonly diet: DietType;
  readonly foods: readonly Layer1Food[];
}): NaturalSwapResult | null {
  const targetProteinG = Math.round(input.supplementProteinG * 10) / 10;
  if (!Number.isFinite(targetProteinG) || targetProteinG <= 0) {
    return null;
  }

  const eligible = input.foods.filter((food) => {
    if (!food.isSwapSource || food.isSupplement || food.protein <= 0) {
      return false;
    }
    if (input.diet === "veg") {
      return food.diet === "veg";
    }
    return true;
  });

  if (eligible.length === 0) {
    return null;
  }

  const ordered =
    input.diet === "non_veg"
      ? [
          ...eligible
            .filter((f) => f.diet === "non_veg")
            .sort((a, b) => b.protein - a.protein),
          ...eligible
            .filter((f) => f.diet === "veg")
            .sort((a, b) => b.protein - a.protein),
        ]
      : [...eligible].sort((a, b) => b.protein - a.protein);

  // Pick a practical, familiar mix: e.g., non-veg prefers eggs + chicken + 1 veg staple;
  // veg prioritizes paneer/soya/kala chana/sattu cleanly without weird tiny counts.
  const picked: Layer1Food[] = [];
  if (input.diet === "non_veg") {
    const preferredIds: readonly string[] = [
      "food_grilled_chicken",
      "food_boiled_egg",
      "food_paneer",
    ];
    for (const id of preferredIds) {
      const match = ordered.find((f) => f.id === id);
      if (match) picked.push(match);
    }
  } else {
    const preferredIds: readonly string[] = [
      "food_paneer",
      "food_kala_chana",
      "food_soya_chunks",
    ];
    for (const id of preferredIds) {
      const match = ordered.find((f) => f.id === id);
      if (match) picked.push(match);
    }
  }

  for (const candidate of ordered) {
    if (picked.length >= 3) break;
    if (!picked.some((p) => p.id === candidate.id)) {
      picked.push(candidate);
    }
  }

  const options: NaturalSwapOption[] = picked.slice(0, 3).map((food) => {
    const recommendedQty = roundToHalf(targetProteinG / food.protein);
    return {
      foodId: food.id,
      name: food.name,
      unit: food.unit,
      recommendedQty,
      providedProteinG: Math.round(recommendedQty * food.protein),
      providedCalories: Math.round(recommendedQty * food.calories),
    };
  });

  return {
    targetProteinG: Math.round(targetProteinG),
    options,
  };
}
