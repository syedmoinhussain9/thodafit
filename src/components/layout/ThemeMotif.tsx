export function ThemeMotif() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative h-10 w-full overflow-hidden rounded-t-2xl border-b border-divider"
    >
      {/* Default: soft dot-grid notebook margin */}
      <div className="motif-notebook-bar absolute inset-0 opacity-60 [html[data-theme='army']_&]:hidden [html[data-theme='athletics']_&]:hidden [html[data-theme='badminton']_&]:hidden [html[data-theme='cricket']_&]:hidden" />

      {/* Army: subtle chevron stroke */}
      <svg
        className="absolute inset-0 hidden h-full w-full text-accent opacity-[0.12] [html[data-theme='army']_&]:block"
        preserveAspectRatio="none"
        viewBox="0 0 360 40"
        fill="none"
      >
        <path
          d="M0 32L30 12L60 32L90 12L120 32L150 12L180 32L210 12L240 32L270 12L300 32L330 12L360 32"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Badminton: geometric court net corner mark */}
      <svg
        className="absolute right-0 top-0 hidden h-full w-40 text-accent opacity-[0.13] [html[data-theme='badminton']_&]:block"
        viewBox="0 0 160 40"
        fill="none"
      >
        <line x1="20" y1="0" x2="20" y2="40" stroke="currentColor" strokeWidth="1.5" />
        <line x1="55" y1="0" x2="55" y2="40" stroke="currentColor" strokeWidth="1.5" />
        <line x1="90" y1="0" x2="90" y2="40" stroke="currentColor" strokeWidth="1.5" />
        <line x1="125" y1="0" x2="125" y2="40" stroke="currentColor" strokeWidth="1.5" />
        <line x1="0" y1="14" x2="160" y2="14" stroke="currentColor" strokeWidth="1.5" />
        <line x1="0" y1="28" x2="160" y2="28" stroke="currentColor" strokeWidth="1.5" />
      </svg>

      {/* Cricket: centered stitched seam divider */}
      <svg
        className="absolute inset-x-0 top-1/2 hidden h-4 w-full -translate-y-1/2 text-accent opacity-[0.14] [html[data-theme='cricket']_&]:block"
        preserveAspectRatio="none"
        viewBox="0 0 360 16"
        fill="none"
      >
        <line
          x1="12"
          y1="5"
          x2="348"
          y2="5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
        <line
          x1="12"
          y1="11"
          x2="348"
          y2="11"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
      </svg>

      {/* Athletics: twin curved track lanes */}
      <svg
        className="absolute right-0 top-0 hidden h-full w-48 text-accent opacity-[0.14] [html[data-theme='athletics']_&]:block"
        viewBox="0 0 192 40"
        fill="none"
      >
        <path
          d="M0 40C48 38 96 18 192 8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M28 40C72 38 112 22 192 16"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M58 40C96 38 128 28 192 24"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
