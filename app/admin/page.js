import Link from "next/link";
import { requireAdminPage } from "@/lib/auth";
import { listCases } from "@/lib/cases";
import { Report } from "@/lib/models";
import { STATUSES } from "@/lib/labels";
import Logout from "@/components/Logout";
export const dynamic = "force-dynamic";
export default async function Office() {
  await requireAdminPage();
  const all = (await listCases({ drafts: true })).sort((a, b) => a.published - b.published || b.number - a.number);
  const waiting = await Report.countDocuments({ done: false });
  return (
    <>
      <div className="bar"><h1 className="title">Office</h1><Link className="btn" href="/admin/import">Add a case file</Link><Link className="btn quiet" href="/admin/reports">Reports{waiting ? ` (${waiting} new)` : ""}</Link><Logout /></div>
      {!all.length && <p>No files yet. Add one, or run <code>npm run seed</code>.</p>}
      <table className="office"><thead><tr><th>No.</th><th>Subject</th><th>Country</th><th>State</th><th>Pictures</th><th>Live</th></tr></thead>
        <tbody>{all.map((c) => <tr key={c.slug}><td>{c.number}</td><td><Link href={`/admin/file/${c.slug}`}>{c.title}</Link></td><td>{c.country}</td><td>{STATUSES[c.status].name}</td><td>{c.images.filter((i) => i.file).length} of {c.images.length}</td><td>{c.published ? "Published" : <b>Draft</b>}</td></tr>)}</tbody></table>
    </>
  );
}
