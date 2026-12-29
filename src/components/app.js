"use client";

import { useEffect, useState } from "react";
import { bookById, books } from "@/content/books.mjs";
import { groupById } from "@/content/looks.mjs";
import { isDue, pickRound } from "@/lib/learning.mjs";
import { canWrite } from "@/lib/quiz.mjs";
import { useRoute } from "@/lib/route";
import { getSaved, useSaved } from "@/lib/store";
import { Flashcards } from "./flashcards";
import { Game } from "./game";
import { Library, Shelf } from "./library";
import { Me } from "./me";
import { Bubble, useReady } from "./parts";
import { Reader } from "./reader";
import { Settings } from "./settings";
import { Welcome } from "./welcome";
import { Write } from "./write";

const every = books.filter((book) => book.shelf !== "stories").flatMap((book) => book.pages);

export const cardsDue = (records) => every.filter((card) => isDue(records, card.id));

export function App() {
  return <><Screen /><Bubble /></>;
}

function Screen() {
  const [screen, id] = useRoute();
  const { night, english, friend } = useSaved();
  const ready = useReady();
  // Remount the cards for every round, so each gets a fresh pick.
  const [round, setRound] = useState(0);
  const book = Object.hasOwn(bookById, id ?? "") ? bookById[id] : null;

  useEffect(() => {
    document.documentElement.dataset.night = night ? "yes" : "no";
    document.documentElement.dataset.english = english ? "yes" : "no";
  }, [night, english]);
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
  if (screen === "play") return <Game key={`${id}-${round}`} id={id} book={book?.shelf === "stories" ? null : book} onAgain={again} />;
  if (screen === "write" && book && canWrite(book)) return <Write key={`${book.id}-${round}`} book={book} onAgain={again} />;
  if (ready && !friend) return <Welcome />;
  if (screen === "me") return <Me />;
  if (screen === "settings") return <Settings />;
  if (screen === "shelf" && Object.hasOwn(groupById, id ?? "")) return <Shelf group={groupById[id]} />;
  return <Library />;
}
