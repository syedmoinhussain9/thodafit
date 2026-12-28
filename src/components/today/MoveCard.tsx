"use client";

import type { RefObject } from "react";
import { YogaCoolDownCard } from "@/components/today/YogaCoolDownCard";
import { resolveText } from "@/core/engines/catalogMerger";
import type { DailyRoutine } from "@/core/engines/chartGenerator";
import type { Dictionary } from "@/core/i18n/en";
import type { Language } from "@/core/types/models";

interface MoveCardProps {
  readonly routine: DailyRoutine;
  readonly completedIds: readonly string[];
  readonly isLowBattery: boolean;
  readonly dict: Dictionary;
  readonly lang: Language;
  readonly shadowButtonRef: RefObject<HTMLButtonElement | null>;
  readonly onToggleExercise: (exerciseId: string, activeIds: readonly string[]) => void;
  readonly onToggleLowBattery: () => void;
  readonly onOpenShadowBoxing: () => void;
}

export function MoveCard({
  routine,
  completedIds,
  isLowBattery,
  dict,
  lang,
  shadowButtonRef,
  onToggleExercise,
  onToggleLowBattery,
  onOpenShadowBoxing,
}: MoveCardProps) {
  const activeIds = routine.mainExercises.map((ex) => ex.id);
  const completedCount = activeIds.filter((id) => completedIds.includes(id)).length;
  const allDone = activeIds.length > 0 && completedCount === activeIds.length;

  return (
    <article className="space-y-4 rounded-2xl border border-border-subtle bg-card p-4">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[16px] font-semibold leading-[1.45] text-main">
            {dict.today.moveTitle}{" "}
            <span className="text-[13px] font-medium text-muted">
              ({completedCount}/{activeIds.length})
            </span>
          </h2>
          {routine.includesWrestlerDrill && !isLowBattery && (
            <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[12px] font-medium leading-[1.4] text-accent-soft-text">
              {dict.today.wrestlerBadge}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={isLowBattery}
            onClick={onToggleLowBattery}
            className={`tap-target rounded-xl border px-3 py-2 text-[13px] font-semibold leading-[1.4] transition-colors ${
              isLowBattery
                ? "border-accent bg-accent-soft text-accent-soft-text"
                : "border-border-subtle bg-surface text-main hover:bg-muted-surface"
            }`}
          >
            {isLowBattery ? dict.today.lowBatteryOn : dict.today.lowBatteryOff}
          </button>

          <button
            ref={shadowButtonRef}
            type="button"
            onClick={onOpenShadowBoxing}
            className="tap-target rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[13px] font-semibold leading-[1.4] text-main transition-colors hover:bg-accent-soft hover:text-accent-soft-text"
          >
            {dict.today.shadowBoxingBtn}
          </button>
        </div>
      </div>

      <ul className="space-y-2.5">
        {routine.mainExercises.map((exercise) => {
          const checked = completedIds.includes(exercise.id);
          const isWrestler = exercise.sportTags.includes("wrestler");
          return (
            <li key={exercise.id}>
              <label
                className={`flex min-h-[56px] cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                  checked
                    ? "border-accent/40 bg-accent-soft/60"
                    : "border-border-subtle bg-surface hover:bg-muted-surface"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleExercise(exercise.id, activeIds)}
                  className="mt-1 h-5 w-5 shrink-0 accent-accent"
                />
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-[15px] font-semibold leading-[1.4] ${
                        checked ? "text-accent-soft-text line-through" : "text-main"
                      }`}
                    >
                      {resolveText(exercise.name, lang)}
                    </span>
                    <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[12px] font-medium leading-[1.4] text-accent-soft-text">
                      {resolveText(exercise.repsOrDuration, lang)}
                    </span>
                  </span>
                  <span className="block text-[14px] leading-[1.5] text-muted">
                    {resolveText(exercise.description, lang)}
                  </span>
                  {isWrestler && !isLowBattery && (
                    <span className="inline-flex rounded-md bg-muted-surface px-2 py-0.5 text-[11px] font-semibold text-main">
                      {dict.today.wrestlerBadge}
                    </span>
                  )}
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      {allDone && (
        <YogaCoolDownCard poses={routine.coolDownPoses} dict={dict} lang={lang} />
      )}
    </article>
  );
}
