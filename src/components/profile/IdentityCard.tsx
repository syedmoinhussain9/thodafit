"use client";

import { useState, type FormEvent } from "react";
import { AvatarIcon } from "@/components/avatars/AvatarIcon";
import type { Dictionary } from "@/core/i18n/en";
import {
  VALID_AVATAR_IDS,
  type AvatarId,
  type Language,
} from "@/core/types/models";

interface IdentityCardProps {
  readonly initialName: string;
  readonly avatarId: AvatarId;
  readonly lang: Language;
  readonly dict: Dictionary;
  readonly onSaveName: (name: string) => void;
  readonly onSelectAvatar: (avatarId: AvatarId) => void;
  readonly onToggleLang: (lang: Language) => void;
}

export function IdentityCard({
  initialName,
  avatarId,
  lang,
  dict,
  onSaveName,
  onSelectAvatar,
  onToggleLang,
}: IdentityCardProps) {
  const [nameDraft, setNameDraft] = useState(initialName);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onSaveName(nameDraft.trim());
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <article className="space-y-4 rounded-2xl border border-border-subtle bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[16px] font-semibold leading-[1.45] text-main">
          {dict.profile.avatarTitle}
        </h2>

        <div
          role="group"
          aria-label="Language"
          className="inline-flex rounded-xl border border-border-subtle bg-muted-surface p-0.5"
        >
          {(["en", "hi"] as const).map((code) => {
            const active = lang === code;
            return (
              <button
                key={code}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleLang(code)}
                className={`min-h-[38px] min-w-[46px] rounded-lg px-2.5 py-1 text-[13px] font-semibold leading-[1.4] transition-colors ${
                  active
                    ? "bg-card text-accent-soft-text shadow-xs"
                    : "text-muted hover:text-main"
                }`}
              >
                {code === "en" ? "EN" : "हिं"}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {VALID_AVATAR_IDS.map((option) => {
          const active = avatarId === option;
          return (
            <button
              key={option}
              type="button"
              aria-label={option}
              aria-pressed={active}
              onClick={() => onSelectAvatar(option)}
              className={`tap-target flex aspect-square items-center justify-center rounded-xl border transition-colors ${
                active
                  ? "border-accent bg-accent-soft text-accent-soft-text"
                  : "border-border-subtle bg-surface text-muted hover:bg-muted-surface hover:text-main"
              }`}
            >
              <AvatarIcon avatarId={option} className="h-8 w-8" />
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <label
            htmlFor="prof-name"
            className="block text-[13px] font-medium text-main"
          >
            {dict.onboarding.nameLabel}
          </label>
          <input
            id="prof-name"
            type="text"
            maxLength={32}
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            placeholder={dict.onboarding.namePlaceholder}
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="tap-target shrink-0 rounded-xl bg-accent px-4 py-2 text-[14px] font-semibold text-accent-on transition-colors hover:bg-accent-hover"
        >
          {dict.common.save}
        </button>
      </form>

      {savedNotice && (
        <p role="status" aria-live="polite" className="text-[13px] text-accent-soft-text">
          {dict.profile.updatedToast}
        </p>
      )}
    </article>
  );
}
