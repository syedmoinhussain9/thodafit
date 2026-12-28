import type { AvatarId } from "@/core/types/models";

interface AvatarIconProps {
  readonly avatarId: AvatarId;
  readonly className?: string;
}

export function AvatarIcon({ avatarId, className = "h-8 w-8" }: AvatarIconProps) {
  if (avatarId === "panda") {
    return (
      <svg
        aria-hidden="true"
        className={className}
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="10.5" cy="10.5" r="4" fill="currentColor" fillOpacity="0.16" />
        <circle cx="25.5" cy="10.5" r="4" fill="currentColor" fillOpacity="0.16" />
        <circle cx="18" cy="19.5" r="10.5" fill="var(--bg-card)" />
        <path d="M12.5 18.5c1 1.2 2.4 1.2 3.4 0" />
        <path d="M20.1 18.5c1 1.2 2.4 1.2 3.4 0" />
        <ellipse cx="18" cy="22.5" rx="1.6" ry="1.1" fill="currentColor" />
        <path d="M15.8 25c1.3 1 3.1 1 4.4 0" />
      </svg>
    );
  }

  if (avatarId === "chai") {
    return (
      <svg
        aria-hidden="true"
        className={className}
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M13 7c-1 1.6 1 2.6 0 4.2" opacity="0.6" />
        <path d="M18 6c-1 1.8 1 2.8 0 4.6" opacity="0.75" />
        <path d="M23 7c-1 1.6 1 2.6 0 4.2" opacity="0.6" />
        <path d="M8 14h16v6.5a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7V14z" fill="currentColor" fillOpacity="0.12" />
        <path d="M24 16h2.2a2.8 2.8 0 0 1 0 5.6H24" />
        <path d="M7 29.5h18" />
      </svg>
    );
  }

  if (avatarId === "shuttle") {
    return (
      <svg
        aria-hidden="true"
        className={className}
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M11 23l11-15 6 6-15 11" fill="currentColor" fillOpacity="0.12" />
        <path d="M16 16l6 6" />
        <path d="M19.5 11.5l6 6" />
        <circle cx="10" cy="26" r="4" fill="currentColor" fillOpacity="0.22" />
      </svg>
    );
  }

  if (avatarId === "dumbbell") {
    return (
      <svg
        aria-hidden="true"
        className={className}
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <line x1="12" y1="18" x2="24" y2="18" />
        <rect x="8.5" y="12.5" width="3.5" height="11" rx="1.2" fill="currentColor" fillOpacity="0.18" />
        <rect x="5" y="14.5" width="3.5" height="7" rx="1" fill="currentColor" fillOpacity="0.1" />
        <rect x="24" y="12.5" width="3.5" height="11" rx="1.2" fill="currentColor" fillOpacity="0.18" />
        <rect x="27.5" y="14.5" width="3.5" height="7" rx="1" fill="currentColor" fillOpacity="0.1" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 36 36"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="21.5" cy="9" r="2.6" fill="currentColor" fillOpacity="0.2" />
      <path d="M11 16l6-2 4 3 5-2" />
      <path d="M17.5 14.5l-1.5 7 5 2 2 6" />
      <path d="M16 21.5l-5.5 5.5" />
    </svg>
  );
}
