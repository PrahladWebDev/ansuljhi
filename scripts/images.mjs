// Downloads any picture that is still missing. Safe to run again and again.
import mongoose from "mongoose";
import { db } from "../lib/db.js";
import { CaseFile } from "../lib/models.js";
import { fillImages } from "../lib/commons.js";
await db();
for (const c of await CaseFile.find().lean()) {
  const missing = c.images.filter((i) => !i.file).length;
  if (!missing) continue;
  const { images, notes } = await fillImages(c.images);
  await CaseFile.updateOne({ _id: c._id }, { $set: { images } });
  console.log(`${c.slug}: ${missing - notes.length} of ${missing} downloaded`);
  notes.forEach((n) => console.log("   " + n));
}
console.log("Done");
await mongoose.disconnect();
