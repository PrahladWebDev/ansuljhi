import mongoose from "mongoose";
const { Schema } = mongoose;

const caseFile = new Schema({
  number: { type: Number, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  published: { type: Boolean, default: false, index: true },
  publishedAt: Date,
  title: String, titleHi: String, category: String, status: String, statusNote: String,
  tags: [String], place: String, state: String, country: String, year: Number, yearLabel: String,
  map: Schema.Types.Mixed, // { lat, lng }
  question: String, summary: String, art: String, care: Boolean,
  sections: [Schema.Types.Mixed],
  timeline: [Schema.Types.Mixed],
  theories: [Schema.Types.Mixed],
  board: Schema.Types.Mixed, // { pins, links }
  unanswered: [String],
  sources: [Schema.Types.Mixed],
  images: [Schema.Types.Mixed], // { commons, caption, alt, file, width, height, author, license, licenseUrl, page }
  footage: [Schema.Types.Mixed], // { commons | youtube, title, by, note }
  related: [String],
  searchText: String, // lower-case copy of title, place, tags, summary and claims
}, { timestamps: true });

const vote = new Schema({
  slug: { type: String, required: true },
  visitor: { type: String, required: true },
  before: String,
  after: String,
}, { timestamps: true });
vote.index({ slug: 1, visitor: 1 }, { unique: true });

const report = new Schema({ slug: String, message: String, source: String, done: { type: Boolean, default: false, index: true } }, { timestamps: true });

const admin = new Schema({ name: { type: String, unique: true }, hash: String }, { timestamps: true });

// Files deleted in the admin panel. The automatic seed after each deploy must not bring them back.
const removed = new Schema({ slug: { type: String, unique: true } }, { timestamps: true });

export const Removed = mongoose.models.Removed || mongoose.model("Removed", removed);
export const CaseFile = mongoose.models.CaseFile || mongoose.model("CaseFile", caseFile);
export const Vote = mongoose.models.Vote || mongoose.model("Vote", vote);
export const Report = mongoose.models.Report || mongoose.model("Report", report);
export const Admin = mongoose.models.Admin || mongoose.model("Admin", admin);
