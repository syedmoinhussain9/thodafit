import { describe, expect, it } from "vitest";
import {
  createAudioAdapter,
  isSpeechSynthesisAvailable,
} from "@/lib/audioAdapter";

describe("audioAdapter missing-API fallback", () => {
  it("degrades silently with zero throws in non-browser/missing-TTS environments", () => {
    expect(isSpeechSynthesisAvailable()).toBe(false);
    const adapter = createAudioAdapter();
    expect(adapter.isSpeechSupported).toBe(false);
    expect(() => adapter.unlockAudio()).not.toThrow();
    expect(() => adapter.playRoundBell("start")).not.toThrow();
    expect(() => adapter.playRoundBell("end")).not.toThrow();
    expect(() => adapter.playRoundBell("chime")).not.toThrow();
    expect(() => adapter.speakCue("One two", "en")).not.toThrow();
    expect(() => adapter.cancelSpeech()).not.toThrow();
    expect(() => adapter.dispose()).not.toThrow();
  });
});
