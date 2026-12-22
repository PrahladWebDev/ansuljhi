"use client";
import { useState } from "react";
export default function Login() {
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr("");
    try {
      const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
      if (r.ok) { location.href = "/admin"; return; }
      setErr((await r.json()).error);
    } catch { setErr("The server didn’t answer. Try again."); }
    setBusy(false);
  };
  return <form className="login" onSubmit={go}><h1 className="title">Log in</h1><label>Name<input name="name" autoComplete="username" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" required /></label>{err && <p className="err" role="alert">{err}</p>}<button className="btn" disabled={busy}>Log in</button></form>;
}
