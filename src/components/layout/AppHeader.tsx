"use client";

import Link from "next/link";
import { en } from "@/core/i18n/en";
import { hi } from "@/core/i18n/hi";
import type { Language } from "@/core/types/models";

interface AppHeaderProps {
  readonly lang: Language;
  readonly isOnboarding: boolean;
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

export function AppHeader({ lang, isOnboarding }: AppHeaderProps) {
  const dict = lang === "hi" ? hi : en;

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
            className="flex min-h-[44px] min-w-0 items-center gap-2 rounded-lg pr-1.5 transition-opacity hover:opacity-85"
          >
            {brandContent}
          </Link>
        )}

        <span className="shrink-0 whitespace-nowrap rounded-full bg-muted-surface px-2.5 py-1 text-[12px] font-medium leading-[1.4] text-muted">
          {dict.app.shortTagline}
        </span>
      </div>
    </header>
  );
}
