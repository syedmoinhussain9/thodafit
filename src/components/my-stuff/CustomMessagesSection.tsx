"use client";

import { useState, type FormEvent } from "react";
import type { Dictionary } from "@/core/i18n/en";
import {
  VALID_MESSAGE_TRIGGERS,
  type CustomMessage,
  type DefaultCatalogId,
  type Language,
  type Layer1Message,
  type MessageTrigger,
} from "@/core/types/models";

interface CustomMessagesSectionProps {
  readonly layer1Messages: readonly Layer1Message[];
  readonly customMessages: readonly CustomMessage[];
  readonly hiddenDefaultIds: readonly DefaultCatalogId[];
  readonly dict: Dictionary;
  readonly lang: Language;
  readonly onAddMessage: (trigger: MessageTrigger, text: string) => void;
  readonly onDeleteMessage: (id: string) => void;
  readonly onToggleHideDefault: (id: DefaultCatalogId) => void;
  readonly onRestoreDefaults: (ids: readonly DefaultCatalogId[]) => void;
}

const TRIGGER_LABELS: Record<
  MessageTrigger,
  { readonly en: string; readonly hi: string }
> = {
  sick_mode: { en: "Sick Mode", hi: "तबीयत खराब" },
  return_gap: { en: "Return (3+ days)", hi: "3+ दिन बाद वापसी" },
  sweets: { en: "Ate Sweets", hi: "मीठा खाने पर" },
  natural_swap: { en: "Protein Swap", hi: "प्रोटीन स्वैप" },
  low_battery: { en: "Low Battery", hi: "लो बैटरी" },
  workout_complete: { en: "Workout Done", hi: "कसरत पूरी" },
  long_sleep: { en: "8+ hr Sleep", hi: "अच्छी नींद" },
  walk_logged: { en: "Walk Logged", hi: "वॉक लॉग" },
  greeting: { en: "Daily Greeting", hi: "रोज़ की नमस्ते" },
  sport_fact: { en: "Sport Fact", hi: "खेल की बात" },
};

export function CustomMessagesSection({
  layer1Messages,
  customMessages,
  hiddenDefaultIds,
  dict,
  lang,
  onAddMessage,
  onDeleteMessage,
  onToggleHideDefault,
  onRestoreDefaults,
}: CustomMessagesSectionProps) {
  const [trigger, setTrigger] = useState<MessageTrigger>("sweets");
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showDefaults, setShowDefaults] = useState(false);

  const hiddenMsgIds = layer1Messages
    .map((m) => m.id)
    .filter((id) => hiddenDefaultIds.includes(id));
  const allDefaultsHidden =
    layer1Messages.length > 0 && hiddenMsgIds.length === layer1Messages.length;

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = text.trim();
    if (trimmed.length === 0) {
      setError(dict.myStuff.requiredField);
      return;
    }
    setError(null);
    onAddMessage(trigger, trimmed);
    setText("");
  };

  return (
    <section className="space-y-4 rounded-2xl border border-border-subtle bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[16px] font-semibold leading-[1.45] text-main">
          {dict.myStuff.messagesSection}
        </h2>
        <span className="text-[12px] font-medium text-muted">
          {customMessages.length} {lang === "hi" ? "कस्टम" : "custom"}
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div className="space-y-1">
          <label
            htmlFor="cm-trigger"
            className="block text-[13px] font-medium text-main"
          >
            {lang === "hi" ? "कब दिखे?" : "When to show"}
          </label>
          <select
            id="cm-trigger"
            value={trigger}
            onChange={(e) => {
              const matched = VALID_MESSAGE_TRIGGERS.find(
                (t) => t === e.target.value
              );
              if (matched) setTrigger(matched);
            }}
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
          >
            {VALID_MESSAGE_TRIGGERS.map((item) => (
              <option key={item} value={item}>
                {TRIGGER_LABELS[item][lang]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="cm-text"
            className="block text-[13px] font-medium text-main"
          >
            {lang === "hi" ? "अपनी चिल लाइन" : "Your chill line"}
          </label>
          <input
            id="cm-text"
            type="text"
            maxLength={140}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError(null);
            }}
            placeholder={
              lang === "hi"
                ? "जैसे: मस्त जलेबी खाई, टेंशन नॉट!"
                : "e.g. Enjoyed chai & pakoda, zero guilt."
            }
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
          />
        </div>

        {error && (
          <p role="status" className="text-[13px] text-muted">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="tap-target inline-flex w-full items-center justify-center rounded-xl bg-accent px-4 py-2.5 text-[14px] font-semibold text-accent-on transition-colors hover:bg-accent-hover"
        >
          + {dict.common.add}
        </button>
      </form>

      {customMessages.length === 0 ? (
        <p className="text-[13px] text-muted">{dict.myStuff.customEmpty}</p>
      ) : (
        <ul className="space-y-1.5">
          {customMessages.map((msg) => (
            <li
              key={msg.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-3 py-1.5"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-accent-soft-text">
                  {TRIGGER_LABELS[msg.trigger][lang]}
                </p>
                <p className="text-[14px] text-main">{msg.text}</p>
              </div>
              <button
                type="button"
                aria-label={dict.common.delete}
                onClick={() => onDeleteMessage(msg.id)}
                className="tap-target shrink-0 rounded-lg px-2.5 text-[13px] font-medium text-muted hover:bg-muted-surface hover:text-main"
              >
                {dict.common.delete}
              </button>
            </li>
          ))}
        </ul>
      )}

      {allDefaultsHidden && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted-surface px-3 py-2.5 text-[13px] text-main">
          <span>
            {lang === "hi"
              ? "सारी पहले से मौजूद लाइन्स छुपी हुई हैं।"
              : "All built-in lines are hidden."}
          </span>
          <button
            type="button"
            onClick={() => onRestoreDefaults(hiddenMsgIds)}
            className="tap-target rounded-lg border border-border-subtle bg-card px-3 text-[13px] font-semibold text-accent-soft-text"
          >
            {lang === "hi" ? "वापस लाओ" : "Restore defaults"}
          </button>
        </div>
      )}

      <div className="motif-divider pt-3">
        <button
          type="button"
          aria-expanded={showDefaults}
          onClick={() => setShowDefaults((prev) => !prev)}
          className="tap-target flex w-full items-center justify-between rounded-xl px-2 text-[14px] font-semibold text-main hover:bg-muted-surface"
        >
          <span>
            {dict.myStuff.defaultsToggleLabel} ({layer1Messages.length})
            {hiddenMsgIds.length > 0 && (
              <span className="ml-1.5 text-[12px] font-normal text-muted">
                · {hiddenMsgIds.length} {dict.myStuff.hiddenLabel}
              </span>
            )}
          </span>
          <span aria-hidden="true">{showDefaults ? "−" : "+"}</span>
        </button>

        {showDefaults && (
          <div className="mt-2 max-h-60 space-y-1.5 overflow-y-auto pr-1">
            {hiddenMsgIds.length > 0 && (
              <button
                type="button"
                onClick={() => onRestoreDefaults(hiddenMsgIds)}
                className="min-h-[40px] w-full rounded-lg border border-border-subtle bg-accent-soft px-3 py-1.5 text-[13px] font-semibold text-accent-soft-text"
              >
                {lang === "hi"
                  ? "सारी छुपी लाइन्स वापस दिखाओ"
                  : "Restore hidden defaults"}
              </button>
            )}
            {layer1Messages.map((msg) => {
              const hidden = hiddenDefaultIds.includes(msg.id);
              return (
                <div
                  key={msg.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-3 py-1.5"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted">
                      {TRIGGER_LABELS[msg.trigger][lang]}
                    </p>
                    <p
                      className={`text-[13px] ${
                        hidden ? "text-muted line-through" : "text-main"
                      }`}
                    >
                      {msg.text[lang]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleHideDefault(msg.id)}
                    className={`tap-target shrink-0 rounded-lg border px-2.5 text-[12px] font-semibold ${
                      hidden
                        ? "border-accent bg-accent-soft text-accent-soft-text"
                        : "border-border-subtle bg-card text-muted"
                    }`}
                  >
                    {hidden ? dict.common.show : dict.common.hide}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
