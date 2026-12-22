"use client";
import { useLayoutEffect, useEffect, useState } from "react";
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* The board cover of a file. The red tape unties and the cover opens, once per file per visit. */
export default function Cover({ slug, number, title, titleHi, place, yearLabel, cloth }) {
  const [on, setOn] = useState(true);
  useIso(() => {
    const k = `seen:${slug}`;
    let seen = matchMedia("(prefers-reduced-motion: reduce)").matches;
    try { seen ||= !!sessionStorage.getItem(k); sessionStorage.setItem(k, "1"); } catch {}
    if (seen) { setOn(false); return; }
    const t = setTimeout(() => setOn(false), 2500);
    const skip = () => setOn(false);
    addEventListener("keydown", skip);
    return () => { clearTimeout(t); removeEventListener("keydown", skip); };
  }, [slug]);
  if (!on) return null;
  return (
    <div className="cover-wrap" onClick={() => setOn(false)} aria-hidden="true">
      <div className="cover" style={{ "--cloth": cloth }}>
        <div className="cover-label">
          <span>File no. {number}</span>
          <b>{title}</b>
          {titleHi && <strong lang="hi">{titleHi}</strong>}
          <span>{place}, {yearLabel}</span>
        </div>
        <i className="lace v" /><i className="lace h" />
        <svg className="bow" viewBox="0 0 160 100"><path d="M80 48C48 4 8 14 14 40s42 20 66 8c24 12 60 18 66-8S112 4 80 48Z" /><path d="M78 50 52 96M82 50l28 44" /><circle cx="80" cy="48" r="9" /></svg>
      </div>
    </div>
  );
}
