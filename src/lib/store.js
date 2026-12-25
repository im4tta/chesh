"use client";

/** Everything the app remembers, kept on this device only. */

import { useSyncExternalStore } from "react";
import { answer, nextStreak } from "./learning.mjs";

const KEY = "chesh_library_v1";
const EMPTY = { cards: {}, places: {}, finished: {}, favorites: [], streak: null, night: false };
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

export const recordAnswer = (id, knew) => update((s) => ({ cards: answer(s.cards, id, knew) }));
export const recordDay = () => update((s) => ({ streak: nextStreak(s.streak) }));
export const savePlace = (book, page) => update((s) => ({ places: { ...s.places, [book]: page } }));
export const finishBook = (book) =>
  update((s) => ({ finished: { ...s.finished, [book]: true }, places: { ...s.places, [book]: 0 }, streak: nextStreak(s.streak) }));
export const toggleFavorite = (book) =>
  update((s) => ({ favorites: s.favorites.includes(book) ? s.favorites.filter((id) => id !== book) : [...s.favorites, book] }));
export const toggleNight = () => update((s) => ({ night: !s.night }));
