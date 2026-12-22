"use client";
import { useEffect, useState } from "react";
import { readySound, setSound, soundOn } from "@/lib/open-sound";

/* Turns the opening sound on or off. It also readies the sound on any click that leads to a file. */
export default function SoundToggle() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    setOn(soundOn());
    const ready = (e) => { if (e.target.closest?.('a[href^="/file/"]')) readySound(); };
    document.addEventListener("click", ready, true);
    return () => document.removeEventListener("click", ready, true);
  }, []);
  const flip = () => { setSound(!on); setOn(!on); };
  return (
    <button type="button" className="theme sound" onClick={flip} aria-pressed={on} aria-label="Sound" title={on ? "Turn sound off" : "Turn sound on"}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" />{on ? <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a7.8 7.8 0 0 1 0 11" /> : <path d="m16 9.5 5 5M21 9.5l-5 5" />}</svg>
    </button>
  );
}
