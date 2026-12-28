import type { Sex } from "@/core/types/models";

export interface MetricsInput {
  readonly heightCm: number;
  readonly weightKg: number;
  readonly age: number;
  readonly sex: Sex;
  readonly weeklyDays: number;
}

export type ActivityFactor = 1.2 | 1.375 | 1.55 | 1.725;

export interface HealthTargets {
  readonly bmi: number;
  readonly bmr: number;
  readonly activityFactor: ActivityFactor;
  readonly dailyCalories: number;
  readonly dailyProteinG: number;
}

export const HEIGHT_MIN_CM = 100;
export const HEIGHT_MAX_CM = 230;
export const WEIGHT_MIN_KG = 30;
export const WEIGHT_MAX_KG = 200;
export const AGE_MIN = 13;
export const AGE_MAX = 100;
export const WEEKLY_DAYS_MIN = 0;
export const WEEKLY_DAYS_MAX = 7;
export const WALK_MIN_MINUTES = 1;
export const WALK_MAX_MINUTES = 300;
export const SLEEP_MIN_HOURS_ENGINE = 0;
export const SLEEP_MAX_HOURS_ENGINE = 16;
export const SLEEP_MIN_HOURS_UI = 4;
export const SLEEP_MAX_HOURS_UI = 12;

function clampFinite(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, value));
}

export function feetInchesToCm(feet: number, inches: number): number {
  const safeFeet = Number.isFinite(feet) ? feet : 0;
  const safeInches = clampFinite(inches, 0, 11.99, 0);
  const totalInches = safeFeet * 12 + safeInches;
  const cm = totalInches * 2.54;
  return Math.round(clampFinite(cm, HEIGHT_MIN_CM, HEIGHT_MAX_CM, 165) * 10) / 10;
}

export function cmToFeetInches(cm: number): {
  readonly feet: number;
  readonly inches: number;
} {
  const safeCm = clampFinite(cm, HEIGHT_MIN_CM, HEIGHT_MAX_CM, 165);
  const totalInches = Math.round(safeCm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return { feet, inches };
}

export function getActivityFactor(weeklyDays: number): ActivityFactor {
  const days = Math.round(
    clampFinite(weeklyDays, WEEKLY_DAYS_MIN, WEEKLY_DAYS_MAX, 0)
  );
  if (days <= 1) return 1.2;
  if (days <= 3) return 1.375;
  if (days <= 5) return 1.55;
  return 1.725;
}

export function clampSleepHours(hours: number): number {
  const safe = clampFinite(
    hours,
    SLEEP_MIN_HOURS_ENGINE,
    SLEEP_MAX_HOURS_ENGINE,
    0
  );
  return Math.round(safe * 2) / 2;
}

export function clampWalkMinutes(minutes: number): number {
  return Math.round(
    clampFinite(minutes, WALK_MIN_MINUTES, WALK_MAX_MINUTES, WALK_MIN_MINUTES)
  );
}

/**
 * Computes calm maintenance-only BMI, Mifflin-St Jeor BMR, daily calories,
 * and protein baseline (1.0 g/kg below 4 days/week; 1.2 g/kg at 4+ days/week).
 */
export function calculateHealthTargets(input: MetricsInput): HealthTargets {
  const heightCm = clampFinite(input.heightCm, HEIGHT_MIN_CM, HEIGHT_MAX_CM, 165);
  const weightKg = clampFinite(input.weightKg, WEIGHT_MIN_KG, WEIGHT_MAX_KG, 65);
  const age = Math.round(clampFinite(input.age, AGE_MIN, AGE_MAX, 28));
  const weeklyDays = Math.round(
    clampFinite(input.weeklyDays, WEEKLY_DAYS_MIN, WEEKLY_DAYS_MAX, 0)
  );

  const heightMeters = heightCm / 100;
  const bmiRaw = weightKg / (heightMeters * heightMeters);
  const bmi = Math.round(bmiRaw * 10) / 10;

  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const bmrRaw = input.sex === "male" ? base + 5 : base - 161;
  const bmr = Math.round(bmrRaw);

  const activityFactor = getActivityFactor(weeklyDays);
  const dailyCalories = Math.max(1000, Math.round((bmrRaw * activityFactor) / 10) * 10);

  const proteinPerKg = weeklyDays >= 4 ? 1.2 : 1.0;
  const dailyProteinG = Math.round(weightKg * proteinPerKg);

  return {
    bmi,
    bmr,
    activityFactor,
    dailyCalories,
    dailyProteinG,
  };
}
