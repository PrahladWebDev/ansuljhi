/* The sound of the opening film: ribbon, cover, desk. One short file, cut to the same clock as public/scene/open-1.mp4.
   Browsers only allow sound after a click, so the click that opens a file also readies it. A file opened from a
   link on another site has had no click yet, and stays silent. */
const SRC = "/scene/open-1.mp3", KEY = "sound";
let ctx, clip;

export const soundOn = () => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
export const setSound = (on) => { try { localStorage.setItem(KEY, on ? "on" : "off"); } catch {} };

export function readySound() {
  if (!soundOn()) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    clip ||= fetch(SRC).then((r) => { if (!r.ok) throw new Error("No sound"); return r.arrayBuffer(); })
      .then((b) => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).catch(() => { clip = null; return null; });
  } catch {}
}

/** Plays in step with the film. Returns a function that fades it out. */
export function playOpening(film) {
  let src, vol, off = false;
  if (ctx && clip && soundOn()) clip.then((b) => {
    if (off || !b || ctx.state !== "running" || film.ended) return;
    src = ctx.createBufferSource(); vol = ctx.createGain();
    src.buffer = b; src.connect(vol).connect(ctx.destination);
    src.start(0, film.currentTime);
  });
  return () => {
    off = true;
    if (!src) return;
    vol.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
    try { src.stop(ctx.currentTime + 0.2); } catch {}
  };
}
