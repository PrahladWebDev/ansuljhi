// node --env-file=.env scripts/import.mjs --dir content/inbox [--publish] [--keep]
import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import { db } from "../lib/db.js";
import { CaseFile } from "../lib/models.js";
import { importCase } from "../lib/importer.js";

const a = process.argv.slice(2);
const dir = a[a.indexOf("--dir") + 1] || "content/inbox";
const publish = a.includes("--publish"), keep = a.includes("--keep");
const files = (await fs.readdir(dir)).filter((f) => f.endsWith(".json")).sort((x, y) => x.localeCompare(y, "en", { numeric: true })); // 99 before 100
if (!files.length) console.log(`No .json files in ${dir}`);
let bad = 0;
try {
  // Files saved before the site went global have no country. They were all Indian.
  await db();
  const old = await CaseFile.find({ country: { $exists: false } }).select("searchText").lean();
  for (const o of old) await CaseFile.updateOne({ _id: o._id }, { $set: { country: "India", searchText: `${o.searchText} india` } });
  if (old.length) console.log(`Set the country to India on ${old.length} older files`);
  for (const f of files) {
    let raw;
    try { raw = JSON.parse(await fs.readFile(path.join(dir, f), "utf8")); }
    catch (e) { bad++; console.log(`✗ ${f}: not valid JSON (${e.message})`); continue; }
    const r = await importCase(raw, { publish, keep });
    if (!r.ok) { bad++; console.log(`✗ ${f}\n   ${r.errors.join("\n   ")}`); continue; }
    console.log(`✓ ${r.slug}: ${r.action}${r.action === "skipped" ? " (already there)" : r.action.startsWith("left out") ? "" : r.published ? ", published" : ", saved as draft"}`);
    r.notes.forEach((n) => console.log("   " + n));
    if (path.basename(dir) === "inbox") await fs.rename(path.join(dir, f), path.join("content/done", `${Date.now()}-${f}`));
  }
} finally { await mongoose.disconnect(); }
process.exitCode = bad ? 1 : 0;
