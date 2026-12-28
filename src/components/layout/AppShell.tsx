"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AppFooter } from "@/components/layout/AppFooter";
import { AppHeader } from "@/components/layout/AppHeader";
import { BottomNav } from "@/components/layout/BottomNav";
import { ErrorFallback } from "@/components/layout/ErrorFallback";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { en } from "@/core/i18n/en";
import { hi } from "@/core/i18n/hi";
import type { ColorMode, Language, Profile } from "@/core/types/models";
import { db, setColorModePreference } from "@/lib/db";
import {
  readCachedColorMode,
  syncColorModeCache,
  syncThemeCache,
} from "@/lib/themeCache";

type ShellQueryState =
  | {
      readonly status: "ready";
      readonly profile: Profile | null;
      readonly colorMode: ColorMode | null;
    }
  | { readonly status: "error"; readonly profile: null; readonly colorMode: null };

interface AppShellProps {
  readonly children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isOnboardingRoute = pathname.startsWith("/onboarding");
  const [fallbackMode, setFallbackMode] = useState<ColorMode>("light");

  // Sync initial client fallback color mode from pre-paint cache/OS preference.
  useEffect(() => {
    const initial = readCachedColorMode();
    setFallbackMode(initial);
    document.documentElement.setAttribute("data-mode", initial);
  }, []);

  const queryState = useLiveQuery<ShellQueryState>(async () => {
    try {
      if (typeof indexedDB === "undefined") {
        return { status: "error", profile: null, colorMode: null };
      }
      await db.open();
      const [profile, prefs] = await Promise.all([
        db.profile.get("user"),
        db.preferences.get("prefs"),
      ]);
      return {
        status: "ready",
        profile: profile ?? null,
        colorMode: prefs?.colorMode ?? null,
      };
    } catch {
      return { status: "error", profile: null, colorMode: null };
    }
  }, []);

  const profile = queryState?.status === "ready" ? queryState.profile : null;
  const activeColorMode: ColorMode =
    queryState?.status === "ready" && queryState.colorMode
      ? queryState.colorMode
      : fallbackMode;
  const activeLang: Language = profile?.lang ?? "en";
  const dict = activeLang === "hi" ? hi : en;

  // Keep DOM theme/lang + non-authoritative localStorage cache synced with Dexie profile.
  useEffect(() => {
    if (profile) {
      syncThemeCache(profile.sportTheme, profile.lang);
    }
  }, [profile?.sportTheme, profile?.lang, profile]);

  // Keep DOM color mode + cache synced with Dexie preferences when set.
  useEffect(() => {
    if (queryState?.status === "ready" && queryState.colorMode) {
      setFallbackMode(queryState.colorMode);
      syncColorModeCache(queryState.colorMode);
    }
  }, [queryState]);

  const handleToggleColorMode = (): void => {
    const next: ColorMode = activeColorMode === "dark" ? "light" : "dark";
    setFallbackMode(next);
    syncColorModeCache(next);
    if (typeof indexedDB !== "undefined") {
      void setColorModePreference(next).catch(() => {
        // Pre-paint localStorage cache still keeps mode working cleanly.
      });
    }
  };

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
      <AppHeader
        lang={activeLang}
        isOnboarding={isOnboardingRoute}
        colorMode={activeColorMode}
        onToggleColorMode={handleToggleColorMode}
      />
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
