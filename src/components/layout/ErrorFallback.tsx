interface ErrorFallbackProps {
  readonly title: string;
  readonly body: string;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
}

export function ErrorFallback({
  title,
  body,
  actionLabel,
  onAction,
}: ErrorFallbackProps) {
  return (
    <section
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-md space-y-3 rounded-2xl border border-border-subtle bg-card p-5"
    >
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-muted-surface text-main">
        <svg
          aria-hidden="true"
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4" />
          <circle cx="12" cy="16" r="0.6" fill="currentColor" />
        </svg>
      </div>
      <h1 className="text-[18px] font-semibold leading-[1.4] text-main">
        {title}
      </h1>
      <p className="text-[15px] leading-[1.55] text-muted">{body}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="tap-target inline-flex items-center justify-center rounded-xl border border-border-subtle bg-muted-surface px-4 py-2.5 text-[14px] font-medium text-main transition-colors hover:bg-accent-soft hover:text-accent-soft-text"
        >
          {actionLabel}
        </button>
      )}
    </section>
  );
}
