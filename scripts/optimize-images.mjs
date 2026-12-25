/**
 * Shrinks card art to small WebP files and writes src/data/images.json, the
 * list of pictures the app may show (so it never has to guess file names).
 *
 *   node scripts/optimize-images.mjs
 *
 * Drop any new png/jpg into public/images/decks/<deck>/ named after the card id
 * or its English name, then run this. The original is replaced by the WebP.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SIZE = 480;
const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function shrink(dir) {
  for (const file of fs.readdirSync(dir)) {
    if (!/\.(png|jpe?g)$/i.test(file)) continue;
    const from = path.join(dir, file);
    const to = from.replace(/\.\w+$/, ".webp");
    await sharp(from).resize(SIZE, SIZE, { fit: "inside", withoutEnlargement: true }).webp({ quality: 62, effort: 6, smartSubsample: true }).toFile(to);
    fs.unlinkSync(from);
  }
}

const decksDir = path.join(root, "public/images/decks");
const manifest = {};
for (const deck of fs.readdirSync(decksDir).sort()) {
  const dir = path.join(decksDir, deck);
  if (!fs.statSync(dir).isDirectory()) continue;
  await shrink(dir);
  const source = fs.readFileSync(path.join(root, "src/data/decks", `${deck}.js`), "utf8");
  const { cards } = await import("data:text/javascript," + encodeURIComponent(source));
  const files = new Set(fs.readdirSync(dir));
  const used = new Set();
  for (const card of cards) {
    const file = [`${slugify(card.english)}.webp`, `${card.id}.webp`].find((f) => files.has(f));
    if (!file) continue;
    used.add(file);
    manifest[card.id] = `${deck}/${file}`;
  }
  const spare = [...files].filter((f) => !used.has(f));
  const missing = cards.filter((c) => !manifest[c.id]).map((c) => c.id);
  if (spare.length || missing.length) console.log(deck, { spare, missing });
}
fs.writeFileSync(path.join(root, "src/data/images.json"), JSON.stringify(manifest, null, 1) + "\n");
console.log(`${Object.keys(manifest).length} pictures`);
