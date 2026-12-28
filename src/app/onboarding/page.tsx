"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ThemeMotif } from "@/components/layout/ThemeMotif";
import { StepDietActivity } from "@/components/onboarding/StepDietActivity";
import { StepEquipment } from "@/components/onboarding/StepEquipment";
import {
  StepMetrics,
  type MetricsDraft,
  type MetricsValidationErrors,
} from "@/components/onboarding/StepMetrics";
import { StepTheme } from "@/components/onboarding/StepTheme";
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
import { en } from "@/core/i18n/en";
import { hi } from "@/core/i18n/hi";
import type {
  AvatarId,
  DietType,
  EquipmentId,
  HeightUnit,
  Language,
  Profile,
  SportTheme,
} from "@/core/types/models";
import { saveProfile } from "@/lib/db";

type StepNumber = 1 | 2 | 3 | 4;

const STEP_LABELS: Record<Language, readonly [string, string, string, string]> = {
  en: ["Metrics", "Food & Days", "Gear", "Vibe"],
  hi: ["नंबर", "खाना-दिन", "सामान", "मूड"],
};

function parseStrictNumber(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return Number.NaN;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<StepNumber>(1);
  const [lang, setLang] = useState<Language>("en");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [metrics, setMetrics] = useState<MetricsDraft>({
    name: "",
    sex: "male",
    ageInput: "28",
    weightInput: "68",
    heightUnit: "cm",
    heightCmInput: "170",
    heightFeetInput: "5",
    heightInchesInput: "7",
  });
  const [diet, setDiet] = useState<DietType>("veg");
  const [weeklyDays, setWeeklyDays] = useState<number>(2);
  const [equipmentIds, setEquipmentIds] = useState<readonly EquipmentId[]>([
    "floor_only",
  ]);
  const [sportTheme, setSportTheme] = useState<SportTheme>("default");
  const [avatarId, setAvatarId] = useState<AvatarId>("chai");

  const didSaveRef = useRef(false);
  const initialThemeRef = useRef<string>("default");

  useEffect(() => {
    initialThemeRef.current =
      document.documentElement.getAttribute("data-theme") ?? "default";
    return () => {
      // Revert live theme preview if the user leaves onboarding without saving.
      if (!didSaveRef.current) {
        document.documentElement.setAttribute(
          "data-theme",
          initialThemeRef.current
        );
      }
    };
  }, []);

  // Update DOM language immediately as the user toggles EN / हिं in onboarding.
  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
  }, [lang]);

  const dict = lang === "hi" ? hi : en;

  const parsedAge = parseStrictNumber(metrics.ageInput);
  const parsedWeight = parseStrictNumber(metrics.weightInput);
  const parsedFeet = parseStrictNumber(metrics.heightFeetInput);
  const parsedInches = parseStrictNumber(metrics.heightInchesInput);
  const parsedHeightCm =
    metrics.heightUnit === "cm"
      ? parseStrictNumber(metrics.heightCmInput)
      : Number.isFinite(parsedFeet) &&
          Number.isFinite(parsedInches) &&
          parsedInches >= 0 &&
          parsedInches <= 11
        ? (parsedFeet * 12 + parsedInches) * 2.54
        : Number.NaN;

  const validationErrors: MetricsValidationErrors = useMemo(() => {
    const ageValid =
      Number.isInteger(parsedAge) &&
      parsedAge >= AGE_MIN &&
      parsedAge <= AGE_MAX;
    const weightValid =
      Number.isFinite(parsedWeight) &&
      parsedWeight >= WEIGHT_MIN_KG &&
      parsedWeight <= WEIGHT_MAX_KG;
    const inchesValid =
      metrics.heightUnit === "cm" ||
      (Number.isFinite(parsedInches) &&
        parsedInches >= 0 &&
        parsedInches <= 11);
    const heightValid =
      Number.isFinite(parsedHeightCm) &&
      parsedHeightCm >= HEIGHT_MIN_CM &&
      parsedHeightCm <= HEIGHT_MAX_CM;

    return {
      age: ageValid ? null : dict.onboarding.invalidAge,
      weight: weightValid ? null : dict.onboarding.invalidWeight,
      inches: inchesValid ? null : dict.onboarding.invalidInches,
      height: heightValid ? null : dict.onboarding.invalidHeight,
    };
  }, [
    parsedAge,
    parsedWeight,
    parsedInches,
    parsedHeightCm,
    metrics.heightUnit,
    dict,
  ]);

  const isStep1Valid =
    !validationErrors.age &&
    !validationErrors.weight &&
    !validationErrors.inches &&
    !validationErrors.height;

  const canonicalHeightCm = useMemo(() => {
    if (metrics.heightUnit === "ft_in" && Number.isFinite(parsedFeet)) {
      const safeIn =
        Number.isFinite(parsedInches) && parsedInches >= 0 && parsedInches <= 11
          ? parsedInches
          : 0;
      return feetInchesToCm(parsedFeet, safeIn);
    }
    if (Number.isFinite(parsedHeightCm)) {
      return Math.round(parsedHeightCm * 10) / 10;
    }
    return 170;
  }, [metrics.heightUnit, parsedFeet, parsedInches, parsedHeightCm]);

  const targets = useMemo(
    () =>
      calculateHealthTargets({
        heightCm: canonicalHeightCm,
        weightKg: Number.isFinite(parsedWeight) ? parsedWeight : 68,
        age: Number.isFinite(parsedAge) ? parsedAge : 28,
        sex: metrics.sex,
        weeklyDays,
      }),
    [canonicalHeightCm, parsedWeight, parsedAge, metrics.sex, weeklyDays]
  );

  const handleMetricsChange = (patch: Partial<MetricsDraft>): void => {
    setMetrics((prev) => ({ ...prev, ...patch }));
    setSaveError(null);
  };

  const handleSwitchHeightUnit = (nextUnit: HeightUnit): void => {
    if (nextUnit === metrics.heightUnit) return;
    if (nextUnit === "ft_in") {
      const converted = cmToFeetInches(
        Number.isFinite(parsedHeightCm) ? parsedHeightCm : 170
      );
      setMetrics((prev) => ({
        ...prev,
        heightUnit: "ft_in",
        heightFeetInput: String(converted.feet),
        heightInchesInput: String(converted.inches),
      }));
    } else {
      setMetrics((prev) => ({
        ...prev,
        heightUnit: "cm",
        heightCmInput: String(canonicalHeightCm),
      }));
    }
  };

  const handleToggleEquipment = (eqId: EquipmentId): void => {
    setEquipmentIds((prev) =>
      prev.includes(eqId) ? prev.filter((item) => item !== eqId) : [...prev, eqId]
    );
  };

  const handleSelectTheme = (theme: SportTheme): void => {
    setSportTheme(theme);
    document.documentElement.setAttribute("data-theme", theme);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (step === 1) {
      if (!isStep1Valid) return;
      setStep(2);
      return;
    }
    if (step === 2) {
      setStep(3);
      return;
    }
    if (step === 3) {
      setStep(4);
      return;
    }

    if (saving) return;
    setSaving(true);
    setSaveError(null);
    try {
      const profile: Profile = {
        id: "user",
        name: metrics.name.trim(),
        avatarId,
        heightCm: canonicalHeightCm,
        weightKg: Math.round(parsedWeight * 10) / 10,
        age: Math.round(parsedAge),
        sex: metrics.sex,
        diet,
        weeklyDays,
        equipmentIds,
        sportTheme,
        lang,
        isSickMode: false,
        updatedAt: Date.now(),
      };
      await saveProfile(profile);
      didSaveRef.current = true;
      router.replace("/");
    } catch {
      setSaveError(dict.errors.storageUnavailableBody);
      setSaving(false);
    }
  };

  const stepLabels = STEP_LABELS[lang];

  return (
    <section className="space-y-4">
      <header className="overflow-hidden rounded-2xl border border-border-subtle bg-card">
        <ThemeMotif />
        <div className="space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex rounded-full bg-accent-soft px-3 py-1 text-[13px] font-medium leading-[1.4] text-accent-soft-text">
              {dict.onboarding.badge}
            </span>

            <div
              role="group"
              aria-label="Language"
              className="inline-flex rounded-xl border border-border-subtle bg-muted-surface p-0.5"
            >
              {(["en", "hi"] as const).map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setLang(code)}
                    className={`min-h-[38px] min-w-[46px] rounded-lg px-2.5 py-1 text-[13px] font-semibold leading-[1.4] transition-colors ${
                      active
                        ? "bg-card text-accent-soft-text shadow-xs"
                        : "text-muted hover:text-main"
                    }`}
                  >
                    {code === "en" ? "EN" : "हिं"}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h1 className="text-[20px] font-bold leading-[1.4] text-main">
              {dict.onboarding.title}
            </h1>
            <p className="mt-0.5 text-[14px] font-medium leading-[1.5] text-muted">
              {dict.app.name} — {dict.app.tagline}
            </p>
          </div>

          <ol className="grid grid-cols-4 gap-1.5 pt-1" aria-label="Setup steps">
            {([1, 2, 3, 4] as const).map((num) => {
              const isCurrent = step === num;
              const isDone = step > num;
              return (
                <li
                  key={num}
                  aria-current={isCurrent ? "step" : undefined}
                  className="min-w-0 space-y-1 text-center"
                >
                  <div
                    aria-hidden="true"
                    className={`h-1.5 w-full rounded-full transition-colors ${
                      isCurrent || isDone ? "bg-accent" : "bg-progress-track"
                    }`}
                  />
                  <span
                    className={`block text-[11px] leading-[1.35] ${
                      isCurrent
                        ? "font-semibold text-accent-soft-text"
                        : isDone
                          ? "font-medium text-main"
                          : "font-medium text-muted"
                    }`}
                  >
                    {num}. {stepLabels[num - 1]}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </header>

      <form
        onSubmit={(e) => {
          void handleSubmit(e);
        }}
        noValidate
        className="space-y-5 rounded-2xl border border-border-subtle bg-card p-4"
      >
        {step === 1 && (
          <StepMetrics
            dict={dict}
            draft={metrics}
            errors={validationErrors}
            onChange={handleMetricsChange}
            onSwitchHeightUnit={handleSwitchHeightUnit}
          />
        )}

        {step === 2 && (
          <StepDietActivity
            dict={dict}
            lang={lang}
            diet={diet}
            weeklyDays={weeklyDays}
            targets={targets}
            onChangeDiet={setDiet}
            onChangeWeeklyDays={setWeeklyDays}
          />
        )}

        {step === 3 && (
          <StepEquipment
            dict={dict}
            lang={lang}
            selected={equipmentIds}
            onToggle={handleToggleEquipment}
          />
        )}

        {step === 4 && (
          <StepTheme
            dict={dict}
            lang={lang}
            sportTheme={sportTheme}
            avatarId={avatarId}
            displayName={metrics.name}
            onSelectTheme={handleSelectTheme}
            onSelectAvatar={setAvatarId}
          />
        )}

        {saveError && (
          <p
            role="status"
            className="rounded-xl border border-border-subtle bg-muted-surface px-3.5 py-2.5 text-[14px] leading-[1.5] text-main"
          >
            {saveError}
          </p>
        )}

        <div className="motif-divider flex flex-wrap items-center justify-between gap-2.5 pt-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev - 1) as StepNumber)}
              className="tap-target rounded-xl border border-border-subtle bg-surface px-4 py-2.5 text-[15px] font-medium text-main transition-colors hover:bg-muted-surface"
            >
              {dict.common.back}
            </button>
          ) : (
            <span className="text-[13px] text-muted">{step} / 4</span>
          )}

          <button
            type="submit"
            disabled={(step === 1 && !isStep1Valid) || saving}
            className="tap-target inline-flex min-w-[136px] flex-1 items-center justify-center rounded-xl bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-on transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {step < 4 ? dict.common.next : dict.common.finish}
          </button>
        </div>
      </form>
    </section>
  );
}
