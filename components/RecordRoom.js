"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/labels";

const CLOTHS = ["#8E3B3B", "#6B7F5B", "#A88A4B", "#5C7488", "#8A6F8F", "#9C9A84"];
const COLS = 6, PER = 5;

/* Bundles of files tied in cloth on a steel rack, seen by torchlight. */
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
        if (t - last > 2500) { tx = 0.62 + Math.sin(t / 2600) * 0.27; ty = 0.5 + Math.sin(t / 1700) * 0.26; }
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

  const pull = (e, slug) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (open) return;
    setOpen(slug);
    setTimeout(() => router.push(`/file/${slug}`), 620);
  };

  // Spread the real cases over the rack, right-hand columns first so they clear the headline.
  const slots = {};
  const order = [[4, 1], [3, 3], [5, 2], [4, 4], [3, 0], [5, 4], [3, 2], [5, 0], [4, 3], [3, 4], [5, 3], [4, 0]];
  cases.slice(0, order.length).forEach((c, i) => { slots[order[i].join()] = c; });

  return (
    <section className="room" ref={room} aria-label="The record room">
      <div className="rack">
        {Array.from({ length: COLS }, (_, c) => (
          <div className="bay" key={c}>
            {Array.from({ length: PER }, (_, r) => {
              const k = slots[[c, r].join()];
              const n = (c * 7 + r * 13) % 11;
              const style = { "--cloth": k ? CATEGORIES[k.category].cloth : CLOTHS[(c * 2 + r * 5) % 6], "--lean": `${(n - 5) * 0.22}deg`, "--in": `${(n % 5) * 2}%` };
              return k ? (
                <a key={r} href={`/file/${k.slug}`} className={`bundle real${open === k.slug ? " untied" : ""}`} style={style} onClick={(e) => pull(e, k.slug)}>
                  <i className="tape" /><i className="knot" /><span className="tag">{k.title}</span>
                </a>
              ) : <div key={r} className="bundle" style={style}><i className="tape" /><i className="knot" /></div>;
            })}
          </div>
        ))}
      </div>
      <div className="dark" />
      <div className="intro">
        <p className="mark" lang="hi">अनसुलझी</p>
        <h1>Every mystery has a story. Every story has a file.</h1>
        <p>Ansuljhi means unsolved. These are mysteries from India and around the world, with every fact, claim and theory marked for what it is.</p>
        <p className="hint">Pull a tagged bundle off the rack, or <a href="#register">read the register</a>.</p>
      </div>
      <nav className="tags" aria-label="Files on the rack">
        {cases.slice(0, 6).map((c) => <a key={c.slug} href={`/file/${c.slug}`} onClick={(e) => pull(e, c.slug)}>{c.title}</a>)}
      </nav>
    </section>
  );
}
