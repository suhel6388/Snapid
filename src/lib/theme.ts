"use client";

import { useSyncExternalStore } from "react";

export type ThemeMode = "light" | "dark";
export type ThemePreference = "system" | "light" | "dark";

export const THEME_STORAGE_KEY = "snapid-theme";

export function getSystemTheme(): ThemeMode {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

function parseThemePreference(value: string | null | undefined): ThemePreference {
  if (value === "light" || value === "dark" || value === "system") {
    return value;
  }
  return "system";
}

function getSavedThemePreference(): ThemePreference {
  if (typeof window === "undefined") return "system";
  try {
    return parseThemePreference(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
}

export function resolveTheme(preference: ThemePreference): ThemeMode {
  return preference === "system" ? getSystemTheme() : preference;
}

function subscribeTheme(callback: () => void) {
  if (typeof document === "undefined") return () => {};

  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-theme-preference"],
  });

  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY) {
      applyThemePreference(parseThemePreference(e.newValue), false);
      callback();
    }
  };
  window.addEventListener("storage", onStorage);

  const mediaQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-color-scheme: dark)")
      : null;

  const onSystemThemeChange = () => {
    if (getSavedThemePreference() === "system") {
      applyThemePreference("system", false);
      callback();
    }
  };
  mediaQuery?.addEventListener("change", onSystemThemeChange);

  return () => {
    observer.disconnect();
    window.removeEventListener("storage", onStorage);
    mediaQuery?.removeEventListener("change", onSystemThemeChange);
  };
}

function getThemeSnapshot(): ThemeMode {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getThemeServerSnapshot(): ThemeMode {
  return "light";
}

function getThemePreferenceSnapshot(): ThemePreference {
  if (typeof document === "undefined") return "system";
  return parseThemePreference(document.documentElement.dataset.themePreference);
}

function getThemePreferenceServerSnapshot(): ThemePreference {
  return "system";
}

export function applyThemePreference(
  preference: ThemePreference,
  persist = true
): ThemeMode {
  if (typeof document === "undefined") {
    return preference === "dark" ? "dark" : "light";
  }

  const resolved = resolveTheme(preference);
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.dataset.theme = resolved;
  root.dataset.themePreference = preference;
  root.style.colorScheme = resolved;

  if (persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  return resolved;
}

export function applyTheme(theme: ThemeMode, persist = true) {
  applyThemePreference(theme, persist);
}

export function toggleTheme(): ThemeMode {
  const next: ThemeMode = getThemeSnapshot() === "dark" ? "light" : "dark";
  applyThemePreference(next, true);
  return next;
}

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  const preference = useSyncExternalStore(
    subscribeTheme,
    getThemePreferenceSnapshot,
    getThemePreferenceServerSnapshot
  );

  return {
    theme,
    preference,
    isDark: theme === "dark",
    isSystem: preference === "system",
    setThemePreference: (next: ThemePreference) =>
      applyThemePreference(next, true),
    setTheme: (next: ThemeMode) => applyThemePreference(next, true),
    toggleTheme,
  };
}
