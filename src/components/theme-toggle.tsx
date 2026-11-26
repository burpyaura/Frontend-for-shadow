"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const { setTheme, theme } = useTheme();

  function toggleTheme() {
    const root = document.documentElement;
    const currentTheme = root.dataset.theme ?? theme;
    const nextTheme = currentTheme === "light" ? "dark" : "light";

    root.classList.remove("light", "dark");
    root.classList.add(nextTheme);
    root.dataset.theme = nextTheme;
    localStorage.setItem("shadow-play-theme-v2", nextTheme);
    setTheme(nextTheme);
  }

  const isLight = theme === "light";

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
