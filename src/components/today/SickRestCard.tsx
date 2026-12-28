"use client";

import type { Dictionary } from "@/core/i18n/en";

interface SickRestCardProps {
  readonly dict: Dictionary;
  readonly onFeelingBetter: () => void;
}

export function SickRestCard({ dict, onFeelingBetter }: SickRestCardProps) {
  return (
    <article className="space-y-4 rounded-2xl border border-border-subtle bg-card p-5">
      <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent-soft-text">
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
      </div>
      <div className="space-y-1.5">
        <h2 className="text-[18px] font-semibold leading-[1.4] text-main">
          {dict.today.sickCardTitle}
        </h2>
        <p className="text-[15px] leading-[1.55] text-muted">
          {dict.today.sickCardBody}
        </p>
      </div>
      <button
        type="button"
        onClick={onFeelingBetter}
        className="tap-target inline-flex w-full items-center justify-center rounded-xl bg-accent px-4 py-2.5 text-[15px] font-semibold text-accent-on transition-colors hover:bg-accent-hover"
      >
        {dict.today.feelingBetter}
      </button>
    </article>
  );
}
