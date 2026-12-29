/** Decides what the child's friend says. No sound or screen here, so it can be tested. */

import { lookOf } from "../content/looks.mjs";
import { talk } from "../content/talk.mjs";

const HOUR = 3600000;
export const REMEMBERED = 60;

/** A line for this situation not heard lately; failing that, the one heard longest ago. */
export function pickLine(kind, said = [], random = Math.random) {
  const lines = talk[kind];
  const fresh = lines.filter(([km]) => !said.includes(km));
  if (fresh.length) return fresh[Math.floor(random() * fresh.length)];
  return lines.reduce((oldest, line) => (said.lastIndexOf(line[0]) < said.lastIndexOf(oldest[0]) ? line : oldest));
}
export const remember = (said = [], km) => [...said.filter((line) => line !== km), km].slice(-REMEMBERED);

/** Things the friend says unasked. The rest answers something the child did. */
const UNASKED = /^(morning|day|evening|night|again|away|streak|resume|review|idle|rewards|waiting|sayIt|start|startWriting|finished.*|open.*)$/;
/** Whether to speak, given the setting: "lots", "little" or "off". */
export const speaksUp = (kind, chatty) => kind === "poke" || chatty === "lots" || (chatty === "little" && !UNASKED.test(kind));

/** What to say when the app opens. `seen` is when it was last opened. */
export function greeting({ seen, streak }, now = new Date(), random = Math.random) {
  if (!seen) return "meet";
  const gap = now.getTime() - seen;
  if (gap > 72 * HOUR) return "away";
  if (gap < 4 * HOUR) return "again";
  if (streak?.count >= 2 && random() < 0.4) return "streak";
  const hour = now.getHours();
  return hour < 4 || hour >= 20 ? "night" : hour < 11 ? "morning" : hour < 17 ? "day" : "evening";
}

/**
 * How to react to an answer.
 * @param {{ right: boolean, misses: number, left?: number, run?: number, ms?: number }} answer
 *   misses before this answer, choices still open, right answers in a row, and
 *   milliseconds since the word was heard
 */
export function reaction({ right, misses, left, run, ms }) {
  if (!right) return left === 1 ? "oneLeft" : left === 2 ? "twoLeft" : "wrong";
  if (misses) return "recovered";
  if (run === 3) return "three";
  if (run === 5) return "five";
  return ms < 1500 && run % 2 === 0 ? "fast" : "right";
}

export const ending = (score, total) => (score === total ? "perfect" : score >= total / 2 ? "good" : "hard");

export const opening = (book) => [`open-${book.id}`, `open-${lookOf(book).group}`, "open"].find((kind) => talk[kind]);
