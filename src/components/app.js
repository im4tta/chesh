"use client";

import { useEffect } from "react";
import { getDeck } from "@/lib/decks";
import { useRoute } from "@/lib/route";
import { Home } from "./home";
import { Deck } from "./deck";
import { Listen } from "./listen";
import { PlayGame } from "./play";
import { Write } from "./write";

const MODES = { listen: Listen, play: PlayGame, write: Write };

export function App() {
  const [view, id, mode] = useRoute();
  const path = [view, id, mode].join("/");
  useEffect(() => { window.scrollTo(0, 0); }, [path]);

  const deck = view === "deck" && getDeck(id);
  if (deck) {
    const Mode = mode === "write" && !deck.canWrite ? null : MODES[mode];
    return Mode ? <Mode key={path} deck={deck} /> : <Deck deck={deck} />;
  }
  return <Home tab={view === "words" ? "words" : "letters"} />;
}
