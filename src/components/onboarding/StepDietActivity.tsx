"use client";

import type { HealthTargets } from "@/core/engines/bmiBmr";
import type { Dictionary } from "@/core/i18n/en";
import type { DietType, Language } from "@/core/types/models";

interface ActivityBracket {
  readonly label: string;
  readonly descEn: string;
  readonly descHi: string;
  readonly factorLabel: string;
  readonly days: readonly number[];
}

const ACTIVITY_BRACKETS: readonly ActivityBracket[] = [
  {
    label: "0–1",
    descEn: "Mostly desk / starting out",
    descHi: "ज़्यादातर डेस्क / अभी शुरुआत",
    factorLabel: "×1.2",
    days: [0, 1],
  },
  {
    label: "2–3",
    descEn: "Light regular movement",
    descHi: "हल्की-फुल्की नियमित कसरत",
    factorLabel: "×1.375",
    days: [2, 3],
  },
  {
    label: "4–5",
    descEn: "Moderately active week",
    descHi: "ठीक-ठाक एक्टिव हफ़्ता",
    factorLabel: "×1.55",
    days: [4, 5],
  },
  {
    label: "6–7",
    descEn: "Daily sports / training",
    descHi: "रोज़ खेल या ट्रेनिंग",
    factorLabel: "×1.725",
    days: [6, 7],
  },
];

interface StepDietActivityProps {
  readonly dict: Dictionary;
  readonly lang: Language;
  readonly diet: DietType;
  readonly weeklyDays: number;
  readonly targets: HealthTargets;
  readonly onChangeDiet: (diet: DietType) => void;
  readonly onChangeWeeklyDays: (days: number) => void;
}

export function StepDietActivity({
  dict,
  lang,
  diet,
  weeklyDays,
  targets,
  onChangeDiet,
  onChangeWeeklyDays,
}: StepDietActivityProps) {
  return (
    <div className="space-y-5">
      <fieldset className="space-y-2">
        <legend className="text-[14px] font-medium text-main">
          {dict.onboarding.dietLabel}
        </legend>
        <div className="grid grid-cols-2 gap-2.5">
          {(["veg", "non_veg"] as const).map((option) => {
            const active = diet === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeDiet(option)}
                className={`tap-target rounded-xl border px-3 py-3 text-[15px] font-medium transition-colors ${
                  active
                    ? "border-accent bg-accent-soft text-accent-soft-text"
                    : "border-border-subtle bg-surface text-main hover:bg-muted-surface"
                }`}
              >
                {option === "veg" ? dict.onboarding.veg : dict.onboarding.nonVeg}
              </button>
            );
          })}
        </div>
        <p className="text-[13px] leading-[1.45] text-muted">
          {dict.onboarding.vegNote}
        </p>
      </fieldset>

      <fieldset className="space-y-2.5">
        <legend className="text-[14px] font-medium text-main">
          {dict.onboarding.weeklyDaysLabel}
        </legend>
        <div className="space-y-2">
          {ACTIVITY_BRACKETS.map((bracket) => {
            const isSelectedBracket = bracket.days.includes(weeklyDays);
            return (
              <div
                key={bracket.label}
                className={`rounded-xl border p-3 transition-colors ${
                  isSelectedBracket
                    ? "border-accent bg-accent-soft"
                    : "border-border-subtle bg-surface"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p
                      className={`text-[14px] font-semibold leading-[1.4] ${
                        isSelectedBracket ? "text-accent-soft-text" : "text-main"
                      }`}
                    >
                      {bracket.label}{" "}
                      {lang === "hi" ? "दिन / हफ़्ता" : "days / week"}{" "}
                      <span className="font-normal opacity-80">
                        ({bracket.factorLabel})
                      </span>
                    </p>
                    <p className="text-[13px] leading-[1.45] text-muted">
                      {lang === "hi" ? bracket.descHi : bracket.descEn}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    {bracket.days.map((day) => {
                      const activeDay = weeklyDays === day;
                      return (
                        <button
                          key={day}
                          type="button"
                          aria-pressed={activeDay}
                          onClick={() => onChangeWeeklyDays(day)}
                          className={`tap-target rounded-lg border px-3 text-[15px] font-semibold transition-colors ${
                            activeDay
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
              </div>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-2 rounded-2xl border border-border-subtle bg-muted-surface p-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <p className="text-[12px] font-medium text-muted">BMI</p>
            <p className="text-[18px] font-bold text-main">{targets.bmi}</p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-muted">BMR</p>
            <p className="text-[18px] font-bold text-main">{targets.bmr}</p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-muted">
              {dict.common.kcal}
            </p>
            <p className="text-[18px] font-bold text-accent-soft-text">
              ~{targets.dailyCalories}
            </p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-muted">
              {dict.common.protein}
            </p>
            <p className="text-[18px] font-bold text-accent-soft-text">
              ~{targets.dailyProteinG}g
            </p>
          </div>
        </div>
        <p className="text-[13px] leading-[1.45] text-muted">
          {dict.onboarding.maintenanceNote}{" "}
          <span className="font-medium text-main">
            ({weeklyDays >= 4 ? "1.2 g/kg" : "1.0 g/kg"})
          </span>
        </p>
      </div>
    </div>
  );
}
