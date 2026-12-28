"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { createPrng, hashSeed } from "@/core/engines/chartGenerator";
import {
  formatComboSpoken,
  formatStepChip,
  getComboIntervalMs,
  getLevelSpeechRate,
  getShadowBoxingPhase,
  pickNextCombo,
  SHADOW_BOXING_LEVELS,
  type BoxingCombo,
  type CalloutStyle,
  type RoundDurationSec,
  type ShadowBoxingLevel,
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
  const comboTimerRef = useRef<number | null>(null);
  const rngRef = useRef<() => number>(createPrng(hashSeed(seedKey)));
  const lastComboIdRef = useRef<string | undefined>(undefined);

  const [durationSec, setDurationSec] = useState<RoundDurationSec>(120);
  const [level, setLevel] = useState<ShadowBoxingLevel>(2);
  const [calloutStyle, setCalloutStyle] = useState<CalloutStyle>("words");
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeCombo, setActiveCombo] = useState<BoxingCombo | null>(null);
  const [pulseSeq, setPulseSeq] = useState(0);

  const phase = getShadowBoxingPhase(elapsedSec, durationSec, isPaused, hasStarted);
  const remainingSec = Math.max(0, durationSec - elapsedSec);

  const clearComboTimer = useCallback((): void => {
    if (comboTimerRef.current !== null) {
      window.clearTimeout(comboTimerRef.current);
      comboTimerRef.current = null;
    }
  }, []);

  const triggerComboBurst = useCallback(
    (
      targetLevel: ShadowBoxingLevel,
      targetStyle: CalloutStyle,
      targetLang: Language,
      speakNow: boolean
    ): void => {
      clearComboTimer();
      const nextCombo = pickNextCombo(
        targetLevel,
        rngRef.current,
        lastComboIdRef.current
      );
      lastComboIdRef.current = nextCombo.id;
      setActiveCombo(nextCombo);
      setPulseSeq((prev) => prev + 1);

      if (speakNow) {
        const spoken = formatComboSpoken(nextCombo, targetStyle, targetLang);
        audioRef.current?.speakCue(spoken, targetLang, {
          rate: getLevelSpeechRate(targetLevel),
        });
      }

      const intervalMs = getComboIntervalMs(
        targetLevel,
        nextCombo.steps.length
      );
      comboTimerRef.current = window.setTimeout(() => {
        triggerComboBurst(targetLevel, targetStyle, targetLang, speakNow);
      }, intervalMs);
    },
    [clearComboTimer]
  );

  // Initialize audio adapter & dialog once per open session; dispose cleanly on close/unmount.
  useEffect(() => {
    if (!isOpen) return;
    rngRef.current = createPrng(hashSeed(`${seedKey}:${durationSec}`));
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
      clearComboTimer();
      adapter.dispose();
      audioRef.current = null;
      if (dialog && dialog.open) {
        dialog.close();
      }
      lastComboIdRef.current = undefined;
      setHasStarted(false);
      setIsPaused(false);
      setElapsedSec(0);
      setActiveCombo(null);
      returnFocusRef.current?.focus();
    };
    // Intentionally reset only on modal open/close transitions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, returnFocusRef, seedKey, clearComboTimer]);

  // Round countdown timer (1-second clock independent from rapid burst timeouts).
  useEffect(() => {
    if (!isOpen || phase !== "running") return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = Math.min(durationSec, prev + 1);
        if (next >= durationSec) {
          clearComboTimer();
          audioRef.current?.cancelSpeech();
          audioRef.current?.playRoundBell("end");
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, phase, durationSec, clearComboTimer]);

  // Drive dynamic rapid-fire combo burst loop while running.
  // Switching level or callout style mid-round cleanly restarts burst pacing without resetting clock.
  useEffect(() => {
    if (!isOpen || phase !== "running") {
      clearComboTimer();
      return;
    }
    const shouldSpeak = soundEnabled && speechSupported;
    triggerComboBurst(level, calloutStyle, lang, shouldSpeak);

    return () => {
      clearComboTimer();
      audioRef.current?.cancelSpeech();
    };
  }, [
    isOpen,
    phase,
    level,
    calloutStyle,
    lang,
    soundEnabled,
    speechSupported,
    triggerComboBurst,
    clearComboTimer,
  ]);

  const handleSelectDuration = (next: RoundDurationSec): void => {
    clearComboTimer();
    audioRef.current?.cancelSpeech();
    lastComboIdRef.current = undefined;
    setDurationSec(next);
    setElapsedSec(0);
    setHasStarted(false);
    setIsPaused(false);
    setActiveCombo(null);
  };

  const handleSelectLevel = (next: ShadowBoxingLevel): void => {
    audioRef.current?.cancelSpeech();
    lastComboIdRef.current = undefined;
    setLevel(next);
  };

  const handleSelectCalloutStyle = (next: CalloutStyle): void => {
    audioRef.current?.cancelSpeech();
    setCalloutStyle(next);
  };

  const handleStartPause = (): void => {
    audioRef.current?.unlockAudio();
    if (phase === "idle" || phase === "finished") {
      lastComboIdRef.current = undefined;
      setElapsedSec(0);
      setHasStarted(true);
      setIsPaused(false);
      audioRef.current?.playRoundBell("start");
      return;
    }
    if (phase === "running") {
      clearComboTimer();
      audioRef.current?.cancelSpeech();
      setIsPaused(true);
    } else {
      setIsPaused(false);
    }
  };

  const handleReset = (): void => {
    clearComboTimer();
    audioRef.current?.cancelSpeech();
    lastComboIdRef.current = undefined;
    setElapsedSec(0);
    setHasStarted(false);
    setIsPaused(false);
    setActiveCombo(null);
  };

  const handleToggleSound = (): void => {
    audioRef.current?.unlockAudio();
    if (soundEnabled) {
      audioRef.current?.cancelSpeech();
    }
    setSoundEnabled((prev) => !prev);
  };

  const handleClose = (): void => {
    clearComboTimer();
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
      <div className="space-y-3.5 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h1
              id="shadow-boxing-title"
              className="text-[18px] font-bold leading-[1.35] text-main"
            >
              {dict.shadowBoxing.title}
            </h1>
            <p className="text-[12px] leading-[1.45] text-muted">
              {dict.shadowBoxing.standaloneNote}
            </p>
          </div>
          <button
            type="button"
            aria-label={dict.common.close}
            onClick={handleClose}
            className="tap-target inline-flex shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface px-3 text-[13px] font-medium text-main transition-colors hover:bg-muted-surface"
          >
            {dict.common.close}
          </button>
        </div>

        {/* Round & Sound controls */}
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
                  className={`min-h-10 rounded-lg px-3 py-1 text-[13px] font-semibold transition-colors ${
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

        {/* Level 1–5 Selector */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1 text-[12px]">
            <span className="font-semibold text-main">
              {dict.shadowBoxing.levelLabel} {level}:{" "}
              <span className="text-accent-soft-text">
                {dict.shadowBoxing.levelNames[level]}
              </span>
            </span>
            <span className="text-muted">
              {dict.shadowBoxing.levelHints[level]}
            </span>
          </div>
          <div
            role="group"
            aria-label={dict.shadowBoxing.levelLabel}
            className="grid grid-cols-5 gap-1.5"
          >
            {SHADOW_BOXING_LEVELS.map((lvl) => {
              const active = level === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${dict.shadowBoxing.levelLabel} ${lvl}: ${dict.shadowBoxing.levelNames[lvl]}`}
                  onClick={() => handleSelectLevel(lvl)}
                  className={`tap-target rounded-xl border text-[15px] font-bold transition-colors ${
                    active
                      ? "border-accent bg-accent text-accent-on"
                      : "border-border-subtle bg-surface text-main hover:bg-muted-surface"
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>
        </div>

        {/* Callout Style Toggle (Words vs 1-2-3 Numbers) */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[12px] font-semibold text-muted">
            {dict.shadowBoxing.calloutLabel}
          </span>
          <div
            role="group"
            aria-label={dict.shadowBoxing.calloutLabel}
            className="inline-flex rounded-xl border border-border-subtle bg-muted-surface p-0.5"
          >
            {(
              [
                { id: "words", label: dict.shadowBoxing.calloutWords },
                { id: "numbers", label: dict.shadowBoxing.calloutNumbers },
              ] as const
            ).map((opt) => {
              const active = calloutStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectCalloutStyle(opt.id)}
                  className={`min-h-10 rounded-lg px-3 py-1 text-[13px] font-semibold transition-colors ${
                    active
                      ? "bg-card text-accent-soft-text shadow-xs"
                      : "text-muted hover:text-main"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Combo Display */}
        <div
          aria-live="polite"
          className="flex min-h-[158px] flex-col items-center justify-center gap-3 rounded-2xl border border-border-subtle bg-accent-soft px-3 py-5 text-center"
        >
          <p className="text-[40px] font-bold leading-none tracking-tight text-accent-soft-text">
            {formatClock(remainingSec)}
          </p>

          {phase === "idle" ? (
            <p className="text-[18px] font-semibold leading-[1.4] text-main">
              {dict.shadowBoxing.readyLabel}
            </p>
          ) : phase === "finished" ? (
            <p className="text-[18px] font-semibold leading-[1.4] text-main">
              {dict.shadowBoxing.doneLabel}
            </p>
          ) : activeCombo ? (
            <div
              key={pulseSeq}
              className="flex flex-wrap items-center justify-center gap-1.5"
            >
              {activeCombo.steps.map((step, idx) => (
                <span
                  key={`${activeCombo.id}-${idx}`}
                  className={`inline-flex items-center justify-center rounded-xl border px-2.5 py-1.5 font-bold leading-[1.3] ${
                    calloutStyle === "numbers"
                      ? "min-w-10 text-[18px]"
                      : "text-[15px]"
                  } ${
                    step.isPunch
                      ? "border-accent bg-card text-main shadow-xs"
                      : "border-border-subtle bg-muted-surface text-accent-soft-text"
                  }`}
                >
                  {formatStepChip(step, calloutStyle, lang)}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {calloutStyle === "numbers" && (
          <p className="text-center text-[11px] font-medium leading-[1.45] text-muted">
            {dict.shadowBoxing.numberLegend}
          </p>
        )}

        {!speechSupported && (
          <p
            role="status"
            className="rounded-xl bg-muted-surface px-3 py-2 text-center text-[12px] text-muted"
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
