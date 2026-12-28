"use client";

import Link from "next/link";
import { en } from "@/core/i18n/en";
import { hi } from "@/core/i18n/hi";
import type { ColorMode, Language } from "@/core/types/models";

interface AppHeaderProps {
  readonly lang: Language;
  readonly isOnboarding: boolean;
  readonly colorMode: ColorMode;
  readonly onToggleColorMode: () => void;
}

function BrandMark() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-on"
    >
      <svg
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="6.5" cy="7" r="1.6" fill="currentColor" stroke="none" opacity="0.85" />
        <path d="M5.5 13.5L10 17.5L18.5 8" />
      </svg>
    </span>
  );
}

function SunIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
    </svg>
  );
}

export function AppHeader({
  lang,
  isOnboarding,
  colorMode,
  onToggleColorMode,
}: AppHeaderProps) {
  const dict = lang === "hi" ? hi : en;
  const isDark = colorMode === "dark";

  const brandContent = (
    <>
      <BrandMark />
      <span className="text-[16px] font-bold leading-[1.35] tracking-tight text-main">
        {dict.app.name}
      </span>
    </>
  );

  return (
    <header
      className="sticky top-0 z-30 w-full border-b border-border-subtle bg-card/95 backdrop-blur-xs"
      style={{
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingLeft: "env(safe-area-inset-left, 0px)",
        paddingRight: "env(safe-area-inset-right, 0px)",
      }}
    >
      <div className="mx-auto flex h-12 max-w-md items-center justify-between gap-2 px-4">
        {isOnboarding ? (
          <div className="flex min-w-0 items-center gap-2">{brandContent}</div>
        ) : (
          <Link
            href="/"
            prefetch={false}
            className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg pr-1.5 transition-opacity hover:opacity-85"
          >
            {brandContent}
          </Link>
        )}

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden whitespace-nowrap rounded-full bg-muted-surface px-2.5 py-1 text-[12px] font-medium leading-[1.4] text-muted sm:inline-flex">
            {dict.app.shortTagline}
          </span>

          <button
            type="button"
            aria-pressed={isDark}
            aria-label={isDark ? dict.app.switchToLight : dict.app.switchToDark}
            onClick={onToggleColorMode}
            className="tap-target inline-flex shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-muted-surface hover:text-main"
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </div>
    </header>
  );
}
