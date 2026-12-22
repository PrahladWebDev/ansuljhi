import Link from "next/link";
import RecordRoom from "@/components/RecordRoom";
import Register from "@/components/Register";
import Demo from "@/components/Demo";
import { listCases, mixCountries, anyRack } from "@/lib/cases";
export const dynamic = "force-dynamic";
export default async function Home() {
  const cases = await listCases();
  return (
    <>
      <RecordRoom cases={mixCountries(cases)} start={anyRack(cases.length)} />
      <div className="sheet">
        <section id="register" className="wrap">
          <h2 className="title">The register</h2>
          {cases.length ? <Register cases={cases.slice(0, 10)} /> : <p>No files are published yet. Run <code>npm run seed</code> to add the case files.</p>}
          {cases.length > 10 && <p><Link className="btn" href="/files">See all {cases.length} files</Link></p>}
        </section>
        <section className="wrap demo-sec">
          <h2 className="title">Cover everything we can’t prove</h2>
          <p className="lead">Most mystery sites mix records with rumours. Here each sentence carries its label in the margin, and one switch blacks out the rest.</p>
          <Demo />
          <p><Link href="/method">Read how we label claims</Link></p>
        </section>
      </div>
    </>
  );
}
