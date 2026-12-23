import { currentAdmin, deny } from "@/lib/auth";
import { db } from "@/lib/db";
import { CaseFile, Removed, Vote } from "@/lib/models";
import { fetchImage } from "@/lib/commons";

export async function PATCH(req, { params }) {
  if (!(await currentAdmin())) return deny();
  const { slug } = await params;
  const b = await req.json().catch(() => ({}));
  await db();
  const c = await CaseFile.findOne({ slug }).lean();
  if (!c) return Response.json({ error: "This file no longer exists." }, { status: 404 });
  const set = {};
  if (typeof b.published === "boolean") { set.published = b.published; if (b.published && !c.publishedAt) set.publishedAt = new Date(); }
  if (b.addImage) {
    const { commons, caption, alt } = b.addImage;
    if (!/^File:/.test(commons || "") || !String(caption || "").trim() || !String(alt || "").trim()) return Response.json({ error: "Write a caption and a description first." }, { status: 400 });
    if (c.images.some((i) => i.commons === commons && i.file)) return Response.json({ error: "That picture is already in this file." }, { status: 400 });
    try { set.images = [...c.images.filter((i) => i.commons !== commons), await fetchImage({ commons, caption: String(caption).trim().slice(0, 300), alt: String(alt).trim().slice(0, 300) })]; }
    catch (e) { return Response.json({ error: e.message }, { status: 502 }); }
  }
  if (b.removeImage) set.images = c.images.filter((i) => i.commons !== b.removeImage);
  if (Object.keys(set).length) await CaseFile.updateOne({ slug }, { $set: set });
  return Response.json({ ok: true });
}
export async function DELETE(_, { params }) {
  if (!(await currentAdmin())) return deny();
  const { slug } = await params;
  await db();
  await Removed.updateOne({ slug }, { $set: { slug } }, { upsert: true });
  await Promise.all([CaseFile.deleteOne({ slug }), Vote.deleteMany({ slug })]);
  return Response.json({ ok: true });
}
