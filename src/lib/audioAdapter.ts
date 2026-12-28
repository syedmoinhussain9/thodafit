import type { Language } from "@/core/types/models";

interface AudioContextConstructor {
  new (): AudioContext;
}

export interface SpeakOptions {
  readonly rate?: number;
  readonly onEnd?: () => void;
}

export interface AudioAdapter {
  readonly isSpeechSupported: boolean;
  readonly unlockAudio: () => void;
  readonly playRoundBell: (kind?: "start" | "end" | "chime") => void;
  readonly speakCue: (text: string, lang: Language, options?: SpeakOptions) => void;
  readonly cancelSpeech: () => void;
  readonly dispose: () => void;
}

function getAudioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === "undefined") return null;
  if (typeof window.AudioContext === "function") {
    return window.AudioContext;
  }
  const maybeWebkit = (
    window as unknown as { webkitAudioContext?: AudioContextConstructor }
  ).webkitAudioContext;
  return typeof maybeWebkit === "function" ? maybeWebkit : null;
}

export function isSpeechSynthesisAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return (
      "speechSynthesis" in window &&
      typeof window.speechSynthesis?.speak === "function" &&
      typeof window.speechSynthesis?.cancel === "function" &&
      typeof SpeechSynthesisUtterance === "function"
    );
  } catch {
    return false;
  }
}

/**
 * Web-only audio & speech adapter for Shadow Boxing and quiet meditation timer.
 * Zero external MP3/WAV assets; degrades silently when Web Audio or TTS is unavailable.
 */
export function createAudioAdapter(): AudioAdapter {
  let ctx: AudioContext | null = null;
  let disposed = false;

  const ensureContext = (): AudioContext | null => {
    if (disposed) return null;
    if (!ctx) {
      const Ctor = getAudioContextConstructor();
      if (!Ctor) return null;
      try {
        ctx = new Ctor();
      } catch {
        return null;
      }
    }
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {
        // Autoplay policies may block resume until user gesture.
      });
    }
    return ctx;
  };

  const unlockAudio = (): void => {
    ensureContext();
  };

  const playRoundBell = (kind: "start" | "end" | "chime" = "start"): void => {
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    try {
      const now = audioCtx.currentTime;
      const rings = kind === "end" ? [0, 0.24] : [0];
      const baseFreq = kind === "chime" ? 440 : 660;
      const overtoneFreq = kind === "chime" ? 660 : 1320;
      const duration = kind === "chime" ? 1.4 : 0.75;
      const peakGain = kind === "chime" ? 0.14 : 0.22;

      for (const offset of rings) {
        const startTime = now + offset;
        const master = audioCtx.createGain();
        master.gain.setValueAtTime(0.0001, startTime);
        master.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.015);
        master.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
        master.connect(audioCtx.destination);

        const fundamental = audioCtx.createOscillator();
        fundamental.type = kind === "chime" ? "sine" : "triangle";
        fundamental.frequency.setValueAtTime(baseFreq, startTime);
        fundamental.connect(master);

        const harmonic = audioCtx.createOscillator();
        harmonic.type = "sine";
        harmonic.frequency.setValueAtTime(overtoneFreq, startTime);
        const harmonicGain = audioCtx.createGain();
        harmonicGain.gain.setValueAtTime(0.32, startTime);
        harmonic.connect(harmonicGain);
        harmonicGain.connect(master);

        fundamental.start(startTime);
        harmonic.start(startTime);
        fundamental.stop(startTime + duration + 0.04);
        harmonic.stop(startTime + duration + 0.04);
      }
    } catch {
      // Fail silently if audio graph throws in restricted environments.
    }
  };

  const cancelSpeech = (): void => {
    if (!isSpeechSynthesisAvailable()) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speech cancellation errors across browsers.
    }
  };

  const pickVoice = (lang: Language): SpeechSynthesisVoice | null => {
    try {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length === 0) return null;
      if (lang === "hi") {
        return (
          voices.find((v) => v.lang.toLowerCase() === "hi-in") ??
          voices.find((v) => v.lang.toLowerCase().startsWith("hi")) ??
          null
        );
      }
      return (
        voices.find((v) => v.lang.toLowerCase() === "en-in") ??
        voices.find((v) => v.lang.toLowerCase().startsWith("en")) ??
        null
      );
    } catch {
      return null;
    }
  };

  const speakCue = (
    text: string,
    lang: Language,
    options?: SpeakOptions
  ): void => {
    if (disposed || !isSpeechSynthesisAvailable() || text.trim().length === 0) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === "hi" ? "hi-IN" : "en-IN";
      const rawRate = options?.rate ?? 1;
      utterance.rate = Math.min(1.6, Math.max(0.8, Number.isFinite(rawRate) ? rawRate : 1));
      const voice = pickVoice(lang);
      if (voice) {
        utterance.voice = voice;
      }
      if (options?.onEnd) {
        const callback = options.onEnd;
        utterance.onend = () => callback();
        utterance.onerror = () => callback();
      }
      window.speechSynthesis.speak(utterance);
    } catch {
      // Visual cues remain active even when TTS fails or is muted.
    }
  };

  const dispose = (): void => {
    disposed = true;
    cancelSpeech();
    if (ctx) {
      const toClose = ctx;
      ctx = null;
      void toClose.close().catch(() => {
        // Ignore close errors on already-closed contexts.
      });
    }
  };

  return {
    isSpeechSupported: isSpeechSynthesisAvailable(),
    unlockAudio,
    playRoundBell,
    speakCue,
    cancelSpeech,
    dispose,
  };
}
