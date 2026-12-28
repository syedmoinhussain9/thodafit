"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { AppFooter } from "@/components/layout/AppFooter";
import { AppHeader } from "@/components/layout/AppHeader";
import { BottomNav } from "@/components/layout/BottomNav";
import { ErrorFallback } from "@/components/layout/ErrorFallback";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { en } from "@/core/i18n/en";
import { hi } from "@/core/i18n/hi";
import type { Language, Profile } from "@/core/types/models";
import { db } from "@/lib/db";
import { syncThemeCache } from "@/lib/themeCache";

type ProfileQueryState =
  | { readonly status: "ready"; readonly profile: Profile | null }
  | { readonly status: "error"; readonly profile: null };

interface AppShellProps {
  readonly children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isOnboardingRoute = pathname.startsWith("/onboarding");

  const queryState = useLiveQuery<ProfileQueryState>(async () => {
    try {
      if (typeof indexedDB === "undefined") {
        return { status: "error", profile: null };
      }
      await db.open();
      const profile = await db.profile.get("user");
      return { status: "ready", profile: profile ?? null };
    } catch {
      return { status: "error", profile: null };
    }
  }, []);

  const profile = queryState?.status === "ready" ? queryState.profile : null;
  const activeLang: Language = profile?.lang ?? "en";
  const dict = activeLang === "hi" ? hi : en;

  // Keep DOM theme/lang + non-authoritative localStorage cache synced with Dexie profile.
  useEffect(() => {
    if (profile) {
      syncThemeCache(profile.sportTheme, profile.lang);
    }
  }, [profile?.sportTheme, profile?.lang, profile]);

  // Redirect only after Dexie finishes resolving (never while queryState === undefined).
  useEffect(() => {
    if (!queryState || queryState.status !== "ready") return;
    if (queryState.profile === null && !isOnboardingRoute) {
      router.replace("/onboarding");
    } else if (queryState.profile !== null && isOnboardingRoute) {
      router.replace("/");
    }
  }, [queryState, isOnboardingRoute, router]);

  const showBottomNav = !isOnboardingRoute && profile !== null;

  const renderContent = (): ReactNode => {
    if (queryState === undefined) {
      return <PageSkeleton />;
    }

    if (queryState.status === "error") {
      return (
        <ErrorFallback
          title={dict.errors.storageUnavailableTitle}
          body={dict.errors.storageUnavailableBody}
          actionLabel={dict.common.reset}
          onAction={() => window.location.reload()}
        />
      );
    }

    // Hold calm skeleton during route transitions to avoid flashing wrong screens.
    if (queryState.profile === null && !isOnboardingRoute) {
      return <PageSkeleton />;
    }
    if (queryState.profile !== null && isOnboardingRoute) {
      return <PageSkeleton />;
    }

    return children;
  };

  return (
    <div className="min-h-dvh w-full bg-surface text-main">
      <AppHeader lang={activeLang} isOnboarding={isOnboardingRoute} />
      <main
        className={`mx-auto w-full max-w-md px-4 pt-3 ${
          showBottomNav
            ? "pb-[calc(88px+env(safe-area-inset-bottom,0px))]"
            : "pb-[calc(28px+env(safe-area-inset-bottom,0px))]"
        }`}
      >
        {renderContent()}
        <AppFooter lang={activeLang} />
      </main>
      {showBottomNav && <BottomNav lang={activeLang} />}
    </div>
  );
}
