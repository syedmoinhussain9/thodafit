"use client";

import Link from "next/link";
import { AvatarIcon } from "@/components/avatars/AvatarIcon";
import { ThemeMotif } from "@/components/layout/ThemeMotif";
import type { Dictionary } from "@/core/i18n/en";
import type { Profile } from "@/core/types/models";

interface TopBarProps {
  readonly profile: Profile;
  readonly dict: Dictionary;
  readonly onToggleLang: () => void;
  readonly onToggleSickMode: () => void;
}

export function TopBar({
  profile,
  dict,
  onToggleLang,
  onToggleSickMode,
}: TopBarProps) {
  const displayName =
    profile.name.trim() || (profile.lang === "hi" ? "दोस्त" : "Friend");

  return (
    <header className="overflow-hidden rounded-2xl border border-border-subtle bg-card">
      <ThemeMotif />
      <div className="space-y-2.5 px-4 pb-3.5 pt-2.5">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/profile"
            prefetch={false}
            className="flex min-w-0 items-center gap-3 rounded-xl py-0.5 pr-2 transition-colors hover:bg-muted-surface"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-soft-text">
              <AvatarIcon avatarId={profile.avatarId} className="h-9 w-9" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-[18px] font-bold leading-[1.35] text-main">
                {dict.today.greetingPrefix}, {displayName}
              </h1>
              <p className="text-[13px] font-medium leading-[1.4] text-muted">
                {dict.themes[profile.sportTheme]}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onToggleLang}
            aria-label={
              profile.lang === "en" ? "Switch to Hindi" : "Switch to English"
            }
            className="tap-target inline-flex shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-muted-surface px-3 py-2 text-[13px] font-semibold leading-[1.4] text-main transition-colors hover:bg-accent-soft hover:text-accent-soft-text"
          >
            {profile.lang === "en" ? "EN / हिं" : "हिं / EN"}
          </button>
        </div>

        <button
          type="button"
          aria-pressed={profile.isSickMode}
          onClick={onToggleSickMode}
          className={`tap-target flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-[14px] font-medium transition-colors ${
            profile.isSickMode
              ? "border-accent bg-accent-soft text-accent-soft-text"
              : "border-border-subtle bg-surface text-muted hover:bg-muted-surface hover:text-main"
          }`}
        >
          <span className="flex min-w-0 items-center gap-2">
            <svg
              aria-hidden="true"
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 14.76V5a2 2 0 1 0-4 0v9.76a4 4 0 1 0 4 0Z" />
              <path d="M12 11v6" />
            </svg>
            <span>{dict.today.sickModeToggle}</span>
          </span>
          <span className="shrink-0 text-[12px] font-semibold">
            {profile.isSickMode
              ? profile.lang === "hi"
                ? "चालू"
                : "ON"
              : profile.lang === "hi"
                ? "बंद"
                : "OFF"}
          </span>
        </button>
      </div>
    </header>
  );
}
