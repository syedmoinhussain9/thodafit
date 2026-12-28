import { describe, expect, it } from "vitest";
import {
  calculateHealthTargets,
  clampSleepHours,
  clampWalkMinutes,
  cmToFeetInches,
  feetInchesToCm,
  getActivityFactor,
} from "@/core/engines/bmiBmr";

describe("bmiBmr engine", () => {
  it("converts ft/in to cm and back accurately", () => {
    expect(feetInchesToCm(5, 10)).toBeCloseTo(177.8, 1);
    expect(cmToFeetInches(177.8)).toEqual({ feet: 5, inches: 10 });
    expect(feetInchesToCm(5, 0)).toBeCloseTo(152.4, 1);
    expect(cmToFeetInches(152.4)).toEqual({ feet: 5, inches: 0 });
  });

  it("maps weeklyDays brackets to exact activity factors", () => {
    expect(getActivityFactor(0)).toBe(1.2);
    expect(getActivityFactor(1)).toBe(1.2);
    expect(getActivityFactor(2)).toBe(1.375);
    expect(getActivityFactor(3)).toBe(1.375);
    expect(getActivityFactor(4)).toBe(1.55);
    expect(getActivityFactor(5)).toBe(1.55);
    expect(getActivityFactor(6)).toBe(1.725);
    expect(getActivityFactor(7)).toBe(1.725);
  });

  it("computes accurate Mifflin-St Jeor BMR, maintenance calories, and protein", () => {
    const maleSedentary = calculateHealthTargets({
      heightCm: 175,
      weightKg: 70,
      age: 30,
      sex: "male",
      weeklyDays: 1,
    });
    // 10*70 + 6.25*175 - 5*30 + 5 = 700 + 1093.75 - 150 + 5 = 1648.75 -> 1649
    expect(maleSedentary.bmr).toBe(1649);
    expect(maleSedentary.bmi).toBe(22.9);
    expect(maleSedentary.activityFactor).toBe(1.2);
    expect(maleSedentary.dailyCalories).toBe(1980);
    expect(maleSedentary.dailyProteinG).toBe(70); // 1.0 g/kg

    const femaleActive = calculateHealthTargets({
      heightCm: 162,
      weightKg: 58,
      age: 27,
      sex: "female",
      weeklyDays: 4,
    });
    // 10*58 + 6.25*162 - 5*27 - 161 = 580 + 1012.5 - 135 - 161 = 1296.5 -> 1297
    expect(femaleActive.bmr).toBe(1297);
    expect(femaleActive.activityFactor).toBe(1.55);
    expect(femaleActive.dailyCalories).toBe(2010);
    expect(femaleActive.dailyProteinG).toBe(70); // Math.round(58 * 1.2) = 70
  });

  it("handles extreme and invalid inputs cleanly with zero NaN", () => {
    const extreme = calculateHealthTargets({
      heightCm: Number.NaN,
      weightKg: 999,
      age: -5,
      sex: "male",
      weeklyDays: 99,
    });
    expect(Number.isFinite(extreme.bmi)).toBe(true);
    expect(Number.isFinite(extreme.bmr)).toBe(true);
    expect(Number.isFinite(extreme.dailyCalories)).toBe(true);
    expect(Number.isFinite(extreme.dailyProteinG)).toBe(true);
    expect(extreme.activityFactor).toBe(1.725);

    expect(clampSleepHours(0)).toBe(0);
    expect(clampSleepHours(16)).toBe(16);
    expect(clampSleepHours(25)).toBe(16);
    expect(clampSleepHours(-3)).toBe(0);
    expect(clampSleepHours(Number.NaN)).toBe(0);

    expect(clampWalkMinutes(0)).toBe(1);
    expect(clampWalkMinutes(450)).toBe(300);
    expect(clampWalkMinutes(Number.NaN)).toBe(1);
  });
});
