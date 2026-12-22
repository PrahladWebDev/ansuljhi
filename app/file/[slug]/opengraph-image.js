import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getCase } from "@/lib/cases";
import { CATEGORIES, STATUSES } from "@/lib/labels";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Ansuljhi case file cover";
const font = (p) => fs.readFile(path.join(process.cwd(), "node_modules/@fontsource", p));
export default async function Card({ params }) {
  const c = await getCase((await params).slug);
  if (!c) return new Response("Not found", { status: 404 });
  const [rozha, mukta] = await Promise.all([font("rozha-one/files/rozha-one-latin-400-normal.woff"), font("mukta/files/mukta-latin-600-normal.woff")]);
  const red = "#B3202C", ink = "#14213A";
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: CATEGORIES[c.category].cloth, position: "relative", fontFamily: "Mukta", color: ink }}>
      <div style={{ position: "absolute", left: 1010, top: 0, width: 26, height: 630, background: red }} />
      <div style={{ position: "absolute", left: 0, top: 500, width: 1200, height: 26, background: red }} />
      <div style={{ position: "absolute", left: 988, top: 478, width: 70, height: 70, borderRadius: 35, background: red }} />
      <div style={{ position: "absolute", left: 60, top: 56, width: 880, height: 400, background: "#DCE6D3", display: "flex", flexDirection: "column", padding: "34px 44px", justifyContent: "space-between" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26 }}><span>File no. {c.number}</span><span style={{ color: "#55349B", border: "4px solid #55349B", padding: "0 16px", transform: "rotate(-4deg)" }}>{STATUSES[c.status].name}</span></div>
        <div style={{ fontFamily: "Rozha", fontSize: c.title.length > 28 ? 66 : 80, lineHeight: 1.02 }}>{c.title}</div>
        <div style={{ fontSize: 30, lineHeight: 1.25 }}>{c.question}</div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 550, fontFamily: "Rozha", fontSize: 40 }}>Ansuljhi</div>
    </div>,
    { ...size, fonts: [{ name: "Rozha", data: rozha }, { name: "Mukta", data: mukta, weight: 600 }] },
  );
}
