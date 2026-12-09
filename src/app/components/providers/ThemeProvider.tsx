"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { isChristmasSeason } from "@/app/utils/season";

export type Theme = "default" | "dark" | "light" | "natal" | "ocean";

export const THEME_OPTIONS: { id: Theme; label: string; swatch: string }[] = [
  { id: "default", label: "Meia-noite", swatch: "#cdf470" },
  { id: "dark", label: "Escuro", swatch: "#18181b" },
  { id: "light", label: "Claro", swatch: "#f6f5f1" },
  { id: "ocean", label: "Oceano", swatch: "#5eead4" },
  { id: "natal", label: "Natal", swatch: "#e7bc60" },
];

export const THEME_COLORS: Record<Theme, string> = {
  default: "#09090a",
  dark: "#060607",
  light: "#f6f5f1",
  ocean: "#050e12",
  natal: "#06100c",
};

export const THEME_STORAGE_KEY = "drypzz-theme";

const isTheme = (value: unknown): value is Theme =>
  typeof value === "string" && THEME_OPTIONS.some((option) => option.id === value);

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isChristmas: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // The inline script in <head> already applied the theme to <html> before paint.
  const [theme, setThemeState] = useState<Theme>("default");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let stored: string | null = null;

    try {
      stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      // Storage can be unavailable (private mode); fall back to defaults.
    }

    const attribute = document.documentElement.dataset.theme;

    setThemeState(
      isTheme(stored) ? stored : isTheme(attribute) ? attribute : isChristmasSeason() ? "natal" : "default"
    );
    setReady(true);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage failures; the theme still applies for this session.
    }
  }, []);

  useEffect(() => {
    if (!ready) return;

    const root = document.documentElement;

    root.dataset.theme = theme;
    root.style.colorScheme = theme === "light" ? "light" : "dark";

    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", THEME_COLORS[theme]);
  }, [theme, ready]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, isChristmas: theme === "natal" }),
    [theme, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
};
