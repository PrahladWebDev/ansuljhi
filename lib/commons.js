import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

export const IMAGE_DIR = path.join(process.cwd(), "storage", "images");
const API = process.env.COMMONS_API || "https://commons.wikimedia.org/w/api.php";
const FREE = /^(cc0|cc[ -]by(-sa)?[ -]|public domain|pd|no restrictions|fal\b|free art license)/i;
const headers = () => ({ "User-Agent": `Ansuljhi/1.0 (${process.env.SITE_URL || "local"}; ${process.env.COMMONS_CONTACT || "no contact set"})` });
const plain = (html = "") => html.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim();

// Wikimedia slows down anyone who asks for many pictures in a row. Wait and try again.
async function get(url, timeout) {
  for (const pause of [4, 12, 30, 0]) {
    const r = await fetch(url, { headers: headers(), signal: AbortSignal.timeout(timeout) });
    if ((r.status !== 429 && r.status !== 503) || !pause) return r;
    await new Promise((ok) => setTimeout(ok, Math.min(60, Number(r.headers.get("retry-after")) || pause) * 1000));
  }
}

async function ask(params) {
  const qs = new URLSearchParams({
    action: "query", format: "json", formatversion: "2", prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata", iiextmetadatafilter: "LicenseShortName|LicenseUrl|Artist|ImageDescription",
    ...params,
  });
  const r = await get(`${API}?${qs}`, 20000);
  if (!r.ok) throw new Error(`Wikimedia Commons answered ${r.status}`);
  return ((await r.json()).query?.pages || []).map((p) => {
    const i = p.imageinfo?.[0];
    if (!i) return null;
    const m = i.extmetadata || {};
    return {
      commons: p.title, order: p.index ?? 0, mime: i.mime, src: i.thumburl || i.url, page: i.descriptionurl,
      author: plain(m.Artist?.value).slice(0, 160) || "Unknown author",
      license: plain(m.LicenseShortName?.value), licenseUrl: m.LicenseUrl?.value || "",
      description: plain(m.ImageDescription?.value).slice(0, 240),
    };
  }).filter(Boolean);
}
const usable = (x) => /^image\/(jpeg|png|webp)$/.test(x.mime) && FREE.test(x.license);

export async function searchCommons(q) {
  const list = await ask({ generator: "search", gsrnamespace: "6", gsrlimit: "20", gsrsearch: q, iiurlwidth: "330" });
  return list.filter(usable).sort((a, b) => a.order - b.order);
}

/** Downloads one Commons picture, converts it to WebP and returns its credit details. */
export async function fetchImage(img) {
  const [hit] = await ask({ titles: img.commons, iiurlwidth: "1280" });
  if (!hit) throw new Error(`${img.commons} was not found on Commons`);
  if (!usable(hit)) throw new Error(`${img.commons} has the licence "${hit.license || "unknown"}", which is not free to reuse`);
  const r = await get(hit.src, 60000);
  if (!r.ok) throw new Error(`${img.commons}: download answered ${r.status}`);
  const out = await sharp(Buffer.from(await r.arrayBuffer()), { limitInputPixels: 1e8 })
    .rotate().resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
  const file = crypto.createHash("sha1").update(img.commons).digest("hex").slice(0, 16) + ".webp";
  await fs.mkdir(IMAGE_DIR, { recursive: true });
  await fs.writeFile(path.join(IMAGE_DIR, file), out.data);
  return {
    commons: img.commons, caption: img.caption, alt: img.alt, file,
    width: out.info.width, height: out.info.height,
    author: hit.author, license: hit.license, licenseUrl: hit.licenseUrl, page: hit.page,
  };
}

/** Fills in every picture that is not downloaded yet. Never throws: problems come back as notes. */
export async function fillImages(images = [], old = []) {
  const have = new Map(old.filter((o) => o.file).map((o) => [o.commons, o]));
  const done = [], notes = [];
  for (const img of images) {
    if (img.file) { done.push(img); continue; }
    const kept = have.get(img.commons);
    if (kept) { done.push({ ...kept, caption: img.caption, alt: img.alt }); continue; }
    try { done.push(await fetchImage(img)); }
    catch (e) { done.push(img); notes.push(`Picture not downloaded: ${e.message}`); }
  }
  return { images: done, notes };
}
