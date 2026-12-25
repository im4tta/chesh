"use client";

/**
 * Plays the bundled KiriTTS recordings.
 *
 * Every deck has one small mp3 ("sprite") that holds all its clips;
 * src/data/audio.json says where each clip starts. One download per deck, and
 * after that every tap answers instantly, online or offline.
 */

import clips from "@/data/audio.json";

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

/** Fetch and decode a sprite ahead of time. */
export function loadAudio(sprite) {
  if (!buffers.has(sprite)) {
    const buffer = fetch(`${base}/audio/${sprite}.mp3`)
      .then((response) => {
        if (!response.ok) throw new Error(`audio ${sprite}: ${response.status}`);
        return response.arrayBuffer();
      })
      .then((data) => getContext().decodeAudioData(data));
    buffer.catch(() => buffers.delete(sprite)); // let the next tap try again
    buffers.set(sprite, buffer);
  }
  return buffers.get(sprite);
}

export function stopAudio() {
  const playing = current;
  current = null;
  if (playing) {
    try { playing.source?.stop(); } catch {}
    playing.finish(false);
  }
}

/**
 * Play one clip, stopping whatever was playing.
 * @returns {Promise<boolean>} true once it was heard to the end, false if it
 *   was interrupted or could not be played.
 */
export function play(sprite, key) {
  stopAudio();
  const clip = clips[sprite]?.[key];
  if (!clip || typeof window === "undefined") return Promise.resolve(false);

  return new Promise((resolve) => {
    const token = { source: null, finish: resolve };
    current = token;
    const end = (heard) => {
      if (current === token) current = null;
      resolve(heard);
    };
    (async () => {
      const ctx = getContext();
      // Browsers hold audio until the first tap; don't queue a clip for later.
      if (ctx.state !== "running") await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 300))]);
      if (ctx.state !== "running") return end(false);
      const buffer = await loadAudio(sprite);
      if (current !== token) return;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onended = () => end(true);
      token.source = source;
      source.start(0, clip[0], clip[1]);
    })().catch(() => end(false));
  });
}
