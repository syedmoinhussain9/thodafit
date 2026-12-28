export type CachedTheme =
  | "default"
  | "army"
  | "badminton"
  | "cricket"
  | "athletics";

export type CachedLang = "en" | "hi";

export const THEME_CACHE_KEY = "thodafit_theme";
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

/**
 * Non-authoritative visual cache read only for pre-paint theme initialization.
 * IndexedDB (Dexie.js, wired in Phase 1) remains the single source of truth.
 */
export function readCachedTheme(): CachedTheme {
  try {
    const raw = window.localStorage.getItem(THEME_CACHE_KEY);
    return isValidTheme(raw) ? raw : "default";
  } catch {
    return "default";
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

/**
 * Tiny synchronous inline script injected into <head> to prevent wrong-theme
 * flash before async IndexedDB hydration completes. Always wrapped in try/catch.
 */
export const PRE_PAINT_THEME_SCRIPT = `
(function() {
  try {
    var allowed = ["default", "army", "badminton", "cricket", "athletics"];
    var saved = window.localStorage.getItem("${THEME_CACHE_KEY}");
    var theme = allowed.indexOf(saved) !== -1 ? saved : "default";
    document.documentElement.setAttribute("data-theme", theme);
    var savedLang = window.localStorage.getItem("${LANG_CACHE_KEY}");
    if (savedLang === "en" || savedLang === "hi") {
      document.documentElement.setAttribute("lang", savedLang);
    }
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "default");
  }
})();
`;
