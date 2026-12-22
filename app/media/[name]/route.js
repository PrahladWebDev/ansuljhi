import fs from "node:fs/promises";
import path from "node:path";
import { IMAGE_DIR } from "@/lib/commons";
export async function GET(_, { params }) {
  const { name } = await params;
  if (!/^[a-f0-9]{16}\.webp$/.test(name)) return new Response("Not found", { status: 404 });
  try {
    return new Response(await fs.readFile(path.join(IMAGE_DIR, name)), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=2592000" } });
  } catch { return new Response("Not found", { status: 404 }); }
}
