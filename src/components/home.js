"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { decks } from "@/lib/decks";
import { masteryStore, onMasteryChange, readSaved } from "@/lib/mastery-store";
import { loadAudio, play } from "@/lib/audio";
import { go } from "@/lib/route";
import { Mascot } from "./mascot";
import { Flame, Next } from "./icons";

const TABS = [
  { id: "letters", khmer: "អក្សរ", english: "Letters", mark: "ក" },
  { id: "words", khmer: "ពាក្យ", english: "Words", mark: "🐟" },
];

function DeckTile({ deck, percent }) {
  const open = () => {
    play("ui", `deck-${deck.id}`);
    go(`deck/${deck.id}`);
  };
  return (
    <button className="tile" onClick={open}>
      <span className="tile-art">
        {deck.glyph ? <b className="glyph">{deck.glyph}</b> : <img src={deck.cover} alt="" loading="lazy" width="480" height="480" />}
      </span>
      <span className="tile-name khmer">{deck.title}</span>
      <span className="english">{deck.titleEnglish}</span>
      <span className="bar" role="img" aria-label={`${percent}% learned`}><i style={{ width: `${percent}%` }} /></span>
    </button>
  );
}

export function Home({ tab }) {
  // The static page has no saved progress; it appears once the browser takes over.
  const saved = useSyncExternalStore(onMasteryChange, readSaved, () => null);
  const { progress, streak } = useMemo(() => {
    if (!saved) return { progress: {}, streak: 0 };
    return {
      progress: Object.fromEntries(decks.map((d) => [d.id, masteryStore.getDeckStats(d.id, d.cards.length).learningPercent])),
      streak: masteryStore.getStreak().count,
    };
  }, [saved]);

  useEffect(() => { loadAudio("ui").catch(() => {}); }, []);

  // Keep going with whatever is started; otherwise the first deck not begun.
  const next =
    decks.find((d) => progress[d.id] > 0 && progress[d.id] < 60) || decks.find((d) => !progress[d.id]) || decks[0];
  const shown = decks.filter((d) => (tab === "letters") === d.isScript);

  return (
    <div className={`home land-${tab}`}>
      <header className="hero">
        <button className="hero-mascot" onClick={() => play("ui", "welcome")} aria-label="Say hello · សួស្តី"><Mascot size={132} /></button>
        <div className="hero-text">
          <h1 className="khmer">ចេះ <small>Chesh</small></h1>
          <button className="big-button go" onClick={() => { play("ui", `deck-${next.id}`); go(`deck/${next.id}`); }}>
            <span><span className="khmer">{next.title}</span><small>{next.titleEnglish}</small></span>
            <Next />
          </button>
        </div>
        {streak > 0 && <span className="streak" title={`${streak} days in a row`}><Flame />{streak}</span>}
      </header>

      <nav className="tabs" aria-label="Lands">
        {TABS.map((t) => (
          <button key={t.id} className={`tab tab-${t.id}`} aria-current={t.id === tab ? "page" : undefined}
            onClick={() => { play("ui", `tab-${t.id}`); go(t.id); }}>
            <span className="tab-mark khmer" aria-hidden="true">{t.mark}</span>
            <span className="khmer">{t.khmer}</span>
            <small>{t.english}</small>
          </button>
        ))}
      </nav>

      <main>
        <div className="grid">{shown.map((d) => <DeckTile key={d.id} deck={d} percent={progress[d.id] || 0} />)}</div>
      </main>
    </div>
  );
}
