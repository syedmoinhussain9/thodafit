export type CachedTheme =
  | "default"
  | "army"
  | "badminton"
  | "cricket"
  | "athletics";

export type CachedColorMode = "light" | "dark";
export type CachedLang = "en" | "hi";

export const THEME_CACHE_KEY = "thodafit_theme";
export const MODE_CACHE_KEY = "thodafit_mode";
export const LANG_CACHE_KEY = "thodafit_lang";

export const VALID_THEMES: readonly CachedTheme[] = [
  "default",
  "army",
  "badminton",
  "cricket",
  "athletics",
];

function isValidTheme(value: string | null): value is CachedTheme {
  return (
    value === "default" ||
    value === "army" ||
    value === "badminton" ||
    value === "cricket" ||
    value === "athletics"
  );
}

function isValidColorMode(value: string | null): value is CachedColorMode {
  return value === "light" || value === "dark";
}

/**
 * Non-authoritative visual cache read only for pre-paint theme/mode initialization.
 * IndexedDB (Dexie.js) remains the single source of truth.
 */
export function readCachedTheme(): CachedTheme {
  try {
    const raw = window.localStorage.getItem(THEME_CACHE_KEY);
    return isValidTheme(raw) ? raw : "default";
  } catch {
    return "default";
  }
}

export function readCachedColorMode(): CachedColorMode {
  try {
    const raw = window.localStorage.getItem(MODE_CACHE_KEY);
    if (isValidColorMode(raw)) return raw;
    if (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return "dark";
    }
    return "light";
  } catch {
    return "light";
  }
}

export function syncThemeCache(theme: CachedTheme, lang?: CachedLang): void {
  try {
    window.localStorage.setItem(THEME_CACHE_KEY, theme);
    document.documentElement.setAttribute("data-theme", theme);
    if (lang) {
      window.localStorage.setItem(LANG_CACHE_KEY, lang);
      document.documentElement.setAttribute("lang", lang);
    }
  } catch {
    // Storage may be unavailable in strict private browsing modes.
  }
}

export function syncColorModeCache(mode: CachedColorMode): void {
  try {
    window.localStorage.setItem(MODE_CACHE_KEY, mode);
    document.documentElement.setAttribute("data-mode", mode);
  } catch {
    // Storage may be unavailable in strict private browsing modes.
  }
}

/**
 * Tiny synchronous inline script injected via next/script beforeInteractive
 * to prevent wrong-theme and light-to-dark flash before async IndexedDB hydration.
 */
export const PRE_PAINT_THEME_SCRIPT = `
(function() {
  try {
    var allowed = ["default", "army", "badminton", "cricket", "athletics"];
    var saved = window.localStorage.getItem("${THEME_CACHE_KEY}");
    var theme = allowed.indexOf(saved) !== -1 ? saved : "default";
    document.documentElement.setAttribute("data-theme", theme);

    var savedMode = window.localStorage.getItem("${MODE_CACHE_KEY}");
    var mode = (savedMode === "light" || savedMode === "dark")
      ? savedMode
      : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.setAttribute("data-mode", mode);

    var savedLang = window.localStorage.getItem("${LANG_CACHE_KEY}");
    if (savedLang === "en" || savedLang === "hi") {
      document.documentElement.setAttribute("lang", savedLang);
    }
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "default");
    document.documentElement.setAttribute("data-mode", "light");
  }
})();
`;
