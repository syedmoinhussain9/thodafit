import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MODE_CACHE_KEY,
  readCachedColorMode,
  readCachedTheme,
  THEME_CACHE_KEY,
} from "@/lib/themeCache";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("themeCache corruption and blocked-storage guards", () => {
  it("falls back safely when localStorage is unavailable or throws", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => {
          throw new Error("SecurityError: storage blocked");
        },
      },
    });
    expect(readCachedTheme()).toBe("default");
    expect(readCachedColorMode()).toBe("light");
  });

  it("ignores corrupted values and respects prefers-color-scheme: dark", () => {
    const store = new Map<string, string>([
      [THEME_CACHE_KEY, "invalid-theme"],
      [MODE_CACHE_KEY, "neon"],
    ]);
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
      },
      matchMedia: (query: string) => ({
        matches: query.includes("dark"),
      }),
    });
    expect(readCachedTheme()).toBe("default");
    expect(readCachedColorMode()).toBe("dark");
  });

  it("returns valid cached theme and colorMode verbatim", () => {
    const store = new Map<string, string>([
      [THEME_CACHE_KEY, "athletics"],
      [MODE_CACHE_KEY, "dark"],
    ]);
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
      },
    });
    expect(readCachedTheme()).toBe("athletics");
    expect(readCachedColorMode()).toBe("dark");
  });
});
