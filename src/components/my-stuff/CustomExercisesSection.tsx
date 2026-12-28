"use client";

import { useState, type FormEvent } from "react";
import type { Dictionary } from "@/core/i18n/en";
import {
  VALID_EQUIPMENT_IDS,
  VALID_EXERCISE_CATEGORIES,
  VALID_SPORT_TAGS,
  type CustomExercise,
  type DefaultCatalogId,
  type EquipmentId,
  type ExerciseCategory,
  type Language,
  type Layer1Exercise,
  type SportTag,
} from "@/core/types/models";

export interface NewCustomExerciseInput {
  readonly name: string;
  readonly description: string;
  readonly equipmentIds: readonly EquipmentId[];
  readonly category: ExerciseCategory;
  readonly sportTags: readonly SportTag[];
  readonly repsOrDuration: string;
}

interface CustomExercisesSectionProps {
  readonly layer1Exercises: readonly Layer1Exercise[];
  readonly customExercises: readonly CustomExercise[];
  readonly hiddenDefaultIds: readonly DefaultCatalogId[];
  readonly dict: Dictionary;
  readonly lang: Language;
  readonly onAddExercise: (input: NewCustomExerciseInput) => void;
  readonly onDeleteExercise: (id: string) => void;
  readonly onToggleHideDefault: (id: DefaultCatalogId) => void;
  readonly onRestoreDefaults: (ids: readonly DefaultCatalogId[]) => void;
}

const CATEGORY_LABELS: Record<
  ExerciseCategory,
  { readonly en: string; readonly hi: string }
> = {
  normal: { en: "Normal", hi: "नॉर्मल" },
  low_battery: { en: "Low Battery", hi: "लो बैटरी" },
  cooldown: { en: "Cool-Down", hi: "कूल-डाउन" },
};

export function CustomExercisesSection({
  layer1Exercises,
  customExercises,
  hiddenDefaultIds,
  dict,
  lang,
  onAddExercise,
  onDeleteExercise,
  onToggleHideDefault,
  onRestoreDefaults,
}: CustomExercisesSectionProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [reps, setReps] = useState("");
  const [category, setCategory] = useState<ExerciseCategory>("normal");
  const [equipmentIds, setEquipmentIds] = useState<readonly EquipmentId[]>([
    "floor_only",
  ]);
  const [sportTags, setSportTags] = useState<readonly SportTag[]>(["general"]);
  const [error, setError] = useState<string | null>(null);
  const [showDefaults, setShowDefaults] = useState(false);

  const hiddenExIds = layer1Exercises
    .map((e) => e.id)
    .filter((id) => hiddenDefaultIds.includes(id));
  const allDefaultsHidden =
    layer1Exercises.length > 0 && hiddenExIds.length === layer1Exercises.length;

  const toggleEquipment = (id: EquipmentId): void => {
    setEquipmentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleTag = (tag: SportTag): void => {
    setSportTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length === 0) {
      setError(dict.myStuff.requiredField);
      return;
    }
    setError(null);
    onAddExercise({
      name: trimmed,
      description:
        description.trim() ||
        (lang === "hi" ? "आराम से और सही ढंग से करो।" : "Move steadily with calm breath."),
      equipmentIds: equipmentIds.length > 0 ? equipmentIds : ["floor_only"],
      category,
      sportTags: sportTags.length > 0 ? sportTags : ["general"],
      repsOrDuration: reps.trim() || (lang === "hi" ? "10 बार" : "10 reps"),
    });
    setName("");
    setDescription("");
    setReps("");
  };

  return (
    <section className="space-y-4 rounded-2xl border border-border-subtle bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[16px] font-semibold leading-[1.45] text-main">
          {dict.myStuff.exercisesSection}
        </h2>
        <span className="text-[12px] font-medium text-muted">
          {customExercises.length} {lang === "hi" ? "कस्टम" : "custom"}
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="space-y-1">
            <label
              htmlFor="ce-name"
              className="block text-[13px] font-medium text-main"
            >
              {lang === "hi" ? "कसरत का नाम" : "Exercise name"}
            </label>
            <input
              id="ce-name"
              type="text"
              maxLength={48}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder={
                lang === "hi" ? "जैसे छत पर रस्सी कूद" : "e.g. Stair Climb"
              }
              className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label
              htmlFor="ce-reps"
              className="block text-[13px] font-medium text-main"
            >
              {lang === "hi" ? "कितनी बार / समय" : "Reps or duration"}
            </label>
            <input
              id="ce-reps"
              type="text"
              maxLength={28}
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              placeholder={lang === "hi" ? "10 बार / 30 सेकंड" : "10 reps / 30 sec"}
              className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="ce-desc"
            className="block text-[13px] font-medium text-main"
          >
            {lang === "hi" ? "छोटा नोट (ऑप्शनल)" : "Short note (optional)"}
          </label>
          <input
            id="ce-desc"
            type="text"
            maxLength={120}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              lang === "hi" ? "आसान शब्दों में लिख दो" : "Plain-language cue"
            }
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-[16px] text-main focus:border-accent focus:outline-none"
          />
        </div>

        <fieldset className="space-y-1.5">
          <legend className="text-[13px] font-medium text-main">
            {lang === "hi" ? "कहाँ दिखे?" : "Category"}
          </legend>
          <div className="grid grid-cols-3 gap-1.5">
            {VALID_EXERCISE_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat)}
                  className={`min-h-[40px] rounded-lg border px-2 py-1 text-[12px] font-semibold transition-colors ${
                    active
                      ? "border-accent bg-accent-soft text-accent-soft-text"
                      : "border-border-subtle bg-surface text-muted"
                  }`}
                >
                  {CATEGORY_LABELS[cat][lang]}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-1.5">
          <legend className="text-[13px] font-medium text-main">
            {dict.onboarding.equipmentLabel}
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {VALID_EQUIPMENT_IDS.map((eq) => {
              const active = equipmentIds.includes(eq);
              return (
                <button
                  key={eq}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleEquipment(eq)}
                  className={`min-h-[38px] rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                    active
                      ? "border-accent bg-accent-soft text-accent-soft-text"
                      : "border-border-subtle bg-surface text-muted"
                  }`}
                >
                  {dict.equipment[eq]}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-1.5">
          <legend className="text-[13px] font-medium text-main">
            {lang === "hi" ? "टैग्स (ऑप्शनल)" : "Sport tags (optional)"}
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {VALID_SPORT_TAGS.map((tag) => {
              const active = sportTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleTag(tag)}
                  className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-[12px] font-medium capitalize transition-colors ${
                    active
                      ? "border-accent bg-accent-soft text-accent-soft-text"
                      : "border-border-subtle bg-surface text-muted"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </fieldset>

        {error && (
          <p role="status" className="text-[13px] text-muted">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="tap-target inline-flex w-full items-center justify-center rounded-xl bg-accent px-4 py-2.5 text-[14px] font-semibold text-accent-on transition-colors hover:bg-accent-hover"
        >
          + {dict.common.add}
        </button>
      </form>

      {customExercises.length === 0 ? (
        <p className="text-[13px] text-muted">{dict.myStuff.customEmpty}</p>
      ) : (
        <ul className="space-y-1.5">
          {customExercises.map((ex) => (
            <li
              key={ex.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-3 py-1.5"
            >
              <div className="min-w-0">
                <p className="text-[14px] font-medium text-main">{ex.name}</p>
                <p className="text-[12px] text-muted">
                  {CATEGORY_LABELS[ex.category][lang]} · {ex.repsOrDuration}
                </p>
              </div>
              <button
                type="button"
                aria-label={`${dict.common.delete} ${ex.name}`}
                onClick={() => onDeleteExercise(ex.id)}
                className="tap-target rounded-lg px-2.5 text-[13px] font-medium text-muted hover:bg-muted-surface hover:text-main"
              >
                {dict.common.delete}
              </button>
            </li>
          ))}
        </ul>
      )}

      {allDefaultsHidden && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted-surface px-3 py-2.5 text-[13px] text-main">
          <span>
            {lang === "hi"
              ? "सारी पहले से मौजूद कसरत छुपी हुई हैं।"
              : "All built-in exercises are hidden."}
          </span>
          <button
            type="button"
            onClick={() => onRestoreDefaults(hiddenExIds)}
            className="tap-target rounded-lg border border-border-subtle bg-card px-3 text-[13px] font-semibold text-accent-soft-text"
          >
            {lang === "hi" ? "वापस लाओ" : "Restore defaults"}
          </button>
        </div>
      )}

      <div className="motif-divider pt-3">
        <button
          type="button"
          aria-expanded={showDefaults}
          onClick={() => setShowDefaults((prev) => !prev)}
          className="tap-target flex w-full items-center justify-between rounded-xl px-2 text-[14px] font-semibold text-main hover:bg-muted-surface"
        >
          <span>
            {dict.myStuff.defaultsToggleLabel} ({layer1Exercises.length})
            {hiddenExIds.length > 0 && (
              <span className="ml-1.5 text-[12px] font-normal text-muted">
                · {hiddenExIds.length} {dict.myStuff.hiddenLabel}
              </span>
            )}
          </span>
          <span aria-hidden="true">{showDefaults ? "−" : "+"}</span>
        </button>

        {showDefaults && (
          <div className="mt-2 max-h-60 space-y-1.5 overflow-y-auto pr-1">
            {hiddenExIds.length > 0 && (
              <button
                type="button"
                onClick={() => onRestoreDefaults(hiddenExIds)}
                className="min-h-[40px] w-full rounded-lg border border-border-subtle bg-accent-soft px-3 py-1.5 text-[13px] font-semibold text-accent-soft-text"
              >
                {lang === "hi"
                  ? "सारी छुपी कसरत वापस दिखाओ"
                  : "Restore hidden defaults"}
              </button>
            )}
            {layer1Exercises.map((ex) => {
              const hidden = hiddenDefaultIds.includes(ex.id);
              return (
                <div
                  key={ex.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-3 py-1.5"
                >
                  <span
                    className={`min-w-0 text-[13px] ${
                      hidden ? "text-muted line-through" : "text-main"
                    }`}
                  >
                    {ex.name[lang]}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleHideDefault(ex.id)}
                    className={`tap-target shrink-0 rounded-lg border px-2.5 text-[12px] font-semibold ${
                      hidden
                        ? "border-accent bg-accent-soft text-accent-soft-text"
                        : "border-border-subtle bg-card text-muted"
                    }`}
                  >
                    {hidden ? dict.common.show : dict.common.hide}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
