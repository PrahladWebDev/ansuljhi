export const CATEGORIES = {
  unsolved: { name: "Unsolved", cloth: "#7E9DAF", art: "peak" },
  sky: { name: "UFO & sky", cloth: "#9A8FBF", art: "rings" },
  paranormal: { name: "Paranormal", cloth: "#CF9296", art: "threads" },
  ancient: { name: "Ancient", cloth: "#CDA044", art: "waves" },
  crime: { name: "Crime", cloth: "#A9A08C", art: "threads" },
};
export const STATUSES = {
  open: { name: "Open", help: "No explanation covers the evidence yet." },
  disputed: { name: "Disputed", help: "Serious explanations exist and they contradict each other." },
  explained: { name: "Likely explained", help: "One explanation fits most of the evidence." },
  solved: { name: "Solved", help: "The evidence settles it." },
  court: { name: "Decided in court", help: "A court gave its judgement. We report what it found and what each side said, and we don’t ask readers to vote." },
};
export const TYPES = {
  fact: { name: "Fact", help: "Recorded in a source you can open and check." },
  witness: { name: "Witness", help: "Somebody said they saw or heard it. We report that they said it." },
  theory: { name: "Theory", help: "An explanation that fits some of the evidence." },
  speculation: { name: "Speculation", help: "A popular idea with nothing solid behind it." },
};
export const PINS = {
  person: "Person",
  place: "Place",
  document: "Document",
  object: "Object",
  event: "Event",
  theory: "Theory",
};
export const ARTS = ["peak", "lake", "waves", "rings", "threads", "ruins"];
export const UNSURE = "unsure";
