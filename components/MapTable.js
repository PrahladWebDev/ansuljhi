"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Stamp from "./Stamp";
import { CATEGORIES } from "@/lib/labels";
import { SHEETS, groupPins, spot } from "@/lib/map";

/* A paper map on the desk with a pin for every file. Close pins share one pin with a number. */
export default function MapTable({ files, first = "" }) {
  const start = files.find((f) => f.slug === first);
  const [sheet, setSheet] = useState(start && spot("india", start.map) ? "india" : "world");
  const [picked, setPicked] = useState(start ? [start.slug] : []);
  const [width, setWidth] = useState(1100);
  const paper = useRef(null), scroll = useRef(null), card = useRef(null);
  const s = SHEETS[sheet], pins = groupPins(sheet, files, width, 36);
  const open = files.filter((f) => picked.includes(f.slug));

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(paper.current);
    return () => ro.disconnect();
  }, []);
  // On a phone the world map is wider than the screen. Start on the chosen pin, or on Europe and Asia.
  useEffect(() => {
    const el = scroll.current, pin = el.querySelector("[aria-pressed=true]");
    el.scrollLeft = pin ? pin.offsetLeft - el.clientWidth / 2 : (el.scrollWidth - el.clientWidth) * 0.78;
  }, [sheet]);

  const pick = (g) => {
    setPicked(g.files.map((f) => f.slug));
    if (matchMedia("(max-width: 1100px)").matches) requestAnimationFrame(() => card.current.scrollIntoView({ block: "nearest" }));
  };
  const swap = (k) => { setSheet(k); setPicked([]); };
  const allIndia = sheet === "world" && open.length > 1 && open.every((f) => spot("india", f.map));

  return (
    <div className="map-desk">
      <div className="map-bar">
        <div className="sheets" role="group" aria-label="Choose a map">
          {Object.entries(SHEETS).map(([k, v]) => <button key={k} aria-pressed={sheet === k} onClick={() => swap(k)}>{v.name}</button>)}
        </div>
        <ul className="pin-key">{Object.entries(CATEGORIES).map(([k, v]) => <li key={k}><img src={`/scene/pin-${k}-1.webp`} width="256" height="256" alt="" />{v.name}</li>)}</ul>
      </div>
      <div className="map-row">
        <div className="map-scroll" ref={scroll} data-sheet={sheet}>
          <div className="map-paper" ref={paper} style={{ aspectRatio: `${s.width} / ${s.height}` }}>
            <img key={sheet} src={s.src} width={s.width} height={s.height} alt={`Old paper map: ${s.name}. It shows coastlines only, without borders.`} />
            {pins.map((g) => {
              const many = g.files.length > 1, on = g.files.some((f) => picked.includes(f.slug));
              return (
                <button key={g.files[0].slug} className="pin" aria-pressed={on} style={{ left: `${g.at[0]}%`, top: `${g.at[1]}%` }} onClick={() => pick(g)}
                  aria-label={many ? `${g.files.length} files here: ${g.files.map((f) => f.title).join(", ")}` : g.files[0].title}>
                  <img src={`/scene/pin-${g.files[0].category}-1.webp`} width="256" height="256" alt="" />
                  {many && <b>{g.files.length}</b>}
                  <span className="pin-name">{many ? `${g.files.length} files` : g.files[0].title}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="map-card" ref={card} aria-live="polite">
          {!open.length && <p className="map-hint">Pick a pin to see its file. A number means several files share that spot.</p>}
          {allIndia && <button className="btn" onClick={() => swap("india")}>Open the India map</button>}
          {open.map((f) => (
            <Link key={f.slug} href={`/file/${f.slug}`} className="map-file">
              {f.photo && <img src={`/media/${f.photo}`} alt="" loading="lazy" />}
              <span><b>{f.title}</b><small>{f.where}</small><Stamp status={f.status} /></span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
