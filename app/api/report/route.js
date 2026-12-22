import { db } from "@/lib/db";
import { CaseFile, Report } from "@/lib/models";
import { limited } from "@/lib/limit";
const bad = (error, status = 400) => Response.json({ error }, { status });
export async function POST(req) {
  const b = (await req.json().catch(() => null)) || {};
  const s = (k) => (typeof b[k] === "string" ? b[k].trim() : "");
  if (s("website")) return Response.json({ ok: true }); // a hidden box that only bots fill in
  const slug = s("slug"), message = s("message"), source = s("source");
  if (message.length < 10) return bad("Write at least a short sentence about what is wrong.");
  if (message.length > 2000 || source.length > 500) return bad("That report is too long. Keep it under 2,000 characters.");
  if (source && !/^https?:\/\/\S+$/i.test(source)) return bad("The link must start with http:// or https://");
  if (limited(req, "report", 5, 3600)) return bad("You’ve sent several reports. Wait an hour and try again.", 429);
  await db();
  if (slug && !(await CaseFile.exists({ slug, published: true }))) return bad("That file no longer exists. Choose another one.");
  if ((await Report.countDocuments({ done: false })) >= 1000) return bad("We have more reports than we can read right now. Try again another day.", 503);
  await Report.create({ slug, message, source });
  return Response.json({ ok: true });
}
