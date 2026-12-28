"use client";

import type { Dictionary } from "@/core/i18n/en";
import {
  VALID_EQUIPMENT_IDS,
  VALID_SPORT_THEMES,
  type DietType,
  type EquipmentId,
  type Language,
  type Profile,
  type SportTheme,
} from "@/core/types/models";

interface PreferencesEditorCardProps {
  readonly profile: Profile;
  readonly dict: Dictionary;
  readonly lang: Language;
  readonly onUpdateDiet: (diet: DietType) => void;
  readonly onUpdateWeeklyDays: (days: number) => void;
  readonly onToggleEquipment: (id: EquipmentId) => void;
  readonly onUpdateTheme: (theme: SportTheme) => void;
}

const THEME_SWATCHES: Record<SportTheme, string> = {
  default: "#3E7C59",
  army: "#4B5D3B",
  badminton: "#1F7A5A",
  cricket: "#2E6F40",
  athletics: "#B85A3A",
};

const BRACKET_LABELS = [
  { label: "0–1", days: [0, 1] },
  { label: "2–3", days: [2, 3] },
  { label: "4–5", days: [4, 5] },
  { label: "6–7", days: [6, 7] },
] as const;

export function PreferencesEditorCard({
  profile,
  dict,
  lang,
  onUpdateDiet,
  onUpdateWeeklyDays,
  onToggleEquipment,
  onUpdateTheme,
}: PreferencesEditorCardProps) {
  return (
    <article className="space-y-5 rounded-2xl border border-border-subtle bg-card p-4">
      <h2 className="text-[16px] font-semibold leading-[1.45] text-main">
        {dict.profile.preferencesTitle}
      </h2>

      <fieldset className="space-y-2">
        <legend className="text-[13px] font-medium text-main">
          {dict.onboarding.dietLabel}
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {(["veg", "non_veg"] as const).map((opt) => {
            const active = profile.diet === opt;
            return (
              <button
                key={opt}
                type="button"
                aria-pressed={active}
                onClick={() => onUpdateDiet(opt)}
                className={`tap-target rounded-xl border px-3 py-2 text-[14px] font-medium transition-colors ${
                  active
                    ? "border-accent bg-accent-soft text-accent-soft-text"
                    : "border-border-subtle bg-surface text-main hover:bg-muted-surface"
                }`}
              >
                {opt === "veg" ? dict.onboarding.veg : dict.onboarding.nonVeg}
              </button>
            );
          })}
        </div>
        <p className="text-[12px] text-muted">{dict.onboarding.vegNote}</p>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-[13px] font-medium text-main">
          {dict.onboarding.weeklyDaysLabel}
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {BRACKET_LABELS.map((bracket) => (
            <div
              key={bracket.label}
              className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-2.5 py-2"
            >
              <span className="text-[12px] font-medium text-muted">
                {bracket.label}d
              </span>
              <div className="flex gap-1">
                {bracket.days.map((day) => {
                  const active = profile.weeklyDays === day;
                  return (
                    <button
                      key={day}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdateWeeklyDays(day)}
                      className={`min-h-[40px] min-w-[38px] rounded-lg border text-[14px] font-semibold transition-colors ${
                        active
                          ? "border-accent bg-accent text-accent-on"
                          : "border-border-subtle bg-card text-main hover:bg-muted-surface"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-[13px] font-medium text-main">
          {dict.onboarding.equipmentLabel}
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {VALID_EQUIPMENT_IDS.map((eq) => {
            const active = profile.equipmentIds.includes(eq);
            return (
              <button
                key={eq}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleEquipment(eq)}
                className={`tap-target flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-[13px] font-medium transition-colors ${
                  active
                    ? "border-accent bg-accent-soft text-accent-soft-text"
                    : "border-border-subtle bg-surface text-main hover:bg-muted-surface"
                }`}
              >
                <span className="min-w-0">{dict.equipment[eq]}</span>
                <span aria-hidden="true">{active ? "✓" : "+"}</span>
              </button>
            );
          })}
        </div>
        {profile.equipmentIds.length === 0 && (
          <p className="text-[12px] text-muted">
            {lang === "hi"
              ? "कोई सामान नहीं चुना — अपने आप फ़र्श और दीवार वाली कसरत आएँगी।"
              : "No gear selected — falls back cleanly to floor and wall exercises."}
          </p>
        )}
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-[13px] font-medium text-main">
          {dict.onboarding.themeLabel}
        </legend>
        <div className="space-y-1.5">
          {VALID_SPORT_THEMES.map((theme) => {
            const active = profile.sportTheme === theme;
            return (
              <button
                key={theme}
                type="button"
                aria-pressed={active}
                onClick={() => onUpdateTheme(theme)}
                className={`tap-target flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  active
                    ? "border-accent bg-accent-soft text-accent-soft-text"
                    : "border-border-subtle bg-surface text-main hover:bg-muted-surface"
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 rounded-full border border-black/10"
                    style={{ backgroundColor: THEME_SWATCHES[theme] }}
                  />
                  <span className="text-[14px] font-medium">
                    {dict.themes[theme]}
                  </span>
                </span>
                <span aria-hidden="true" className="text-[13px] font-semibold">
                  {active ? "✓" : ""}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>
    </article>
  );
}
