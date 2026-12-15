"use client";

import { useSyncExternalStore } from "react";

export type ThemeMode = "light" | "dark";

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

function getSavedTheme(): ThemeMode | null {
  if (typeof window === "undefined") return null;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

function subscribeTheme(callback: () => void) {
  if (typeof document === "undefined") return () => {};

  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });

  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY) {
      const next =
        e.newValue === "light" || e.newValue === "dark"
          ? e.newValue
          : getSystemTheme();
      applyTheme(next, false);
      callback();
    }
  };
  window.addEventListener("storage", onStorage);

  const mediaQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-color-scheme: dark)")
      : null;

  const onSystemThemeChange = (e: MediaQueryListEvent) => {
    if (!getSavedTheme()) {
      applyTheme(e.matches ? "dark" : "light", false);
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

export function applyTheme(theme: ThemeMode, persist = true) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.dataset.theme = theme;
  root.style.colorScheme = theme;

  if (persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }
}

export function toggleTheme(): ThemeMode {
  const next: ThemeMode = getThemeSnapshot() === "dark" ? "light" : "dark";
  applyTheme(next, true);
  return next;
}

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  return {
    theme,
    isDark: theme === "dark",
    setTheme: (next: ThemeMode) => applyTheme(next, true),
    toggleTheme,
  };
}
