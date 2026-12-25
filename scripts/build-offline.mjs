/** Runs after `next build`: writes out/sw.js with the list of files to keep offline. */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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
const isCore = (f) =>
  f === "index.html" || (f.startsWith("_next/static/") && !f.endsWith(".map")) || /^audio\/.*\.mp3$/.test(f) ||
  /^assets\/(site\.webmanifest|android-chrome-.*\.png)$/.test(f);

const core = files.filter(isCore).sort().map(entry);
const pictures = files.filter((f) => /^images\/.*\.webp$/.test(f)).sort().map(entry);

const template = fs.readFileSync(path.join(root, "scripts/sw-template.js"), "utf8");
fs.writeFileSync(
  path.join(out, "sw.js"),
  template
    .replace("/* CORE */ []", () => JSON.stringify(core.map((e) => e.item)))
    .replace("/* PICTURES */ []", () => JSON.stringify(pictures.map((e) => e.item)))
);
const mb = (list) => (list.reduce((sum, e) => sum + e.size, 0) / 1e6).toFixed(1);
console.log(`Offline: ${core.length} core files (${mb(core)} MB), ${pictures.length} pictures (${mb(pictures)} MB)`);
