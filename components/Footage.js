"use client";
import { useState } from "react";

/* Film of the event. Nothing loads from YouTube or Wikimedia until the reader presses play. */
export default function Footage({ item, still }) {
  const [on, setOn] = useState(false);
  const page = item.youtube ? `https://www.youtube.com/watch?v=${item.youtube}` : `https://commons.wikimedia.org/wiki/${encodeURIComponent(item.commons.replaceAll(" ", "_"))}`;
  const player = item.youtube ? `https://www.youtube-nocookie.com/embed/${item.youtube}?autoplay=1&rel=0` : `${page}?embedplayer=yes`;
  const host = item.youtube ? "YouTube" : "Wikimedia Commons";
  return (
    <figure className="footage">
      <div className="screen">
        {on ? <iframe src={player} title={item.title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          : <button onClick={() => setOn(true)} style={still && { backgroundImage: `url(/media/${still})` }}>
              <span className="play" aria-hidden="true" /><b>Play: {item.title}</b><small>Loads from {host}</small>
            </button>}
      </div>
      <figcaption>{item.note}<small>By {item.by}. <a href={page} rel="noopener" target="_blank">Open it on {host}</a></small></figcaption>
    </figure>
  );
}
