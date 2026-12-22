import { z } from "zod";
import { CATEGORIES, STATUSES, TYPES, ARTS, PINS } from "./labels.js";

const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, "use small letters, numbers and dashes only");
const url = z.string().url().refine((u) => /^https?:\/\//i.test(u), "must start with http:// or https://");
const text = z.string().trim().min(1);

export const caseSchema = z.object({
  slug: id.max(80),
  title: text.max(120),
  titleHi: z.string().trim().max(120).default(""),
  category: z.enum(Object.keys(CATEGORIES)),
  status: z.enum(Object.keys(STATUSES)),
  statusNote: z.string().trim().max(300).default(""),
  tags: z.array(text).default([]),
  place: text,
  state: text, // state, province or region
  country: text,
  // Where the pin goes on the map page. Leave it out and the file has no pin.
  map: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).optional(),
  year: z.number().int(),
  yearLabel: text,
  question: text.max(200),
  summary: text.max(400),
  art: z.enum(ARTS).optional(),
  // true for deaths that may be hard to read about: shows a helpline and asks for no votes.
  care: z.boolean().optional(),
  sections: z.array(z.object({
    heading: text,
    claims: z.array(z.object({
      type: z.enum(Object.keys(TYPES)),
      text,
      sources: z.array(id).default([]),
    })).min(1),
  })).min(1),
  timeline: z.array(z.object({ date: text, text, sources: z.array(id).default([]) })).default([]),
  theories: z.array(z.object({
    id,
    name: text.max(80),
    summary: text,
    for: z.array(text).default([]),
    against: z.array(text).default([]),
  })).min(2, "add at least two theories so readers have something to compare"),
  // The evidence board. Leave it out and the page simply has no board.
  board: z.object({
    pins: z.array(z.object({
      id,
      kind: z.enum(Object.keys(PINS)),
      label: text.max(48),
      note: text.max(260),
      sources: z.array(id).default([]),
      image: z.string().optional(), // a "File:Name.jpg" that is also in images
    })).min(3).max(12),
    links: z.array(z.object({
      from: id, to: id,
      label: text.max(60),
      type: z.enum(["fact", "witness", "theory"]),
    })).min(2),
  }).optional(),
  unanswered: z.array(text).default([]),
  sources: z.array(z.object({
    id, title: text, publisher: text, year: z.string().default(""), url,
  })).min(1),
  images: z.array(z.object({
    commons: z.string().regex(/^File:.+\.(jpe?g|png|webp)$/i, 'must look like "File:Name.jpg"'),
    caption: text,
    alt: text,
  })).default([]),
  // Film or sound of the event itself. Give either commons or youtube, and only copies you have watched.
  footage: z.array(z.object({
    commons: z.string().regex(/^File:.+\.(webm|ogv|ogg)$/i, 'must look like "File:Name.webm"').optional(),
    youtube: z.string().regex(/^[\w-]{11}$/, "must be the 11-character id from the YouTube address").optional(),
    title: text.max(80),
    by: text.max(80), // who made or published it
    note: text.max(200),
  }).refine((f) => !f.commons !== !f.youtube, "give either commons or youtube, not both")).default([]),
  related: z.array(id).default([]),
}).superRefine((c, ctx) => {
  const known = new Set(c.sources.map((s) => s.id));
  if (known.size !== c.sources.length) ctx.addIssue({ code: "custom", path: ["sources"], message: "two sources share the same id" });
  if (new Set(c.theories.map((t) => t.id)).size !== c.theories.length) ctx.addIssue({ code: "custom", path: ["theories"], message: "two theories share the same id" });
  if (c.theories.some((t) => t.id === "unsure")) ctx.addIssue({ code: "custom", path: ["theories"], message: '"unsure" is reserved, use another id' });
  const look = (refs, path) => refs.forEach((r) => {
    if (!known.has(r)) ctx.addIssue({ code: "custom", path, message: `source "${r}" is not in the sources list` });
  });
  c.sections.forEach((s, i) => s.claims.forEach((cl, j) => {
    const path = ["sections", i, "claims", j];
    look(cl.sources, path);
    if (cl.type === "fact" && !cl.sources.length) ctx.addIssue({ code: "custom", path, message: "a fact needs at least one source" });
  }));
  if (c.board) {
    const pins = new Set(c.board.pins.map((p) => p.id));
    if (pins.size !== c.board.pins.length) ctx.addIssue({ code: "custom", path: ["board", "pins"], message: "two pins share the same id" });
    c.board.pins.forEach((p, i) => {
      const path = ["board", "pins", i];
      look(p.sources, path);
      if (p.kind !== "theory" && !p.sources.length) ctx.addIssue({ code: "custom", path, message: "a pin needs at least one source, unless it is a theory" });
      if (p.image && !c.images.some((m) => m.commons === p.image)) ctx.addIssue({ code: "custom", path, message: "this picture is not in the images list" });
      if (!c.board.links.some((l) => l.from === p.id || l.to === p.id)) ctx.addIssue({ code: "custom", path, message: `pin "${p.id}" is not tied to anything` });
    });
    c.board.links.forEach((l, i) => [l.from, l.to].forEach((e) => {
      if (!pins.has(e)) ctx.addIssue({ code: "custom", path: ["board", "links", i], message: `pin "${e}" does not exist` });
    }));
  }
  c.timeline.forEach((t, i) => look(t.sources, ["timeline", i]));
});

/** Returns { ok, data, errors[] } with errors a person can act on. */
export function checkCase(raw) {
  const r = caseSchema.safeParse(raw);
  if (r.success) return { ok: true, data: r.data, errors: [] };
  return { ok: false, errors: r.error.issues.map((i) => `${i.path.length ? i.path.join(".") + ": " : ""}${i.message}`) };
}
