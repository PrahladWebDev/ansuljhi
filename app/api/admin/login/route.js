import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { Admin } from "@/lib/models";
import { signIn } from "@/lib/auth";
import { limited } from "@/lib/limit";
const DUMMY = "$2b$12$CwTycUXWue0Thq9StjUM0uJ8r0mZ3p0Jb0j7g7sN2t8Jw0Yw0Q0W6";
export async function POST(req) {
  if (limited(req, "login", 8, 900)) return Response.json({ error: "Too many tries. Wait 15 minutes." }, { status: 429 });
  const { name, password } = await req.json().catch(() => ({}));
  await db();
  const a = await Admin.findOne({ name: String(name || "") }).lean();
  const ok = await bcrypt.compare(String(password || ""), a?.hash || DUMMY);
  if (!a || !ok) return Response.json({ error: "The name or password is wrong." }, { status: 401 });
  await signIn(a.name);
  return Response.json({ ok: true });
}
