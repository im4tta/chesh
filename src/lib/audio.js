"use client";

/**
 * Plays the bundled KiriTTS recordings. Each book has one small mp3 holding all
 * its clips; src/content/audio.json says where each one starts and, for story
 * sentences, when each word is spoken.
 */

import clips from "@/content/audio.json";
import { getSaved } from "./store";
import { stretch } from "./stretch.mjs";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const buffers = new Map();
let context = null;
let current = null;

function getContext() {
  if (!context) {
    context = new (window.AudioContext || window.webkitAudioContext)();
    // iPhones otherwise mute web audio while the ring switch is on silent.
    if (navigator.audioSession) navigator.audioSession.type = "playback";
  }
  return context;
}

export function loadVoice(book) {
  if (!buffers.has(book)) {
    const buffer = fetch(`${base}/audio/${book}.mp3`)
      .then((response) => {
        if (!response.ok) throw new Error(`audio ${book}: ${response.status}`);
        return response.arrayBuffer();
      })
      .then((data) => getContext().decodeAudioData(data));
    buffer.catch(() => buffers.delete(book)); // let the next tap try again
    buffers.set(book, buffer);
  }
  return buffers.get(book);
}

export function hush() {
  const playing = current;
  current = null;
  if (!playing) return;
  playing.timers.forEach(clearTimeout);
  try { playing.source?.stop(); } catch {}
  playing.resolve(false);
}

/** One clip as a buffer of its own, spoken at the speed chosen in the settings. */
function cut(buffer, [start, length], speed) {
  const { sampleRate } = buffer;
  const sound = buffer.getChannelData(0).subarray(Math.round(start * sampleRate), Math.round((start + length) * sampleRate));
  const spoken = stretch(sound, speed, sampleRate);
  const clip = context.createBuffer(1, spoken.length, sampleRate);
  clip.getChannelData(0).set(spoken);
  return clip;
}

/** Word ends in a sentence, [[end of the word, seconds], …], if we have them. */
export const wordMarks = (book, text) => clips[book]?.[text]?.[2];

/**
 * Say one text, stopping whatever was being said.
 * @param {(word: number) => void} [onWord] called as each word begins
 * @returns {Promise<boolean | null>} true once heard to the end, false if it was
 *   interrupted, null if it could not be played.
 */
export function say(book, text, onWord) {
  hush();
  const clip = clips[book]?.[text];
  if (!clip) return Promise.resolve(null);

  return new Promise((resolve) => {
    const token = { source: null, timers: [], resolve };
    current = token;
    const end = (heard) => {
      token.timers.forEach(clearTimeout);
      if (current === token) current = null;
      resolve(heard);
    };
    (async () => {
      const ctx = getContext();
      // Browsers hold sound until the first tap; don't queue a clip for later.
      if (ctx.state !== "running") await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 300))]);
      if (current !== token) return;
      if (ctx.state !== "running") return end(null);
      const buffer = await loadVoice(book);
      if (current !== token) return;
      const { speed } = getSaved();
      const source = ctx.createBufferSource();
      source.buffer = cut(buffer, clip, speed);
      source.connect(ctx.destination);
      source.onended = () => end(true);
      token.source = source;
      source.start();
      if (onWord) token.timers = (clip[2] || []).map(([, at], i) => setTimeout(() => onWord(i), (at / speed) * 1000));
    })().catch(() => end(null));
  });
}

/** The soft rustle of a page turning. */
export function rustle() {
  if (!getSaved().sounds || context?.state !== "running") return;
  const length = context.sampleRate * 0.22;
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / length) ** 2 * 0.09;
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.value = 2600;
  source.connect(filter).connect(context.destination);
  source.start();
}

function notes(list, type, volume) {
  if (!getSaved().sounds || context?.state !== "running") return;
  for (const [frequency, at, length] of list) {
    const tone = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime + at;
    tone.type = type;
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    tone.connect(gain).connect(context.destination);
    tone.start(start);
    tone.stop(start + length);
  }
}
/** A coin dropping in. */
export const ding = () => notes([[988, 0, 0.12], [1319, 0.08, 0.4]], "triangle", 0.12);
/** A soft "not that one". */
export const bump = () => notes([[196, 0, 0.18], [165, 0.1, 0.22]], "sine", 0.16);
export const fanfare = () => notes([[523, 0, 0.25], [659, 0.12, 0.25], [784, 0.24, 0.25], [1047, 0.36, 0.7]], "triangle", 0.12);
