"use client";
import { useState } from "react";
import Link from "next/link";
export default function Importer() {
  const [rows, setRows] = useState([]), [busy, setBusy] = useState(false), [over, setOver] = useState(false);
  const take = async (files) => {
    setBusy(true); setRows([]);
    for (const f of files) {
      let r;
      try {
        const body = await f.text(); JSON.parse(body);
        const res = await fetch("/api/admin/import", { method: "POST", headers: { "Content-Type": "application/json" }, body });
        r = await res.json(); if (r.error) r = { ok: false, errors: [r.error] };
      } catch (e) { r = { ok: false, errors: [e instanceof SyntaxError ? "This isn’t valid JSON." : "The server didn’t answer. Try again."] }; }
      setRows((x) => [...x, { name: f.name, ...r }]);
    }
    setBusy(false);
  };
  return (
    <>
      <label className={`drop${over ? " over" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take([...e.dataTransfer.files]); }}>
        <input type="file" accept=".json,application/json" multiple disabled={busy} onChange={(e) => { take([...e.target.files]); e.target.value = ""; }} />
        {busy ? "Checking the file and downloading pictures" : "Choose files, or drop them here"}
      </label>
      <ul className="results" aria-live="polite">{rows.map((r, i) => <li key={i} className={r.ok ? "ok" : "bad"}><b>{r.name}</b> {r.ok ? <>{r.action === "added" ? "Saved as a draft." : "Updated."} <Link href={`/admin/file/${r.slug}`}>Review it</Link></> : "Not saved. Fix these and try again:"}{[...(r.errors || []), ...(r.notes || [])].map((e) => <span key={e}>{e}</span>)}</li>)}</ul>
    </>
  );
}
