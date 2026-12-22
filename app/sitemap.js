import { listCases } from "@/lib/cases";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const b = process.env.SITE_URL || "http://localhost:3060";
  return [{ url: b }, { url: `${b}/files` }, { url: `${b}/map` }, { url: `${b}/method` }, { url: `${b}/report` }, ...(await listCases()).map((c) => ({ url: `${b}/file/${c.slug}`, lastModified: c.updatedAt }))];
}
