"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useMemo, useRef, useState } from "react";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { ChillMessageBanner } from "@/components/today/ChillMessageBanner";
import { EatCard } from "@/components/today/EatCard";
import { MoveCard } from "@/components/today/MoveCard";
import { ShadowBoxingModal } from "@/components/today/ShadowBoxingModal";
import { SickRestCard } from "@/components/today/SickRestCard";
import { TopBar } from "@/components/today/TopBar";
import { WalkAndSleepCard } from "@/components/today/WalkAndSleepCard";
import rawFoods from "@/core/catalogs/desi_foods.json";
import rawExercises from "@/core/catalogs/exercises.json";
import rawMessages from "@/core/catalogs/messages.json";
import { calculateHealthTargets } from "@/core/engines/bmiBmr";
import {
  mergeCatalogs,
  selectChillMessage,
} from "@/core/engines/catalogMerger";
import { generateDailyRoutine } from "@/core/engines/chartGenerator";
import { getNaturalFoodSwaps } from "@/core/engines/naturalSwap";
import { en } from "@/core/i18n/en";
import { hi } from "@/core/i18n/hi";
import type {
  Layer1Exercise,
  Layer1Food,
  Layer1Message,
  LocalDateKey,
  MergedFood,
  WalkPace,
} from "@/core/types/models";
import { diffCalendarDays, formatLocalDateKey } from "@/lib/date";
import {
  addFoodEntry,
  addWalkEntry,
  createEmptyDailyLog,
  db,
  deleteFoodEntry,
  deleteWalkEntry,
  saveProfile,
  saveSleepHours,
  setDailyLowBattery,
  toggleExerciseCompletion,
} from "@/lib/db";

const LAYER1_EXERCISES = rawExercises as unknown as readonly Layer1Exercise[];
const LAYER1_FOODS = rawFoods as unknown as readonly Layer1Food[];
const LAYER1_MESSAGES = rawMessages as unknown as readonly Layer1Message[];

export default function TodayPage() {
  const [todayKey, setTodayKey] = useState<LocalDateKey>(() =>
    formatLocalDateKey()
  );
  const [shadowOpen, setShadowOpen] = useState(false);
  const [writeError, setWriteError] = useState<string | null>(null);
  const shadowButtonRef = useRef<HTMLButtonElement | null>(null);

  // Refresh local YYYY-MM-DD key if app stays open past midnight.
  useEffect(() => {
    const refreshDate = (): void => {
      const next = formatLocalDateKey();
      setTodayKey((prev) => (prev === next ? prev : next));
    };
    const onVisibility = (): void => {
      if (document.visibilityState === "visible") refreshDate();
    };
    window.addEventListener("focus", refreshDate);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("focus", refreshDate);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const data = useLiveQuery(async () => {
    const [
      profile,
      dailyLog,
      previousLog,
      customFoods,
      customExercises,
      customMessages,
      preferences,
    ] = await Promise.all([
      db.profile.get("user"),
      db.dailyLogs.get(todayKey),
      db.dailyLogs.where("date").below(todayKey).last(),
      db.customFoods.toArray(),
      db.customExercises.toArray(),
      db.customMessages.toArray(),
      db.preferences.get("prefs"),
    ]);

    return {
      profile: profile ?? null,
      dailyLog: dailyLog ?? createEmptyDailyLog(todayKey),
      previousLog: previousLog ?? null,
      customFoods,
      customExercises,
      customMessages,
      hiddenDefaultIds: preferences?.hiddenDefaultIds ?? [],
    };
  }, [todayKey]);

  const merged = useMemo(() => {
    if (!data) return null;
    return mergeCatalogs({
      layer1Exercises: LAYER1_EXERCISES,
      layer1Foods: LAYER1_FOODS,
      layer1Messages: LAYER1_MESSAGES,
      customExercises: data.customExercises,
      customFoods: data.customFoods,
      customMessages: data.customMessages,
      hiddenDefaultIds: data.hiddenDefaultIds,
    });
  }, [data]);

  const routine = useMemo(() => {
    if (!data?.profile || !merged) return null;
    return generateDailyRoutine({
      dateKey: todayKey,
      sportTheme: data.profile.sportTheme,
      equipmentIds: data.profile.equipmentIds,
      exercises: merged.exercises,
      isLowBattery: data.dailyLog.isLowBattery,
    });
  }, [data, merged, todayKey]);

  const chillMessage = useMemo(() => {
    if (!data?.profile || !merged) return null;
    const isReturnGap =
      data.previousLog !== null &&
      diffCalendarDays(data.previousLog.date, todayKey) >= 3;

    return selectChillMessage({
      dateKey: todayKey,
      isSickMode: data.profile.isSickMode,
      isReturnGap,
      lastTrigger: data.dailyLog.lastTrigger,
      sportTheme: data.profile.sportTheme,
      messages: merged.messages,
    });
  }, [data, merged, todayKey]);

  const swapResult = useMemo(() => {
    if (!data?.profile) return null;
    const totalSupplementProtein = data.dailyLog.foodEntries.reduce(
      (sum, entry) =>
        entry.snapshot?.isSupplement
          ? sum + entry.snapshot.protein * entry.qty
          : sum,
      0
    );
    if (totalSupplementProtein <= 0) return null;
    return getNaturalFoodSwaps({
      supplementProteinG: totalSupplementProtein,
      diet: data.profile.diet,
      foods: LAYER1_FOODS,
    });
  }, [data]);

  if (!data?.profile || !merged || !routine) {
    return <PageSkeleton />;
  }

  const profile = data.profile;
  const dict = profile.lang === "hi" ? hi : en;
  const targets = calculateHealthTargets({
    heightCm: profile.heightCm,
    weightKg: profile.weightKg,
    age: profile.age,
    sex: profile.sex,
    weeklyDays: profile.weeklyDays,
  });

  const runWrite = async (action: () => Promise<unknown>): Promise<void> => {
    try {
      setWriteError(null);
      await action();
    } catch {
      setWriteError(dict.errors.storageUnavailableBody);
    }
  };

  const handleToggleLang = (): void => {
    void runWrite(() =>
      saveProfile({ ...profile, lang: profile.lang === "en" ? "hi" : "en" })
    );
  };

  const handleToggleSickMode = (): void => {
    void runWrite(() =>
      saveProfile({ ...profile, isSickMode: !profile.isSickMode })
    );
  };

  const handleLogFood = (food: MergedFood): void => {
    void runWrite(() =>
      addFoodEntry(todayKey, {
        foodId: food.id,
        qty: 1,
        snapshot: {
          name: food.name,
          unit: food.unit,
          calories: food.calories,
          protein: food.protein,
          diet: food.diet,
          isSweet: food.isSweet,
          isSupplement: food.isSupplement,
        },
      })
    );
  };

  return (
    <section className="space-y-4">
      <TopBar
        profile={profile}
        dict={dict}
        onToggleLang={handleToggleLang}
        onToggleSickMode={handleToggleSickMode}
      />

      <ChillMessageBanner message={chillMessage} lang={profile.lang} />

      {writeError && (
        <p
          role="status"
          className="rounded-xl border border-border-subtle bg-muted-surface px-3.5 py-2.5 text-[13px] text-main"
        >
          {writeError}
        </p>
      )}

      {profile.isSickMode ? (
        <SickRestCard dict={dict} onFeelingBetter={handleToggleSickMode} />
      ) : (
        <MoveCard
          routine={routine}
          completedIds={data.dailyLog.completedExerciseIds}
          isLowBattery={data.dailyLog.isLowBattery}
          dict={dict}
          lang={profile.lang}
          shadowButtonRef={shadowButtonRef}
          onToggleExercise={(exerciseId, activeIds) => {
            void runWrite(() =>
              toggleExerciseCompletion(todayKey, exerciseId, activeIds)
            );
          }}
          onToggleLowBattery={() => {
            void runWrite(() =>
              setDailyLowBattery(todayKey, !data.dailyLog.isLowBattery)
            );
          }}
          onOpenShadowBoxing={() => setShadowOpen(true)}
        />
      )}

      <EatCard
        mergedFoods={merged.foods}
        allLayer1Foods={LAYER1_FOODS}
        customFoods={data.customFoods}
        foodEntries={data.dailyLog.foodEntries}
        targetCalories={targets.dailyCalories}
        targetProteinG={targets.dailyProteinG}
        diet={profile.diet}
        swapResult={swapResult}
        dict={dict}
        lang={profile.lang}
        onLogFood={handleLogFood}
        onDeleteEntry={(entryId) => {
          void runWrite(() => deleteFoodEntry(todayKey, entryId));
        }}
      />

      <WalkAndSleepCard
        walkEntries={data.dailyLog.walkEntries}
        sleepHours={data.dailyLog.sleepHours}
        dict={dict}
        lang={profile.lang}
        onAddWalk={(minutes: number, pace: WalkPace) => {
          void runWrite(() => addWalkEntry(todayKey, { minutes, pace }));
        }}
        onDeleteWalk={(entryId) => {
          void runWrite(() => deleteWalkEntry(todayKey, entryId));
        }}
        onSaveSleep={(hours) => {
          void runWrite(() => saveSleepHours(todayKey, hours));
        }}
      />

      <ShadowBoxingModal
        isOpen={shadowOpen}
        seedKey={todayKey}
        dict={dict}
        lang={profile.lang}
        returnFocusRef={shadowButtonRef}
        onClose={() => setShadowOpen(false)}
      />
    </section>
  );
}
