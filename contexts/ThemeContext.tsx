
import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';

type Theme = "light" | "dark";
type Accent = "blue" | "green" | "purple" | "orange";
type BackgroundTheme = "zinc" | "slate" | "stone";

interface ThemeProviderState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  accent: Accent;
  setAccent: (accent: Accent) => void;
  backgroundTheme: BackgroundTheme;
  setBackgroundTheme: (bgTheme: BackgroundTheme) => void;
}

const initialState: ThemeProviderState = {
  theme: "dark",
  setTheme: () => null,
  accent: "blue",
  setAccent: () => null,
  backgroundTheme: "slate",
  setBackgroundTheme: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const storedTheme = window.localStorage.getItem("app-theme-mode") as Theme | null;
      return storedTheme || "dark";
    } catch (e) {
      return "dark";
    }
  });

  const [accent, setAccent] = useState<Accent>(() => {
    try {
      const storedAccent = window.localStorage.getItem("app-theme-accent") as Accent | null;
      return storedAccent || "blue";
    } catch (e) {
      return "blue";
    }
  });
  
  const [backgroundTheme, setBackgroundTheme] = useState<BackgroundTheme>(() => {
    try {
      const storedBg = window.localStorage.getItem("app-background-theme") as BackgroundTheme | null;
      return storedBg || "slate";
    } catch (e) {
      return "slate";
    }
  });


  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);

    try {
      localStorage.setItem("app-theme-mode", theme);
    } catch (e) {
      console.error("Failed to save theme to localStorage", e);
    }
  }, [theme]);
  
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("theme-blue", "theme-green", "theme-purple", "theme-orange");
    root.classList.add(`theme-${accent}`);
     try {
      localStorage.setItem("app-theme-accent", accent);
    } catch (e) {
      console.error("Failed to save accent to localStorage", e);
    }
  }, [accent]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("bg-theme-zinc", "bg-theme-slate", "bg-theme-stone");
    root.classList.add(`bg-theme-${backgroundTheme}`);
     try {
      localStorage.setItem("app-background-theme", backgroundTheme);
    } catch (e) {
      console.error("Failed to save background theme to localStorage", e);
    }
  }, [backgroundTheme]);


  const value = useMemo(
    () => ({
      theme,
      setTheme,
      accent,
      setAccent,
      backgroundTheme,
      setBackgroundTheme,
    }),
    [theme, accent, backgroundTheme]
  );

  return (
    <ThemeProviderContext.Provider value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};