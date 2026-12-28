"use client";

import { useState, type FormEvent } from "react";
import type { Dictionary } from "@/core/i18n/en";
import type {
  CustomFood,
  DefaultCatalogId,
  DietType,
  Language,
  Layer1Food,
} from "@/core/types/models";

export interface NewCustomFoodInput {
  readonly name: string;
  readonly unit: string;
  readonly calories: number;
  readonly protein: number;
  readonly diet: DietType;
  readonly isSweet: boolean;
  readonly isSupplement: boolean;
}

interface CustomFoodsSectionProps {
  readonly layer1Foods: readonly Layer1Food[];
  readonly customFoods: readonly CustomFood[];
  readonly hiddenDefaultIds: readonly DefaultCatalogId[];
  readonly defaultDiet: DietType;
  readonly dict: Dictionary;
  readonly lang: Language;
  readonly onAddFood: (input: NewCustomFoodInput) => void;
  readonly onDeleteFood: (id: string) => void;
  readonly onToggleHideDefault: (id: DefaultCatalogId) => void;
  readonly onRestoreDefaults: (ids: readonly DefaultCatalogId[]) => void;
}

export function CustomFoodsSection({
  layer1Foods,
  customFoods,
  hiddenDefaultIds,
  defaultDiet,
  dict,
  lang,
  onAddFood,
  onDeleteFood,
  onToggleHideDefault,
  onRestoreDefaults,
}: CustomFoodsSectionProps) {
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("");
  const [calories, setCalories] = useState("150");
  const [protein, setProtein] = useState("5");
  const [diet, setDiet] = useState<DietType>(defaultDiet);
  const [isSweet, setIsSweet] = useState(false);
  const [isSupplement, setIsSupplement] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDefaults, setShowDefaults] = useState(false);

  const hiddenFoodIds = layer1Foods
    .map((f) => f.id)
    .filter((id) => hiddenDefaultIds.includes(id));
  const allDefaultsHidden =
    layer1Foods.length > 0 && hiddenFoodIds.length === layer1Foods.length;

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length === 0) {
      setError(dict.myStuff.requiredField);
      return;
    }
    const calNum = Number(calories.trim());
    const protNum = Number(protein.trim());
    if (
      !Number.isFinite(calNum) ||
      calNum < 0 ||
      !Number.isFinite(protNum) ||
      protNum < 0
    ) {
      setError(dict.myStuff.invalidNumber);
      return;
    }
    setError(null);
    onAddFood({
      name: trimmedName,
      unit: unit.trim() || (lang === "hi" ? "1 सर्विंग" : "1 serving"),
      calories: Math.round(calNum),
      protein: Math.round(protNum * 10) / 10,
      diet,
      isSweet,
      isSupplement,
    });
    setName("");
    setUnit("");
    setIsSweet(false);
    setIsSupplement(false);
  };

  return (
    <section className="space-y-4 rounded-2xl border border-border-subtle bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[16px] font-semibold leading-[1.45] text-main">
          {dict.myStuff.foodsSection}
        </h2>
        <span className="text-[12px] font-medium text-muted">
          {customFoods.length} {lang === "hi" ? "कस्टम" : "custom"}
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="space-y-1">
            <label
              htmlFor="cf-name"
              className="block text-[13px] font-medium text-main"
            >
              {lang === "hi" ? "डिश का नाम" : "Dish name"}
            </label>
            <input
              id="cf-name"
              type="text"
              maxLength={48}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder={lang === "hi" ? "जैसे लिटी चोखा" : "e.g. Litti Chokha"}
              className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="cf-unit"
              className="block text-[13px] font-medium text-main"
            >
              {lang === "hi" ? "मात्रा (जैसे 1 प्लेट)" : "Unit (e.g. 1 bowl)"}
            </label>
            <input
              id="cf-unit"
              type="text"
              maxLength={28}
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder={lang === "hi" ? "1 कटोरी" : "1 serving"}
              className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label
              htmlFor="cf-cal"
              className="block text-[13px] font-medium text-main"
            >
              {dict.common.kcal}
            </label>
            <input
              id="cf-cal"
              type="text"
              inputMode="numeric"
              value={calories}
              onChange={(e) => {
                setCalories(e.target.value);
                if (error) setError(null);
              }}
              className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label
              htmlFor="cf-prot"
              className="block text-[13px] font-medium text-main"
            >
              {dict.common.protein} (g)
            </label>
            <input
              id="cf-prot"
              type="text"
              inputMode="decimal"
              value={protein}
              onChange={(e) => {
                setProtein(e.target.value);
                if (error) setError(null);
              }}
              className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["veg", "non_veg"] as const).map((opt) => {
            const active = diet === opt;
            return (
              <button
                key={opt}
                type="button"
                aria-pressed={active}
                onClick={() => setDiet(opt)}
                className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  active
                    ? "border-accent bg-accent-soft text-accent-soft-text"
                    : "border-border-subtle bg-surface text-muted"
                }`}
              >
                {opt === "veg" ? dict.onboarding.veg : dict.onboarding.nonVeg}
              </button>
            );
          })}

          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 text-[13px] font-medium text-main">
            <input
              type="checkbox"
              checked={isSweet}
              onChange={(e) => setIsSweet(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            {lang === "hi" ? "मीठा" : "Sweet"}
          </label>

          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 text-[13px] font-medium text-main">
            <input
              type="checkbox"
              checked={isSupplement}
              onChange={(e) => setIsSupplement(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            {lang === "hi" ? "सप्लीमेंट" : "Supplement"}
          </label>
        </div>

        {error && (
          <p role="status" className="text-[13px] text-muted">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="tap-target inline-flex w-full items-center justify-center rounded-xl bg-accent px-4 py-2.5 text-[14px] font-semibold text-accent-on transition-colors hover:bg-accent-hover"
        >
          + {dict.common.add}
        </button>
      </form>

      {customFoods.length === 0 ? (
        <p className="text-[13px] text-muted">{dict.myStuff.customEmpty}</p>
      ) : (
        <ul className="space-y-1.5">
          {customFoods.map((food) => (
            <li
              key={food.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-3 py-1.5"
            >
              <div className="min-w-0">
                <p className="text-[14px] font-medium text-main">{food.name}</p>
                <p className="text-[12px] text-muted">
                  {food.unit} · {food.calories} {dict.common.kcal} · {food.protein}g{" "}
                  {dict.common.protein}
                </p>
              </div>
              <button
                type="button"
                aria-label={`${dict.common.delete} ${food.name}`}
                onClick={() => onDeleteFood(food.id)}
                className="tap-target rounded-lg px-2.5 text-[13px] font-medium text-muted hover:bg-muted-surface hover:text-main"
              >
                {dict.common.delete}
              </button>
            </li>
          ))}
        </ul>
      )}

      {allDefaultsHidden && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted-surface px-3 py-2.5 text-[13px] text-main">
          <span>
            {lang === "hi"
              ? "सारे पहले से मौजूद खाने छुपे हुए हैं।"
              : "All built-in foods are hidden."}
          </span>
          <button
            type="button"
            onClick={() => onRestoreDefaults(hiddenFoodIds)}
            className="tap-target rounded-lg border border-border-subtle bg-card px-3 text-[13px] font-semibold text-accent-soft-text"
          >
            {lang === "hi" ? "वापस लाओ" : "Restore defaults"}
          </button>
        </div>
      )}

      <div className="motif-divider pt-3">
        <button
          type="button"
          aria-expanded={showDefaults}
          onClick={() => setShowDefaults((prev) => !prev)}
          className="tap-target flex w-full items-center justify-between rounded-xl px-2 text-[14px] font-semibold text-main hover:bg-muted-surface"
        >
          <span>
            {dict.myStuff.defaultsToggleLabel} ({layer1Foods.length})
            {hiddenFoodIds.length > 0 && (
              <span className="ml-1.5 text-[12px] font-normal text-muted">
                · {hiddenFoodIds.length} {dict.myStuff.hiddenLabel}
              </span>
            )}
          </span>
          <span aria-hidden="true">{showDefaults ? "−" : "+"}</span>
        </button>

        {showDefaults && (
          <div className="mt-2 max-h-60 space-y-1.5 overflow-y-auto pr-1">
            {hiddenFoodIds.length > 0 && (
              <button
                type="button"
                onClick={() => onRestoreDefaults(hiddenFoodIds)}
                className="min-h-[40px] w-full rounded-lg border border-border-subtle bg-accent-soft px-3 py-1.5 text-[13px] font-semibold text-accent-soft-text"
              >
                {lang === "hi"
                  ? "सारे छुपे खाने वापस दिखाओ"
                  : "Restore hidden defaults"}
              </button>
            )}
            {layer1Foods.map((food) => {
              const hidden = hiddenDefaultIds.includes(food.id);
              return (
                <div
                  key={food.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-3 py-1.5"
                >
                  <span
                    className={`min-w-0 text-[13px] ${
                      hidden ? "text-muted line-through" : "text-main"
                    }`}
                  >
                    {food.name[lang]}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleHideDefault(food.id)}
                    className={`tap-target shrink-0 rounded-lg border px-2.5 text-[12px] font-semibold ${
                      hidden
                        ? "border-accent bg-accent-soft text-accent-soft-text"
                        : "border-border-subtle bg-card text-muted"
                    }`}
                  >
                    {hidden ? dict.common.show : dict.common.hide}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
