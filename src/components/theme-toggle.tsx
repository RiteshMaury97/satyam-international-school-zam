"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("sis-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const nextDark = saved ? saved === "dark" : prefersDark;
    document.documentElement.classList.toggle("dark", nextDark);
    setIsDark(nextDark);
  }, []);

  function toggleTheme() {
    const nextDark = !isDark;
    document.documentElement.classList.toggle("dark", nextDark);
    window.localStorage.setItem("sis-theme", nextDark ? "dark" : "light");
    setIsDark(nextDark);
  }

  return <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"} aria-pressed={isDark}>{isDark ? "☀" : "☾"}</button>;
}
