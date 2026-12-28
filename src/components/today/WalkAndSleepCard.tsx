"use client";

import { useState, type FormEvent } from "react";
import {
  SLEEP_MAX_HOURS_UI,
  SLEEP_MIN_HOURS_UI,
  WALK_MAX_MINUTES,
  WALK_MIN_MINUTES,
} from "@/core/engines/bmiBmr";
import type { Dictionary } from "@/core/i18n/en";
import {
  VALID_WALK_PACES,
  type Language,
  type WalkEntry,
  type WalkPace,
} from "@/core/types/models";

interface WalkAndSleepCardProps {
  readonly walkEntries: readonly WalkEntry[];
  readonly sleepHours: number | null;
  readonly dict: Dictionary;
  readonly lang: Language;
  readonly onAddWalk: (minutes: number, pace: WalkPace) => void;
  readonly onDeleteWalk: (entryId: string) => void;
  readonly onSaveSleep: (hours: number) => void;
}

export function WalkAndSleepCard({
  walkEntries,
  sleepHours,
  dict,
  lang,
  onAddWalk,
  onDeleteWalk,
  onSaveSleep,
}: WalkAndSleepCardProps) {
  const [minutesInput, setMinutesInput] = useState("15");
  const [pace, setPace] = useState<WalkPace>("normal");
  const [walkError, setWalkError] = useState<string | null>(null);

  const [sleepDraft, setSleepDraft] = useState<number>(sleepHours ?? 7.5);
  const [sleepSavedNotice, setSleepSavedNotice] = useState(false);

  const handleWalkSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const parsed = Number(minutesInput.trim());
    if (
      !Number.isFinite(parsed) ||
      !Number.isInteger(parsed) ||
      parsed < WALK_MIN_MINUTES ||
      parsed > WALK_MAX_MINUTES
    ) {
      setWalkError(dict.today.walkBoundsNote);
      return;
    }
    setWalkError(null);
    onAddWalk(parsed, pace);
  };

  const handleSaveSleep = (): void => {
    onSaveSleep(sleepDraft);
    setSleepSavedNotice(true);
    window.setTimeout(() => setSleepSavedNotice(false), 2500);
  };

  const totalWalkMins = walkEntries.reduce((sum, w) => sum + w.minutes, 0);

  return (
    <article className="space-y-5 rounded-2xl border border-border-subtle bg-card p-4">
      <h2 className="text-[16px] font-semibold leading-[1.45] text-main">
        {dict.today.walkSleepTitle}
      </h2>

      {/* Manual Walk Logger — zero GPS or step counting */}
      <form onSubmit={handleWalkSubmit} noValidate className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="today-walk-mins"
            className="text-[14px] font-medium text-main"
          >
            {dict.today.walkLabel}
          </label>
          {totalWalkMins > 0 && (
            <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[12px] font-semibold text-accent-soft-text">
              {totalWalkMins} {dict.common.mins}
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Walk pace">
          {VALID_WALK_PACES.map((option) => {
            const active = pace === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => setPace(option)}
                className={`tap-target rounded-xl border px-2 py-2 text-[13px] font-medium leading-[1.4] transition-colors ${
                  active
                    ? "border-accent bg-accent-soft text-accent-soft-text"
                    : "border-border-subtle bg-surface text-main hover:bg-muted-surface"
                }`}
              >
                {dict.walkPaces[option]}
              </button>
            );
          })}
        </div>

        <div className="flex items-stretch gap-2">
          <input
            id="today-walk-mins"
            name="walkMinutes"
            type="text"
            inputMode="numeric"
            enterKeyHint="done"
            placeholder={dict.today.walkMinutesLabel}
            aria-invalid={walkError ? true : undefined}
            aria-describedby={walkError ? "today-walk-err" : undefined}
            value={minutesInput}
            onChange={(e) => {
              setMinutesInput(e.target.value);
              if (walkError) setWalkError(null);
            }}
            className="min-h-12 min-w-0 flex-1 rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            className="tap-target shrink-0 rounded-xl bg-accent px-5 py-2 text-[14px] font-semibold text-accent-on transition-colors hover:bg-accent-hover"
          >
            {dict.common.add}
          </button>
        </div>

        {walkError && (
          <p
            id="today-walk-err"
            role="status"
            className="text-[13px] leading-[1.45] text-muted"
          >
            {walkError}
          </p>
        )}

        {walkEntries.length === 0 ? (
          <p className="text-[13px] leading-[1.5] text-muted">
            {dict.today.walkEmpty}
          </p>
        ) : (
          <ul className="space-y-1.5">
            {walkEntries.map((entry) => (
              <li
                key={entry.entryId}
                className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-3 py-1.5"
              >
                <span className="min-w-0 text-[14px] font-medium text-main">
                  {entry.minutes} {dict.common.mins}{" "}
                  <span className="text-muted">· {dict.walkPaces[entry.pace]}</span>
                </span>
                <button
                  type="button"
                  aria-label={`${dict.common.delete} ${entry.minutes} ${dict.common.mins}`}
                  onClick={() => onDeleteWalk(entry.entryId)}
                  className="tap-target inline-flex items-center justify-center rounded-lg px-2.5 text-[13px] font-medium text-muted transition-colors hover:bg-muted-surface hover:text-main"
                >
                  {dict.common.delete}
                </button>
              </li>
            ))}
          </ul>
        )}
      </form>

      {/* Pro-Sleep Logger */}
      <div className="motif-divider space-y-3 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="today-sleep-slider"
            className="text-[14px] font-medium text-main"
          >
            {dict.today.sleepLabel}
          </label>
          <span className="rounded-full bg-accent-soft px-3 py-0.5 text-[14px] font-semibold text-accent-soft-text">
            {sleepDraft} {dict.common.hrs}
          </span>
        </div>

        <input
          id="today-sleep-slider"
          type="range"
          min={SLEEP_MIN_HOURS_UI}
          max={SLEEP_MAX_HOURS_UI}
          step={0.5}
          value={sleepDraft}
          onChange={(e) => setSleepDraft(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-accent"
        />

        <div className="flex justify-between text-[12px] text-muted">
          <span>{SLEEP_MIN_HOURS_UI} {dict.common.hrs}</span>
          <span>8+ {lang === "hi" ? "बेहतरीन!" : "solid!"}</span>
          <span>{SLEEP_MAX_HOURS_UI} {dict.common.hrs}</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleSaveSleep}
            className="tap-target rounded-xl border border-border-subtle bg-surface px-4 py-2 text-[14px] font-semibold text-main transition-colors hover:bg-accent-soft hover:text-accent-soft-text"
          >
            {dict.common.save}
          </button>
          <p role="status" aria-live="polite" className="text-[13px] text-muted">
            {sleepSavedNotice
              ? dict.today.sleepSaved
              : sleepHours !== null
                ? `${sleepHours} ${dict.common.hrs}`
                : ""}
          </p>
        </div>
      </div>
    </article>
  );
}
