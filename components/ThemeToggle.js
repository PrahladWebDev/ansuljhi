"use client";
import { useEffect, useState } from "react";
const KEY = "theme";
const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

/* The first theme is set by a small script in app/layout.js, before the page is drawn. This is the switch. */
export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement, system = matchMedia("(prefers-color-scheme: dark)");
    const read = () => setDark(root.dataset.theme === "dark");
    const follow = () => { if (!saved()) root.dataset.theme = system.matches ? "dark" : "light"; read(); };
    const other = (e) => { if (e.key === KEY) { root.dataset.theme = e.newValue || (system.matches ? "dark" : "light"); read(); } };
    read();
    system.addEventListener("change", follow); addEventListener("storage", other);
    return () => { system.removeEventListener("change", follow); removeEventListener("storage", other); };
  }, []);
  const flip = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next; setDark(next === "dark");
    try { localStorage.setItem(KEY, next); } catch {}
  };
  return (
    <button type="button" className="theme" onClick={flip} aria-pressed={dark} aria-label="Dark mode" title={dark ? "Switch to light" : "Switch to dark"}>
      <svg className="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" /></svg>
      <svg className="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" /></svg>
    </button>
  );
}
