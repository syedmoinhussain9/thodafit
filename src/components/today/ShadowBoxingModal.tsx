"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  buildShadowBoxingPlan,
  getActiveCueAtElapsed,
  getShadowBoxingPhase,
  type RoundDurationSec,
} from "@/core/engines/shadowBoxing";
import type { Dictionary } from "@/core/i18n/en";
import type { Language } from "@/core/types/models";
import { createAudioAdapter, type AudioAdapter } from "@/lib/audioAdapter";

interface ShadowBoxingModalProps {
  readonly isOpen: boolean;
  readonly seedKey: string;
  readonly dict: Dictionary;
  readonly lang: Language;
  readonly returnFocusRef: RefObject<HTMLButtonElement | null>;
  readonly onClose: () => void;
}

function formatClock(totalSec: number): string {
  const safe = Math.max(0, Math.ceil(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function ShadowBoxingModal({
  isOpen,
  seedKey,
  dict,
  lang,
  returnFocusRef,
  onClose,
}: ShadowBoxingModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const audioRef = useRef<AudioAdapter | null>(null);
  const lastSpokenCueIndexRef = useRef<number>(-1);

  const [durationSec, setDurationSec] = useState<RoundDurationSec>(120);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const plan = useMemo(
    () => buildShadowBoxingPlan(durationSec, seedKey),
    [durationSec, seedKey]
  );

  const phase = getShadowBoxingPhase(elapsedSec, durationSec, isPaused, hasStarted);
  const activeCue = getActiveCueAtElapsed(plan, elapsedSec);
  const remainingSec = Math.max(0, durationSec - elapsedSec);

  // Initialize audio adapter once per open session and dispose on close/unmount.
  useEffect(() => {
    if (!isOpen) return;
    const adapter = createAudioAdapter();
    audioRef.current = adapter;
    setSpeechSupported(adapter.isSpeechSupported);
    if (!adapter.isSpeechSupported) {
      setSoundEnabled(false);
    }

    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      adapter.dispose();
      audioRef.current = null;
      if (dialog && dialog.open) {
        dialog.close();
      }
      lastSpokenCueIndexRef.current = -1;
      setHasStarted(false);
      setIsPaused(false);
      setElapsedSec(0);
      returnFocusRef.current?.focus();
    };
  }, [isOpen, returnFocusRef]);

  // Timer tick only while actively running.
  useEffect(() => {
    if (!isOpen || phase !== "running") return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = Math.min(durationSec, prev + 1);
        if (next >= durationSec) {
          audioRef.current?.cancelSpeech();
          audioRef.current?.playRoundBell("end");
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, phase, durationSec]);

  // Speak combo transitions cleanly when running with voice enabled.
  useEffect(() => {
    if (!isOpen || phase !== "running") return;
    if (lastSpokenCueIndexRef.current === activeCue.index) return;
    lastSpokenCueIndexRef.current = activeCue.index;

    if (soundEnabled && speechSupported) {
      const phrase =
        lang === "hi"
          ? activeCue.cue.shortSpokenHi
          : activeCue.cue.shortSpokenEn;
      audioRef.current?.speakCue(phrase, lang);
    }
  }, [isOpen, phase, activeCue.index, activeCue.cue, soundEnabled, speechSupported, lang]);

  const handleSelectDuration = (next: RoundDurationSec): void => {
    audioRef.current?.cancelSpeech();
    lastSpokenCueIndexRef.current = -1;
    setDurationSec(next);
    setElapsedSec(0);
    setHasStarted(false);
    setIsPaused(false);
  };

  const handleStartPause = (): void => {
    audioRef.current?.unlockAudio();
    if (phase === "idle" || phase === "finished") {
      lastSpokenCueIndexRef.current = -1;
      setElapsedSec(0);
      setHasStarted(true);
      setIsPaused(false);
      audioRef.current?.playRoundBell("start");
      return;
    }
    if (phase === "running") {
      audioRef.current?.cancelSpeech();
      setIsPaused(true);
    } else {
      setIsPaused(false);
    }
  };

  const handleReset = (): void => {
    audioRef.current?.cancelSpeech();
    lastSpokenCueIndexRef.current = -1;
    setElapsedSec(0);
    setHasStarted(false);
    setIsPaused(false);
  };

  const handleToggleSound = (): void => {
    audioRef.current?.unlockAudio();
    if (soundEnabled) {
      audioRef.current?.cancelSpeech();
    }
    setSoundEnabled((prev) => !prev);
  };

  const handleClose = (): void => {
    audioRef.current?.cancelSpeech();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="shadow-boxing-title"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border-subtle bg-card p-0 text-main shadow-xl"
    >
      <div className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1
              id="shadow-boxing-title"
              className="text-[18px] font-bold leading-[1.35] text-main"
            >
              {dict.shadowBoxing.title}
            </h1>
            <p className="text-[13px] leading-[1.45] text-muted">
              {dict.shadowBoxing.standaloneNote}
            </p>
          </div>
          <button
            type="button"
            aria-label={dict.common.close}
            onClick={handleClose}
            className="tap-target inline-flex shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface px-3 text-[14px] font-medium text-main transition-colors hover:bg-muted-surface"
          >
            {dict.common.close}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl border border-border-subtle bg-muted-surface p-0.5">
            {([120, 180] as const).map((sec) => {
              const active = durationSec === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectDuration(sec)}
                  className={`min-h-[40px] rounded-lg px-3.5 py-1 text-[13px] font-semibold transition-colors ${
                    active
                      ? "bg-card text-accent-soft-text shadow-xs"
                      : "text-muted hover:text-main"
                  }`}
                >
                  {sec === 120
                    ? dict.shadowBoxing.round2
                    : dict.shadowBoxing.round3}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={soundEnabled && speechSupported}
            onClick={handleToggleSound}
            className="tap-target rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[13px] font-medium text-main transition-colors hover:bg-muted-surface"
          >
            {soundEnabled && speechSupported
              ? dict.shadowBoxing.soundOn
              : dict.shadowBoxing.visualOnly}
          </button>
        </div>

        <div
          aria-live="polite"
          className="space-y-3 rounded-2xl border border-border-subtle bg-accent-soft px-4 py-7 text-center"
        >
          <p className="text-[44px] font-bold leading-none tracking-tight text-accent-soft-text">
            {formatClock(remainingSec)}
          </p>
          <p className="text-[22px] font-bold leading-[1.35] text-main">
            {phase === "idle"
              ? dict.shadowBoxing.readyLabel
              : phase === "finished"
                ? dict.shadowBoxing.doneLabel
                : activeCue.cue.label[lang]}
          </p>
          {phase === "running" && (
            <p className="text-[13px] font-medium text-accent-soft-text">
              {activeCue.cueRemainingSec}s
            </p>
          )}
        </div>

        {!speechSupported && (
          <p
            role="status"
            className="rounded-xl bg-muted-surface px-3 py-2 text-center text-[13px] text-muted"
          >
            {dict.shadowBoxing.ttsUnavailable}
          </p>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            autoFocus
            onClick={handleStartPause}
            className="tap-target flex-1 rounded-xl bg-accent px-4 py-3 text-[15px] font-semibold text-accent-on transition-colors hover:bg-accent-hover"
          >
            {phase === "running" ? dict.common.pause : dict.common.start}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="tap-target rounded-xl border border-border-subtle bg-surface px-4 py-3 text-[15px] font-medium text-main transition-colors hover:bg-muted-surface"
          >
            {dict.common.reset}
          </button>
        </div>
      </div>
    </dialog>
  );
}
