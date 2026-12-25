"use client";

import { useEffect, useState } from "react";
import { bookById, books } from "@/content/books.mjs";
import { isDue, pickRound } from "@/lib/learning.mjs";
import { useRoute } from "@/lib/route";
import { getSaved, useSaved } from "@/lib/store";
import { Flashcards } from "./flashcards";
import { Library } from "./library";
import { Reader } from "./reader";

const every = books.filter((book) => book.shelf !== "stories").flatMap((book) => book.pages);

export const cardsDue = (records) => every.filter((card) => isDue(records, card.id));

export function App() {
  const [screen, id] = useRoute();
  const { night } = useSaved();
  // Remount the cards for every round, so each gets a fresh pick.
  const [round, setRound] = useState(0);
  const book = Object.hasOwn(bookById, id ?? "") ? bookById[id] : null;

  useEffect(() => {
    document.documentElement.dataset.night = night ? "yes" : "no";
  }, [night]);
  useEffect(() => {
    window.scrollTo(0, 0); // in braces: newer browsers return a promise, which React would call
  }, [screen, id]);

  if (screen === "book" && book) return <Reader key={book.id} book={book} />;
  const again = () => setRound((n) => n + 1);
  if (screen === "cards" && book && book.shelf !== "stories") {
    return <Flashcards key={`${book.id}-${round}`} book={book} pick={() => pickRound(getSaved().cards, book.pages)} onAgain={again} />;
  }
  if (screen === "review") {
    return <Flashcards key={`review-${round}`} pick={() => pickRound(getSaved().cards, cardsDue(getSaved().cards))} onAgain={again} />;
  }
  return <Library shelf={screen} />;
}
