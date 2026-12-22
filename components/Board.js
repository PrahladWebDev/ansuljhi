"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { PINS } from "@/lib/labels";
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const HEAD = 9; // the pin head sits this far below the top edge of each slip

const cross = (a, b, c, d) => {
  const t = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  return t(a, b, c) * t(a, b, d) < 0 && t(c, d, a) * t(c, d, b) < 0;
};
const through = (a, b, r) => cross(a, b, { x: r.l, y: r.t }, { x: r.r, y: r.b }) || cross(a, b, { x: r.r, y: r.t }, { x: r.l, y: r.b });

/* Puts each slip in its own cell, then swaps slips until threads are short, rarely cross and don't run
   behind slips they aren't tied to. No real randomness, so a case always opens with the same board. */
function arrange(pins, links, w, size) {
  const n = pins.length, wide = Math.max(...pins.map((p) => size[p.id].w)), tall = Math.max(...pins.map((p) => size[p.id].h));
  const cols = Math.max(2, Math.min(5, Math.floor((w - 16) / (wide + 26)), Math.ceil(Math.sqrt(n * 2.2))));
  const rows = Math.ceil((n + (cols > 2 ? 2 : 1)) / cols), cw = w / cols, ch = tall + (cols > 2 ? 34 : 24);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const nudge = pins.map(() => [rnd() - 0.5, rnd() - 0.5]);
  const spot = (cell, i) => {
    const s = size[pins[i].id], fx = Math.max(0, cw - s.w - 24), fy = Math.max(0, ch - s.h - 22);
    return { x: ((cell % cols) + 0.5) * cw + nudge[i][0] * fx, y: 10 + (Math.floor(cell / cols) + 0.5) * ch + nudge[i][1] * fy };
  };
  const index = Object.fromEntries(pins.map((p, i) => [p.id, i]));
  const ties = links.map((l) => [index[l.from], index[l.to]]);
  const cost = (cells) => {
    const at = pins.map((_, i) => spot(cells.indexOf(i), i));
    const heads = at.map((q, i) => ({ x: q.x, y: q.y - size[pins[i].id].h / 2 + HEAD }));
    const rects = at.map((q, i) => { const z = size[pins[i].id]; return { l: q.x - z.w / 2, r: q.x + z.w / 2, t: q.y - z.h / 2, b: q.y + z.h / 2 }; });
    let c = 0;
    ties.forEach(([a, b], i) => {
      c += Math.hypot(heads[a].x - heads[b].x, heads[a].y - heads[b].y) / 300;
      rects.forEach((r, k) => { if (k !== a && k !== b && through(heads[a], heads[b], r)) c += 4; });
      for (let j = i + 1; j < ties.length; j++) {
        const [d, e] = ties[j];
        if (a !== d && a !== e && b !== d && b !== e && cross(heads[a], heads[b], heads[d], heads[e])) c += 3;
      }
    });
    return c;
  };
  let best = null, low = Infinity;
  for (let round = 0; round < 14; round++) {
    const cells = Array.from({ length: cols * rows }, (_, i) => (i < n ? i : -1));
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    let now = cost(cells);
    for (let k = 0; k < 350; k++) {
      const i = Math.floor(rnd() * cells.length), j = Math.floor(rnd() * cells.length);
      if (i === j || (cells[i] < 0 && cells[j] < 0)) continue;
      [cells[i], cells[j]] = [cells[j], cells[i]];
      const next = cost(cells);
      if (next <= now) now = next; else [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    if (now < low) { low = now; best = [...cells]; }
  }
  // Stretch the finished layout to fill the width, and trim the board to fit it.
  const at = pins.map((_, i) => spot(best.indexOf(i), i)), half = pins.map((p) => ({ w: size[p.id].w / 2, h: size[p.id].h / 2 }));
  const xs = at.map((q) => q.x), left = Math.min(...xs), span = Math.max(...xs) - left || 1;
  const room = w - wide - (w < 700 ? 28 : 72), grow = Math.min(1.45, Math.max(1, room / span)), pad = (w - span * grow) / 2;
  const top = Math.min(...at.map((q, i) => q.y - half[i].h)), end = Math.max(...at.map((q, i) => q.y + half[i].h)), edge = w < 700 ? 24 : 40;
  return {
    h: Math.round(end - top + edge * 2),
    at: Object.fromEntries(pins.map((p, i) => [p.id, { x: pad + (at[i].x - left) * grow, y: at[i].y - top + edge }])),
  };
}

export default function Board({ board, photos, sources }) {
  const { pins, links } = board;
  const wrap = useRef(null), slips = useRef({}), drag = useRef(null), width = useRef(0);
  const [at, setAt] = useState(null), [box, setBox] = useState({ w: 1100, h: 620 });
  const [sel, setSel] = useState(null), [seen, setSeen] = useState(false), [lean, setLean] = useState(null);

  const lay = useCallback(() => {
    const w = wrap.current.clientWidth, size = {};
    for (const p of pins) { const e = slips.current[p.id]; size[p.id] = { w: e.offsetWidth, h: e.offsetHeight }; }
    const { h, at: spots } = arrange(pins, links, w, size);
    width.current = w; setBox({ w, h }); setAt(spots);
  }, [pins, links]);

  useIso(() => {
    lay();
    document.fonts?.ready.then(() => wrap.current && lay());
    const ro = new ResizeObserver(() => { if (wrap.current && Math.abs(wrap.current.clientWidth - width.current) > 4) lay(); });
    ro.observe(wrap.current);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(wrap.current);
    return () => { ro.disconnect(); io.disconnect(); };
  }, [lay]);

  const place = (id, x, y) => {
    const e = slips.current[id], hw = e.offsetWidth / 2, hh = e.offsetHeight / 2;
    setAt((o) => ({ ...o, [id]: { x: Math.min(box.w - hw, Math.max(hw, x)), y: Math.min(box.h - hh, Math.max(hh, y)) } }));
  };
  const down = (e, id) => {
    if (e.button || box.w < 700) return; // on phones a tap opens the slip and the page still scrolls
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id, px: e.clientX, py: e.clientY, x: at[id].x, y: at[id].y, far: false };
  };
  const move = (e) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.px, dy = e.clientY - d.py;
    if (!d.far && Math.hypot(dx, dy) < 5) return;
    d.far = true;
    setLean({ id: d.id, deg: Math.max(-14, Math.min(14, -(e.movementX || 0) * 1.3)) });
    place(d.id, d.x + dx, d.y + dy);
  };
  const up = () => { const d = drag.current; if (d?.far) setTimeout(() => { drag.current = null; }); else drag.current = null; setLean(null); };
  const pick = (id) => { if (!drag.current?.far) setSel((s) => (s === id ? null : id)); };
  const keys = (e, id) => {
    const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
    if (step) { e.preventDefault(); place(id, at[id].x + step[0], at[id].y + step[1]); }
    if (e.key === "Escape") setSel(null);
  };

  const by = Object.fromEntries(pins.map((p) => [p.id, p]));
  const head = (id) => { const e = slips.current[id]; return { x: at[id].x, y: at[id].y - (e?.offsetHeight || 80) / 2 + HEAD }; };
  const near = new Set(sel ? links.flatMap((l) => (l.from === sel || l.to === sel ? [l.from, l.to] : [])) : []);
  const one = sel && by[sel];

  return (
    <div className="board-out">
      <p className="board-help"><span className="wide">Drag the slips around. Click one to see what it is and where it comes from.</span><span className="slim">Tap a slip to see what it is and where it comes from.</span></p>
      <div className={`board${seen ? " seen" : ""}${sel ? " picked" : ""}`} ref={wrap} style={{ height: box.h, opacity: at ? 1 : 0 }} onClick={(e) => e.target === e.currentTarget && setSel(null)}>
        <svg width={box.w} height={box.h} aria-hidden="true">
          {at && links.map((l, i) => {
            const a = head(l.from), b = head(l.to), sag = Math.min(46, Math.hypot(a.x - b.x, a.y - b.y) * 0.13);
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + sag, on = sel && (l.from === sel || l.to === sel);
            const d = `M${a.x} ${a.y}Q${mx} ${my + sag} ${b.x} ${b.y}`;
            return <g key={i} className={`tie${on ? " on" : ""}`} data-type={l.type} style={{ "--i": i }}><path d={d} className="shade" /><path d={d} className="line" pathLength={l.type === "fact" ? 1 : undefined} /></g>;
          })}
        </svg>
        {pins.map((p, i) => (
          <button key={p.id} type="button" ref={(e) => { slips.current[p.id] = e; }} className="slip" data-kind={p.kind} data-near={near.has(p.id) || undefined} data-held={lean?.id === p.id || undefined}
            aria-pressed={sel === p.id} aria-label={`${PINS[p.kind]}: ${p.label}`}
            style={{ left: at?.[p.id].x || 0, top: at?.[p.id].y || 0, "--tilt": `${lean?.id === p.id ? lean.deg : ((i * 37) % 7) - 3}deg` }}
            onPointerDown={(e) => down(e, p.id)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={() => pick(p.id)} onKeyDown={(e) => keys(e, p.id)}>
            <i className="nail" />
            {photos[p.image] && <img src={photos[p.image]} alt="" draggable="false" />}
            <small>{PINS[p.kind]}</small><b>{p.label}</b>
          </button>
        ))}
      </div>
      <div className="board-foot">
        <div className="board-note" aria-live="polite">
          {one ? <>
            <h3>{one.label}</h3>
            <p>{one.note} {one.sources.map((s) => <a key={s} href={sources[s].url} target="_blank" rel="noopener nofollow">{sources[s].title}</a>).reduce((o, x) => (o.length ? [...o, ", ", x] : [x]), []).map((x, i) => (typeof x === "string" ? x : <span key={i} className="src">{x}</span>))}</p>
            <ul>{links.filter((l) => l.from === sel || l.to === sel).map((l, i) => {
              const other = l.from === sel ? l.to : l.from;
              const name = <button type="button" onClick={() => setSel(other)}>{by[other].label}</button>;
              return <li key={i} data-type={l.type}>{l.from === sel ? <>{one.label} {l.label} {name}</> : <>{name} {l.label} {one.label}</>}<em>{l.type === "fact" ? "On record" : l.type === "witness" ? "Claimed" : "Suggested"}</em></li>;
            })}</ul>
          </> : <p className="key"><span><i data-type="fact" />A solid thread is on record</span><span><i data-type="theory" />A dashed thread is only claimed or suggested</span></p>}
        </div>
        <button type="button" className="btn quiet" onClick={() => { setSel(null); lay(); }}>Reset the board</button>
      </div>
    </div>
  );
}
