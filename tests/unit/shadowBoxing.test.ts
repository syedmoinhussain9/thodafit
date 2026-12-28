import { describe, expect, it } from "vitest";
import {
  buildShadowBoxingPlan,
  COMBO_LIBRARY,
  formatComboSpoken,
  getActiveCueAtElapsedMs,
  getComboIntervalMs,
  getLevelSpeechRate,
  getShadowBoxingPhase,
  pickNextCombo,
  SHADOW_BOXING_LEVELS,
} from "@/core/engines/shadowBoxing";
import { createPrng, hashSeed } from "@/core/engines/chartGenerator";

describe("shadowBoxing level 1–5 combo engine", () => {
  it("contains valid real boxing combos across all 5 levels", () => {
    for (const lvl of SHADOW_BOXING_LEVELS) {
      expect(COMBO_LIBRARY[lvl].length).toBeGreaterThanOrEqual(5);
      for (const combo of COMBO_LIBRARY[lvl]) {
        expect(combo.level).toBe(lvl);
        expect(combo.steps.length).toBeGreaterThanOrEqual(1);
      }
    }

    // L1 allows singles / 2-step basics
    expect(COMBO_LIBRARY[1].some((c) => c.steps.length === 1)).toBe(true);
    expect(COMBO_LIBRARY[1].every((c) => c.steps.length <= 2)).toBe(true);

    // L5 includes triple-jab and 5–6 step rapid bursts
    expect(
      COMBO_LIBRARY[5].some(
        (c) =>
          c.steps.length >= 3 &&
          c.steps.slice(0, 3).every((s) => s.code === "1")
      )
    ).toBe(true);
    expect(COMBO_LIBRARY[5].some((c) => c.steps.length === 6)).toBe(true);
  });

  it("never repeats the exact same combo back-to-back across levels", () => {
    for (const lvl of SHADOW_BOXING_LEVELS) {
      const rng = createPrng(hashSeed(`repeat-check-${lvl}`));
      let prevId: string | undefined;
      for (let i = 0; i < 40; i += 1) {
        const combo = pickNextCombo(lvl, rng, prevId);
        if (prevId) {
          expect(combo.id).not.toBe(prevId);
        }
        prevId = combo.id;
      }
    }
  });

  it("strictly speeds up intervals and speechRate from Level 1 to Level 5", () => {
    for (let lvl = 1; lvl < 5; lvl += 1) {
      const current = lvl as 1 | 2 | 3 | 4;
      const next = (lvl + 1) as 2 | 3 | 4 | 5;
      expect(getComboIntervalMs(next, 3)).toBeLessThan(
        getComboIntervalMs(current, 3)
      );
      expect(getLevelSpeechRate(next)).toBeGreaterThan(
        getLevelSpeechRate(current)
      );
    }
    expect(getLevelSpeechRate(1)).toBe(0.95);
    expect(getLevelSpeechRate(5)).toBe(1.45);
  });

  it("formats words vs 1-2-3 coach numbers accurately in EN and HI", () => {
    const tripleJabCross = COMBO_LIBRARY[5].find((c) => c.id === "l5_1_1_1_2");
    expect(tripleJabCross).toBeDefined();
    expect(formatComboSpoken(tripleJabCross!, "numbers", "en")).toBe(
      "1, 1, 1, 2"
    );
    expect(formatComboSpoken(tripleJabCross!, "words", "en")).toBe(
      "Jab, Jab, Jab, Cross"
    );
    expect(formatComboSpoken(tripleJabCross!, "words", "hi")).toBe(
      "जैब, जैब, जैब, क्रॉस"
    );
  });

  it("builds deterministic full-round plans and tracks phases cleanly", () => {
    const p1 = buildShadowBoxingPlan(120, "2026-12-28", 5);
    const p2 = buildShadowBoxingPlan(120, "2026-12-28", 5);
    expect(p1).toEqual(p2);
    expect(p1.cues.reduce((sum, c) => sum + c.holdMs, 0)).toBe(120_000);
    // Level 5 should deliver significantly more bursts per 2-min round than Level 1.
    const l1 = buildShadowBoxingPlan(120, "2026-12-28", 1);
    expect(p1.cues.length).toBeGreaterThan(l1.cues.length * 2);

    expect(getActiveCueAtElapsedMs(p1, 0).index).toBe(0);
    expect(getActiveCueAtElapsedMs(p1, 120_000).index).toBe(p1.cues.length - 1);

    expect(getShadowBoxingPhase(0, 120, false, false)).toBe("idle");
    expect(getShadowBoxingPhase(10, 120, false, true)).toBe("running");
    expect(getShadowBoxingPhase(10, 120, true, true)).toBe("paused");
    expect(getShadowBoxingPhase(120, 120, false, true)).toBe("finished");
  });
});
