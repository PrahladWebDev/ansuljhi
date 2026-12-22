import { TYPES, STATUSES } from "@/lib/labels";
import Stamp from "@/components/Stamp";
export const metadata = { title: "How we label claims", description: "What fact, witness, theory and speculation mean in an Ansuljhi file.", alternates: { canonical: "/method" } };
export default function Method() {
  return (
    <div className="sheet page">
      <section className="wrap prose">
        <h1 className="title">How we label claims</h1>
        <p className="lead">A file is made of numbered statements. Each one has a label in the margin, so you always know what kind of statement you are reading.</p>
        <h2>The four labels</h2>
        <dl className="keys">{Object.entries(TYPES).map(([k, v]) => <div key={k} data-type={k}><dt>{v.name}</dt><dd>{v.help}</dd></div>)}</dl>
        <h2>The state of a file</h2>
        <dl className="keys">{Object.entries(STATUSES).map(([k, v]) => <div key={k}><dt><Stamp status={k} /></dt><dd>{v.help}</dd></div>)}</dl>
        <h2>Our rules</h2>
        <ul>
          <li>A fact needs at least one source. The system refuses to save a file without it.</li>
          <li>“Fact” means the source records it. Sources can be wrong, so the link is always there for you to check.</li>
          <li>When sources disagree, we show the disagreement.</li>
          <li>We leave out most recent crimes, and handle the few we cover with extra care. We call someone guilty only when a court convicted them, and we never name a private person as a suspect.</li>
          <li>In crime files we leave out graphic details and remember the people who were harmed.</li>
          <li>Research and first drafts are made with AI help. A person reviews a file before it is published.</li>
        </ul>
      </section>
    </div>
  );
}
