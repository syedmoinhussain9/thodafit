"use client";

import type { Dictionary } from "@/core/i18n/en";
import type { HeightUnit, Sex } from "@/core/types/models";
import {
  AGE_MAX,
  AGE_MIN,
  HEIGHT_MAX_CM,
  HEIGHT_MIN_CM,
  WEIGHT_MAX_KG,
  WEIGHT_MIN_KG,
} from "@/core/engines/bmiBmr";

export interface MetricsDraft {
  readonly name: string;
  readonly sex: Sex;
  readonly ageInput: string;
  readonly weightInput: string;
  readonly heightUnit: HeightUnit;
  readonly heightCmInput: string;
  readonly heightFeetInput: string;
  readonly heightInchesInput: string;
}

export interface MetricsValidationErrors {
  readonly age: string | null;
  readonly weight: string | null;
  readonly height: string | null;
  readonly inches: string | null;
}

interface StepMetricsProps {
  readonly dict: Dictionary;
  readonly draft: MetricsDraft;
  readonly errors: MetricsValidationErrors;
  readonly onChange: (patch: Partial<MetricsDraft>) => void;
  readonly onSwitchHeightUnit: (unit: HeightUnit) => void;
}

export function StepMetrics({
  dict,
  draft,
  errors,
  onChange,
  onSwitchHeightUnit,
}: StepMetricsProps) {
  return (
    <div className="space-y-5">
      <p className="rounded-xl border border-border-subtle bg-accent-soft px-3.5 py-2.5 text-[14px] font-medium leading-[1.5] text-accent-soft-text">
        {dict.onboarding.disclaimer}
      </p>

      <div className="space-y-1.5">
        <label
          htmlFor="ob-name"
          className="block text-[14px] font-medium text-main"
        >
          {dict.onboarding.nameLabel}
        </label>
        <input
          id="ob-name"
          name="name"
          type="text"
          maxLength={32}
          autoComplete="given-name"
          enterKeyHint="next"
          placeholder={dict.onboarding.namePlaceholder}
          value={draft.name}
          onChange={(e) => onChange({ name: e.target.value })}
          className="min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-[16px] text-main placeholder:text-muted/70 focus:border-accent focus:outline-none"
        />
      </div>

      <fieldset className="space-y-2">
        <legend className="text-[14px] font-medium text-main">
          {dict.onboarding.sexLabel}
        </legend>
        <div className="grid grid-cols-2 gap-2.5">
          {(["male", "female"] as const).map((sexOption) => {
            const active = draft.sex === sexOption;
            return (
              <button
                key={sexOption}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ sex: sexOption })}
                className={`tap-target rounded-xl border px-3 py-2.5 text-[15px] font-medium transition-colors ${
                  active
                    ? "border-accent bg-accent-soft text-accent-soft-text"
                    : "border-border-subtle bg-surface text-main hover:bg-muted-surface"
                }`}
              >
                {sexOption === "male"
                  ? dict.onboarding.male
                  : dict.onboarding.female}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <div className="min-w-0 space-y-1.5">
          <label
            htmlFor="ob-age"
            className="block text-[14px] font-medium text-main"
          >
            {dict.onboarding.ageLabel}
          </label>
          <input
            id="ob-age"
            name="age"
            type="text"
            inputMode="numeric"
            enterKeyHint="next"
            placeholder={`${AGE_MIN}–${AGE_MAX}`}
            aria-invalid={errors.age ? true : undefined}
            aria-describedby={errors.age ? "ob-age-err" : undefined}
            value={draft.ageInput}
            onChange={(e) => onChange({ ageInput: e.target.value })}
            className="min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-[16px] text-main placeholder:text-muted/70 focus:border-accent focus:outline-none"
          />
          {errors.age && (
            <p
              id="ob-age-err"
              role="status"
              className="text-[13px] leading-[1.45] text-muted"
            >
              {errors.age}
            </p>
          )}
        </div>

        <div className="min-w-0 space-y-1.5">
          <label
            htmlFor="ob-weight"
            className="block text-[14px] font-medium text-main"
          >
            {dict.onboarding.weightLabel}
          </label>
          <input
            id="ob-weight"
            name="weight"
            type="text"
            inputMode="decimal"
            enterKeyHint="next"
            placeholder={`${WEIGHT_MIN_KG}–${WEIGHT_MAX_KG}`}
            aria-invalid={errors.weight ? true : undefined}
            aria-describedby={errors.weight ? "ob-weight-err" : undefined}
            value={draft.weightInput}
            onChange={(e) => onChange({ weightInput: e.target.value })}
            className="min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-[16px] text-main placeholder:text-muted/70 focus:border-accent focus:outline-none"
          />
          {errors.weight && (
            <p
              id="ob-weight-err"
              role="status"
              className="text-[13px] leading-[1.45] text-muted"
            >
              {errors.weight}
            </p>
          )}
        </div>
      </div>

      <fieldset className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <legend className="text-[14px] font-medium text-main">
            {dict.onboarding.heightLabel}
          </legend>
          <div className="inline-flex rounded-xl border border-border-subtle bg-muted-surface p-0.5">
            {(["cm", "ft_in"] as const).map((unit) => {
              const active = draft.heightUnit === unit;
              return (
                <button
                  key={unit}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSwitchHeightUnit(unit)}
                  className={`min-h-[38px] min-w-[54px] rounded-lg px-3 py-1 text-[13px] font-medium transition-colors ${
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

        {draft.heightUnit === "cm" ? (
          <div className="space-y-1.5">
            <label htmlFor="ob-height-cm" className="sr-only">
              {dict.onboarding.heightLabel} (cm)
            </label>
            <input
              id="ob-height-cm"
              name="heightCm"
              type="text"
              inputMode="decimal"
              enterKeyHint="done"
              placeholder={`${HEIGHT_MIN_CM}–${HEIGHT_MAX_CM} cm`}
              aria-invalid={errors.height ? true : undefined}
              aria-describedby={errors.height ? "ob-height-err" : undefined}
              value={draft.heightCmInput}
              onChange={(e) => onChange({ heightCmInput: e.target.value })}
              className="min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-[16px] text-main placeholder:text-muted/70 focus:border-accent focus:outline-none"
            />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0 space-y-1">
              <label
                htmlFor="ob-height-ft"
                className="block text-[13px] font-medium text-muted"
              >
                Feet (ft)
              </label>
              <input
                id="ob-height-ft"
                name="heightFeet"
                type="text"
                inputMode="numeric"
                enterKeyHint="next"
                placeholder="5"
                aria-invalid={errors.height ? true : undefined}
                value={draft.heightFeetInput}
                onChange={(e) => onChange({ heightFeetInput: e.target.value })}
                className="min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-[16px] text-main placeholder:text-muted/70 focus:border-accent focus:outline-none"
              />
            </div>
            <div className="min-w-0 space-y-1">
              <label
                htmlFor="ob-height-in"
                className="block text-[13px] font-medium text-muted"
              >
                Inches (0–11)
              </label>
              <input
                id="ob-height-in"
                name="heightInches"
                type="text"
                inputMode="numeric"
                enterKeyHint="done"
                placeholder="8"
                aria-invalid={errors.inches || errors.height ? true : undefined}
                aria-describedby={errors.inches ? "ob-inches-err" : undefined}
                value={draft.heightInchesInput}
                onChange={(e) => onChange({ heightInchesInput: e.target.value })}
                className="min-h-12 w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-[16px] text-main placeholder:text-muted/70 focus:border-accent focus:outline-none"
              />
            </div>
          </div>
        )}

        {errors.inches && (
          <p
            id="ob-inches-err"
            role="status"
            className="text-[13px] leading-[1.45] text-muted"
          >
            {errors.inches}
          </p>
        )}
        {errors.height && !errors.inches && (
          <p
            id="ob-height-err"
            role="status"
            className="text-[13px] leading-[1.45] text-muted"
          >
            {errors.height}
          </p>
        )}
      </fieldset>
    </div>
  );
}
