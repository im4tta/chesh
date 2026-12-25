"use client";

/** Lets the child's friend say something: spoken, and shown in a bubble. */

import { useSyncExternalStore } from "react";
import { talkFiles } from "@/content/talk.mjs";
import { hush, loadVoice, say } from "./audio";
import { pickLine, remember, speaksUp } from "./chatter.mjs";
import { getSaved, rememberLine } from "./store";

let line = null;
let timer = null;
const listeners = new Set();

function show(next) {
  clearTimeout(timer);
  line = next;
  listeners.forEach((listener) => listener());
}
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
/** The line being said, as { km, en }, or null. */
export const useLine = () => useSyncExternalStore(subscribe, () => line, () => null);

const fileOf = (kind) => (talkFiles.play[kind] ? "play" : "chat");
export const loadTalk = (file) => loadVoice(file).catch(() => {});

/** Stop talking, whoever it was. */
export function quiet() {
  hush();
  show(null);
}

/**
 * Say something that fits `kind`, a key of src/content/talk.mjs.
 * @returns {Promise<boolean | null>} as `say`: true once heard to the end, null
 *   when the settings keep the friend quiet
 */
export async function chat(kind) {
  if (!speaksUp(kind, getSaved().chatty)) return null;
  const [km, en] = pickLine(kind, getSaved().said);
  rememberLine(remember(getSaved().said, km));
  const speaking = say(fileOf(kind), km); // first, as it ends the line before
  const mine = { km, en };
  show(mine);
  const heard = await speaking;
  // Without sound, leave time to read it.
  if (line === mine) timer = setTimeout(() => line === mine && show(null), heard === null ? 3200 : heard ? 500 : 0);
  return heard;
}
