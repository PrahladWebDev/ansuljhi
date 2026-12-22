import Link from "next/link";
import ReportActions from "@/components/ReportActions";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { Report } from "@/lib/models";
export const dynamic = "force-dynamic";
export default async function Reports() {
  await requireAdminPage();
  await db();
  const list = await Report.find().sort({ done: 1, createdAt: -1 }).limit(300).lean();
  return (
    <>
      <div className="bar"><h1 className="title">Reports</h1><Link className="btn quiet" href="/admin">Back to the office</Link></div>
      {!list.length && <p>No reports yet. Readers send them from the Report a mistake page.</p>}
      <ul className="reports">{list.map((r) => (
        <li key={String(r._id)} data-done={r.done || undefined}>
          <p><b>{r.slug ? <Link href={`/admin/file/${r.slug}`}>{r.slug}</Link> : "The whole site"}</b> <small>{r.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}{r.done && ", done"}</small></p>
          <p className="words-of">{r.message}</p>
          {r.source && <p><a href={r.source} rel="noopener noreferrer nofollow" target="_blank">{r.source}</a></p>}
          <ReportActions id={String(r._id)} done={!!r.done} />
        </li>))}</ul>
    </>
  );
}
