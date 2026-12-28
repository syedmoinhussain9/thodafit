"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { AvatarIcon } from "@/components/avatars/AvatarIcon";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { ThemeMotif } from "@/components/layout/ThemeMotif";
import { calculateHealthTargets } from "@/core/engines/bmiBmr";
import { en } from "@/core/i18n/en";
import { hi } from "@/core/i18n/hi";
import { db } from "@/lib/db";

export default function TodayPage() {
  const profile = useLiveQuery(() => db.profile.get("user"), []);

  if (!profile) {
    return <PageSkeleton />;
  }

  const dict = profile.lang === "hi" ? hi : en;
  const targets = calculateHealthTargets({
    heightCm: profile.heightCm,
    weightKg: profile.weightKg,
    age: profile.age,
    sex: profile.sex,
    weeklyDays: profile.weeklyDays,
  });

  const displayName =
    profile.name.trim() || (profile.lang === "hi" ? "दोस्त" : "Friend");

  return (
    <section className="space-y-4">
      <header className="overflow-hidden rounded-2xl border border-border-subtle bg-card">
        <ThemeMotif />
        <div className="flex items-center justify-between gap-3 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-soft-text">
              <AvatarIcon avatarId={profile.avatarId} className="h-9 w-9" />
            </div>
            <div className="min-w-0">
              <h1 className="text-[20px] font-bold leading-[1.4] text-main">
                {dict.today.greetingPrefix}, {displayName}
              </h1>
              <p className="text-[13px] font-medium leading-[1.45] text-muted">
                {dict.themes[profile.sportTheme]}
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-accent-soft px-3 py-1.5 text-[13px] font-semibold leading-[1.35] text-accent-soft-text">
            {profile.lang === "en" ? "EN" : "हिं"}
          </span>
        </div>
      </header>

      <article className="space-y-3 rounded-2xl border border-border-subtle bg-card p-4">
        <h2 className="text-[16px] font-semibold leading-[1.45] text-main">
          {dict.profile.metricsTitle}
        </h2>
        <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted-surface p-3.5">
          <div>
            <p className="text-[12px] font-medium text-muted">BMI</p>
            <p className="text-[18px] font-bold text-main">{targets.bmi}</p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-muted">BMR</p>
            <p className="text-[18px] font-bold text-main">{targets.bmr}</p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-muted">
              {dict.common.kcal}
            </p>
            <p className="text-[18px] font-bold text-accent-soft-text">
              ~{targets.dailyCalories}
            </p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-muted">
              {dict.common.protein}
            </p>
            <p className="text-[18px] font-bold text-accent-soft-text">
              ~{targets.dailyProteinG}g
            </p>
          </div>
        </div>
        <p className="text-[14px] leading-[1.5] text-muted">
          {dict.today.roughBaselineNote}
        </p>
      </article>
    </section>
  );
}
