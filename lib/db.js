import mongoose from "mongoose";

const g = globalThis;
g._ansuljhiDb ||= { promise: null };

export async function db() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing. Copy .env.example to .env and fill it in.");
  if (!g._ansuljhiDb.promise) {
    g._ansuljhiDb.promise = mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
      .catch((e) => { g._ansuljhiDb.promise = null; throw e; });
  }
  return g._ansuljhiDb.promise;
}
