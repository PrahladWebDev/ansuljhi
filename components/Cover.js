"use client";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { FPS, HOLD, TRACK } from "@/lib/cover-track";
import { playOpening } from "@/lib/open-sound";
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const W = 1280, H = 800;

/** CSS matrix that maps a w by h box onto four corners (top left, top right, bottom right, bottom left). */
function quad(w, h, [x0, y0, x1, y1, x2, y2, x3, y3]) {
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d;
  return `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].join()})`;
}

/* The file lies on the desk, its tape comes undone and the cover opens. A rendered film, once per file per visit.
   The title is live text: TRACK holds where the paper label is in every frame. */
export default function Cover({ slug, number, title, titleHi, place, yearLabel }) {
  const [on, setOn] = useState(true), [out, setOut] = useState(false);
  const box = useRef(null), film = useRef(null), label = useRef(null), skip = useRef(() => {});
  useIso(() => {
    const k = `seen:${slug}`, v = film.current, el = box.current, l = label.current;
    let seen = matchMedia("(prefers-reduced-motion: reduce)").matches;
    try { seen ||= !!sessionStorage.getItem(k); } catch {}
    if (seen) { setOn(false); return; }
    let raf, end, started = false, hush = () => {};
    const done = () => { try { sessionStorage.setItem(k, "1"); } catch {} setOut(true); clearTimeout(end); end = setTimeout(() => setOn(false), 380); };
    const key = () => { hush(); done(); };
    const pin = (time) => {
      const t = TRACK[Math.min(TRACK.length - 1, Math.max(0, Math.round(time * FPS) - HOLD + 1))];
      l.style.visibility = t ? "visible" : "hidden";
      if (!t) return;
      const w = el.clientWidth, h = el.clientHeight, s = Math.max(w / W, h / H);
      l.style.transform = quad(l.offsetWidth, l.offsetHeight, t.map((n, i) => (i % 2 ? (n - 0.5) * H * s + h / 2 : (n - 0.5) * W * s + w / 2)));
    };
    const exact = "requestVideoFrameCallback" in v;
    const step = exact ? (_, m) => { pin(m.mediaTime); raf = v.requestVideoFrameCallback(step); } : () => { pin(v.currentTime); raf = requestAnimationFrame(step); };
    const playing = () => { if (!started) hush = playOpening(v); started = true; };
    pin(0);
    raf = exact ? v.requestVideoFrameCallback(step) : requestAnimationFrame(step);
    v.muted = true;
    v.addEventListener("playing", playing); v.addEventListener("ended", done); v.addEventListener("error", done);
    v.play().catch(done);
    // A slow connection never keeps anyone waiting for the film.
    const late = setTimeout(() => { if (!started) done(); }, 2000), stop = setTimeout(done, 6000);
    skip.current = () => hush();
    addEventListener("keydown", key);
    return () => {
      hush();
      clearTimeout(late); clearTimeout(stop); clearTimeout(end); removeEventListener("keydown", key);
      v.removeEventListener("playing", playing); v.removeEventListener("ended", done); v.removeEventListener("error", done);
      if (exact) v.cancelVideoFrameCallback(raf); else cancelAnimationFrame(raf);
    };
  }, [slug]);
  if (!on) return null;
  return (
    <div className={`cover-wrap${out ? " out" : ""}`} ref={box} onClick={() => { skip.current(); setOn(false); }} aria-hidden="true">
      <video ref={film} src="/scene/open-1.mp4" poster="/scene/open-1.jpg" muted playsInline preload="auto" disablePictureInPicture />
      <div className="cover-label" ref={label}>
        <span>File no. {number}</span>
        <b data-long={title.length > 26 || undefined}>{title}</b>
        {titleHi && <strong lang="hi">{titleHi}</strong>}
        <span>{place}, {yearLabel}</span>
      </div>
    </div>
  );
}
