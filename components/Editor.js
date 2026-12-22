"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
export default function Editor({ slug, title, published, images, json }) {
  const router = useRouter();
  const [text, setText] = useState(json), [msg, setMsg] = useState([]), [busy, setBusy] = useState("");
  const [q, setQ] = useState(title), [found, setFound] = useState(null), [pick, setPick] = useState(null);
  useEffect(() => setText(json), [json]);
  const call = async (name, url, method, body) => {
    setBusy(name); setMsg([]);
    try {
      const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body });
      const j = await r.json();
      if (!r.ok) { setMsg(j.errors || [j.error]); return null; }
      return j;
    } catch { setMsg(["The server didn’t answer. Try again."]); return null; } finally { setBusy(""); }
  };
  const patch = async (name, b, done) => { if (await call(name, `/api/admin/case/${slug}`, "PATCH", JSON.stringify(b))) { setMsg([done]); setPick(null); router.refresh(); } };
  const save = async () => {
    let v; try { v = JSON.parse(text); } catch (e) { setMsg([`Not valid JSON: ${e.message}`]); return; }
    if (v.slug !== slug) { setMsg([`Keep the slug as "${slug}". To rename a file, import it with the new slug and delete this one.`]); return; }
    const j = await call("save", "/api/admin/import", "POST", text);
    if (j) { setMsg(["Saved.", ...j.notes]); router.refresh(); }
  };
  const search = async (e) => { e.preventDefault(); const j = await call("search", `/api/admin/commons?q=${encodeURIComponent(q)}`, "GET"); if (j) setFound(j.list); };
  return (
    <>
      <div className="bar">
        <button className="btn" disabled={!!busy} onClick={() => patch("pub", { published: !published }, published ? "Taken off the site." : "Published.")}>{published ? "Unpublish" : "Publish"}</button>
        <a className="btn quiet" href={`/file/${slug}`}>{published ? "Open the page" : "Preview the page"}</a>
        <button className="btn quiet" disabled={!!busy} onClick={async () => { if (confirm(`Delete “${title}” and its votes? This can’t be undone.`) && await call("del", `/api/admin/case/${slug}`, "DELETE")) location.href = "/admin"; }}>Delete</button>
      </div>
      <div className="msg" role="status">{msg.map((m) => <p key={m}>{m}</p>)}</div>
      <h2>Pictures</h2>
      <ul className="pics">{images.map((i) => <li key={i.commons}>{i.file ? <img src={`/media/${i.file}`} alt={i.alt} /> : <span className="wait">Not downloaded yet</span>}<b>{i.caption}</b><small>{i.file ? `${i.author}, ${i.license}` : i.commons}</small>
        <button className="link" disabled={!!busy} onClick={() => patch("rm", { removeImage: i.commons }, "Picture removed.")}>Remove</button>{!i.file && <button className="link" disabled={!!busy} onClick={() => patch("dl", { addImage: i }, "Picture downloaded.")}>Download it</button>}</li>)}</ul>
      <form className="filters" onSubmit={search}><label className="grow">Find free pictures on Wikimedia Commons<input value={q} onChange={(e) => setQ(e.target.value)} /></label><button className="btn" disabled={!!busy}>{busy === "search" ? "Searching" : "Search"}</button></form>
      {found && !found.length && <p>No free pictures matched. Try the place name by itself.</p>}
      {found && <ul className="pics">{found.map((f) => <li key={f.commons}><img src={f.src} alt="" /><small>{f.commons.slice(5)}</small><small>{f.author}, {f.license}</small><button className="link" onClick={() => setPick({ commons: f.commons, caption: f.description.slice(0, 120), alt: "" })}>Use this</button></li>)}</ul>}
      {pick && <form className="pick" onSubmit={(e) => { e.preventDefault(); patch("add", { addImage: pick }, "Picture added."); }}><b>{pick.commons}</b><label>Caption<input required value={pick.caption} onChange={(e) => setPick({ ...pick, caption: e.target.value })} /></label><label>What the picture shows, for people who can’t see it<input required value={pick.alt} onChange={(e) => setPick({ ...pick, alt: e.target.value })} /></label><button className="btn" disabled={!!busy}>{busy === "add" ? "Downloading" : "Add picture"}</button></form>}
      <h2>Contents</h2>
      <p>This is the whole file. Edit the text and save. A mistake in the format won’t be saved.</p>
      <textarea spellCheck="false" value={text} onChange={(e) => setText(e.target.value)} aria-label="Case file contents" />
      <button className="btn" disabled={!!busy} onClick={save}>{busy === "save" ? "Saving" : "Save changes"}</button>
    </>
  );
}
