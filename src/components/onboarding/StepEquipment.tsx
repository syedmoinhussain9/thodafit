"use client";

import type { Dictionary } from "@/core/i18n/en";
import {
  VALID_EQUIPMENT_IDS,
  type EquipmentId,
  type Language,
} from "@/core/types/models";

interface StepEquipmentProps {
  readonly dict: Dictionary;
  readonly lang: Language;
  readonly selected: readonly EquipmentId[];
  readonly onToggle: (id: EquipmentId) => void;
}

export function StepEquipment({
  dict,
  lang,
  selected,
  onToggle,
}: StepEquipmentProps) {
  return (
    <div className="space-y-4">
      <p className="text-[14px] font-medium text-main">
        {dict.onboarding.equipmentLabel}
      </p>

      <div className="grid grid-cols-2 gap-2.5">
        {VALID_EQUIPMENT_IDS.map((eqId) => {
          const active = selected.includes(eqId);
          return (
            <button
              key={eqId}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(eqId)}
              className={`tap-target flex flex-col items-start justify-center gap-1 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                active
                  ? "border-accent bg-accent-soft text-accent-soft-text"
                  : "border-border-subtle bg-surface text-main hover:bg-muted-surface"
              }`}
            >
              <span className="flex w-full items-center justify-between gap-2 text-[14px] font-semibold leading-[1.4]">
                <span className="min-w-0">{dict.equipment[eqId]}</span>
                <span aria-hidden="true" className="shrink-0 text-[13px]">
                  {active ? "✓" : "+"}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <p className="rounded-xl border border-border-subtle bg-muted-surface px-3.5 py-2.5 text-[13px] leading-[1.5] text-muted">
        {lang === "hi"
          ? "कुछ भी सिलेक्ट न करो तो भी कोई दिक्कत नहीं — हम अपने आप फ़र्श और दीवार वाली कसरत दे देंगे। वेट प्लेट या बैंड चुनने पर रोज़ 1 देसी अखाड़ा ड्रिल भी आएगी।"
          : "Selecting nothing is totally fine — we automatically fall back to floor and wall exercises. Choosing Weight Plate or Resistance Band rotates in 1 desi akhada drill daily."}
      </p>
    </div>
  );
}
