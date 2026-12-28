import type {
  EquipmentId,
  LocalDateKey,
  MergedExercise,
  SportTheme,
} from "@/core/types/models";

export interface DailyRoutineInput {
  readonly dateKey: LocalDateKey;
  readonly sportTheme: SportTheme;
  readonly equipmentIds: readonly EquipmentId[];
  readonly exercises: readonly MergedExercise[];
  readonly isLowBattery: boolean;
}

export interface DailyRoutine {
  readonly mainExercises: readonly MergedExercise[];
  readonly coolDownPoses: readonly MergedExercise[];
  readonly includesWrestlerDrill: boolean;
}

/** Pure FNV-1a 32-bit string hash for deterministic daily seeding. */
export function hashSeed(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Pure Mulberry32 deterministic PRNG. */
export function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deterministicShuffle<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const current = copy[i];
    const swap = copy[j];
    if (current !== undefined && swap !== undefined) {
      copy[i] = swap;
      copy[j] = current;
    }
  }
  return copy;
}

function matchesEquipment(
  exercise: MergedExercise,
  effectiveEquipment: ReadonlySet<EquipmentId>
): boolean {
  if (exercise.equipmentIds.length === 0) {
    return true;
  }
  return exercise.equipmentIds.every((eq) => effectiveEquipment.has(eq));
}

function isWrestlerDrill(exercise: MergedExercise): boolean {
  return exercise.sportTags.includes("wrestler");
}

function matchesSportTheme(
  exercise: MergedExercise,
  sportTheme: SportTheme
): boolean {
  if (sportTheme === "default") {
    return false;
  }
  return exercise.sportTags.includes(sportTheme);
}

/**
 * Generates a deterministic daily home routine keyed strictly by local YYYY-MM-DD
 * and sportTheme. Always includes floor_only in the fallback pool so a workout
 * is never empty even when zero equipment is selected.
 */
export function generateDailyRoutine(input: DailyRoutineInput): DailyRoutine {
  const rng = createPrng(hashSeed(`${input.dateKey}:${input.sportTheme}`));
  const effectiveEquipment = new Set<EquipmentId>([
    ...input.equipmentIds,
    "floor_only",
  ]);
  const hasWrestlerGear =
    input.equipmentIds.includes("weight_plate") ||
    input.equipmentIds.includes("resistance_band");

  const coolDownPool = input.exercises.filter(
    (ex) => ex.category === "cooldown" && matchesEquipment(ex, effectiveEquipment)
  );
  const lowBatteryPool = input.exercises.filter(
    (ex) =>
      ex.category === "low_battery" && matchesEquipment(ex, effectiveEquipment)
  );

  // If zero cooldown items match, fall back gracefully to floor low-battery stretches.
  const orderedCoolDown = deterministicShuffle(
    coolDownPool.length > 0 ? coolDownPool : lowBatteryPool,
    rng
  );
  const coolDownPoses = orderedCoolDown.slice(0, 2);

  if (input.isLowBattery) {
    const floorSafeFallback =
      lowBatteryPool.length > 0
        ? lowBatteryPool
        : input.exercises.filter((ex) =>
            ex.equipmentIds.includes("floor_only")
          );
    const shuffled = deterministicShuffle(floorSafeFallback, rng);
    const count = Math.min(4, shuffled.length);
    return {
      mainExercises: shuffled.slice(0, count),
      coolDownPoses,
      includesWrestlerDrill: false,
    };
  }

  let normalPool = input.exercises.filter(
    (ex) => ex.category === "normal" && matchesEquipment(ex, effectiveEquipment)
  );
  if (normalPool.length === 0) {
    // Hard fallback: wall + floor_only exercises so routine is never empty.
    const fallbackEquipment = new Set<EquipmentId>(["floor_only", "wall"]);
    normalPool = input.exercises.filter(
      (ex) => ex.category === "normal" && matchesEquipment(ex, fallbackEquipment)
    );
  }

  const targetCount = normalPool.length >= 4 ? 4 : normalPool.length;
  const selected: MergedExercise[] = [];
  const usedIds = new Set<string>();
  let wrestlerIncluded = false;

  const pushUnique = (candidate: MergedExercise | undefined): void => {
    if (!candidate || usedIds.has(candidate.id) || selected.length >= targetCount) {
      return;
    }
    selected.push(candidate);
    usedIds.add(candidate.id);
    if (isWrestlerDrill(candidate)) {
      wrestlerIncluded = true;
    }
  };

  // 1) Wrestler drill slot: at most 1 rotated in when plate or band is owned.
  if (hasWrestlerGear) {
    const wrestlerCandidates = deterministicShuffle(
      normalPool.filter((ex) => isWrestlerDrill(ex)),
      rng
    );
    pushUnique(wrestlerCandidates[0]);
  }

  // 2) Sport-tagged slot (30% slice of the 70-30 rule).
  if (input.sportTheme !== "default") {
    const sportCandidates = deterministicShuffle(
      normalPool.filter(
        (ex) =>
          matchesSportTheme(ex, input.sportTheme) &&
          !isWrestlerDrill(ex) &&
          !usedIds.has(ex.id)
      ),
      rng
    );
    pushUnique(sportCandidates[0]);
  }

  // 3) Fill remaining slots (70% general basics), never adding a 2nd wrestler drill.
  const generalPool = deterministicShuffle(
    normalPool.filter((ex) => !isWrestlerDrill(ex) && !usedIds.has(ex.id)),
    rng
  );
  const generalPreferred = generalPool.filter((ex) =>
    ex.sportTags.includes("general")
  );
  const generalRest = generalPool.filter(
    (ex) => !ex.sportTags.includes("general")
  );

  for (const item of [...generalPreferred, ...generalRest]) {
    if (selected.length >= targetCount) break;
    pushUnique(item);
  }

  // Final safety fill if pool is unusually tiny.
  if (selected.length < targetCount) {
    for (const item of deterministicShuffle(normalPool, rng)) {
      if (selected.length >= targetCount) break;
      if (wrestlerIncluded && isWrestlerDrill(item)) continue;
      pushUnique(item);
    }
  }

  return {
    mainExercises: selected,
    coolDownPoses,
    includesWrestlerDrill: wrestlerIncluded,
  };
}
