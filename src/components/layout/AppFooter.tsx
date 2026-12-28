"use client";

import { useEffect, useRef, useState } from "react";
import { en } from "@/core/i18n/en";
import { hi } from "@/core/i18n/hi";
import type { Language } from "@/core/types/models";

interface AppFooterProps {
  readonly lang: Language;
}

// Swap to https://github.com/syedmoinhussain9/thodafit once the repository is made public.
const GITHUB_URL = "https://github.com/syedmoinhussain9";

export function AppFooter({ lang }: AppFooterProps) {
  const dict = lang === "hi" ? hi : en;
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [shareNotice, setShareNotice] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (privacyOpen && !dialog.open) {
      dialog.showModal();
    } else if (!privacyOpen && dialog.open) {
      dialog.close();
      triggerRef.current?.focus();
    }
  }, [privacyOpen]);

  const showNotice = (msg: string): void => {
    setShareNotice(msg);
    window.setTimeout(() => setShareNotice(null), 2600);
  };

  const handleShare = async (): Promise<void> => {
    const url = window.location.origin;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: dict.app.name,
          text: `${dict.app.name} — ${dict.app.tagline}`,
          url,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        // Fall through to clipboard copy if share API rejects.
      }
    }

    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      try {
        await navigator.clipboard.writeText(url);
        showNotice(dict.app.linkCopied);
        return;
      } catch {
        // Fall through to calm manual hint if clipboard access is blocked.
      }
    }

    showNotice(dict.app.shareUnavailable);
  };

  return (
    <>
      <footer className="mt-8 border-t border-divider pt-4 text-center">
        <p className="text-[12px] leading-[1.55] text-muted">
          {dict.app.footerCopyright}
        </p>

        <div className="mt-1 flex flex-wrap items-center justify-center gap-x-1 text-[12px] font-medium text-muted">
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="inline-flex min-h-11 items-center rounded-lg px-2 transition-colors hover:bg-muted-surface hover:text-main"
          >
            {dict.app.privacyLink}
          </button>

          <span aria-hidden="true" className="opacity-50">
            ·
          </span>

          <button
            type="button"
            onClick={() => {
              void handleShare();
            }}
            className="inline-flex min-h-11 items-center rounded-lg px-2 transition-colors hover:bg-muted-surface hover:text-main"
          >
            {dict.app.shareLink}
          </button>

          <span aria-hidden="true" className="opacity-50">
            ·
          </span>

          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-lg px-2 transition-colors hover:bg-muted-surface hover:text-main"
          >
            {dict.app.githubLink}
          </a>
        </div>

        {shareNotice && (
          <p
            role="status"
            aria-live="polite"
            className="mt-1 text-[12px] font-medium text-accent-soft-text"
          >
            {shareNotice}
          </p>
        )}
      </footer>

      <dialog
        ref={dialogRef}
        aria-labelledby="privacy-dialog-title"
        onCancel={(e) => {
          e.preventDefault();
          setPrivacyOpen(false);
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border-subtle bg-card p-0 text-main shadow-xl"
      >
        <div className="space-y-4 p-5">
          <div className="flex items-start justify-between gap-2">
            <h1
              id="privacy-dialog-title"
              className="text-[18px] font-bold leading-[1.35] text-main"
            >
              {dict.app.privacyTitle}
            </h1>
            <button
              type="button"
              autoFocus
              aria-label={dict.common.close}
              onClick={() => setPrivacyOpen(false)}
              className="tap-target inline-flex shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface px-3 text-[13px] font-medium text-main transition-colors hover:bg-muted-surface"
            >
              {dict.common.close}
            </button>
          </div>

          <ul className="space-y-2.5 text-[14px] leading-[1.55] text-muted">
            {dict.app.privacyPoints.map((point, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-border-subtle bg-surface p-3 text-main"
              >
                {point}
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
