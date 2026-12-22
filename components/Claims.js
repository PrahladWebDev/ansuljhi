import { TYPES } from "@/lib/labels";
/* Numbered paragraphs with the label in the margin, the way office notes are written. */
export function Refs({ ids = [], order }) {
  if (!ids.length || !order) return null;
  return <span className="refs">{ids.map((s) => <a key={s} href={`#src-${s}`} aria-label={`Source ${order[s]}`}>{order[s]}</a>)}</span>;
}
export function Claims({ claims, start, order }) {
  return (
    <ol className="claims" start={start}>
      {claims.map((c, i) => (
        <li key={i} className="claim" data-type={c.type}>
          <span className="margin"><b>{TYPES[c.type].name}</b></span>
          <p><span className="num" aria-hidden="true">{start + i}.</span><span className="words">{c.text}</span> <Refs ids={c.sources} order={order} /></p>
        </li>
      ))}
    </ol>
  );
}
