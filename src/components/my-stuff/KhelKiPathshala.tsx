"use client";

import type { Dictionary } from "@/core/i18n/en";
import type {
  GuideSportId,
  Language,
  Layer1SportGuide,
} from "@/core/types/models";

interface KhelKiPathshalaProps {
  readonly guides: readonly Layer1SportGuide[];
  readonly selectedSportId: GuideSportId;
  readonly dict: Dictionary;
  readonly lang: Language;
  readonly onSelectSport: (sportId: GuideSportId) => void;
}

const SPORT_LABELS: Record<GuideSportId, { readonly en: string; readonly hi: string }> = {
  tennis: { en: "Tennis", hi: "टेनिस" },
  badminton: { en: "Badminton", hi: "बैडमिंटन" },
  cricket: { en: "Cricket", hi: "क्रिकेट" },
  boxing: { en: "Boxing", hi: "बॉक्सिंग" },
};

export function KhelKiPathshala({
  guides,
  selectedSportId,
  dict,
  lang,
  onSelectSport,
}: KhelKiPathshalaProps) {
  const activeGuide =
    guides.find((g) => g.sportId === selectedSportId) ?? guides[0];

  if (!activeGuide) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div
        role="group"
        aria-label={dict.myStuff.guidesTab}
        className="grid grid-cols-2 gap-2"
      >
        {guides.map((guide) => {
          const active = guide.sportId === activeGuide.sportId;
          return (
            <button
              key={guide.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectSport(guide.sportId)}
              className={`tap-target whitespace-nowrap rounded-xl border px-3 py-2 text-[14px] font-semibold leading-[1.4] transition-colors ${
                active
                  ? "border-accent bg-accent-soft text-accent-soft-text"
                  : "border-border-subtle bg-card text-main hover:bg-muted-surface"
              }`}
            >
              {SPORT_LABELS[guide.sportId][lang]}
            </button>
          );
        })}
      </div>

      <article className="space-y-4 rounded-2xl border border-border-subtle bg-card p-4">
        <header className="space-y-1">
          <p className="inline-flex rounded-full bg-accent-soft px-2.5 py-0.5 text-[12px] font-medium text-accent-soft-text">
            {lang === "hi" ? "1-मिनट चीट शीट" : "1-Minute Cheat Sheet"}
          </p>
          <h2 className="text-[18px] font-bold leading-[1.4] text-main">
            {activeGuide.title[lang]}
          </h2>
        </header>

        <section className="space-y-1.5 rounded-xl bg-muted-surface p-3.5">
          <h3 className="text-[14px] font-semibold text-main">
            {dict.myStuff.scoring}
          </h3>
          <p className="text-[14px] leading-[1.55] text-muted">
            {activeGuide.scoring[lang]}
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-[14px] font-semibold text-main">
            {dict.myStuff.rules}
          </h3>
          <ol className="space-y-2">
            {activeGuide.coreRules.map((rule, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-surface p-3 text-[14px] leading-[1.5] text-main"
              >
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[12px] font-semibold text-accent-soft-text">
                  {idx + 1}
                </span>
                <span className="min-w-0">{rule[lang]}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="space-y-2">
          <h3 className="text-[14px] font-semibold text-main">
            {dict.myStuff.lingo}
          </h3>
          <dl className="space-y-2">
            {activeGuide.lingo.map((item) => (
              <div
                key={item.term.en}
                className="rounded-xl border border-border-subtle bg-surface px-3 py-2.5"
              >
                <dt className="text-[14px] font-semibold text-accent-soft-text">
                  {item.term[lang]}
                </dt>
                <dd className="mt-0.5 text-[14px] leading-[1.5] text-muted">
                  {item.meaning[lang]}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="motif-divider space-y-2 pt-3">
          <h3 className="text-[14px] font-semibold text-main">
            {dict.myStuff.etiquette}
          </h3>
          <ul className="space-y-1.5">
            {activeGuide.etiquette.map((line, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-[14px] leading-[1.5] text-muted"
              >
                <span aria-hidden="true" className="text-accent-soft-text">
                  •
                </span>
                <span className="min-w-0">{line[lang]}</span>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
