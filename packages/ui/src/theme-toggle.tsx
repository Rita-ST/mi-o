"use client";

import { useEffect, useState } from "react";
import type { ThemeName } from "@milo/config/brand";
import { THEME_STORAGE_KEY } from "./theme-script";

/** Switches between the Dark and Glow themes and remembers the choice. */
export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeName>("dark");

  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    if (current === "dark" || current === "glow") setTheme(current);
  }, []);

  function toggle() {
    const next: ThemeName = theme === "dark" ? "glow" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Private mode or storage blocked: the theme still changes for this visit.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={theme === "glow"}
      className="inline-flex h-11 items-center gap-2 rounded-[14px] border border-line bg-card px-4 font-semibold text-text transition-colors hover:bg-chip"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="var(--acc)" strokeWidth="2" strokeLinecap="round">
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
      </svg>
      {theme === "glow" ? "Dark mode" : "Glow mode"}
    </button>
  );
}
