"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
export default function ReportActions({ id, done }) {
  const router = useRouter(), [err, setErr] = useState("");
  const go = async (method, body) => {
    setErr("");
    try { const r = await fetch(`/api/admin/report/${id}`, { method, headers: { "Content-Type": "application/json" }, body }); if (r.ok) router.refresh(); else setErr((await r.json()).error); }
    catch { setErr("The server didn’t answer. Try again."); }
  };
  return <p className="bar"><button className="btn" onClick={() => go("PATCH", JSON.stringify({ done: !done }))}>{done ? "Reopen" : "Mark as done"}</button><button className="btn quiet" onClick={() => confirm("Delete this report? This can’t be undone.") && go("DELETE")}>Delete</button>{err && <span className="err" role="alert">{err}</span>}</p>;
}
