import Link from "next/link";
import Register from "@/components/Register";
import { listCases, listCountries } from "@/lib/cases";
import { CATEGORIES, STATUSES } from "@/lib/labels";
export const dynamic = "force-dynamic";
export const metadata = { title: "All files", description: "Browse and search every Ansuljhi case file.", alternates: { canonical: "/files" } };
const one = (v) => (Array.isArray(v) ? v[0] : v) || "";
export default async function Files({ searchParams }) {
  const sp = await searchParams;
  const f = { q: one(sp.q), category: one(sp.category), status: one(sp.status), country: one(sp.country), sort: one(sp.sort) };
  const [cases, countries] = await Promise.all([listCases(f), listCountries()]);
  const any = f.q || f.category || f.status || f.country;
  return (
    <div className="sheet page">
      <section className="wrap">
        <h1 className="title">All files</h1>
        <form className="filters" action="/files">
          <label className="grow">Search<input type="search" name="q" defaultValue={f.q} placeholder="lake, desert, air force" /></label>
          <label>Country<select name="country" defaultValue={f.country}><option value="">All countries</option>{countries.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>Subject<select name="category" defaultValue={f.category}><option value="">All subjects</option>{Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}</select></label>
          <label>State of file<select name="status" defaultValue={f.status}><option value="">Any state</option>{Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}</select></label>
          <label>Order<select name="sort" defaultValue={f.sort}><option value="">File number</option><option value="newest">Newly added</option><option value="oldest">Oldest event</option></select></label>
          <button className="btn">Search files</button>
        </form>
        <p className="count" role="status">{cases.length === 1 ? "1 file" : `${cases.length} files`}{any && <> match. <Link href="/files">Clear the search</Link></>}</p>
        {cases.length ? <Register cases={cases} /> : <p className="empty">Nothing matches that search. Try a place name, or clear the filters.</p>}
      </section>
    </div>
  );
}
