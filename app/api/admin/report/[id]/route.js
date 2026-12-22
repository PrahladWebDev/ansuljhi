import { currentAdmin, deny } from "@/lib/auth";
import { db } from "@/lib/db";
import { Report } from "@/lib/models";
const valid = (id) => /^[a-f0-9]{24}$/.test(id);
const gone = () => Response.json({ error: "This report no longer exists." }, { status: 404 });
export async function PATCH(req, { params }) {
  if (!(await currentAdmin())) return deny();
  const { id } = await params, b = await req.json().catch(() => ({}));
  if (!valid(id)) return gone();
  await db();
  await Report.updateOne({ _id: id }, { $set: { done: b?.done === true } });
  return Response.json({ ok: true });
}
export async function DELETE(_, { params }) {
  if (!(await currentAdmin())) return deny();
  const { id } = await params;
  if (!valid(id)) return gone();
  await db();
  await Report.deleteOne({ _id: id });
  return Response.json({ ok: true });
}
