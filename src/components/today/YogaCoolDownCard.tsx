"use client";

import { useEffect, useRef, useState } from "react";
import { resolveText } from "@/core/engines/catalogMerger";
import type { Dictionary } from "@/core/i18n/en";
import type { Language, MergedExercise } from "@/core/types/models";
import { createAudioAdapter, type AudioAdapter } from "@/lib/audioAdapter";

interface YogaCoolDownCardProps {
  readonly poses: readonly MergedExercise[];
  readonly dict: Dictionary;
  readonly lang: Language;
}

type MeditationDuration = 120 | 180;

function formatClock(totalSec: number): string {
  const safe = Math.max(0, Math.ceil(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function YogaCoolDownCard({ poses, dict, lang }: YogaCoolDownCardProps) {
  const [durationSec, setDurationSec] = useState<MeditationDuration>(120);
  const [remainingSec, setRemainingSec] = useState<number>(120);
  const [isRunning, setIsRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  const audioRef = useRef<AudioAdapter | null>(null);

  useEffect(() => {
    const adapter = createAudioAdapter();
    audioRef.current = adapter;
    return () => {
      adapter.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setFinished(true);
          audioRef.current?.playRoundBell("chime");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const selectDuration = (next: MeditationDuration): void => {
    setIsRunning(false);
    setFinished(false);
    setDurationSec(next);
    setRemainingSec(next);
  };

  const handleToggleRun = (): void => {
    audioRef.current?.unlockAudio();
    if (finished || remainingSec === 0) {
      setRemainingSec(durationSec);
      setFinished(false);
      setIsRunning(true);
      return;
    }
    setIsRunning((prev) => !prev);
  };

  const handleReset = (): void => {
    setIsRunning(false);
    setFinished(false);
    setRemainingSec(durationSec);
  };

  return (
    <div className="motif-divider space-y-4 pt-4">
      <div className="space-y-1">
        <h3 className="text-[16px] font-semibold leading-[1.45] text-main">
          {dict.today.coolDownTitle}
        </h3>
        <p className="text-[14px] leading-[1.5] text-muted">
          {dict.today.coolDownHint}
        </p>
      </div>

      <ul className="space-y-2.5">
        {poses.map((pose) => (
          <li
            key={pose.id}
            className="rounded-xl border border-border-subtle bg-surface p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[15px] font-semibold leading-[1.4] text-main">
                {resolveText(pose.name, lang)}
              </p>
              <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[12px] font-medium leading-[1.4] text-accent-soft-text">
                {resolveText(pose.repsOrDuration, lang)}
              </span>
            </div>
            <p className="mt-1 text-[14px] leading-[1.5] text-muted">
              {resolveText(pose.description, lang)}
            </p>
          </li>
        ))}
      </ul>

      <div className="space-y-3 rounded-xl border border-border-subtle bg-accent-soft p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[14px] font-semibold text-accent-soft-text">
            {dict.today.meditationTitle}
          </p>
          <div className="inline-flex rounded-lg border border-border-subtle bg-card p-0.5">
            {([120, 180] as const).map((sec) => {
              const active = durationSec === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectDuration(sec)}
                  className={`min-h-[38px] rounded-md px-3 py-1 text-[13px] font-semibold transition-colors ${
                    active
                      ? "bg-accent text-accent-on"
                      : "text-muted hover:text-main"
                  }`}
                >
                  {sec === 120 ? dict.shadowBoxing.round2 : dict.shadowBoxing.round3}
                </button>
              );
            })}
          </div>
        </div>

        <p
          aria-live="off"
          className="text-center text-[32px] font-bold tracking-tight text-accent-soft-text"
        >
          {formatClock(remainingSec)}
        </p>

        {finished && (
          <p
            role="status"
            className="text-center text-[13px] font-medium text-accent-soft-text"
          >
            {lang === "hi"
              ? "बढ़िया! अब आराम से पानी पियो।"
              : "Calm breath done. Grab a sip of water."}
          </p>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleToggleRun}
            className="tap-target flex-1 rounded-xl bg-accent px-4 py-2 text-[14px] font-semibold text-accent-on transition-colors hover:bg-accent-hover"
          >
            {isRunning ? dict.common.pause : dict.common.start}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="tap-target rounded-xl border border-border-subtle bg-card px-4 py-2 text-[14px] font-medium text-main transition-colors hover:bg-muted-surface"
          >
            {dict.common.reset}
          </button>
        </div>
      </div>
    </div>
  );
}
