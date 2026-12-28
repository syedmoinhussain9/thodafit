import Link from "next/link";
import { ThemeMotif } from "@/components/layout/ThemeMotif";

export default function OnboardingPage() {
  return (
    <section className="space-y-4">
      <article className="overflow-hidden rounded-2xl border border-border-subtle bg-card">
        <ThemeMotif />
        <div className="space-y-2 p-4">
          <p className="inline-flex rounded-full bg-accent-soft px-3 py-1 text-[13px] font-medium leading-[1.4] text-accent-soft-text">
            Honest Setup · सीधी शुरुआत
          </p>
          <h1 className="text-[20px] font-bold leading-[1.4] text-main">
            ThodaFit — 0.1% better every day
          </h1>
          <p className="text-[14px] font-medium leading-[1.5] text-muted">
            थोड़ा फिट — रोज़ बस 0.1% बेहतर
          </p>
        </div>
      </article>

      <article className="space-y-3 rounded-2xl border border-border-subtle bg-card p-4">
        <p className="text-[15px] leading-[1.55] text-muted">
          Zero login wall. Setup stays strictly on your device inside local
          browser storage.
        </p>
        <Link
          href="/"
          className="tap-target inline-flex items-center justify-center rounded-xl bg-accent px-4 py-2.5 text-[15px] font-medium text-accent-on transition-colors hover:bg-accent-hover"
        >
          Back to Today
        </Link>
      </article>
    </section>
  );
}
