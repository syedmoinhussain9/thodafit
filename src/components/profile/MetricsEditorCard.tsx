"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  AGE_MAX,
  AGE_MIN,
  calculateHealthTargets,
  cmToFeetInches,
  feetInchesToCm,
  HEIGHT_MAX_CM,
  HEIGHT_MIN_CM,
  WEIGHT_MAX_KG,
  WEIGHT_MIN_KG,
} from "@/core/engines/bmiBmr";
import type { Dictionary } from "@/core/i18n/en";
import type { HeightUnit, Profile, Sex } from "@/core/types/models";

interface MetricsEditorCardProps {
  readonly profile: Profile;
  readonly dict: Dictionary;
  readonly onSaveMetrics: (patch: {
    readonly heightCm: number;
    readonly weightKg: number;
    readonly age: number;
    readonly sex: Sex;
  }) => void;
}

function parseStrictNumber(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export function MetricsEditorCard({
  profile,
  dict,
  onSaveMetrics,
}: MetricsEditorCardProps) {
  const [heightUnit, setHeightUnit] = useState<HeightUnit>("cm");
  const [heightCmInput, setHeightCmInput] = useState(String(profile.heightCm));
  const [feetInput, setFeetInput] = useState(() =>
    String(cmToFeetInches(profile.heightCm).feet)
  );
  const [inchesInput, setInchesInput] = useState(() =>
    String(cmToFeetInches(profile.heightCm).inches)
  );
  const [weightInput, setWeightInput] = useState(String(profile.weightKg));
  const [ageInput, setAgeInput] = useState(String(profile.age));
  const [sex, setSex] = useState<Sex>(profile.sex);
  const [savedNotice, setSavedNotice] = useState(false);

  const parsedAge = parseStrictNumber(ageInput);
  const parsedWeight = parseStrictNumber(weightInput);
  const parsedFeet = parseStrictNumber(feetInput);
  const parsedInches = parseStrictNumber(inchesInput);
  const parsedHeightCm =
    heightUnit === "cm"
      ? parseStrictNumber(heightCmInput)
      : Number.isFinite(parsedFeet) &&
          Number.isFinite(parsedInches) &&
          parsedInches >= 0 &&
          parsedInches <= 11
        ? (parsedFeet * 12 + parsedInches) * 2.54
        : Number.NaN;

  const ageValid =
    Number.isInteger(parsedAge) && parsedAge >= AGE_MIN && parsedAge <= AGE_MAX;
  const weightValid =
    Number.isFinite(parsedWeight) &&
    parsedWeight >= WEIGHT_MIN_KG &&
    parsedWeight <= WEIGHT_MAX_KG;
  const inchesValid =
    heightUnit === "cm" ||
    (Number.isFinite(parsedInches) && parsedInches >= 0 && parsedInches <= 11);
  const heightValid =
    Number.isFinite(parsedHeightCm) &&
    parsedHeightCm >= HEIGHT_MIN_CM &&
    parsedHeightCm <= HEIGHT_MAX_CM;

  const isValid = ageValid && weightValid && inchesValid && heightValid;

  const canonicalHeightCm = useMemo(() => {
    if (heightUnit === "ft_in" && Number.isFinite(parsedFeet)) {
      const safeIn =
        Number.isFinite(parsedInches) && parsedInches >= 0 && parsedInches <= 11
          ? parsedInches
          : 0;
      return feetInchesToCm(parsedFeet, safeIn);
    }
    return Number.isFinite(parsedHeightCm)
      ? Math.round(parsedHeightCm * 10) / 10
      : profile.heightCm;
  }, [heightUnit, parsedFeet, parsedInches, parsedHeightCm, profile.heightCm]);

  const targets = useMemo(
    () =>
      calculateHealthTargets({
        heightCm: canonicalHeightCm,
        weightKg: Number.isFinite(parsedWeight) ? parsedWeight : profile.weightKg,
        age: Number.isFinite(parsedAge) ? parsedAge : profile.age,
        sex,
        weeklyDays: profile.weeklyDays,
      }),
    [canonicalHeightCm, parsedWeight, parsedAge, sex, profile.weightKg, profile.age, profile.weeklyDays]
  );

  const handleSwitchUnit = (next: HeightUnit): void => {
    if (next === heightUnit) return;
    if (next === "ft_in") {
      const conv = cmToFeetInches(
        Number.isFinite(parsedHeightCm) ? parsedHeightCm : profile.heightCm
      );
      setFeetInput(String(conv.feet));
      setInchesInput(String(conv.inches));
      setHeightUnit("ft_in");
    } else {
      setHeightCmInput(String(canonicalHeightCm));
      setHeightUnit("cm");
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!isValid) return;
    onSaveMetrics({
      heightCm: canonicalHeightCm,
      weightKg: Math.round(parsedWeight * 10) / 10,
      age: Math.round(parsedAge),
      sex,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <article className="space-y-4 rounded-2xl border border-border-subtle bg-card p-4">
      <h2 className="text-[16px] font-semibold leading-[1.45] text-main">
        {dict.profile.metricsTitle}
      </h2>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {(["male", "female"] as const).map((option) => {
            const active = sex === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => setSex(option)}
                className={`tap-target rounded-xl border px-3 py-2 text-[14px] font-medium transition-colors ${
                  active
                    ? "border-accent bg-accent-soft text-accent-soft-text"
                    : "border-border-subtle bg-surface text-main hover:bg-muted-surface"
                }`}
              >
                {option === "male"
                  ? dict.onboarding.male
                  : dict.onboarding.female}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label
              htmlFor="prof-age"
              className="block text-[13px] font-medium text-main"
            >
              {dict.onboarding.ageLabel}
            </label>
            <input
              id="prof-age"
              type="text"
              inputMode="numeric"
              value={ageInput}
              onChange={(e) => setAgeInput(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
            />
            {!ageValid && (
              <p className="text-[12px] text-muted">
                {dict.onboarding.invalidAge}
              </p>
            )}
          </div>
          <div className="space-y-1">
            <label
              htmlFor="prof-weight"
              className="block text-[13px] font-medium text-main"
            >
              {dict.onboarding.weightLabel}
            </label>
            <input
              id="prof-weight"
              type="text"
              inputMode="decimal"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
            />
            {!weightValid && (
              <p className="text-[12px] text-muted">
                {dict.onboarding.invalidWeight}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-main">
              {dict.onboarding.heightLabel}
            </span>
            <div className="inline-flex rounded-xl border border-border-subtle bg-muted-surface p-0.5">
              {(["cm", "ft_in"] as const).map((unit) => {
                const active = heightUnit === unit;
                return (
                  <button
                    key={unit}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSwitchUnit(unit)}
                    className={`min-h-[36px] min-w-[52px] rounded-lg px-2.5 py-1 text-[13px] font-medium transition-colors ${
                      active
                        ? "bg-card text-accent-soft-text shadow-xs"
                        : "text-muted hover:text-main"
                    }`}
                  >
                    {unit === "cm" ? "cm" : "ft / in"}
                  </button>
                );
              })}
            </div>
          </div>

          {heightUnit === "cm" ? (
            <input
              id="prof-height-cm"
              aria-label={`${dict.onboarding.heightLabel} (cm)`}
              type="text"
              inputMode="decimal"
              value={heightCmInput}
              onChange={(e) => setHeightCmInput(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
            />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="prof-ft"
                  className="block text-[12px] text-muted"
                >
                  Feet (ft)
                </label>
                <input
                  id="prof-ft"
                  type="text"
                  inputMode="numeric"
                  value={feetInput}
                  onChange={(e) => setFeetInput(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="prof-in"
                  className="block text-[12px] text-muted"
                >
                  Inches (0–11)
                </label>
                <input
                  id="prof-in"
                  type="text"
                  inputMode="numeric"
                  value={inchesInput}
                  onChange={(e) => setInchesInput(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
                />
              </div>
            </div>
          )}

          {!inchesValid && (
            <p className="text-[12px] text-muted">
              {dict.onboarding.invalidInches}
            </p>
          )}
          {!heightValid && inchesValid && (
            <p className="text-[12px] text-muted">
              {dict.onboarding.invalidHeight}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted-surface p-3.5 sm:grid-cols-4">
          <div>
            <p className="text-[12px] font-medium text-muted">BMI</p>
            <p className="text-[17px] font-bold text-main">{targets.bmi}</p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-muted">BMR</p>
            <p className="text-[17px] font-bold text-main">{targets.bmr}</p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-muted">
              {dict.common.kcal}
            </p>
            <p className="text-[17px] font-bold text-accent-soft-text">
              ~{targets.dailyCalories}
            </p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-muted">
              {dict.common.protein}
            </p>
            <p className="text-[17px] font-bold text-accent-soft-text">
              ~{targets.dailyProteinG}g
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="submit"
            disabled={!isValid}
            className="tap-target rounded-xl bg-accent px-5 py-2.5 text-[14px] font-semibold text-accent-on transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {dict.common.save}
          </button>
          {savedNotice && (
            <p
              role="status"
              aria-live="polite"
              className="text-[13px] font-medium text-accent-soft-text"
            >
              {dict.profile.updatedToast}
            </p>
          )}
        </div>
      </form>
    </article>
  );
}
