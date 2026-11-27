"use client";

import { Moon, Sun } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useTheme } from "next-themes";

function currentThemeIsLight() {
  const root = document.documentElement;
  return (
    root.dataset.theme === "light" ||
    (!root.dataset.theme && root.classList.contains("light"))
  );
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [isLight, setIsLight] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsLight(currentThemeIsLight());
  }, []);

  useEffect(() => {
    if (mounted && resolvedTheme) setIsLight(resolvedTheme === "light");
  }, [mounted, resolvedTheme]);

  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    const nextTheme = currentThemeIsLight() ? "dark" : "light";

    root.classList.remove("light", "dark");
    root.classList.add(nextTheme);
    root.dataset.theme = nextTheme;
    try {
      localStorage.setItem("shadow-play-theme-v2", nextTheme);
    } catch {}

    setIsLight(nextTheme === "light");
    setTheme(nextTheme);
  }, [setTheme]);

  return (
    <button
      type="button"
      className="search-btn theme-toggle"
      aria-label={`Switch to ${isLight ? "dark" : "light"} mode`}
      title={`Switch to ${isLight ? "dark" : "light"} mode`}
      onClick={toggleTheme}
    >
      {isLight ? <Moon aria-hidden /> : <Sun aria-hidden />}
    </button>
  );
}
