# How to write a new case file

Give this to Claude (chat or the CLI on the VPS) with a topic:

> Read content/PROMPT.md and content/cases/01-roopkund.json. Research **TOPIC** and write content/inbox/SLUG.json. Then run `npm run check -- content/inbox/SLUG.json` and fix every error.

## Rules

1. Open every source before citing it. Never cite a page you haven't read, and never invent a link.
2. Prefer papers, parliament and court records, and original news reports. Use Wikipedia only when nothing better opens.
3. Label every statement:
   - `fact`: a source records it. Needs at least one source id.
   - `witness`: somebody said it. Write "She said", "Locals say".
   - `theory`: an explanation that fits some evidence.
   - `speculation`: popular but unsupported.
4. If sources disagree on a date, number or name, write a statement that says so.
5. Write in your own words, in short plain sentences. Don't copy sentences from a source.
6. Give every theory points both for and against. Don't pick a winner unless the evidence does.
7. No recent crimes, no private people as suspects, nothing about living private individuals.
8. Pictures: only exact file names from Wikimedia Commons with a CC BY, CC BY-SA, CC0 or public domain licence. If none fits, leave `images` as `[]`. The page then shows the desk without a photo.

9. Footage: if real film or sound of the event exists, add it to `footage`. Use a free copy on Wikimedia Commons (`commons`: "File:Name.webm") or a YouTube video posted by its maker, a broadcaster or an archive (`youtube`: the 11-character id). Watch it first. No re-creations, fan edits or AI video. Leave `footage` as `[]` if there is none.

10. Add an evidence `board` with 6 to 9 pins: the people, places, documents, objects and events that matter, plus one or two theories. Tie each pin to at least one other. A link label must read as a sentence: "John White" + "carved a map of" + "the coast". Use link type `fact` only if a source records that connection, `witness` if someone claimed it, `theory` if it is only suggested. Don't pin a living private person.

## Allowed values

- pin `kind`: person, place, document, object, event, theory

- `category`: unsolved, sky, paranormal, ancient, crime
- `status`: open, disputed, explained, solved, court (a court decided it; readers do not vote on these)
- `art`: peak, lake, waves, rings, threads, ruins
- `country`: full name in English, such as India or United States. Use International waters for the open sea.
- `map`: `{ "lat": 26.24, "lng": 73.02 }`, the place most closely tied to the story. Minus is south for `lat` and west for `lng`. Leave `map` out if there is no such place.
- `state`: the state, province or region. For the open sea, the ocean.
- `care`: true for suicides, mass deaths or anything that may distress readers. It shows a helpline and turns off votes. Never describe the method.
- `titleHi`: a Hindi title. Leave it as "" if you are not sure.
- `year`: one whole number for sorting. Use a minus sign for BCE.
- `slug` and all ids: small letters, numbers and dashes
