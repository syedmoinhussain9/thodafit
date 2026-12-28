"use client";

import { AvatarIcon } from "@/components/avatars/AvatarIcon";
import { ThemeMotif } from "@/components/layout/ThemeMotif";
import type { Dictionary } from "@/core/i18n/en";
import {
  VALID_AVATAR_IDS,
  VALID_SPORT_THEMES,
  type AvatarId,
  type Language,
  type SportTheme,
} from "@/core/types/models";

interface StepThemeProps {
  readonly dict: Dictionary;
  readonly lang: Language;
  readonly sportTheme: SportTheme;
  readonly avatarId: AvatarId;
  readonly displayName: string;
  readonly onSelectTheme: (theme: SportTheme) => void;
  readonly onSelectAvatar: (avatar: AvatarId) => void;
}

const THEME_SWATCHES: Record<SportTheme, string> = {
  default: "#3E7C59",
  army: "#4B5D3B",
  badminton: "#1F7A5A",
  cricket: "#2E6F40",
  athletics: "#B85A3A",
};

export function StepTheme({
  dict,
  lang,
  sportTheme,
  avatarId,
  displayName,
  onSelectTheme,
  onSelectAvatar,
}: StepThemeProps) {
  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface">
        <ThemeMotif />
        <div className="flex items-center gap-3 p-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-soft-text">
            <AvatarIcon avatarId={avatarId} className="h-9 w-9" />
          </div>
          <div className="min-w-0">
            <p className="text-[15px] font-semibold leading-[1.4] text-main">
              {dict.today.greetingPrefix},{" "}
              {displayName.trim() || (lang === "hi" ? "दोस्त" : "Friend")}
            </p>
            <p className="text-[13px] leading-[1.45] text-muted">
              {dict.themes[sportTheme]} · {dict.app.tagline}
            </p>
          </div>
        </div>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-[14px] font-medium text-main">
          {dict.onboarding.themeLabel}
        </legend>
        <div className="grid grid-cols-1 gap-2">
          {VALID_SPORT_THEMES.map((themeOption) => {
            const active = sportTheme === themeOption;
            return (
              <button
                key={themeOption}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectTheme(themeOption)}
                className={`tap-target flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  active
                    ? "border-accent bg-accent-soft text-accent-soft-text"
                    : "border-border-subtle bg-surface text-main hover:bg-muted-surface"
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 rounded-full border border-black/10"
                    style={{ backgroundColor: THEME_SWATCHES[themeOption] }}
                  />
                  <span className="text-[15px] font-medium leading-[1.4]">
                    {dict.themes[themeOption]}
                  </span>
                </span>
                <span aria-hidden="true" className="shrink-0 text-[13px] font-semibold">
                  {active ? "✓" : ""}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-[14px] font-medium text-main">
          {dict.profile.avatarTitle}
        </legend>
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
      </fieldset>
    </div>
  );
}
