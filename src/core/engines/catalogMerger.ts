import { createPrng, hashSeed } from "@/core/engines/chartGenerator";
import type {
  CustomExercise,
  CustomFood,
  CustomMessage,
  DefaultCatalogId,
  FoodEntry,
  FoodEntrySnapshot,
  Language,
  Layer1Exercise,
  Layer1Food,
  Layer1Message,
  LocalDateKey,
  LocalizedText,
  MergedExercise,
  MergedFood,
  MergedMessage,
  MessageTrigger,
  SportTheme,
} from "@/core/types/models";

export interface MergedCatalogs {
  readonly exercises: readonly MergedExercise[];
  readonly foods: readonly MergedFood[];
  readonly messages: readonly MergedMessage[];
}

export const SAME_EVENT_TRIGGER_PRIORITY: readonly MessageTrigger[] = [
  "sweets",
  "natural_swap",
  "workout_complete",
  "low_battery",
  "long_sleep",
  "walk_logged",
];

/**
 * Resolves the winning trigger when multiple candidates happen in a single user action.
 */
export function pickHigherPriorityTrigger(
  triggers: readonly MessageTrigger[]
): MessageTrigger | null {
  if (triggers.length === 0) return null;
  if (triggers.includes("sick_mode")) return "sick_mode";

  for (const candidate of SAME_EVENT_TRIGGER_PRIORITY) {
    if (triggers.includes(candidate)) {
      return candidate;
    }
  }
  return triggers[0] ?? null;
}

/**
 * Merges read-only Layer 1 JSON defaults (minus non-destructively hidden prefixed IDs)
 * with Layer 2 user custom records without mutating any input array.
 */
export function mergeCatalogs(input: {
  readonly layer1Exercises: readonly Layer1Exercise[];
  readonly layer1Foods: readonly Layer1Food[];
  readonly layer1Messages: readonly Layer1Message[];
  readonly customExercises: readonly CustomExercise[];
  readonly customFoods: readonly CustomFood[];
  readonly customMessages: readonly CustomMessage[];
  readonly hiddenDefaultIds: readonly DefaultCatalogId[];
}): MergedCatalogs {
  const hidden = new Set<string>(input.hiddenDefaultIds);

  const exercises: MergedExercise[] = [
    ...input.layer1Exercises
      .filter((ex) => !hidden.has(ex.id))
      .map((ex): MergedExercise => ({ ...ex, source: "layer1" })),
    ...input.customExercises.map(
      (ex): MergedExercise => ({
        id: ex.id,
        name: ex.name,
        description: ex.description,
        equipmentIds: [...ex.equipmentIds],
        category: ex.category,
        sportTags: [...ex.sportTags],
        repsOrDuration: ex.repsOrDuration,
        source: "layer2",
      })
    ),
  ];

  const foods: MergedFood[] = [
    ...input.layer1Foods
      .filter((food) => !hidden.has(food.id))
      .map((food): MergedFood => ({ ...food, source: "layer1" })),
    ...input.customFoods.map(
      (food): MergedFood => ({
        id: food.id,
        name: food.name,
        unit: food.unit,
        calories: food.calories,
        protein: food.protein,
        diet: food.diet,
        isSweet: food.isSweet,
        isSupplement: food.isSupplement,
        isSwapSource: false,
        source: "layer2",
      })
    ),
  ];

  const messages: MergedMessage[] = [
    ...input.layer1Messages
      .filter((msg) => !hidden.has(msg.id))
      .map((msg): MergedMessage => ({ ...msg, source: "layer1" })),
    ...input.customMessages.map(
      (msg): MergedMessage => ({
        id: msg.id,
        trigger: msg.trigger,
        text: msg.text,
        source: "layer2",
      })
    ),
  ];

  return { exercises, foods, messages };
}

function isLocalizedText(value: LocalizedText | string): value is LocalizedText {
  return typeof value === "object" && value !== null;
}

export function resolveText(value: LocalizedText | string, lang: Language): string {
  if (isLocalizedText(value)) {
    return value[lang];
  }
  return value;
}

export interface ResolvedFoodEntry {
  readonly entryId: string;
  readonly name: string;
  readonly unit: string;
  readonly totalCalories: number;
  readonly totalProteinG: number;
  readonly isSweet: boolean;
  readonly isSupplement: boolean;
}

/**
 * Safely resolves historical FoodEntry display fields:
 * 1) Prefers immutable log-time `snapshot` (so deleting/editing custom foods never breaks past logs).
 * 2) Falls back to full Layer 1 + Layer 2 lookup if snapshot fields are absent (legacy entry).
 * 3) Falls back cleanly to neutral "Removed item" with 0 kcal / 0 g.
 */
export function resolveFoodEntryDisplay(input: {
  readonly entry: FoodEntry;
  readonly lang: Language;
  readonly allLayer1Foods: readonly Layer1Food[];
  readonly customFoods: readonly CustomFood[];
  readonly removedLabel: string;
}): ResolvedFoodEntry {
  const { entry, lang } = input;
  const qty = Number.isFinite(entry.qty) && entry.qty > 0 ? entry.qty : 1;

  const snap: Partial<FoodEntrySnapshot> | undefined = entry.snapshot;
  if (
    snap &&
    snap.name !== undefined &&
    snap.unit !== undefined &&
    typeof snap.calories === "number" &&
    typeof snap.protein === "number"
  ) {
    return {
      entryId: entry.entryId,
      name: resolveText(snap.name, lang),
      unit: resolveText(snap.unit, lang),
      totalCalories: Math.round(snap.calories * qty),
      totalProteinG: Math.round(snap.protein * qty * 10) / 10,
      isSweet: Boolean(snap.isSweet),
      isSupplement: Boolean(snap.isSupplement),
    };
  }

  const layer1Match = input.allLayer1Foods.find((f) => f.id === entry.foodId);
  if (layer1Match) {
    return {
      entryId: entry.entryId,
      name: layer1Match.name[lang],
      unit: layer1Match.unit[lang],
      totalCalories: Math.round(layer1Match.calories * qty),
      totalProteinG: Math.round(layer1Match.protein * qty * 10) / 10,
      isSweet: layer1Match.isSweet,
      isSupplement: layer1Match.isSupplement,
    };
  }

  const customMatch = input.customFoods.find((f) => f.id === entry.foodId);
  if (customMatch) {
    return {
      entryId: entry.entryId,
      name: customMatch.name,
      unit: customMatch.unit,
      totalCalories: Math.round(customMatch.calories * qty),
      totalProteinG: Math.round(customMatch.protein * qty * 10) / 10,
      isSweet: customMatch.isSweet,
      isSupplement: customMatch.isSupplement,
    };
  }

  return {
    entryId: entry.entryId,
    name: input.removedLabel,
    unit: "",
    totalCalories: 0,
    totalProteinG: 0,
    isSweet: false,
    isSupplement: false,
  };
}

/**
 * Selects the single ChillMessageBanner message following the locked precedence matrix:
 * 1) sick_mode (hard sticky override)
 * 2) lastTrigger (most-recent action today)
 * 3) return_gap (>= 3 calendar days since prior log; never on first-ever visit)
 * 4) greeting / sport_fact (deterministic rotation by LocalDateKey)
 */
export function selectChillMessage(input: {
  readonly dateKey: LocalDateKey;
  readonly isSickMode: boolean;
  readonly isReturnGap: boolean;
  readonly lastTrigger: MessageTrigger | null;
  readonly sportTheme: SportTheme;
  readonly messages: readonly MergedMessage[];
}): MergedMessage | null {
  if (input.messages.length === 0) return null;

  const pickByTrigger = (trigger: MessageTrigger): MergedMessage | null => {
    let matches = input.messages.filter((m) => m.trigger === trigger);
    if (trigger === "sport_fact") {
      const themed = matches.filter(
        (m) => m.source === "layer2" || m.sportTheme === input.sportTheme
      );
      if (themed.length > 0) matches = themed;
    }
    if (matches.length === 0) return null;
    const rng = createPrng(
      hashSeed(`${input.dateKey}:${trigger}:${input.sportTheme}`)
    );
    return matches[Math.floor(rng() * matches.length)] ?? matches[0] ?? null;
  };

  if (input.isSickMode) {
    return pickByTrigger("sick_mode") ?? pickByTrigger("greeting");
  }

  if (input.lastTrigger) {
    const actionMsg = pickByTrigger(input.lastTrigger);
    if (actionMsg) return actionMsg;
  }

  if (input.isReturnGap) {
    const gapMsg = pickByTrigger("return_gap");
    if (gapMsg) return gapMsg;
  }

  const dayHash = hashSeed(`${input.dateKey}:idle`);
  const primaryIdle: MessageTrigger = dayHash % 2 === 0 ? "sport_fact" : "greeting";
  const secondaryIdle: MessageTrigger =
    primaryIdle === "sport_fact" ? "greeting" : "sport_fact";

  return (
    pickByTrigger(primaryIdle) ??
    pickByTrigger(secondaryIdle) ??
    input.messages[0] ??
    null
  );
}
