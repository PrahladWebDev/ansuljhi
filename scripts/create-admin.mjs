import readline from "node:readline";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { db } from "../lib/db.js";
import { Admin } from "../lib/models.js";
const rl = readline.createInterface({ input: process.stdin });
const lines = rl[Symbol.asyncIterator]();
const ask = async (q) => { process.stdout.write(q); return (await lines.next()).value || ""; };
const name = (await ask("Admin name: ")).trim();
const pass = await ask("Password (10 characters or more, shown as you type): ");
rl.close();
if (!name || pass.length < 10) { console.log("Nothing saved. The name can't be empty and the password needs 10 characters."); process.exit(1); }
await db();
await Admin.updateOne({ name }, { $set: { hash: await bcrypt.hash(pass, 12) } }, { upsert: true });
console.log(`Saved. Log in as ${name} at /admin`);
await mongoose.disconnect();
