"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { BottomNav } from "@/components/layout/BottomNav";

interface AppShellProps {
  readonly children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const showBottomNav = !pathname.startsWith("/onboarding");

  return (
    <div className="min-h-[100dvh] w-full bg-surface text-main">
      <main
        className={`mx-auto w-full max-w-md px-4 pt-4 ${
          showBottomNav
            ? "pb-[calc(88px+env(safe-area-inset-bottom,0px))]"
            : "pb-[calc(24px+env(safe-area-inset-bottom,0px))]"
        }`}
      >
        {children}
      </main>
      {showBottomNav && <BottomNav />}
    </div>
  );
}
