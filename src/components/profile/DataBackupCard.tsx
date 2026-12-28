"use client";

import { useRef, useState, type ChangeEvent } from "react";
import type { Dictionary } from "@/core/i18n/en";
import type {
  BackupImportErrorReason,
  BackupV1,
  Language,
} from "@/core/types/models";
import { parseBackupJson } from "@/lib/backup";

interface DataBackupCardProps {
  readonly dict: Dictionary;
  readonly lang: Language;
  readonly onExport: () => Promise<void>;
  readonly onConfirmImport: (backup: BackupV1) => Promise<void>;
}

function getBackupErrorText(
  reason: BackupImportErrorReason,
  dict: Dictionary
): string {
  if (reason === "too_large") return dict.errors.backupTooLarge;
  if (reason === "bad_version") return dict.errors.backupBadVersion;
  return dict.errors.backupInvalid;
}

export function DataBackupCard({
  dict,
  lang,
  onExport,
  onConfirmImport,
}: DataBackupCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pendingBackup, setPendingBackup] = useState<BackupV1 | null>(null);
  const [busy, setBusy] = useState(false);

  const handleExportClick = async (): Promise<void> => {
    setBusy(true);
    setStatusMessage(null);
    setPendingBackup(null);
    try {
      await onExport();
      setStatusMessage(dict.profile.exportDone);
    } catch {
      setStatusMessage(dict.errors.storageUnavailableBody);
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = async (
    event: ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const file = event.target.files?.[0];
    // Reset value immediately so re-selecting the same file still fires onChange.
    event.target.value = "";
    if (!file) return;

    setStatusMessage(null);
    setPendingBackup(null);

    if (file.size > 5 * 1024 * 1024) {
      setStatusMessage(dict.errors.backupTooLarge);
      return;
    }

    try {
      const text = await file.text();
      const parsed = parseBackupJson(text);
      if (!parsed.ok) {
        setStatusMessage(getBackupErrorText(parsed.reason, dict));
        return;
      }
      setPendingBackup(parsed.value);
    } catch {
      setStatusMessage(dict.errors.backupInvalid);
    }
  };

  const handleConfirmRestore = async (): Promise<void> => {
    if (!pendingBackup) return;
    setBusy(true);
    setStatusMessage(null);
    try {
      await onConfirmImport(pendingBackup);
      setPendingBackup(null);
      setStatusMessage(dict.profile.importDone);
    } catch {
      setStatusMessage(dict.errors.backupWriteFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="space-y-4 rounded-2xl border border-border-subtle bg-card p-4">
      <div className="space-y-1">
        <h2 className="text-[16px] font-semibold leading-[1.45] text-main">
          {dict.profile.backupTitle}
        </h2>
        <p className="text-[13px] leading-[1.5] text-muted">
          {dict.profile.backupHint}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            void handleExportClick();
          }}
          className="tap-target rounded-xl bg-accent px-4 py-2.5 text-[14px] font-semibold text-accent-on transition-colors hover:bg-accent-hover disabled:opacity-50"
        >
          {dict.profile.exportBtn}
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => fileInputRef.current?.click()}
          className="tap-target rounded-xl border border-border-subtle bg-surface px-4 py-2.5 text-[14px] font-semibold text-main transition-colors hover:bg-muted-surface disabled:opacity-50"
        >
          {dict.profile.importBtn}
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="sr-only"
        aria-label={dict.profile.importBtn}
        onChange={(e) => {
          void handleFileChange(e);
        }}
      />

      {pendingBackup && (
        <div
          role="region"
          aria-label="Confirm restore"
          className="space-y-3 rounded-xl border border-accent bg-accent-soft p-3.5"
        >
          <p className="text-[13px] font-medium leading-[1.5] text-accent-soft-text">
            {lang === "hi"
              ? `ये बैकअप इस फोन का डेटा बदल देगा (${pendingBackup.data.dailyLogs.length} दिन, ${pendingBackup.data.customFoods.length} कस्टम खाने)। पक्का वापस लाएँ?`
              : `This backup will replace current data on this device (${pendingBackup.data.dailyLogs.length} day logs, ${pendingBackup.data.customFoods.length} custom foods). Continue?`}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                void handleConfirmRestore();
              }}
              className="tap-target flex-1 rounded-xl bg-accent px-3 py-2 text-[14px] font-semibold text-accent-on transition-colors hover:bg-accent-hover disabled:opacity-50"
            >
              {lang === "hi" ? "हाँ, रिस्टोर करो" : "Yes, Restore"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setPendingBackup(null)}
              className="tap-target rounded-xl border border-border-subtle bg-card px-4 py-2 text-[14px] font-medium text-main transition-colors hover:bg-muted-surface"
            >
              {dict.common.cancel}
            </button>
          </div>
        </div>
      )}

      {statusMessage && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-xl border border-border-subtle bg-muted-surface px-3.5 py-2.5 text-[13px] leading-[1.5] text-main"
        >
          {statusMessage}
        </p>
      )}
    </article>
  );
}
