"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import TAGS from "@/lib/rack-tags.json";

/* A rendered steel rack of cloth bundles, seen by torchlight. Titles sit on the blank paper tags in the picture.
   Each tag is [centre x %, centre y %, width %, height %, angle], written by the 3D scene that made the picture. */
export default function RecordRoom({ cases }) {
  const room = useRef(null), router = useRouter();
  const [open, setOpen] = useState(null);

  useEffect(() => {
    const el = room.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf, x = 0.68, y = 0.45, tx = x, ty = y, last = -1e9, seen = true;
    const move = (e) => {
      const b = el.getBoundingClientRect();
      tx = (e.clientX - b.left) / b.width; ty = (e.clientY - b.top) / b.height; last = performance.now();
    };
    const tick = (t) => {
      if (seen) {
        if (t - last > 2500) { tx = 0.7 + Math.sin(t / 2600) * 0.2; ty = 0.46 + Math.sin(t / 1700) * 0.22; }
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

  const pull = (e, slug, tag) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (open) return;
    setOpen({ slug, tag });
    setTimeout(() => router.push(`/file/${slug}`), 620);
  };

  const shown = cases.slice(0, TAGS.length);
  return (
    <section className={`room${open ? " pulled" : ""}`} ref={room} aria-label="The record room">
      <link rel="prefetch" as="video" href="/scene/open-1.mp4" />
      <div className="stage" style={open && { transformOrigin: `${open.tag[0]}% ${open.tag[1]}%` }}>
        <img src="/scene/rack-1.webp" srcSet="/scene/rack-1-small.webp 1400w, /scene/rack-1.webp 2400w" sizes="max(100vw, 145vh)" width="2400" height="1500" alt="" fetchPriority="high" />
        {shown.map((c, i) => {
          const [x, y, w, h, a] = TAGS[i];
          return (
            <a key={c.slug} href={`/file/${c.slug}`} className="tag" onClick={(e) => pull(e, c.slug, TAGS[i])}
              style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, rotate: `${a}deg` }}><span data-long={c.title.length > 27 || undefined}>{c.title}</span></a>
          );
        })}
      </div>
      <div className="dark" />
      <div className="intro">
        <p className="mark" lang="hi">अनसुलझी</p>
        <h1>Every mystery has a story. Every story has a file.</h1>
        <p>Ansuljhi means unsolved. These are mysteries from India and around the world, with every fact, claim and theory marked for what it is.</p>
        <p className="hint">Pull a tagged bundle off the rack, or <a href="#register">read the register</a>.</p>
      </div>
      <nav className="tags" aria-label="Files on the rack">
        {shown.slice(0, 6).map((c, i) => <a key={c.slug} href={`/file/${c.slug}`} onClick={(e) => pull(e, c.slug, TAGS[i])}>{c.title}</a>)}
      </nav>
    </section>
  );
}
