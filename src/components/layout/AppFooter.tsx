"use client";

import { en } from "@/core/i18n/en";
import { hi } from "@/core/i18n/hi";
import type { Language } from "@/core/types/models";

interface AppFooterProps {
  readonly lang: Language;
}

export function AppFooter({ lang }: AppFooterProps) {
  const dict = lang === "hi" ? hi : en;

  return (
    <footer className="mt-6 border-t border-divider pt-3.5 text-center">
      <p className="text-[12px] font-medium leading-[1.5] text-muted">
        {dict.app.footerLine}
      </p>
    </footer>
  );
}
