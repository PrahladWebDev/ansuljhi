"use client";
import { useState } from "react";
export default function Share({ title, text }) {
  const [msg, setMsg] = useState("");
  const go = async () => {
    const url = location.origin + location.pathname;
    if (navigator.share) { try { await navigator.share({ title, text, url }); } catch {} return; }
    try { await navigator.clipboard.writeText(url); setMsg("Link copied"); } catch { setMsg(url); }
    setTimeout(() => setMsg(""), 4000);
  };
  return <span className="share"><button type="button" className="btn" onClick={go}>Share this file</button><span aria-live="polite">{msg}</span></span>;
}
