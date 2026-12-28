import { createPrng, hashSeed } from "@/core/engines/chartGenerator";
import type { Language, LocalizedText } from "@/core/types/models";

export type RoundDurationSec = 120 | 180;
export type ShadowBoxingLevel = 1 | 2 | 3 | 4 | 5;
export type CalloutStyle = "words" | "numbers";
export type ShadowBoxingPhase = "idle" | "running" | "paused" | "finished";

export type ComboStepCode =
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "body_2"
  | "body_3"
  | "slip"
  | "duck"
  | "roll"
  | "step_back"
  | "step_out"
  | "feint"
  | "guard_move";

export interface ComboStep {
  readonly code: ComboStepCode;
  readonly isPunch: boolean;
  readonly word: LocalizedText;
  readonly numberLabel: string;
  readonly spokenNumber: string;
}

export interface BoxingCombo {
  readonly id: string;
  readonly level: ShadowBoxingLevel;
  readonly steps: readonly ComboStep[];
}

export interface LevelConfig {
  readonly level: ShadowBoxingLevel;
  readonly baseIntervalMs: number;
  readonly perExtraStepMs: number;
  readonly speechRate: number;
}

export interface ShadowBoxingCue {
  readonly id: string;
  readonly level: ShadowBoxingLevel;
  readonly steps: readonly ComboStep[];
  readonly holdMs: number;
}

export interface ShadowBoxingPlan {
  readonly durationSec: RoundDurationSec;
  readonly level: ShadowBoxingLevel;
  readonly cues: readonly ShadowBoxingCue[];
}

export const SHADOW_BOXING_LEVELS: readonly ShadowBoxingLevel[] = [1, 2, 3, 4, 5];

export const LEVEL_CONFIGS: Record<ShadowBoxingLevel, LevelConfig> = {
  1: { level: 1, baseIntervalMs: 3200, perExtraStepMs: 220, speechRate: 0.95 },
  2: { level: 2, baseIntervalMs: 2200, perExtraStepMs: 180, speechRate: 1.05 },
  3: { level: 3, baseIntervalMs: 1550, perExtraStepMs: 140, speechRate: 1.18 },
  4: { level: 4, baseIntervalMs: 1050, perExtraStepMs: 110, speechRate: 1.3 },
  5: { level: 5, baseIntervalMs: 680, perExtraStepMs: 85, speechRate: 1.45 },
};

export const STEP_DEFS: Record<ComboStepCode, ComboStep> = {
  "1": {
    code: "1",
    isPunch: true,
    word: { en: "Jab", hi: "जैब" },
    numberLabel: "1",
    spokenNumber: "1",
  },
  "2": {
    code: "2",
    isPunch: true,
    word: { en: "Cross", hi: "क्रॉस" },
    numberLabel: "2",
    spokenNumber: "2",
  },
  "3": {
    code: "3",
    isPunch: true,
    word: { en: "L-Hook", hi: "हुक" },
    numberLabel: "3",
    spokenNumber: "3",
  },
  "4": {
    code: "4",
    isPunch: true,
    word: { en: "R-Hook", hi: "राइट हुक" },
    numberLabel: "4",
    spokenNumber: "4",
  },
  "5": {
    code: "5",
    isPunch: true,
    word: { en: "L-Upper", hi: "अपरकट" },
    numberLabel: "5",
    spokenNumber: "5",
  },
  "6": {
    code: "6",
    isPunch: true,
    word: { en: "R-Upper", hi: "राइट अपरकट" },
    numberLabel: "6",
    spokenNumber: "6",
  },
  body_2: {
    code: "body_2",
    isPunch: true,
    word: { en: "Body Cross", hi: "बॉडी क्रॉस" },
    numberLabel: "Body 2",
    spokenNumber: "body 2",
  },
  body_3: {
    code: "body_3",
    isPunch: true,
    word: { en: "Body Hook", hi: "बॉडी हुक" },
    numberLabel: "Body 3",
    spokenNumber: "body 3",
  },
  slip: {
    code: "slip",
    isPunch: false,
    word: { en: "Slip", hi: "स्लिप" },
    numberLabel: "Slip",
    spokenNumber: "slip",
  },
  duck: {
    code: "duck",
    isPunch: false,
    word: { en: "Duck", hi: "डक" },
    numberLabel: "Duck",
    spokenNumber: "duck",
  },
  roll: {
    code: "roll",
    isPunch: false,
    word: { en: "Roll", hi: "रोल" },
    numberLabel: "Roll",
    spokenNumber: "roll",
  },
  step_back: {
    code: "step_back",
    isPunch: false,
    word: { en: "Step Back", hi: "पीछे हटो" },
    numberLabel: "Back",
    spokenNumber: "back",
  },
  step_out: {
    code: "step_out",
    isPunch: false,
    word: { en: "Step Out", hi: "साइड निकलो" },
    numberLabel: "Out",
    spokenNumber: "out",
  },
  feint: {
    code: "feint",
    isPunch: false,
    word: { en: "Feint", hi: "फ़ेन्ट" },
    numberLabel: "Feint",
    spokenNumber: "feint",
  },
  guard_move: {
    code: "guard_move",
    isPunch: false,
    word: { en: "Guard & Move", hi: "गार्ड और मूव" },
    numberLabel: "Move",
    spokenNumber: "guard up, move",
  },
};

function makeCombo(
  id: string,
  level: ShadowBoxingLevel,
  codes: readonly ComboStepCode[]
): BoxingCombo {
  return {
    id,
    level,
    steps: codes.map((code) => STEP_DEFS[code]),
  };
}

export const COMBO_LIBRARY: Record<ShadowBoxingLevel, readonly BoxingCombo[]> = {
  // Level 1: Beginner singles & easy 2-step pairs
  1: [
    makeCombo("l1_jab", 1, ["1"]),
    makeCombo("l1_cross", 1, ["2"]),
    makeCombo("l1_1_2", 1, ["1", "2"]),
    makeCombo("l1_jab_slip", 1, ["1", "slip"]),
    makeCombo("l1_guard_move", 1, ["guard_move"]),
  ],
  // Level 2: Rhythm 2–3 punch combos
  2: [
    makeCombo("l2_1_1", 2, ["1", "1"]),
    makeCombo("l2_1_2", 2, ["1", "2"]),
    makeCombo("l2_1_2_3", 2, ["1", "2", "3"]),
    makeCombo("l2_1_2_slip", 2, ["1", "2", "slip"]),
    makeCombo("l2_1_2_back", 2, ["1", "2", "step_back"]),
    makeCombo("l2_jab_body2", 2, ["1", "body_2"]),
  ],
  // Level 3: Flow 3–4 punch patterns with double jabs
  3: [
    makeCombo("l3_1_1_2", 3, ["1", "1", "2"]),
    makeCombo("l3_1_1_3", 3, ["1", "1", "3"]),
    makeCombo("l3_1_1_5", 3, ["1", "1", "5"]),
    makeCombo("l3_1_2_3_2", 3, ["1", "2", "3", "2"]),
    makeCombo("l3_1_2_duck_2", 3, ["1", "2", "duck", "2"]),
    makeCombo("l3_slip_2_3_2", 3, ["slip", "2", "3", "2"]),
  ],
  // Level 4: Sharp 4–5 punch combos with angles & level changes
  4: [
    makeCombo("l4_1_1_2_3_2", 4, ["1", "1", "2", "3", "2"]),
    makeCombo("l4_1_2_5_2_slip", 4, ["1", "2", "5", "2", "slip"]),
    makeCombo("l4_1_6_3_2", 4, ["1", "6", "3", "2"]),
    makeCombo("l4_1_1_4_3", 4, ["1", "1", "4", "3"]),
    makeCombo("l4_1_2_duck_3_6", 4, ["1", "2", "duck", "3", "6"]),
    makeCombo("l4_feint_1_2_3", 4, ["feint", "1", "2", "3"]),
  ],
  // Level 5: Fight-pace 3–6 punch rapid bursts & triple jabs
  5: [
    makeCombo("l5_1_1_1", 5, ["1", "1", "1"]),
    makeCombo("l5_1_1_1_2", 5, ["1", "1", "1", "2"]),
    makeCombo("l5_1_1_2_3_2", 5, ["1", "1", "2", "3", "2"]),
    makeCombo("l5_1_1_3_6_3", 5, ["1", "1", "3", "6", "3"]),
    makeCombo("l5_1_1_5_2_3", 5, ["1", "1", "5", "2", "3"]),
    makeCombo("l5_1_2_3_4_roll_2", 5, ["1", "2", "3", "4", "roll", "2"]),
    makeCombo("l5_feint_1_1_2_3_2", 5, ["feint", "1", "1", "2", "3", "2"]),
    makeCombo("l5_1_2_b3_6_2", 5, ["1", "2", "body_3", "6", "2"]),
  ],
};

export function getLevelSpeechRate(level: ShadowBoxingLevel): number {
  return LEVEL_CONFIGS[level].speechRate;
}

/**
 * Dynamic combo burst interval (ms) scaling tightly with level and slightly
 * upward for longer 5–6 step bursts so combos stay crisp and throwable.
 */
export function getComboIntervalMs(
  level: ShadowBoxingLevel,
  stepCount: number
): number {
  const cfg = LEVEL_CONFIGS[level];
  const extraSteps = Math.max(0, stepCount - 1);
  return cfg.baseIntervalMs + extraSteps * cfg.perExtraStepMs;
}

/**
 * Pure no-immediate-repeat combo picker using an injected RNG function.
 */
export function pickNextCombo(
  level: ShadowBoxingLevel,
  rng: () => number,
  previousId?: string
): BoxingCombo {
  const pool = COMBO_LIBRARY[level];
  const candidates =
    pool.length > 1 && previousId
      ? pool.filter((combo) => combo.id !== previousId)
      : pool;
  const rawIndex = Math.floor(Math.max(0, Math.min(0.999999, rng())) * candidates.length);
  return candidates[rawIndex] ?? pool[0] ?? makeCombo("l1_jab", 1, ["1"]);
}

export function formatStepChip(
  step: ComboStep,
  style: CalloutStyle,
  lang: Language
): string {
  if (style === "numbers") {
    return step.numberLabel;
  }
  return step.word[lang];
}

export function formatComboSpoken(
  combo: Pick<BoxingCombo, "steps">,
  style: CalloutStyle,
  lang: Language
): string {
  if (style === "numbers") {
    return combo.steps.map((s) => s.spokenNumber).join(", ");
  }
  return combo.steps.map((s) => s.word[lang]).join(", ");
}

/**
 * Builds a deterministic full-round combo plan filling exactly `durationSec * 1000` ms.
 * Pure state machine — zero audio/timer/browser dependencies.
 */
export function buildShadowBoxingPlan(
  durationSec: RoundDurationSec,
  seedKey: string,
  level: ShadowBoxingLevel = 2
): ShadowBoxingPlan {
  const totalMs = durationSec * 1000;
  const rng = createPrng(hashSeed(`${seedKey}:${durationSec}:l${level}`));
  const cues: ShadowBoxingCue[] = [];
  let accumulatedMs = 0;
  let prevId = "";

  while (accumulatedMs < totalMs) {
    const combo = pickNextCombo(level, rng, prevId);
    const remainingMs = totalMs - accumulatedMs;
    const holdMs = Math.min(
      getComboIntervalMs(level, combo.steps.length),
      remainingMs
    );
    cues.push({
      id: combo.id,
      level,
      steps: combo.steps,
      holdMs,
    });
    accumulatedMs += holdMs;
    prevId = combo.id;
  }

  return {
    durationSec,
    level,
    cues,
  };
}

export interface ActiveCueResult {
  readonly cue: ShadowBoxingCue;
  readonly index: number;
  readonly cueRemainingMs: number;
}

export function getActiveCueAtElapsedMs(
  plan: ShadowBoxingPlan,
  elapsedMs: number
): ActiveCueResult {
  const totalMs = plan.durationSec * 1000;
  const safeElapsed = Math.max(0, Math.min(totalMs, elapsedMs));
  let cursor = 0;

  for (let i = 0; i < plan.cues.length; i += 1) {
    const cue = plan.cues[i];
    if (!cue) continue;
    const cueEnd = cursor + cue.holdMs;
    if (safeElapsed < cueEnd || i === plan.cues.length - 1) {
      return {
        cue,
        index: i,
        cueRemainingMs: Math.max(0, cueEnd - safeElapsed),
      };
    }
    cursor = cueEnd;
  }

  const fallback: ShadowBoxingCue = {
    id: "l1_jab",
    level: plan.level,
    steps: [STEP_DEFS["1"]],
    holdMs: 0,
  };
  return {
    cue: plan.cues[0] ?? fallback,
    index: 0,
    cueRemainingMs: 0,
  };
}

export function getShadowBoxingPhase(
  elapsedSec: number,
  durationSec: RoundDurationSec,
  isPaused: boolean,
  hasStarted: boolean
): ShadowBoxingPhase {
  if (!hasStarted && elapsedSec <= 0) return "idle";
  if (elapsedSec >= durationSec) return "finished";
  return isPaused ? "paused" : "running";
}
