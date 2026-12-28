export function PageSkeleton() {
  return (
    <section aria-label="Loading" aria-busy="true" className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-card p-4">
        <div className="space-y-3 animate-pulse">
          <div className="h-5 w-24 rounded-full bg-muted-surface" />
          <div className="h-6 w-3/4 rounded-lg bg-muted-surface" />
          <div className="h-4 w-1/2 rounded-lg bg-muted-surface" />
        </div>
      </div>
      <div className="rounded-2xl border border-border-subtle bg-card p-4">
        <div className="space-y-3 animate-pulse">
          <div className="h-5 w-2/5 rounded-lg bg-muted-surface" />
          <div className="h-4 w-full rounded-lg bg-muted-surface" />
          <div className="h-4 w-4/5 rounded-lg bg-muted-surface" />
        </div>
      </div>
    </section>
  );
}
