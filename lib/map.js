/* Two paper maps, rendered in 3D from straight above, so a place on Earth lands on an exact spot in the picture.
   frame: where the printed map sits in the picture [left, top, width, height], as fractions. */
const miller = (lat) => 1.25 * Math.asinh(Math.tan((0.8 * lat * Math.PI) / 180));
const N = miller(80), S = miller(-58);
export const SHEETS = {
  world: {
    name: "The world", src: "/scene/map-world-1.webp", width: 2400, height: 1253, frame: [0.0459, 0.08786, 0.9082, 0.82429],
    x: (lng) => (lng + 180) / 360, y: (lat) => (N - miller(lat)) / (N - S),
  },
  india: {
    name: "India", src: "/scene/map-india-1.webp", width: 1700, height: 1765, frame: [0.06083, 0.05863, 0.87835, 0.88275],
    x: (lng) => (lng - 65) / 34, y: (lat) => (37.5 - lat) / 33,
  },
};

/** Position on a sheet's picture in percent, or null when the place is off the sheet. */
export function spot(sheet, { lat, lng }) {
  const { x, y, frame: [l, t, w, h] } = SHEETS[sheet], u = x(lng), v = y(lat);
  return u < 0 || u > 1 || v < 0 || v > 1 ? null : [(l + u * w) * 100, (t + v * h) * 100];
}

/** Pins that would touch become one pin with a number on it. gap is in pixels, on a sheet this many pixels wide. */
export function groupPins(sheet, files, width, gap) {
  const height = (width * SHEETS[sheet].height) / SHEETS[sheet].width, out = [];
  for (const f of files) {
    const p = f.map && spot(sheet, f.map);
    if (!p) continue;
    const near = out.find((g) => Math.hypot(((g.at[0] - p[0]) * width) / 100, ((g.at[1] - p[1]) * height) / 100) < gap);
    if (near) near.files.push(f); else out.push({ at: p, files: [f] });
  }
  return out;
}
