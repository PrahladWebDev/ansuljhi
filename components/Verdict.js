"use client";
import { createContext, useContext, useEffect, useState } from "react";
const Ctx = createContext(null);

export function VerdictProvider({ slug, options, children }) {
  const [s, set] = useState({ before: null, after: null, results: null, error: "", busy: false, ready: false });
  useEffect(() => {
    let live = true;
    fetch(`/api/vote?slug=${slug}`).then((r) => r.json()).then((j) => live && set((o) => ({ ...o, ...j, ready: true }))).catch(() => live && set((o) => ({ ...o, ready: true })));
    return () => { live = false; };
  }, [slug]);
  const vote = async (phase, choice) => {
    set((o) => ({ ...o, busy: true, error: "" }));
    try {
      const r = await fetch("/api/vote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, phase, choice }) });
      const j = await r.json();
      set((o) => (r.ok ? { ...o, ...j, busy: false } : { ...o, error: j.error, busy: false }));
    } catch { set((o) => ({ ...o, error: "Your vote didn’t reach us. Check your connection and try again.", busy: false })); }
  };
  return <Ctx.Provider value={{ ...s, vote, options }}>{children}</Ctx.Provider>;
}

function Choices({ phase }) {
  const { options, vote, busy, [phase]: mine } = useContext(Ctx);
  return (
    <div className="choices" role="group">
      {options.map((o) => (
        <button key={o.id} type="button" disabled={busy} aria-pressed={mine === o.id} onClick={() => vote(phase, o.id)}>
          {o.name}{mine === o.id && <i className="inked" aria-hidden="true">Mine</i>}
        </button>
      ))}
    </div>
  );
}

export function FirstHunch() {
  const { before, after, error, ready } = useContext(Ctx);
  if (!ready || after) return null;
  return (
    <aside className="hunch">
      <h2>What’s your first hunch?</h2>
      <p>{before ? "Noted. Read the file, then decide again at the end." : "Pick one before you read. At the end you can see if the evidence changed your mind."}</p>
      <Choices phase="before" />
      {error && <p className="err" role="alert">{error}</p>}
    </aside>
  );
}

export function FinalVerdict() {
  const { before, after, results, options, error } = useContext(Ctx);
  const name = (id) => options.find((o) => o.id === id)?.name;
  const max = results ? Math.max(1, results.beforeTotal, results.afterTotal) : 1;
  const pc = (n, t) => (t ? Math.round((n / t) * 100) : 0);
  return (
    <section className="final">
      <h2>Your verdict</h2>
      <p>{!after ? "You’ve seen the evidence. Which explanation holds up best?" : before && before !== after ? `You came in with “${name(before)}” and left with “${name(after)}”.` : before ? "The evidence didn’t change your mind." : "Your verdict is on file. You can change it any time."}</p>
      <Choices phase="after" />
      {error && <p className="err" role="alert">{error}</p>}
      {results && (
        <table className="shift">
          <caption>How readers shifted</caption>
          <thead><tr><th scope="col">Explanation</th><th scope="col">Before reading ({results.beforeTotal})</th><th scope="col">After reading ({results.afterTotal})</th></tr></thead>
          <tbody>{options.map((o) => {
            const b = pc(results.before[o.id] || 0, results.beforeTotal), a = pc(results.after[o.id] || 0, results.afterTotal);
            return <tr key={o.id}><th scope="row">{o.name}</th><td><i style={{ width: `${b}%` }} /><span>{b}%</span></td><td className="now"><i style={{ width: `${a}%` }} /><span>{a}%</span></td></tr>;
          })}</tbody>
        </table>
      )}
    </section>
  );
}
