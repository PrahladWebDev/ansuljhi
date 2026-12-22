import ReportForm from "@/components/ReportForm";
import { listCases } from "@/lib/cases";
export const dynamic = "force-dynamic";
export const metadata = { title: "Report a mistake", description: "Found a mistake or a better source in an Ansuljhi file? Tell us.", alternates: { canonical: "/report" } };
export default async function Report({ searchParams }) {
  const { file } = await searchParams;
  const files = (await listCases()).map(({ slug, title, number }) => ({ slug, title, number }));
  return (
    <div className="sheet page"><section className="wrap prose">
      <h1 className="title">Report a mistake</h1>
      <p className="lead">Tell us what is wrong, or send a better source. We check every report before changing a file.</p>
      <ReportForm files={files} first={files.some((f) => f.slug === file) ? file : ""} />
    </section></div>
  );
}
