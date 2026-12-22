// Draws a picture out of horizontal ridge lines, like an old engraving.
// Each case gets its own drawing from its slug, so a new case never needs artwork.
function rng(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
const W = 1000, H = 440, ROWS = 34;

function height(art, r) {
  const n = Array.from({ length: 6 }, () => [r() * 6.28, 6 + r() * 26, r()]);
  const rough = (x, y) => n.reduce((s, [p, f, a]) => s + Math.sin(x * f + p + y * (2 + a * 5)) * a, 0) / 6;
  const c = 0.4 + r() * 0.2;
  if (art === "lake") return (x, y) => {
    const rim = bump(x, 0.12, 0.16) * 120 + bump(x, 0.9, 0.18) * 140 + bump(x, c, 0.12) * 60 * (1 - y);
    const pool = bump(x, 0.5, 0.2) * bump(y, 0.62, 0.2);
    return (rim * (1 - y * 0.6) + Math.abs(rough(x, y)) * 60) * (1 - pool) + pool * Math.sin(x * 90) * 1.2;
  };
  if (art === "waves") return (x, y) => {
    const s = 6 + y * 16;
    const stone = [0.22, 0.36, 0.55, 0.7, 0.82].some((p, i) => Math.abs(x - p) < 0.035 && Math.abs(y - 0.35 - i * 0.12) < 0.02);
    return Math.sin(x * (34 - y * 14) + y * 21) * s + rough(x, y) * 16 + (stone ? 30 : 0);
  };
  if (art === "ruins") return (x, y) => {
    const cell = Math.floor(x * 26), row = Math.floor(y * 6);
    const k = Math.abs(Math.sin(cell * 12.9 + row * 78.2 + n[0][0]) * 43758.5) % 1;
    const wall = y > 0.22 && y < 0.8 && (y * 6) % 1 < 0.5 && k > 0.45 ? 18 + k * 34 : 0;
    return wall + bump(x, 0.5, 0.5) * 20 * (1 - y) + rough(x, y) * 7;
  };
  // peak
  return (x, y) => {
    const m = Math.max(0, 1 - Math.abs(x - c) * 3.1) * 250 + Math.max(0, 1 - Math.abs(x - c - 0.19) * 5) * 130 + Math.max(0, 1 - Math.abs(x - 0.13) * 5) * 90;
    return m * (1 - y) ** 1.2 + Math.abs(rough(x * 1.6, y)) * 70 * (1 - y * 0.6);
  };
}
function ridges(art, seed) {
  const f = height(art, rng(seed));
  return Array.from({ length: ROWS }, (_, i) => {
    const y = i / (ROWS - 1), base = 150 + y * 275;
    let d = "";
    for (let k = 0; k <= 160; k++) d += `${k ? "L" : "M"}${((k / 160) * W).toFixed(1)} ${(base - f(k / 160, y) * 0.95).toFixed(1)}`;
    return d;
  });
}
function loops(cx, cy, count, gap, r, sx = 1, sy = 1) {
  const p = r() * 6.28, q = r() * 6.28;
  return Array.from({ length: count }, (_, i) => {
    const R = (i + 1) * gap;
    let d = "";
    for (let k = 0; k <= 96; k++) {
      const t = (k / 96) * Math.PI * 2, w = 1 + 0.07 * Math.sin(t * 3 + p) + 0.045 * Math.sin(t * 5 + q + i * 0.12);
      d += `${k ? "L" : "M"}${(cx + Math.cos(t) * R * w * sx).toFixed(1)} ${(cy + Math.sin(t) * R * w * sy).toFixed(1)}`;
    }
    return d + "Z";
  });
}

export default function Engraving({ art = "peak", seed = "x", className = "" }) {
  const r = rng(seed);
  let body;
  if (art === "rings") {
    body = loops(500, 220, 34, 17, r, 1.15, 0.8).map((d, i) => <path key={i} d={d} fill="none" strokeWidth={Math.max(0.7, 3 - i * 0.08)} pathLength="1" style={{ "--i": i }} />);
  } else if (art === "threads") {
    // two sets of rings that meet, like two thumbprints
    body = [...loops(365, 225, 21, 14, r, 0.85, 1.1), ...loops(640, 225, 21, 14, r, 0.85, 1.1)].map((d, i) => <path key={i} d={d} fill="none" strokeWidth="1.7" pathLength="1" style={{ "--i": i % 21 }} />);
  } else {
    body = ridges(art, seed).map((d, i) => (
      <g key={i}>
        <path d={`${d}L${W} ${H}L0 ${H}Z`} className="mask" stroke="none" />
        <path d={d} fill="none" strokeWidth={(0.9 + i * 0.04).toFixed(2)} pathLength="1" style={{ "--i": i }} />
      </g>
    ));
  }
  return (
    <svg className={`engraving ${className}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">{body}</svg>
  );
}
