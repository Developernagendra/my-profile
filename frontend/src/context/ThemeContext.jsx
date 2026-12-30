import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  DEFAULT_THEME,
  THEME_PRESETS,
  THEME_STORAGE_KEY,
  applyThemeToDocument,
} from "../lib/themes";
import { useSite } from "./SiteContext";

const ThemeContext = createContext(null);

const readStoredTheme = () => {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
};

export const ThemeProvider = ({ children }) => {
  const { settings } = useSite();
  const [hasCustomOverride, setHasCustomOverride] = useState(() => Boolean(readStoredTheme()));
  const [theme, setThemeState] = useState(() => ({
    ...DEFAULT_THEME,
    ...(readStoredTheme() || {}),
  }));

  // Sync with MongoDB default theme when user hasn't set a local override
  useEffect(() => {
    if (settings?.theme && !hasCustomOverride) {
      setThemeState({ ...DEFAULT_THEME, ...settings.theme });
    }
  }, [settings?.theme, hasCustomOverride]);

  // Apply CSS variables live on every theme change
  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const updateTheme = useCallback((partial, persist = true) => {
    setThemeState((prev) => {
      const next = { ...prev, ...partial };
      if (persist) {
        try {
          localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(next));
          setHasCustomOverride(true);
        } catch {
          // ignore storage quota errors
        }
      }
      return next;
    });
  }, []);

  const selectPreset = useCallback(
    (presetId) => {
      const found = THEME_PRESETS.find((p) => p.id === presetId);
      if (!found) return;
      updateTheme({
        preset: found.id,
        primaryColor: found.primaryColor,
        secondaryColor: found.secondaryColor,
        accentColor: found.accentColor,
        gradientStart: found.gradientStart,
        gradientEnd: found.gradientEnd,
      });
    },
    [updateTheme]
  );

  const toggleMode = useCallback(() => {
    updateTheme({ mode: theme.mode === "light" ? "dark" : "light" });
  }, [theme.mode, updateTheme]);

  const resetTheme = useCallback(() => {
    try {
      localStorage.removeItem(THEME_STORAGE_KEY);
    } catch {
      // ignore
    }
    setHasCustomOverride(false);
    setThemeState({ ...DEFAULT_THEME, ...(settings?.theme || {}) });
  }, [settings?.theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        updateTheme,
        selectPreset,
        toggleMode,
        resetTheme,
        hasCustomOverride,
        presets: THEME_PRESETS,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
};
