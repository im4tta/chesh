/** Runs after `next build`: writes out/sw.js with the list of files to keep offline. */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { books } from "../src/content/books.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "out");

const files = fs
  .readdirSync(out, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => path.relative(out, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"));

const entry = (file) => {
  const data = fs.readFileSync(path.join(out, file));
  return { size: data.length, item: [file === "index.html" ? "" : file, crypto.createHash("sha1").update(data).digest("hex").slice(0, 8)] };
};
// The shelf must look complete at once; pages and voices follow in the background.
const covers = new Set(books.map((book) => `art/${book.cover.art}.webp`));
const isCore = (f) =>
  f === "index.html" || (f.startsWith("_next/static/") && !f.endsWith(".map")) || covers.has(f) || f.startsWith("cast/") ||
  /^assets\/(site\.webmanifest|icon-192\.png)$/.test(f);

const core = files.filter(isCore).sort().map(entry);
// The friend's voice comes first: it speaks on every screen.
const isTalk = (f) => /^audio\/(chat|play)\.mp3$/.test(f);
const rest = files.filter((f) => /^(art|audio)\//.test(f) && !isCore(f)).sort((a, b) => isTalk(b) - isTalk(a) || (a < b ? -1 : 1)).map(entry);

const template = fs.readFileSync(path.join(root, "scripts/sw-template.js"), "utf8");
fs.writeFileSync(
  path.join(out, "sw.js"),
  template
    .replace("/* CORE */ []", () => JSON.stringify(core.map((e) => e.item)))
    .replace("/* REST */ []", () => JSON.stringify(rest.map((e) => e.item)))
);
const mb = (list) => (list.reduce((sum, e) => sum + e.size, 0) / 1e6).toFixed(1);
console.log(`Offline: ${core.length} core files (${mb(core)} MB), ${rest.length} more in the background (${mb(rest)} MB)`);
