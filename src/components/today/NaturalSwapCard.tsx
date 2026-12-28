"use client";

import type { NaturalSwapResult } from "@/core/engines/naturalSwap";
import type { Dictionary } from "@/core/i18n/en";
import type { DietType, Language } from "@/core/types/models";

interface NaturalSwapCardProps {
  readonly swapResult: NaturalSwapResult;
  readonly diet: DietType;
  readonly dict: Dictionary;
  readonly lang: Language;
}

export function NaturalSwapCard({
  swapResult,
  diet,
  dict,
  lang,
}: NaturalSwapCardProps) {
  return (
    <section
      aria-label={dict.today.naturalSwapTitle}
      className="space-y-2.5 rounded-xl border border-border-subtle bg-accent-soft p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[14px] font-semibold leading-[1.4] text-accent-soft-text">
          {dict.today.naturalSwapTitle} (~{swapResult.targetProteinG}g)
        </h3>
        <span className="rounded-full bg-card px-2.5 py-0.5 text-[11px] font-semibold text-accent-soft-text">
          {diet === "veg" ? dict.onboarding.veg : dict.onboarding.nonVeg}
        </span>
      </div>
      <p className="text-[13px] leading-[1.45] text-accent-soft-text/90">
        {dict.today.naturalSwapSubtitle}
      </p>
      <ul className="space-y-1.5">
        {swapResult.options.map((opt) => (
          <li
            key={opt.foodId}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle bg-card px-3 py-2 text-[13px]"
          >
            <span className="min-w-0 font-semibold text-main">
              {opt.name[lang]}
              <span className="ml-1.5 font-normal text-muted">
                × {opt.recommendedQty} ({opt.unit[lang]})
              </span>
            </span>
            <span className="shrink-0 font-medium text-accent-soft-text">
              ~{opt.providedProteinG}g · {opt.providedCalories} {dict.common.kcal}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
