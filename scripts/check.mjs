// node scripts/check.mjs file.json   Checks case files without touching the database.
import fs from "node:fs/promises";
import { checkCase } from "../lib/schema.js";
for (const f of process.argv.slice(2)) {
  try {
    const r = checkCase(JSON.parse(await fs.readFile(f, "utf8")));
    console.log(r.ok ? `✓ ${f}` : `✗ ${f}\n   ${r.errors.join("\n   ")}`);
    if (!r.ok) process.exitCode = 1;
  } catch (e) { console.log(`✗ ${f}: ${e.message}`); process.exitCode = 1; }
}
