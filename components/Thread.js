"use client";
import { useEffect, useRef } from "react";
/* Timeline tied together by one red thread that is drawn as you scroll. */
export default function Thread({ children }) {
  const box = useRef(null), path = useRef(null), svg = useRef(null);
  useEffect(() => {
    const el = box.current, p = path.current, art = svg.current;
    let len = 0, raf = 0;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const build = () => {
      const h = el.offsetHeight, x = 22;
      const ys = [...el.querySelectorAll("li")].map((li) => li.offsetTop + 14);
      let d = `M${x} 0`, y = 0;
      ys.forEach((t, i) => {
        const s = i % 2 ? 1 : -1, m = (y + t) / 2;
        d += `C${x + 13 * s} ${m} ${x - 13 * s} ${m} ${x} ${t}`;
        d += `c12 -13 17 6 0 5c-17 1 -12 -18 0 -5`; // the knot
        y = t;
      });
      d += `C${x + 14} ${(y + h) / 2} ${x - 14} ${(y + h) / 2} ${x} ${h}`;
      art.setAttribute("height", h); p.setAttribute("d", d);
      len = p.getTotalLength(); p.style.strokeDasharray = len; draw();
    };
    const draw = () => {
      raf = 0;
      const b = el.getBoundingClientRect();
      const k = still ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.72 - b.top) / b.height));
      p.style.strokeDashoffset = len * (1 - k);
      el.querySelectorAll("li").forEach((li) => li.toggleAttribute("data-on", li.offsetTop + 14 <= k * b.height + 2));
    };
    const on = () => { raf ||= requestAnimationFrame(draw); };
    const ro = new ResizeObserver(build); ro.observe(el);
    addEventListener("scroll", on, { passive: true });
    return () => { ro.disconnect(); removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  return <div className="thread" ref={box}><svg ref={svg} width="44" aria-hidden="true"><path ref={path} /></svg>{children}</div>;
}
