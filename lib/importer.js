import { db } from "./db.js";
import { CaseFile, Removed } from "./models.js";
import { checkCase } from "./schema.js";
import { fillImages } from "./commons.js";

export const searchText = (c) => [
  c.title, c.titleHi, c.place, c.state, c.country, c.yearLabel, c.question, c.summary, ...(c.tags || []),
  ...c.sections.flatMap((s) => [s.heading, ...s.claims.map((x) => x.text)]), ...c.theories.map((t) => t.name),
].join(" ").toLowerCase();

/** Checks and saves one case. New cases are drafts unless publish is true. */
export async function importCase(raw, { publish = false, keep = false } = {}) {
  const r = checkCase(raw);
  if (!r.ok) return { ok: false, errors: r.errors };
  await db();
  const old = await CaseFile.findOne({ slug: r.data.slug }).lean();
  // Files saved by an earlier version get the parts they are missing. Nothing already there is changed.
  const add = old && keep ? ["board", "map", "footage"].filter((k) => (k === "footage" ? r.data.footage.length && !old.footage?.length : r.data[k] && !old[k])) : [];
  if (add.length) {
    await CaseFile.updateOne({ _id: old._id }, { $set: Object.fromEntries(add.map((k) => [k, r.data[k]])) });
    return { ok: true, slug: old.slug, action: `${add.join(" and ")} added`, published: old.published, notes: [] };
  }
  if (old && keep) return { ok: true, slug: old.slug, action: "skipped", notes: [] };
  if (!old && keep && (await Removed.exists({ slug: r.data.slug }))) return { ok: true, slug: r.data.slug, action: "left out, deleted in admin", notes: [] };
  const { images, notes } = await fillImages(r.data.images, old?.images);
  const set = { ...r.data, images, searchText: searchText(r.data) };
  if (publish && !old?.published) Object.assign(set, { published: true, publishedAt: new Date() });
  if (old) await CaseFile.updateOne({ _id: old._id }, { $set: set });
  else {
    const last = await CaseFile.findOne().sort({ number: -1 }).select("number").lean();
    await CaseFile.create({ ...set, published: !!publish, number: (last?.number || 0) + 1 });
  }
  return { ok: true, slug: r.data.slug, action: old ? "updated" : "added", published: publish || !!old?.published, notes };
}
