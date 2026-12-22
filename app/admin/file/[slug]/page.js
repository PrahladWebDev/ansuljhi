import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import { getCase } from "@/lib/cases";
import Editor from "@/components/Editor";
export const dynamic = "force-dynamic";
export default async function P({ params }) {
  await requireAdminPage();
  const c = await getCase((await params).slug, true);
  if (!c) notFound();
  const { _id, __v, createdAt, updatedAt, number, published, publishedAt, images, ...rest } = c;
  const json = JSON.stringify({ ...rest, images: images.map(({ commons, caption, alt }) => ({ commons, caption, alt })) }, null, 2);
  return <><p><Link href="/admin">Back to office</Link></p><h1 className="title">{c.title}</h1><Editor slug={c.slug} title={c.title} published={published} images={images} json={json} /></>;
}
