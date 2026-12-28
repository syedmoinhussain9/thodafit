import { describe, expect, it } from "vitest";
import {
  buildShadowBoxingPlan,
  getActiveCueAtElapsed,
  getShadowBoxingPhase,
} from "@/core/engines/shadowBoxing";

describe("shadowBoxing pure state machine", () => {
  it("builds deterministic combo sequences covering full 2-min and 3-min rounds", () => {
    const p1 = buildShadowBoxingPlan(120, "2026-12-28");
    const p2 = buildShadowBoxingPlan(120, "2026-12-28");
    expect(p1).toEqual(p2);

    const total120 = p1.cues.reduce((sum, cue) => sum + cue.holdSec, 0);
    expect(total120).toBe(120);

    const p3 = buildShadowBoxingPlan(180, "2026-12-28");
    const total180 = p3.cues.reduce((sum, cue) => sum + cue.holdSec, 0);
    expect(total180).toBe(180);
  });

  it("never repeats the exact same combo back-to-back", () => {
    const plan = buildShadowBoxingPlan(180, "test-seed");
    for (let i = 1; i < plan.cues.length; i += 1) {
      expect(plan.cues[i]!.id).not.toBe(plan.cues[i - 1]!.id);
    }
  });

  it("resolves active cues and round phases accurately", () => {
    const plan = buildShadowBoxingPlan(120, "2026-12-28");
    expect(getActiveCueAtElapsed(plan, 0).index).toBe(0);
    expect(getActiveCueAtElapsed(plan, 120).index).toBe(plan.cues.length - 1);

    expect(getShadowBoxingPhase(0, 120, false, false)).toBe("idle");
    expect(getShadowBoxingPhase(10, 120, false, true)).toBe("running");
    expect(getShadowBoxingPhase(10, 120, true, true)).toBe("paused");
    expect(getShadowBoxingPhase(120, 120, false, true)).toBe("finished");
  });
});
