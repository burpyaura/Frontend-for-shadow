"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { setTheme } = useTheme();
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    setIsLight(document.documentElement.dataset.theme === "light");
  }, []);

  function toggleTheme() {
    const root = document.documentElement;
    const nextTheme = root.dataset.theme === "light" ? "dark" : "light";
    root.classList.remove("light", "dark");
    root.classList.add(nextTheme);
    root.dataset.theme = nextTheme;
    localStorage.setItem("shadow-play-theme-v2", nextTheme);
    setIsLight(nextTheme === "light");

    if (nextTheme === "light") {
      Object.entries({
        "--background": "#FFF6ED",
        "--foreground": "#321A19",
        "--bg": "#FFF6ED",
        "--bg-2": "#FFF9F3",
        "--card": "#FFFFFF",
        "--card-2": "#FFF4E9",
        "--text": "#321A19",
        "--text-2": "#78645E",
        "--muted": "#A18D84",
        "--border": "#F0E3D5",
        "--border-soft": "#F0E3D5",
      }).forEach(([name, value]) => root.style.setProperty(name, value));
      document.body.style.background = "radial-gradient(ellipse 48% 32% at 0% 0%, rgba(252,232,238,.72), transparent 72%), #FFF6ED";
    } else {
      ["--background", "--foreground", "--bg", "--bg-2", "--card", "--card-2", "--text", "--text-2", "--muted", "--border", "--border-soft"].forEach((name) => root.style.removeProperty(name));
      document.body.style.removeProperty("background");
    }

    setTheme(nextTheme);
  }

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
