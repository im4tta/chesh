/**
 * Turns KiriTTS recordings into the app's small offline audio.
 *
 *   node scripts/build-audio.mjs <folder>
 *
 * <folder>/batches.json lists what was recorded:
 *   [{ "file": "0.wav", "sprite": "animals", "keys": ["animal-1", …], "texts": ["ឆ្កែ", …] }]
 * where one wav holds the texts read one after another. This cuts each wav at
 * its pauses, trims and levels every clip, and packs each deck into
 * one mono mp3 (public/audio/<sprite>.mp3) with an index in src/data/audio.json.
 * A null key skips that text; a later batch replaces an earlier take.
 * Get the texts from `node scripts/audio-texts.mjs`. Needs ffmpeg.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collect } from "./audio-texts.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const RATE = 24000;
const FRAME = RATE / 100; // 10 ms
const EDGE = 0.04; // silence kept before a clip
const TAIL = 0.09; // and after it
const GAP = 0.12; // silence between clips, wider than any decoder's offset
const LOUDNESS = 0.11;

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

const folder = process.argv[2];
if (!folder) throw new Error("usage: node scripts/build-audio.mjs <folder with batches.json and wavs>");
const wanted = await collect();
const clips = {};
for (const batch of JSON.parse(fs.readFileSync(path.join(folder, "batches.json"), "utf8"))) {
  const samples = decode(path.join(folder, batch.file));
  const runs = findSpeech(samples);
  const cuts = assign(runs, batch.texts);
  cuts.forEach(([a, b], i) => {
    if (!batch.keys[i]) return; // a take we chose not to use
    const from = Math.max(0, a * FRAME - EDGE * RATE), to = Math.min(samples.length, b * FRAME + TAIL * RATE);
    const clip = samples.slice(from, to);
    const fade = 0.012 * RATE;
    for (let j = 0; j < fade; j++) { clip[j] *= j / fade; clip[clip.length - 1 - j] *= j / fade; }
    // Same loudness for every word, never clipping.
    const loud = clip.filter((v) => Math.abs(v) > 0.01);
    const rms = Math.sqrt(loud.reduce((s, v) => s + v * v, 0) / (loud.length || 1));
    const peak = clip.reduce((p, v) => Math.max(p, Math.abs(v)), 0);
    const gain = Math.min(LOUDNESS / rms, 0.95 / peak);
    (clips[batch.sprite] ??= {})[batch.keys[i]] = clip.map((v) => v * gain);
  });
  console.log(`${batch.file} ${batch.sprite}: ${runs.length} sounds → ${batch.texts.length} clips`);
}

const outDir = path.join(root, "public/audio");
fs.mkdirSync(outDir, { recursive: true });
const index = {};
let bytes = 0;
for (const [sprite, items] of Object.entries(wanted)) {
  const parts = [];
  let at = GAP;
  index[sprite] = {};
  parts.push(new Float32Array(GAP * RATE));
  for (const { key } of items) {
    const clip = clips[sprite]?.[key];
    if (!clip) throw new Error(`no recording for ${sprite}/${key}`);
    index[sprite][key] = [Number(at.toFixed(3)), Number((clip.length / RATE + 0.05).toFixed(3))];
    parts.push(clip, new Float32Array(GAP * RATE));
    at += clip.length / RATE + GAP;
  }
  const pcm = Buffer.concat(parts.map((p) => Buffer.from(p.buffer, p.byteOffset, p.byteLength)));
  const file = path.join(outDir, `${sprite}.mp3`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", String(RATE), "-ac", "1", "-i", "-", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "32k", "-compression_level", "0", file], { input: pcm });
  bytes += fs.statSync(file).size;
}
const lines = Object.entries(index).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
fs.writeFileSync(path.join(root, "src/data/audio.json"), `{\n${lines.join(",\n")}\n}\n`);
console.log(`${Object.values(index).reduce((n, s) => n + Object.keys(s).length, 0)} clips, ${(bytes / 1e6).toFixed(2)} MB`);
