"use client";

/** Everything the app remembers, kept on this device only. */

import { useSyncExternalStore } from "react";
import { answer, nextStreak } from "./learning.mjs";

export const BOOK_COINS = 5;
const KEY = "chesh_library_v1";
const EMPTY = { cards: {}, places: {}, finished: {}, favorites: [], streak: null, night: false, friend: null, name: "", coins: 0, seen: null, said: [], speed: 1, chatty: "lots", sounds: true, english: true };
let state = null;
const listeners = new Set();

function read() {
  if (state) return state;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    state = saved && typeof saved === "object" ? { ...EMPTY, ...saved } : EMPTY;
  } catch {
    state = EMPTY;
  }
  return state;
}

function update(change) {
  state = { ...read(), ...change(read()) };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {} // private browsing or full: keep going without saving
  listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useSaved = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export const getSaved = read;

/** A right answer earns a coin; so does each finished story, times five. */
export const recordAnswer = (id, knew) => update((s) => ({ cards: answer(s.cards, id, knew), coins: s.coins + (knew ? 1 : 0) }));
export const eraseAll = () => update(() => EMPTY);
export const setProfile = (profile) => update(() => profile);
export const rememberLine = (said) => update(() => ({ said }));
export const markSeen = () => update(() => ({ seen: Date.now() }));
export const recordDay = () => update((s) => ({ streak: nextStreak(s.streak) }));
export const savePlace = (book, page) => update((s) => ({ places: { ...s.places, [book]: page } }));
export const finishBook = (book) =>
  update((s) => ({ finished: { ...s.finished, [book]: true }, coins: s.coins + BOOK_COINS, places: { ...s.places, [book]: 0 }, streak: nextStreak(s.streak) }));
export const toggleFavorite = (book) =>
  update((s) => ({ favorites: s.favorites.includes(book) ? s.favorites.filter((id) => id !== book) : [...s.favorites, book] }));
export const toggleNight = () => update((s) => ({ night: !s.night }));
