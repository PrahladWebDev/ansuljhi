"use client";
import Link from "next/link";
import { useState } from "react";
export default function ReportForm({ files, first }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [sent, setSent] = useState(false);
  const send = async (e) => {
    e.preventDefault(); setBusy(true); setErr("");
    try {
      const r = await fetch("/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
      const j = await r.json();
      if (r.ok) setSent(true); else setErr(j.error);
    } catch { setErr("The report didn’t go through. Check your connection and send it again."); }
    setBusy(false);
  };
  if (sent) return <p className="msg" role="status">Report sent. Thank you. <Link href={first ? `/file/${first}` : "/files"}>{first ? "Back to the file" : "See all files"}</Link></p>;
  return (
    <form className="report" onSubmit={send}>
      <label>Which file?<select name="slug" defaultValue={first}><option value="">The whole site</option>{files.map((f) => <option key={f.slug} value={f.slug}>{f.number}. {f.title}</option>)}</select></label>
      <label>What is wrong, or what should we add?<textarea name="message" required minLength={10} maxLength={2000} rows={7} /></label>
      <label>Link to a source, if you have one<input name="source" type="url" maxLength={500} placeholder="https://" /></label>
      <label className="trap" aria-hidden="true">Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <p>We don’t ask for your name or email, so we can’t reply. Please don’t include private details.</p>
      <button className="btn" disabled={busy}>{busy ? "Sending" : "Send report"}</button>
      {err && <p className="err" role="alert">{err}</p>}
    </form>
  );
}
