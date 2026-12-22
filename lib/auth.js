import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const NAME = "ansuljhi_admin";
const key = () => {
  const s = process.env.JWT_SECRET || "";
  if (s.length < 32) throw new Error("JWT_SECRET is missing or shorter than 32 characters");
  return new TextEncoder().encode(s);
};
export async function signIn(name) {
  const token = await new SignJWT({ name }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(key());
  (await cookies()).set(NAME, token, { httpOnly: true, sameSite: "strict", secure: (process.env.SITE_URL || "").startsWith("https"), path: "/", maxAge: 604800 });
}
export async function signOut() { (await cookies()).delete(NAME); }
export async function currentAdmin() {
  const t = (await cookies()).get(NAME)?.value;
  if (!t) return null;
  try { return (await jwtVerify(t, key(), { algorithms: ["HS256"] })).payload.name; } catch { return null; }
}
export async function requireAdminPage() { const a = await currentAdmin(); if (!a) redirect("/admin/login"); return a; }
export const deny = () => Response.json({ error: "Log in again to continue." }, { status: 401 });
