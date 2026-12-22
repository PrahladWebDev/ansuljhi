import { currentAdmin, deny } from "@/lib/auth";
import { importCase } from "@/lib/importer";
export async function POST(req) {
  if (!(await currentAdmin())) return deny();
  const raw = await req.json().catch(() => null);
  if (!raw) return Response.json({ ok: false, errors: ["This isn’t valid JSON."] }, { status: 400 });
  const r = await importCase(raw);
  return Response.json(r, { status: r.ok ? 200 : 400 });
}
