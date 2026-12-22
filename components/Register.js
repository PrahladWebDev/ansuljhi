import Link from "next/link";
import Stamp from "./Stamp";
import Engraving from "./Engraving";
import { CATEGORIES } from "@/lib/labels";
/* The register: the ledger every record office keeps of its files. */
export default function Register({ cases }) {
  return (
    <ol className="register">
      <li className="heads" aria-hidden="true"><span>No.</span><span>Subject</span><span>Country</span><span>Year</span><span>State of file</span></li>
      {cases.map((c) => (
        <li key={c.slug}>
          <Link href={`/file/${c.slug}`}>
            <span className="no">{c.number}</span>
            <span className="subject"><b>{c.title}</b><em>{c.question}</em></span>
            <span className="where">{c.country}<small>{c.state === c.country ? "" : `${c.state}, `}{CATEGORIES[c.category].name}</small></span>
            <span className="when">{c.yearLabel}</span>
            <span className="state"><Stamp status={c.status} /></span>
            <span className="peek" style={{ "--cloth": CATEGORIES[c.category].cloth }}><Engraving art={c.art || CATEGORIES[c.category].art} seed={c.slug} /></span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
