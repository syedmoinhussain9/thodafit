"use client";

import { resolveText } from "@/core/engines/catalogMerger";
import type { Language, MergedMessage } from "@/core/types/models";

interface ChillMessageBannerProps {
  readonly message: MergedMessage | null;
  readonly lang: Language;
}

export function ChillMessageBanner({ message, lang }: ChillMessageBannerProps) {
  if (!message) return null;

  const text = resolveText(message.text, lang);

  return (
    <aside
      aria-live="polite"
      className="rounded-2xl border border-border-subtle bg-accent-soft px-4 py-3"
    >
      <p className="text-[14px] font-medium leading-[1.55] text-accent-soft-text">
        {text}
      </p>
    </aside>
  );
}
