import { createPrng, hashSeed } from "@/core/engines/chartGenerator";
import type { LocalizedText } from "@/core/types/models";

export type RoundDurationSec = 120 | 180;
export type ShadowBoxingPhase = "idle" | "running" | "paused" | "finished";

export interface ComboCue {
  readonly id: string;
  readonly label: LocalizedText;
  readonly shortSpokenEn: string;
  readonly shortSpokenHi: string;
  readonly holdSec: number;
}

export interface ShadowBoxingPlan {
  readonly durationSec: RoundDurationSec;
  readonly cues: readonly ComboCue[];
}

export const BASIC_COMBOS: readonly ComboCue[] = [
  {
    id: "combo_jab",
    label: { en: "JAB", hi: "जैब (JAB)" },
    shortSpokenEn: "Jab",
    shortSpokenHi: "जैब",
    holdSec: 4,
  },
  {
    id: "combo_1_2",
    label: { en: "1–2: JAB · CROSS", hi: "1–2: जैब · क्रॉस" },
    shortSpokenEn: "One two, jab cross",
    shortSpokenHi: "वन टू, जैब क्रॉस",
    holdSec: 5,
  },
  {
    id: "combo_duck",
    label: { en: "DUCK & RESET", hi: "डक और गार्ड ऊपर" },
    shortSpokenEn: "Duck and guard up",
    shortSpokenHi: "डक, गार्ड ऊपर",
    holdSec: 4,
  },
  {
    id: "combo_jab_cross_hook",
    label: { en: "1–2–3: JAB · CROSS · HOOK", hi: "1–2–3: जैब · क्रॉस · हुक" },
    shortSpokenEn: "One two three",
    shortSpokenHi: "वन टू थ्री",
    holdSec: 6,
  },
  {
    id: "combo_uppercut",
    label: { en: "UPPERCUT · GUARD", hi: "अपरकट · गार्ड" },
    shortSpokenEn: "Uppercut",
    shortSpokenHi: "अपरकट",
    holdSec: 5,
  },
  {
    "id": "combo_slip_cross",
    label: { en: "SLIP · CROSS", hi: "स्लिप · क्रॉस" },
    shortSpokenEn: "Slip and cross",
    shortSpokenHi: "स्लिप और क्रॉस",
    holdSec: 5,
  },
  {
    id: "combo_footwork",
    label: { en: "LIGHT BOUNCE · BREATHE", hi: "हल्के कदम · साँस लो" },
    shortSpokenEn: "Move your feet, breathe",
    shortSpokenHi: "कदम हिलाओ, साँस लो",
    holdSec: 5,
  },
];

/**
 * Builds a deterministic combo sequence filling exactly `durationSec`.
 * Pure state machine — zero audio/timer/browser dependencies.
 */
export function buildShadowBoxingPlan(
  durationSec: RoundDurationSec,
  seedKey: string
): ShadowBoxingPlan {
  const rng = createPrng(hashSeed(`${seedKey}:${durationSec}`));
  const cues: ComboCue[] = [];
  let accumulated = 0;
  let lastComboId = "";

  // Open every round with a calm simple jab to find rhythm.
  const opener = BASIC_COMBOS[0];
  if (opener) {
    cues.push(opener);
    accumulated += opener.holdSec;
    lastComboId = opener.id;
  }

  while (accumulated < durationSec) {
    const remaining = durationSec - accumulated;
    const pool = BASIC_COMBOS.filter((c) => c.id !== lastComboId);
    const idx = Math.floor(rng() * pool.length);
    const chosen = pool[idx] ?? BASIC_COMBOS[0];
    if (!chosen) break;

    const holdSec = Math.min(chosen.holdSec, remaining);
    cues.push({ ...chosen, holdSec });
    accumulated += holdSec;
    lastComboId = chosen.id;
  }

  return {
    durationSec,
    cues,
  };
}

export interface ActiveCueResult {
  readonly cue: ComboCue;
  readonly index: number;
  readonly cueRemainingSec: number;
}

export function getActiveCueAtElapsed(
  plan: ShadowBoxingPlan,
  elapsedSec: number
): ActiveCueResult {
  const safeElapsed = Math.max(0, Math.min(plan.durationSec, elapsedSec));
  let cursor = 0;

  for (let i = 0; i < plan.cues.length; i += 1) {
    const cue = plan.cues[i];
    if (!cue) continue;
    const cueEnd = cursor + cue.holdSec;
    if (safeElapsed < cueEnd || i === plan.cues.length - 1) {
      return {
        cue,
        index: i,
        cueRemainingSec: Math.max(0, Math.ceil(cueEnd - safeElapsed)),
      };
    }
    cursor = cueEnd;
  }

  const fallback: ComboCue = {
    id: "combo_jab",
    label: { en: "JAB", hi: "जैब (JAB)" },
    shortSpokenEn: "Jab",
    shortSpokenHi: "जैब",
    holdSec: 4,
  };
  return {
    cue: BASIC_COMBOS[0] ?? fallback,
    index: 0,
    cueRemainingSec: 0,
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
