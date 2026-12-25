"use client";

import { useEffect, useRef, useState } from "react";
import { imageOf } from "@/lib/decks";
import { play, stopAudio } from "@/lib/audio";
import { KramaProgress, TopBar } from "./bits";
import { Back, Next, Speaker } from "./icons";
import { Finish } from "./finish";

export function Listen({ deck }) {
  const [index, setIndex] = useState(0);
  const startX = useRef(null);
  const swiped = useRef(false);
  const card = deck.cards[index];
  const move = (step) => setIndex((i) => Math.min(Math.max(i + step, 0), deck.cards.length));

  useEffect(() => {
    if (!card) return;
    play(deck.id, card.id);
    const upcoming = imageOf(deck.cards[index + 1]?.id);
    if (upcoming) new Image().src = upcoming;
    return stopAudio;
  }, [deck, card, index]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!card) return <Finish deck={deck} stars={3} onAgain={() => setIndex(0)} next="play" />;
  const art = imageOf(card.id);

  return (
    <div className={`screen stage land-${deck.isScript ? "letters" : "words"}`}>
      <TopBar to={`deck/${deck.id}`}><KramaProgress value={index + 1} max={deck.cards.length} /></TopBar>
      <main className="centre">
        <button key={card.id} className="flash" aria-label={`Hear ${card.khmer}`}
          onPointerDown={(e) => { startX.current = e.clientX; swiped.current = false; }}
          onPointerUp={(e) => {
            const dx = e.clientX - startX.current;
            if (Math.abs(dx) > 50) { swiped.current = true; move(dx < 0 ? 1 : -1); }
          }}
          onClick={() => !swiped.current && play(deck.id, card.id)}>
          {deck.isScript && <b className="glyph flash-glyph">{card.khmer}</b>}
          {art && <img className={deck.isScript ? "small-art" : ""} src={art} alt="" width="480" height="480" draggable="false" />}
          {!deck.isScript && <span className="flash-word khmer">{card.khmer}{card.secondary && <i>{card.secondary}</i>}</span>}
          {!deck.isScript && <small className="english">{card.english}</small>}
        </button>
      </main>
      <div className="controls">
        <button className="round" onClick={() => move(-1)} disabled={index === 0} aria-label="Previous"><Back /></button>
        <button className="round huge" onClick={() => play(deck.id, card.id)} aria-label="Listen again · ស្តាប់ម្តងទៀត"><Speaker size={44} /></button>
        <button className="round" onClick={() => move(1)} aria-label="Next"><Next /></button>
      </div>
    </div>
  );
}
