/**
 * Turns KiriTTS recordings into the app's small offline audio.
 *
 *   node scripts/build-audio.mjs <folder>    build public/audio
 *   node scripts/build-audio.mjs --list      print every text the app speaks
 *
 * <folder>/batches.json lists what was recorded, one wav per batch, its texts
 * read one after another with pauses between them:
 *   [{ "file": "0.wav", "texts": ["ឆ្កែ", "ឆ្មា"], "use": [true, false] }]
 * Optional: `use` drops bad takes (a later batch replaces earlier takes);
 * `words` is the word timing from KiriTTS's get_word_timestamps, needed when a
 * text has pauses inside it; `speed` replaces the usual SPEED; `highlight` keeps that timing so the app can light
 * up each word as it is read; `say` maps a text to what was spoken for it.
 * Each clip is cut out, trimmed, slowed down (SPEED) and levelled, and each book becomes one mono
 * mp3 (public/audio/<book>.mp3) with an index in src/content/audio.json.
 * Needs ffmpeg. Lessons are read by "Maly"; the friend (talk.mjs) is "Theary",
 * asked for a calm grown-up chat and recorded with `speed` 0.88.
 */
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spokenTexts } from "../src/content/spoken.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const RATE = 24000;
const FRAME = RATE / 100; // 10 ms
const EDGE = 0.04; // silence kept before a clip
const TAIL = 0.09; // and after it
const GAP = 0.12; // silence between clips, wider than any decoder's offset
const LOUDNESS = 0.11;
const SPEED = 0.7; // children need it slower than KiriTTS speaks; the pitch stays the same

const slower = (clip, speed) =>
  new Promise((resolve, reject) => {
    const filter = `apad=pad_dur=0.3,atempo=${speed},atrim=end_sample=${Math.round(clip.length / speed)}`;
    const raw = ["-f", "f32le", "-ar", String(RATE), "-ac", "1"];
    const ffmpeg = spawn("ffmpeg", ["-v", "error", ...raw, "-i", "-", "-af", filter, ...raw, "-"], { stdio: ["pipe", "pipe", "inherit"] });
    const out = [];
    ffmpeg.stdout.on("data", (data) => out.push(data));
    ffmpeg.on("error", reject);
    ffmpeg.on("close", (code) => {
      if (code) return reject(new Error(`ffmpeg: ${code}`));
      const all = Buffer.concat(out);
      resolve(new Float32Array(all.buffer.slice(all.byteOffset, all.byteOffset + all.length)));
    });
    ffmpeg.stdin.end(Buffer.from(clip.buffer, clip.byteOffset, clip.byteLength));
  });

const decode = (file) => {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", String(RATE), "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
  return new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
};

/** Stretches of speech as [startFrame, endFrame], split at pauses of 120 ms or more. */
function findSpeech(samples) {
  const levels = [];
  for (let i = 0; i + FRAME <= samples.length; i += FRAME) {
    let sum = 0;
    for (let j = i; j < i + FRAME; j++) sum += samples[j] ** 2;
    levels.push(Math.sqrt(sum / FRAME));
  }
  const threshold = Math.max(...levels) * 0.02;
  const runs = [];
  levels.forEach((level, i) => {
    if (level < threshold) return;
    const last = runs.at(-1);
    if (last && i - last[1] < 12) last[1] = i + 1;
    else runs.push([i, i + 1]);
  });
  return runs.filter(([a, b]) => b - a >= 4); // drop clicks
}

/**
 * Share the speech runs out among the texts, in order. A sentence may contain
 * pauses, so choose the split whose durations best match the text lengths and
 * which cuts at the longest pauses.
 */
const weight = (text) => 1.4 + [...text].filter((c) => /[\u1780-\u17b3\u17e0-\u17e9a-z]/i.test(c)).length - (text.match(/\u17d2/g) || []).length * 0.7;
function assign(runs, texts) {
  const n = texts.length, m = runs.length;
  if (m < n) throw new Error(`heard ${m} words, expected ${n}`);
  const total = texts.reduce((sum, t) => sum + weight(t), 0);
  const speech = runs.reduce((sum, [a, b]) => sum + b - a, 0);
  const best = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(Infinity));
  const from = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  best[0][0] = 0;
  for (let t = 1; t <= n; t++) {
    const expected = (weight(texts[t - 1]) / total) * speech;
    for (let end = t; end <= m - (n - t); end++) {
      let spoken = 0;
      for (let start = end - 1; start >= t - 1; start--) {
        spoken += runs[start][1] - runs[start][0];
        const pause = end < m ? runs[end][0] - runs[end - 1][1] : 60;
        const cost = best[t - 1][start] + Math.log(spoken / expected) ** 2 * 1.5 - Math.min(pause, 60) / 30;
        if (cost < best[t][end]) { best[t][end] = cost; from[t][end] = start; }
      }
    }
  }
  const cuts = [];
  for (let t = n, end = m; t > 0; t--) {
    const start = from[t][end];
    cuts.unshift([runs[start][0], runs[end - 1][1]]);
    end = start;
  }
  return cuts;
}

const letters = (text) => text.replace(/[^\p{L}\p{M}\p{N}ៗ]/gu, "");

/** Split timed words into one group per text. */
function groupWords(words, texts, say = {}) {
  const queue = words.filter((w) => letters(w.text));
  return texts.map((text) => {
    const target = letters(say[text] || text);
    const group = [];
    let heard = "";
    while (heard.length < target.length) {
      if (!queue.length) throw new Error(`timing ran out at ${text}`);
      group.push(queue[0]);
      heard += letters(queue.shift().text);
    }
    if (heard !== target) throw new Error(`timing says ${heard}, expected ${target}`);
    return group;
  });
}

/** Where one text runs straight into the next, split the sound at its quietest moment. */
function splitRuns(samples, runs, groups) {
  const level = (frame) => samples.subarray(frame * FRAME, (frame + 1) * FRAME).reduce((sum, v) => sum + v * v, 0);
  const out = runs.map((run) => [...run]);
  groups.slice(1).forEach((group, i) => {
    const first = Math.round(groups[i].at(-1).end * 100) - 5, last = Math.round(group[0].start * 100) + 5;
    const at = out.findIndex(([a, b]) => a < first && b > last);
    if (at < 0) return;
    let quiet = first;
    for (let f = first; f <= last; f++) if (level(f) < level(quiet)) quiet = f;
    out.splice(at, 1, [out[at][0], quiet], [quiet, out[at][1]]);
  });
  return out;
}

/** Cut at the word timing: each text owns the sounds from its first word on. */
function cutByWords(runs, groups) {
  const starts = groups.map((g) => g[0].start * 100 - 10);
  return groups.map((_, i) => {
    const own = runs.filter(([a, b]) => (a + b) / 2 >= starts[i] && (a + b) / 2 < (starts[i + 1] ?? Infinity));
    // A breath on its own before the sentence is not part of it.
    if (own.length > 1 && own[0][1] - own[0][0] < 18 && own[1][0] - own[0][1] > 30) own.shift();
    if (!own.length) throw new Error("no sound for a text");
    return [own[0][0], own.at(-1)[1]];
  });
}

/** Word timing as [[end of the word in the text, seconds from clip start], …]. */
function marks(text, group, clipStart) {
  const out = [];
  let at = 0;
  let joined = false;
  for (const word of group) {
    for (const char of letters(word.text)) at = text.indexOf(char, at) + char.length;
    while (at < text.length && /[^\p{L}\p{N}]/u.test(text[at])) at++; // punctuation and spaces go with the word before
    if (joined || word.text === "ៗ") out.at(-1)[0] = at;
    else out.push([at, Number((Math.max(0, word.start - clipStart) / SPEED).toFixed(2))]);
    joined = word.text === "ក" || word.text === "មេ"; // first syllables of កវែង and មេអំបៅ
  }
  return out;
}

const wanted = spokenTexts();
if (process.argv[2] === "--list") {
  console.log([...new Set(Object.values(wanted).flat())].join("\n"));
  process.exit();
}
const folder = process.argv[2];
if (!folder) throw new Error("usage: node scripts/build-audio.mjs <folder with batches.json and wavs>");

const clips = new Map();
const timing = new Map();
for (const { file, texts, use, words, highlight, say, speed = SPEED } of JSON.parse(fs.readFileSync(path.join(folder, "batches.json"), "utf8"))) {
  const samples = decode(path.join(folder, file));
  const runs = findSpeech(samples);
  const groups = words && groupWords(words, texts, say);
  const cuts = groups ? cutByWords(splitRuns(samples, runs, groups), groups) : assign(runs, texts);
  // A cut should fall on a longer pause than any pause left inside a clip.
  const between = Math.min(...cuts.slice(1).map(([a], i) => a - cuts[i][1]));
  const inside = Math.max(0, ...runs.slice(1).map(([a], i) => [a, a - runs[i][1]]).filter(([a]) => !cuts.some((c) => c[0] === a)).map(([, gap]) => gap));
  console.log(`${file}: ${texts.length} clips, shortest cut ${between * 10} ms, longest pause inside ${inside * 10} ms${!groups && inside >= between ? "  <- check" : ""}`);
  await Promise.all(cuts.map(async ([a, b], i) => {
    if (use && !use[i]) return;
    const from = Math.max((cuts[i - 1]?.[1] ?? 0) * FRAME, a * FRAME - EDGE * RATE), to = Math.min((cuts[i + 1]?.[0] ?? Infinity) * FRAME, samples.length, b * FRAME + TAIL * RATE);
    const clip = await slower(samples.slice(from, to), speed);
    const fade = 0.012 * RATE;
    for (let j = 0; j < fade; j++) { clip[j] *= j / fade; clip[clip.length - 1 - j] *= j / fade; }
    // Same loudness for every clip, never clipping.
    const loud = clip.filter((v) => Math.abs(v) > 0.01);
    const rms = Math.sqrt(loud.reduce((s, v) => s + v * v, 0) / (loud.length || 1));
    const peak = clip.reduce((p, v) => Math.max(p, Math.abs(v)), 0);
    if (highlight) timing.set(texts[i], marks(texts[i], groups[i], from / RATE));
    clips.set(texts[i], clip.map((v) => v * Math.min(LOUDNESS / rms, 0.95 / peak)));
  }));
}

const missing = [...new Set(Object.values(wanted).flat())].filter((text) => !clips.has(text));
if (missing.length) throw new Error(`no recording for: ${missing.join(", ")}`);

const outDir = path.join(root, "public/audio");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const index = {};
let bytes = 0;
for (const [book, texts] of Object.entries(wanted)) {
  const parts = [new Float32Array(GAP * RATE)];
  let at = GAP;
  index[book] = {};
  for (const text of texts) {
    const clip = clips.get(text);
    index[book][text] = [Number(at.toFixed(2)), Number((clip.length / RATE + 0.05).toFixed(2))];
    if (timing.has(text)) index[book][text].push(timing.get(text));
    parts.push(clip, new Float32Array(GAP * RATE));
    at += clip.length / RATE + GAP;
  }
  const pcm = Buffer.concat(parts.map((p) => Buffer.from(p.buffer, p.byteOffset, p.byteLength)));
  const file = path.join(outDir, `${book}.mp3`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", String(RATE), "-ac", "1", "-i", "-", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "32k", "-compression_level", "0", file], { input: pcm });
  bytes += fs.statSync(file).size;
}
const lines = Object.entries(index).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
fs.writeFileSync(path.join(root, "src/content/audio.json"), `{\n${lines.join(",\n")}\n}\n`);
console.log(`${Object.values(index).reduce((n, s) => n + Object.keys(s).length, 0)} clips in ${Object.keys(index).length} files, ${(bytes / 1e6).toFixed(2)} MB`);
