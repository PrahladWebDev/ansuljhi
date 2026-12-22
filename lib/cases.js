import { cache } from "react";
import { db } from "./db.js";
import { CaseFile } from "./models.js";
import { CATEGORIES, STATUSES } from "./labels.js";

const clean = (x) => JSON.parse(JSON.stringify(x));
const LIST = "number slug title titleHi category status place state country map year yearLabel question summary art images published updatedAt publishedAt tags";
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const listCases = cache(async ({ q = "", category = "", status = "", country = "", sort = "number", drafts = false } = {}) => {
  await db();
  const f = drafts ? {} : { published: true };
  if (Object.hasOwn(CATEGORIES, category)) f.category = category;
  if (Object.hasOwn(STATUSES, status)) f.status = status;
  if (country) f.country = String(country).slice(0, 80);
  const words = String(q).toLowerCase().trim().slice(0, 80).split(/\s+/).filter(Boolean);
  if (words.length) f.$and = words.map((w) => ({ searchText: { $regex: esc(w) } }));
  const by = { oldest: { year: 1 }, newest: { publishedAt: -1, number: -1 }, number: { number: 1 } }[sort] || { number: 1 };
  return clean(await CaseFile.find(f).select(LIST).sort(by).limit(500).lean());
});

export const listCountries = cache(async () => {
  await db();
  return (await CaseFile.distinct("country", { published: true })).filter(Boolean).sort();
});

/** Takes turns between countries, so the front page is never all one place. */
export function mixCountries(cases) {
  const groups = new Map();
  for (const c of cases) groups.set(c.country, [...(groups.get(c.country) || []), c]);
  const out = [], lists = [...groups.values()];
  for (let i = 0; out.length < cases.length; i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
}

/* Each visit starts at a different rack of 12, so the home page does not always show the same files. */
export const anyRack = (n) => Math.floor(Math.random() * Math.max(1, Math.ceil(n / 12)));

export const getCase = cache(async (slug, drafts = false) => {
  await db();
  const c = await CaseFile.findOne(drafts ? { slug: String(slug) } : { slug: String(slug), published: true }).select("-searchText").lean();
  return c ? clean(c) : null;
});

export async function relatedCases(c) {
  const all = (await listCases()).filter((x) => x.slug !== c.slug);
  const score = (x) => (c.related.includes(x.slug) ? 10 : 0) + (x.category === c.category ? 2 : 0) + (x.country === c.country ? 1 : 0) + x.tags.filter((t) => c.tags.includes(t)).length;
  return all.sort((a, b) => score(b) - score(a)).slice(0, 3);
}
