"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import { ThemeMotif } from "@/components/layout/ThemeMotif";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { DataBackupCard } from "@/components/profile/DataBackupCard";
import { IdentityCard } from "@/components/profile/IdentityCard";
import { MetricsEditorCard } from "@/components/profile/MetricsEditorCard";
import { PreferencesEditorCard } from "@/components/profile/PreferencesEditorCard";
import { en } from "@/core/i18n/en";
import { hi } from "@/core/i18n/hi";
import type { BackupV1 } from "@/core/types/models";
import {
  exportBackupV1,
  importBackupV1,
  triggerBackupDownload,
} from "@/lib/backup";
import { formatLocalDateKey } from "@/lib/date";
import { db, saveProfile } from "@/lib/db";

export default function ProfilePage() {
  const [writeError, setWriteError] = useState<string | null>(null);
  const [importVersion, setImportVersion] = useState(0);
  const profile = useLiveQuery(() => db.profile.get("user"), []);

  if (!profile) {
    return <PageSkeleton />;
  }

  const dict = profile.lang === "hi" ? hi : en;

  const runWrite = async (action: () => Promise<unknown>): Promise<void> => {
    try {
      setWriteError(null);
      await action();
    } catch {
      setWriteError(dict.errors.storageUnavailableBody);
    }
  };

  const handleExport = async (): Promise<void> => {
    const backup = await exportBackupV1();
    triggerBackupDownload(backup, formatLocalDateKey());
  };

  const handleConfirmImport = async (backup: BackupV1): Promise<void> => {
    await importBackupV1(backup);
    setImportVersion((prev) => prev + 1);
  };

  return (
    <section className="space-y-4">
      <header className="overflow-hidden rounded-2xl border border-border-subtle bg-card">
        <ThemeMotif />
        <div className="space-y-1 p-4">
          <h1 className="text-[20px] font-bold leading-[1.4] text-main">
            {dict.nav.profile}
          </h1>
          <p className="text-[13px] text-muted">{dict.app.offlineNote}</p>
        </div>
      </header>

      {writeError && (
        <p
          role="status"
          className="rounded-xl border border-border-subtle bg-muted-surface px-3.5 py-2.5 text-[13px] text-main"
        >
          {writeError}
        </p>
      )}

      <IdentityCard
        key={`identity-${importVersion}`}
        initialName={profile.name}
        avatarId={profile.avatarId}
        lang={profile.lang}
        dict={dict}
        onSaveName={(name) => {
          void runWrite(() => saveProfile({ ...profile, name }));
        }}
        onSelectAvatar={(avatarId) => {
          void runWrite(() => saveProfile({ ...profile, avatarId }));
        }}
        onToggleLang={(lang) => {
          void runWrite(() => saveProfile({ ...profile, lang }));
        }}
      />

      <MetricsEditorCard
        key={`metrics-${importVersion}`}
        profile={profile}
        dict={dict}
        onSaveMetrics={(patch) => {
          void runWrite(() => saveProfile({ ...profile, ...patch }));
        }}
      />

      <PreferencesEditorCard
        profile={profile}
        dict={dict}
        lang={profile.lang}
        onUpdateDiet={(diet) => {
          void runWrite(() => saveProfile({ ...profile, diet }));
        }}
        onUpdateWeeklyDays={(weeklyDays) => {
          void runWrite(() => saveProfile({ ...profile, weeklyDays }));
        }}
        onToggleEquipment={(eqId) => {
          const exists = profile.equipmentIds.includes(eqId);
          const equipmentIds = exists
            ? profile.equipmentIds.filter((item) => item !== eqId)
            : [...profile.equipmentIds, eqId];
          void runWrite(() => saveProfile({ ...profile, equipmentIds }));
        }}
        onUpdateTheme={(sportTheme) => {
          void runWrite(() => saveProfile({ ...profile, sportTheme }));
        }}
      />

      <DataBackupCard
        dict={dict}
        lang={profile.lang}
        onExport={handleExport}
        onConfirmImport={handleConfirmImport}
      />
    </section>
  );
}
