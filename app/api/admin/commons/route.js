import { currentAdmin, deny } from "@/lib/auth";
import { searchCommons } from "@/lib/commons";
export async function GET(req) {
  if (!(await currentAdmin())) return deny();
  const q = (req.nextUrl.searchParams.get("q") || "").trim().slice(0, 100);
  if (!q) return Response.json({ list: [] });
  try { return Response.json({ list: await searchCommons(q) }); }
  catch (e) { return Response.json({ error: `Search failed: ${e.message}. Try again in a minute.` }, { status: 502 }); }
}
