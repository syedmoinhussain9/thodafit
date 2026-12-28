"use client";

import { useMemo, useState } from "react";
import { NaturalSwapCard } from "@/components/today/NaturalSwapCard";
import {
  resolveFoodEntryDisplay,
  resolveText,
} from "@/core/engines/catalogMerger";
import type { NaturalSwapResult } from "@/core/engines/naturalSwap";
import type { Dictionary } from "@/core/i18n/en";
import type {
  CustomFood,
  DietType,
  FoodEntry,
  Language,
  Layer1Food,
  MergedFood,
} from "@/core/types/models";

type FoodFilter = "popular" | "veg" | "sweets" | "all";

const POPULAR_FOOD_IDS: ReadonlySet<string> = new Set([
  "food_roti",
  "food_dal_katori",
  "food_steamed_rice",
  "food_sabzi",
  "food_chai",
  "food_boiled_egg",
  "food_paneer",
  "food_dahi",
  "food_poha",
  "food_banana",
  "food_sweet_gujiya",
  "food_supp_whey",
]);

interface EatCardProps {
  readonly mergedFoods: readonly MergedFood[];
  readonly allLayer1Foods: readonly Layer1Food[];
  readonly customFoods: readonly CustomFood[];
  readonly foodEntries: readonly FoodEntry[];
  readonly targetCalories: number;
  readonly targetProteinG: number;
  readonly diet: DietType;
  readonly swapResult: NaturalSwapResult | null;
  readonly dict: Dictionary;
  readonly lang: Language;
  readonly onLogFood: (food: MergedFood) => void;
  readonly onDeleteEntry: (entryId: string) => void;
}

export function EatCard({
  mergedFoods,
  allLayer1Foods,
  customFoods,
  foodEntries,
  targetCalories,
  targetProteinG,
  diet,
  swapResult,
  dict,
  lang,
  onLogFood,
  onDeleteEntry,
}: EatCardProps) {
  const [filter, setFilter] = useState<FoodFilter>("popular");
  const [search, setSearch] = useState("");

  const resolvedEntries = useMemo(
    () =>
      foodEntries.map((entry) =>
        resolveFoodEntryDisplay({
          entry,
          lang,
          allLayer1Foods,
          customFoods,
          removedLabel: dict.common.removedItem,
        })
      ),
    [foodEntries, lang, allLayer1Foods, customFoods, dict.common.removedItem]
  );

  const totalCalories = resolvedEntries.reduce(
    (sum, item) => sum + item.totalCalories,
    0
  );
  const totalProtein =
    Math.round(resolvedEntries.reduce((sum, item) => sum + item.totalProteinG, 0) * 10) /
    10;

  const calRatio = targetCalories > 0 ? totalCalories / targetCalories : 0;
  const calWidth = `${Math.min(100, Math.round(calRatio * 100))}%`;
  const calOver = totalCalories > targetCalories;

  const protRatio = targetProteinG > 0 ? totalProtein / targetProteinG : 0;
  const protWidth = `${Math.min(100, Math.round(protRatio * 100))}%`;

  const visibleFoods = useMemo(() => {
    const query = search.trim().toLowerCase();
    const base = mergedFoods.filter((food) => {
      if (query.length > 0) {
        const labelEn = resolveText(food.name, "en").toLowerCase();
        const labelHi = resolveText(food.name, "hi").toLowerCase();
        return labelEn.includes(query) || labelHi.includes(query);
      }
      if (filter === "popular") {
        return food.source === "layer2" || POPULAR_FOOD_IDS.has(food.id);
      }
      if (filter === "veg") {
        return food.diet === "veg" && !food.isSweet;
      }
      if (filter === "sweets") {
        return food.isSweet;
      }
      return true;
    });
    return base;
  }, [mergedFoods, filter, search]);

  const filterLabels: Record<FoodFilter, string> = {
    popular: lang === "hi" ? "रोज़ का" : "Popular",
    veg: dict.onboarding.veg,
    sweets: lang === "hi" ? "मीठा" : "Sweets",
    all: lang === "hi" ? "सब" : "All",
  };

  return (
    <article className="space-y-4 rounded-2xl border border-border-subtle bg-card p-4">
      <div className="space-y-1">
        <h2 className="text-[16px] font-semibold leading-[1.45] text-main">
          {dict.today.eatTitle}
        </h2>
        <p className="text-[13px] text-muted">{dict.today.roughBaselineNote}</p>
      </div>

      {/* Calm non-alarming macro bars — zero red warning states */}
      <div className="space-y-3 rounded-xl bg-muted-surface p-3.5">
        <div className="space-y-1">
          <div className="flex flex-wrap justify-between gap-2 text-[13px]">
            <span className="font-medium text-main">{dict.common.kcal}</span>
            <span className="font-semibold text-main">
              {totalCalories} / ~{targetCalories}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-progress-track">
            <div
              className={`h-full rounded-full transition-all ${
                calOver ? "bg-progress-over" : "bg-progress-fill"
              }`}
              style={{ width: calWidth }}
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex flex-wrap justify-between gap-2 text-[13px]">
            <span className="font-medium text-main">{dict.common.protein}</span>
            <span className="font-semibold text-main">
              {totalProtein}g / ~{targetProteinG}g
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-progress-track">
            <div
              className="h-full rounded-full bg-progress-fill transition-all"
              style={{ width: protWidth }}
            />
          </div>
        </div>
      </div>

      {swapResult && (
        <NaturalSwapCard
          swapResult={swapResult}
          diet={diet}
          dict={dict}
          lang={lang}
        />
      )}

      {/* Compact chip filter + quick search for 45+ desi foods */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Food filters">
          {(["popular", "veg", "sweets", "all"] as const).map((key) => {
            const active = search.trim().length === 0 && filter === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSearch("");
                  setFilter(key);
                }}
                className={`min-h-[38px] rounded-full border px-3 py-1 text-[13px] font-medium leading-[1.4] transition-colors ${
                  active
                    ? "border-accent bg-accent-soft text-accent-soft-text"
                    : "border-border-subtle bg-surface text-muted hover:text-main"
                }`}
              >
                {filterLabels[key]}
              </button>
            );
          })}
        </div>

        <label htmlFor="today-food-search" className="sr-only">
          Search foods
        </label>
        <input
          id="today-food-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={
            lang === "hi"
              ? "खाना खोजो (रोटी, अंडा, चाय...)"
              : "Search food (roti, egg, chai...)"
          }
          className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-[16px] text-main placeholder:text-muted/70 focus:border-accent focus:outline-none"
        />

        <div className="flex max-h-52 flex-wrap gap-2 overflow-y-auto py-0.5 pr-1">
          {visibleFoods.map((food) => (
            <button
              key={food.id}
              type="button"
              onClick={() => onLogFood(food)}
              className="tap-target inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3 py-2 text-left text-[13px] font-medium leading-[1.4] text-main transition-colors hover:border-accent hover:bg-accent-soft hover:text-accent-soft-text"
            >
              <span>+</span>
              <span>{resolveText(food.name, lang)}</span>
            </button>
          ))}
          {visibleFoods.length === 0 && (
            <p className="text-[13px] text-muted">
              {lang === "hi" ? "कुछ नहीं मिला।" : "No matching food found."}
            </p>
          )}
        </div>
      </div>

      {/* Today's logged food list */}
      <div className="motif-divider space-y-2 pt-3">
        {resolvedEntries.length === 0 ? (
          <p className="text-[13px] leading-[1.5] text-muted">
            {dict.today.eatEmpty}
          </p>
        ) : (
          <ul className="space-y-1.5">
            {resolvedEntries.map((item) => (
              <li
                key={item.entryId}
                className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-3 py-1.5"
              >
                <div className="min-w-0">
                  <p className="text-[14px] font-medium leading-[1.4] text-main">
                    {item.name}
                    {item.isSweet && (
                      <span className="ml-1.5 rounded-md bg-accent-soft px-1.5 py-0.5 text-[11px] font-semibold text-accent-soft-text">
                        {lang === "hi" ? "मीठा" : "Sweet"}
                      </span>
                    )}
                  </p>
                  <p className="text-[12px] text-muted">
                    {item.totalCalories} {dict.common.kcal} · {item.totalProteinG}g{" "}
                    {dict.common.protein}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`${dict.common.delete} ${item.name}`}
                  onClick={() => onDeleteEntry(item.entryId)}
                  className="tap-target inline-flex shrink-0 items-center justify-center rounded-lg px-2.5 text-[13px] font-medium text-muted transition-colors hover:bg-muted-surface hover:text-main"
                >
                  {dict.common.delete}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
