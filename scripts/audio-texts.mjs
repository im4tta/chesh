/**
 * Lists every Khmer text the app speaks, as { sprite: [{ key, text }] }.
 * One "sprite" becomes one small audio file holding many clips.
 * All are read by the KiriTTS voice "Maly".
 * Run `node scripts/audio-texts.mjs` to print the list as JSON.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const data = path.join(path.dirname(fileURLToPath(import.meta.url)), "../src/data");

// Zero-width characters are typesetting hints, not text.
export const cleanKhmer = (s) =>
  s
    .replace(/[\u200b-\u200d]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// An archaic ligature the voice does not know; Unicode spells it out as this.
const SAY_AS = { "ឨ": "ឧក" };
const COENG_LETTER = /^(.)\u17d2/;

export async function collect() {
  const out = {};
  const ui = [];
  for (const file of fs.readdirSync(path.join(data, "decks")).sort()) {
    const source = fs.readFileSync(path.join(data, "decks", file), "utf8");
    const { deckMeta, cards } = await import("data:text/javascript," + encodeURIComponent(source));
    ui.push({ key: `deck-${deckMeta.id}`, text: cleanKhmer(deckMeta.title) });
    out[deckMeta.id] = cards.map((c) => ({
      key: c.id,
      // Subscripts are named the way they are taught: "foot of <letter>".
      text: deckMeta.id === "subscript-consonants" ? `ជើង ${COENG_LETTER.exec(c.khmer)[1]}` : SAY_AS[c.khmer] || cleanKhmer(c.khmer),
    }));
  }
  const phrases = JSON.parse(fs.readFileSync(path.join(data, "phrases.json"), "utf8"));
  for (const [key, text] of Object.entries(phrases)) ui.push({ key, text });
  out.ui = ui;

  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(JSON.stringify(await collect(), null, 1));
}
