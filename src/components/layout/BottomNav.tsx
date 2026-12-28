"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { en } from "@/core/i18n/en";
import { hi } from "@/core/i18n/hi";
import type { Language } from "@/core/types/models";

interface NavItem {
  readonly href: "/" | "/my-stuff" | "/profile";
  readonly key: "today" | "myStuff" | "profile";
  readonly icon: "today" | "stuff" | "profile";
}

const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", key: "today", icon: "today" },
  { href: "/my-stuff", key: "myStuff", icon: "stuff" },
  { href: "/profile", key: "profile", icon: "profile" },
];

function NavIcon({ icon, active }: { icon: NavItem["icon"]; active: boolean }) {
  const strokeWidth = active ? 2.2 : 1.75;

  if (icon === "today") {
    return (
      <svg
        aria-hidden="true"
        className="h-5 w-5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="4" y="5" width="16" height="15" rx="2" />
        <path d="M8 3v4M16 3v4M4 10h16" />
        <path d="M9 15l2 2 4-4" />
      </svg>
    );
  }

  if (icon === "stuff") {
    return (
      <svg
        aria-hidden="true"
        className="h-5 w-5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 6a2 2 0 0 1 2-2h6v16H6a2 2 0 0 1-2-2V6z" />
        <path d="M12 4h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6V4z" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  );
}

interface BottomNavProps {
  readonly lang: Language;
}

export function BottomNav({ lang }: BottomNavProps) {
  const pathname = usePathname();
  const dict = lang === "hi" ? hi : en;

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-card/95 backdrop-blur-xs"
      style={{
        paddingBottom: "max(0.25rem, env(safe-area-inset-bottom, 0px))",
        paddingLeft: "env(safe-area-inset-left, 0px)",
        paddingRight: "env(safe-area-inset-right, 0px)",
      }}
    >
      <ul className="mx-auto grid min-h-[64px] max-w-md grid-cols-3 items-stretch gap-1 px-2 py-1">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <li key={item.href} className="flex min-w-0">
              <Link
                href={item.href}
                prefetch={false}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex min-h-[48px] w-full flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-center transition-colors ${
                  isActive
                    ? "bg-accent-soft font-semibold text-accent-soft-text"
                    : "font-medium text-muted hover:bg-muted-surface hover:text-main"
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="h-0.5 w-6 rounded-full bg-accent"
                  />
                )}
                <NavIcon icon={item.icon} active={isActive} />
                <span className="text-[12px] leading-[1.4]">
                  {dict.nav[item.key]}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
