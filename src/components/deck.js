"use client";

import { useEffect } from "react";
import { imageOf } from "@/lib/decks";
import { loadAudio, play } from "@/lib/audio";
import { go } from "@/lib/route";
import { TopBar } from "./bits";
import { Pencil, Play, Speaker } from "./icons";

/** A talking wall: tap anything to hear it, then pick a way to practise. */
export function Deck({ deck }) {
  useEffect(() => { loadAudio(deck.id).catch(() => {}); }, [deck.id]);
  const enter = (mode) => { go(`deck/${deck.id}/${mode}`); };
  const unverified = deck.cards.some((c) => c.needsVerification);

  return (
    <div className={`screen land-${deck.isScript ? "letters" : "words"}`}>
      <TopBar to={deck.isScript ? "letters" : "words"}>
        <button className="title" onClick={() => play("ui", `deck-${deck.id}`)}>
          <span className="khmer">{deck.title}</span><small>{deck.titleEnglish}</small>
        </button>
      </TopBar>

      <main className={deck.isScript ? "wall wall-letters" : "wall"}>
        {deck.cards.map((card) => (
          <button key={card.id} className={`card ${card.series ? `series-${card.series}` : ""}`} onClick={() => play(deck.id, card.id)}>
            {deck.isScript ? (
              <b className="glyph">{card.khmer}</b>
            ) : (
              <>
                <img src={imageOf(card.id)} alt="" loading="lazy" width="480" height="480" />
                <span className="khmer">{card.khmer}{card.secondary && ` ${card.secondary}`}</span>
                <small>{card.english}</small>
              </>
            )}
          </button>
        ))}
      </main>

      {(unverified || deck.lessonContent || deck.id === "consonants") && (
        <details className="grownups">
          <summary><span className="khmer">សម្រាប់ឪពុកម្តាយ</span> · For grown-ups</summary>
          {deck.id === "consonants" && <p>Yellow letters carry the “â” sound (series 1), blue letters the “ô” sound (series 2).</p>}
          {deck.lessonContent?.flatMap((s) => s.paragraphs || []).map((p) => <p key={p} className="khmer">{p}</p>)}
          {unverified && <p>These vowel cards are still waiting for a native speaker’s review.</p>}
        </details>
      )}

      <nav className="modes" aria-label="Ways to practise">
        <button className="mode listen" onClick={() => enter("listen")}><Speaker size={30} /><span className="khmer">ស្តាប់</span><small>Listen</small></button>
        <button className="mode playgame" onClick={() => enter("play")}><Play size={30} /><span className="khmer">លេង</span><small>Play</small></button>
        {deck.canWrite && <button className="mode write" onClick={() => enter("write")}><Pencil size={30} /><span className="khmer">សរសេរ</span><small>Write</small></button>}
      </nav>
    </div>
  );
}
