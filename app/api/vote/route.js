import crypto from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { Vote } from "@/lib/models";
import { getCase } from "@/lib/cases";
import { limited } from "@/lib/limit";
import { UNSURE } from "@/lib/labels";

async function state(slug, visitor) {
  const mine = visitor ? await Vote.findOne({ slug, visitor }).lean() : null;
  const out = { before: mine?.before || null, after: mine?.after || null, results: null };
  if (!mine?.after) return out; // totals stay hidden until the reader has decided
  const tally = async (k) => {
    const rows = await Vote.aggregate([{ $match: { slug, [k]: { $exists: true } } }, { $group: { _id: `$${k}`, n: { $sum: 1 } } }]);
    return [Object.fromEntries(rows.map((r) => [r._id, r.n])), rows.reduce((s, r) => s + r.n, 0)];
  };
  const [[before, beforeTotal], [after, afterTotal]] = await Promise.all([tally("before"), tally("after")]);
  return { ...out, results: { before, beforeTotal, after, afterTotal } };
}
export async function GET(req) {
  const slug = req.nextUrl.searchParams.get("slug") || "";
  await db();
  return Response.json(await state(slug, (await cookies()).get("visitor")?.value));
}
export async function POST(req) {
  if (limited(req, "vote", 40, 600)) return Response.json({ error: "That’s a lot of votes. Wait a few minutes and try again." }, { status: 429 });
  const { slug, phase, choice } = await req.json().catch(() => ({}));
  if (typeof slug !== "string" || !["before", "after"].includes(phase)) return Response.json({ error: "That vote wasn’t complete. Reload the page and try again." }, { status: 400 });
  const c = await getCase(slug);
  if (!c || !(choice === UNSURE || c.theories.some((t) => t.id === choice))) return Response.json({ error: "This file has changed. Reload the page and vote again." }, { status: 400 });
  const jar = await cookies();
  let visitor = jar.get("visitor")?.value;
  if (!/^[a-f0-9-]{36}$/.test(visitor || "")) {
    visitor = crypto.randomUUID();
    jar.set("visitor", visitor, { httpOnly: true, sameSite: "lax", secure: (process.env.SITE_URL || "").startsWith("https"), maxAge: 31536000, path: "/" });
  }
  if (phase === "before" && (await Vote.exists({ slug, visitor, after: { $exists: true } }))) return Response.json(await state(slug, visitor));
  await Vote.updateOne({ slug, visitor }, { $set: { [phase]: choice } }, { upsert: true });
  return Response.json(await state(slug, visitor));
}
