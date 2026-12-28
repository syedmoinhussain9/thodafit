"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import { ThemeMotif } from "@/components/layout/ThemeMotif";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import {
  CustomExercisesSection,
  type NewCustomExerciseInput,
} from "@/components/my-stuff/CustomExercisesSection";
import {
  CustomFoodsSection,
  type NewCustomFoodInput,
} from "@/components/my-stuff/CustomFoodsSection";
import { CustomMessagesSection } from "@/components/my-stuff/CustomMessagesSection";
import { KhelKiPathshala } from "@/components/my-stuff/KhelKiPathshala";
import rawFoods from "@/core/catalogs/desi_foods.json";
import rawExercises from "@/core/catalogs/exercises.json";
import rawMessages from "@/core/catalogs/messages.json";
import rawGuides from "@/core/catalogs/sports_guide.json";
import { en } from "@/core/i18n/en";
import { hi } from "@/core/i18n/hi";
import type {
  DefaultCatalogId,
  GuideSportId,
  Layer1Exercise,
  Layer1Food,
  Layer1Message,
  Layer1SportGuide,
  MessageTrigger,
} from "@/core/types/models";
import { db, toggleHiddenDefaultId } from "@/lib/db";
import { createId } from "@/lib/id";

const LAYER1_EXERCISES = rawExercises as unknown as readonly Layer1Exercise[];
const LAYER1_FOODS = rawFoods as unknown as readonly Layer1Food[];
const LAYER1_MESSAGES = rawMessages as unknown as readonly Layer1Message[];
const LAYER1_GUIDES = rawGuides as unknown as readonly Layer1SportGuide[];

type SubTab = "guides" | "custom";

export default function MyStuffPage() {
  const [subTab, setSubTab] = useState<SubTab>("guides");
  const [selectedSportId, setSelectedSportId] =
    useState<GuideSportId>("badminton");
  const [writeError, setWriteError] = useState<string | null>(null);

  const data = useLiveQuery(async () => {
    const [
      profile,
      customFoods,
      customExercises,
      customMessages,
      preferences,
    ] = await Promise.all([
      db.profile.get("user"),
      db.customFoods.toArray(),
      db.customExercises.toArray(),
      db.customMessages.toArray(),
      db.preferences.get("prefs"),
    ]);
    return {
      profile: profile ?? null,
      customFoods,
      customExercises,
      customMessages,
      hiddenDefaultIds: preferences?.hiddenDefaultIds ?? [],
    };
  }, []);

  if (!data?.profile) {
    return <PageSkeleton />;
  }

  const profile = data.profile;
  const dict = profile.lang === "hi" ? hi : en;

  const runWrite = async (action: () => Promise<unknown>): Promise<void> => {
    try {
      setWriteError(null);
      await action();
    } catch {
      setWriteError(dict.errors.storageUnavailableBody);
    }
  };

  const handleRestoreDefaults = (idsToRestore: readonly DefaultCatalogId[]): void => {
    void runWrite(async () => {
      const current = (await db.preferences.get("prefs")) ?? {
        id: "prefs" as const,
        hiddenDefaultIds: [],
      };
      const removeSet = new Set<string>(idsToRestore);
      await db.preferences.put({
        ...current,
        id: "prefs",
        hiddenDefaultIds: current.hiddenDefaultIds.filter(
          (id) => !removeSet.has(id)
        ),
      });
    });
  };

  const handleAddFood = (input: NewCustomFoodInput): void => {
    void runWrite(() =>
      db.customFoods.put({
        id: createId(),
        name: input.name,
        unit: input.unit,
        calories: input.calories,
        protein: input.protein,
        diet: input.diet,
        isSweet: input.isSweet,
        isSupplement: input.isSupplement,
        createdAt: Date.now(),
      })
    );
  };

  const handleAddExercise = (input: NewCustomExerciseInput): void => {
    void runWrite(() =>
      db.customExercises.put({
        id: createId(),
        name: input.name,
        description: input.description,
        equipmentIds: [...input.equipmentIds],
        category: input.category,
        sportTags: [...input.sportTags],
        repsOrDuration: input.repsOrDuration,
        createdAt: Date.now(),
      })
    );
  };

  const handleAddMessage = (trigger: MessageTrigger, text: string): void => {
    void runWrite(() =>
      db.customMessages.put({
        id: createId(),
        trigger,
        text,
        createdAt: Date.now(),
      })
    );
  };

  return (
    <section className="space-y-4">
      <header className="overflow-hidden rounded-2xl border border-border-subtle bg-card">
        <ThemeMotif />
        <div className="space-y-3 p-4">
          <h1 className="text-[20px] font-bold leading-[1.4] text-main">
            {dict.nav.myStuff}
          </h1>

          <div
            role="tablist"
            aria-label={dict.nav.myStuff}
            className="grid grid-cols-2 gap-1.5 rounded-xl border border-border-subtle bg-muted-surface p-1"
          >
            {(
              [
                { id: "guides", label: dict.myStuff.guidesTab },
                { id: "custom", label: dict.myStuff.customTab },
              ] as const
            ).map((tab) => {
              const selected = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`mystuff-tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`mystuff-panel-${tab.id}`}
                  onClick={() => setSubTab(tab.id)}
                  className={`tap-target rounded-lg px-2.5 py-2 text-[13px] leading-[1.4] transition-colors ${
                    selected
                      ? "bg-card font-semibold text-accent-soft-text shadow-xs"
                      : "font-medium text-muted hover:text-main"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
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

      {subTab === "guides" ? (
        <div
          id="mystuff-panel-guides"
          role="tabpanel"
          aria-labelledby="mystuff-tab-guides"
        >
          <KhelKiPathshala
            guides={LAYER1_GUIDES}
            selectedSportId={selectedSportId}
            dict={dict}
            lang={profile.lang}
            onSelectSport={setSelectedSportId}
          />
        </div>
      ) : (
        <div
          id="mystuff-panel-custom"
          role="tabpanel"
          aria-labelledby="mystuff-tab-custom"
          className="space-y-4"
        >
          <CustomFoodsSection
            layer1Foods={LAYER1_FOODS}
            customFoods={data.customFoods}
            hiddenDefaultIds={data.hiddenDefaultIds}
            defaultDiet={profile.diet}
            dict={dict}
            lang={profile.lang}
            onAddFood={handleAddFood}
            onDeleteFood={(id) => {
              void runWrite(() => db.customFoods.delete(id));
            }}
            onToggleHideDefault={(id) => {
              void runWrite(() => toggleHiddenDefaultId(id));
            }}
            onRestoreDefaults={handleRestoreDefaults}
          />

          <CustomExercisesSection
            layer1Exercises={LAYER1_EXERCISES}
            customExercises={data.customExercises}
            hiddenDefaultIds={data.hiddenDefaultIds}
            dict={dict}
            lang={profile.lang}
            onAddExercise={handleAddExercise}
            onDeleteExercise={(id) => {
              void runWrite(() => db.customExercises.delete(id));
            }}
            onToggleHideDefault={(id) => {
              void runWrite(() => toggleHiddenDefaultId(id));
            }}
            onRestoreDefaults={handleRestoreDefaults}
          />

          <CustomMessagesSection
            layer1Messages={LAYER1_MESSAGES}
            customMessages={data.customMessages}
            hiddenDefaultIds={data.hiddenDefaultIds}
            dict={dict}
            lang={profile.lang}
            onAddMessage={handleAddMessage}
            onDeleteMessage={(id) => {
              void runWrite(() => db.customMessages.delete(id));
            }}
            onToggleHideDefault={(id) => {
              void runWrite(() => toggleHiddenDefaultId(id));
            }}
            onRestoreDefaults={handleRestoreDefaults}
          />
        </div>
      )}
    </section>
  );
}
