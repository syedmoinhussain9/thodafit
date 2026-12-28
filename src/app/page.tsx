import { ThemeMotif } from "@/components/layout/ThemeMotif";

export default function TodayPage() {
  return (
    <section className="space-y-4">
      <article className="overflow-hidden rounded-2xl border border-border-subtle bg-card">
        <ThemeMotif />
        <div className="space-y-2 p-4">
          <p className="inline-flex rounded-full bg-accent-soft px-3 py-1 text-[13px] font-medium leading-[1.4] text-accent-soft-text">
            Today · आज
          </p>
          <h1 className="text-[20px] font-bold leading-[1.4] text-main">
            ThodaFit — 0.1% better every day
          </h1>
          <p className="text-[14px] font-medium leading-[1.5] text-muted">
            थोड़ा फिट — रोज़ बस 0.1% बेहतर
          </p>
        </div>
      </article>

      <article className="rounded-2xl border border-border-subtle bg-card p-4">
        <h2 className="text-[16px] font-semibold leading-[1.45] text-main">
          Calm Daily Register
        </h2>
        <p className="mt-1.5 text-[15px] leading-[1.55] text-muted">
          Offline-first shell is ready. Your personal health register runs
          locally on this device with zero logins, zero streaks, and zero red
          warnings.
        </p>
      </article>
    </section>
  );
}
