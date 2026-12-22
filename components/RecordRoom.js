"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import RACKS from "@/lib/rack-tags.json";

/* Steel racks of cloth bundles, seen by torchlight, in one endless aisle. Titles sit on the blank paper tags in the pictures.
   Each tag is [centre x %, centre y %, width %, height %, angle], written by the 3D scene that made the picture,
   and listed column by column: every rack has 3 tagged columns of 4 files.
   `pos` counts columns along the aisle. A wide screen walks a whole rack at a time, a phone one column at a time. */
const COL = 4, RACK = 12, PHONE = "(max-width: 820px)", STILL = "(prefers-reduced-motion: reduce)";
const mod = (a, n) => ((a % n) + n) % n;

export default function RecordRoom({ cases, start = 0 }) {
  const room = useRef(null), stage = useRef(null), track = useRef(null), router = useRouter();
  const [open, setOpen] = useState(null);
  const [pos, setPos] = useState(start * 3);
  const [paused, setPaused] = useState(false);
  const last = useRef({ mouse: -1e9, step: 0 });
  const moving = cases.length > RACK;

  const walk = (dir) => {
    last.current.step = performance.now();
    setPos((p) => (matchMedia(PHONE).matches ? p + dir : (Math.floor(p / 3) + dir) * 3));
  };

  // The torch: follows the pointer, wanders by itself when nobody moves it.
  useEffect(() => {
    const el = room.current;
    if (matchMedia(STILL).matches) return;
    let raf, x = 0.68, y = 0.45, tx = x, ty = y, seen = true;
    const move = (e) => {
      const b = el.getBoundingClientRect();
      tx = (e.clientX - b.left) / b.width; ty = (e.clientY - b.top) / b.height; last.current.mouse = performance.now();
    };
    const tick = (t) => {
      if (seen) {
        if (t - last.current.mouse > 2500) { tx = 0.7 + Math.sin(t / 2600) * 0.2; ty = 0.46 + Math.sin(t / 1700) * 0.22; }
        x += (tx - x) * 0.07; y += (ty - y) * 0.07;
        el.style.setProperty("--x", (x * 100).toFixed(2) + "%");
        el.style.setProperty("--y", (y * 100).toFixed(2) + "%");
      }
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(el);
    el.addEventListener("pointermove", move);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener("pointermove", move); };
  }, []);

  // Walk on to the next files, but never while someone is reading, pointing at or tabbing through a tag.
  useEffect(() => {
    if (!moving || paused || open || matchMedia(STILL).matches) return;
    const el = room.current;
    let seen = false;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.35 });
    io.observe(el);
    last.current.step = performance.now();
    const id = setInterval(() => {
      const now = performance.now(), wait = matchMedia(PHONE).matches ? 5000 : 8000;
      if (!seen || document.hidden || el.querySelector(":focus-visible") || (matchMedia("(hover: hover)").matches && el.querySelector(".tag:hover"))) { last.current.step = Math.max(last.current.step, now - wait + 2500); return; }
      if (now - last.current.mouse > 2500 && now - last.current.step > wait) walk(1);
    }, 400);
    return () => { clearInterval(id); io.disconnect(); };
  }, [moving, paused, open]);

  // Turning a phone or resizing the window: line up with a whole rack again.
  useEffect(() => {
    const mq = matchMedia(PHONE), fit = () => { if (!mq.matches) setPos((p) => Math.floor(p / 3) * 3); };
    mq.addEventListener("change", fit);
    return () => mq.removeEventListener("change", fit);
  }, []);

  // Swipe: the aisle follows the finger, then settles on a column. Up and down still scrolls the page.
  useEffect(() => {
    if (!moving) return;
    const el = room.current;
    let x0 = null, dx = 0;
    const set = (v) => track.current.style.setProperty("--drag", v + "px");
    const down = (e) => { if (e.pointerType !== "mouse" && !e.target.closest(".tags, button")) { x0 = e.clientX; dx = 0; } };
    const drag = (e) => {
      if (x0 === null) return;
      dx = e.clientX - x0; last.current.step = performance.now();
      if (Math.abs(dx) > 6) { track.current.dataset.drag = ""; set(dx); }
    };
    const up = (e) => {
      if (x0 === null) return;
      x0 = null; delete track.current.dataset.drag; set(0);
      if (e.type === "pointerup" && Math.abs(dx) > 40) {
        const phone = matchMedia(PHONE).matches, col = stage.current.offsetWidth * 0.168;
        for (let n = phone ? Math.max(1, Math.round(Math.abs(dx) / col)) : 1; n; n--) walk(dx < 0 ? 1 : -1);
      }
    };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", drag);
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    return () => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", drag); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); };
  }, [moving]);

  const pull = (e, slug) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || matchMedia(STILL).matches) return;
    e.preventDefault();
    if (open) return;
    const s = stage.current.getBoundingClientRect(), t = (stage.current.querySelector(`.rack:not([inert]) [data-slug="${slug}"]`) || e.currentTarget).getBoundingClientRect();
    setOpen(`${(t.left + t.width / 2 - s.left) / s.width * 100}% ${(t.top + t.height / 2 - s.top) / s.height * 100}%`);
    setTimeout(() => router.push(`/file/${slug}`), 620);
  };

  const at = (i) => cases[moving ? mod(i, cases.length) : i];
  const now = Math.floor(pos / 3), racks = moving ? [now - 1, now, now + 1, now + 2] : [now];
  return (
    <section className={`room${open ? " pulled" : ""}`} ref={room} aria-label="The record room">
      <link rel="prefetch" as="video" href="/scene/open-1.mp4" />
      <div className="stage" ref={stage} style={open ? { transformOrigin: open } : undefined}>
        <div className="track" ref={track} style={{ "--pos": pos }}>
          {racks.map((k) => {
            const pic = mod(k, RACKS.length) + 1;
            return (
              <div className="rack" key={k} style={{ "--k": k }} data-now={k === now || undefined} inert={!(k === now || k === Math.floor((pos + 1) / 3))}>
                <img src={`/scene/rack-${pic}.webp`} srcSet={`/scene/rack-${pic}-small.webp 1400w, /scene/rack-${pic}.webp 2400w`} sizes="max(100vw, 145vh)" width="2400" height="1500" alt="" fetchPriority={k === now ? "high" : "low"} />
                {RACKS[pic - 1].map(([x, y, w, h, a], i) => {
                  const c = at(k * RACK + i);
                  return c && (
                    <a key={i} href={`/file/${c.slug}`} data-slug={c.slug} className="tag" onClick={(e) => pull(e, c.slug)} draggable={false}
                      style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, rotate: `${a}deg` }}><span data-size={c.title.length > 29 ? "s" : c.title.length > 22 ? "m" : undefined}>{c.title}</span></a>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      <div className="dark" />
      <div className="intro">
        <p className="mark" lang="hi">अनसुलझी</p>
        <h1>Every mystery has a story. Every story has a file.</h1>
        <p>Ansuljhi means unsolved. These are mysteries from India and around the world, with every fact, claim and theory marked for what it is.</p>
        <p className="hint">Pull a tagged bundle off the rack, or <a href="#register">read the register</a>.</p>
        {moving && (
          <div className="walk" role="group" aria-label="Move along the racks">
            <button type="button" onClick={() => walk(-1)} aria-label="Previous files"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
            <button type="button" className="hold" onClick={() => setPaused(!paused)} aria-label={paused ? "Let the racks move" : "Stop the racks moving"}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={paused ? "M8 5l11 7-11 7z" : "M9 5v14M15 5v14"} /></svg></button>
            <button type="button" onClick={() => walk(1)} aria-label="Next files"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
            <span>{cases.length} files in all</span>
          </div>
        )}
      </div>
      <nav className="tags" aria-label="Files on this rack" key={pos}>
        {Array.from({ length: COL }, (_, i) => at(pos * COL + i)).filter(Boolean).map((c) => <a key={c.slug} href={`/file/${c.slug}`} onClick={(e) => pull(e, c.slug)}>{c.title}</a>)}
      </nav>
    </section>
  );
}
