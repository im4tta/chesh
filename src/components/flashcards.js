"use client";

/**
 * Flashcards, as in kflashcard: look, say it out loud, turn the card, then the
 * child decides whether they knew it. Missed cards come back in the same round.
 */

import { useEffect, useRef, useState } from "react";
import { books } from "@/content/books.mjs";
import { spoken } from "@/content/spoken.mjs";
import { ding, loadVoice, say } from "@/lib/audio";
import { ending, reaction } from "@/lib/chatter.mjs";
import { requeue } from "@/lib/learning.mjs";
import { go } from "@/lib/route";
import { recordAnswer, recordDay } from "@/lib/store";
import { chat, loadTalk, quiet } from "@/lib/talk";
import { Art, usePreload } from "./art";
import * as Icon from "./icons";
import { lookOf } from "@/content/looks.mjs";
import { Label, Reward } from "./parts";

const bookOf = new Map(books.flatMap((book) => book.pages.map((page) => [page.id, book])));

export function Flashcards({ book, pick, onAgain }) {
  const [queue, setQueue] = useState(pick);
  const [round] = useState(queue.length);
  const [at, setAt] = useState(0);
  const [turned, setTurned] = useState(false);
  const [missed, setMissed] = useState([]);
  const [earned, setEarned] = useState(0);
  const [wordFirst, setWordFirst] = useState(false);
  const busy = useRef(false);
  const run = useRef(0); // cards known in a row
  const card = queue[at];
  const from = card && bookOf.get(card.id);
  usePreload([card, queue[at + 1]]);
  const isLetter = from?.shelf === "letters";

  useEffect(() => {
    loadTalk("play");
    const timer = setTimeout(() => chat("sayIt"), 500);
    return () => { clearTimeout(timer); quiet(); };
  }, []);
  useEffect(() => {
    if (from) loadVoice(from.id).catch(() => {});
  }, [from]);

  async function pronounce() {
    if ((await say(from.id, spoken(card))) && card.word) say(from.id, card.word);
  }
  function turnOver() {
    if (!turned) setTurned(true);
    pronounce();
  }
  async function mark(knew) {
    if (!turned || busy.current) return;
    busy.current = true;
    recordAnswer(card.id, knew);
    if (knew) {
      ding();
      setEarned(earned + 1);
    } else {
      setMissed((ids) => (ids.includes(card.id) ? ids : [...ids, card.id]));
      setQueue((cards) => requeue(cards, at));
    }
    // A missed card may have been put back, so the round ends only when none follow.
    const over = at + 1 >= (knew ? queue : requeue(queue, at)).length;
    if (over) recordDay();
    run.current = knew ? run.current + 1 : 0;
    if (!over) chat(knew ? reaction({ right: true, misses: 0, run: run.current }) : "notYet");
    setTurned(false);
    setAt(at + 1);
    setTimeout(() => { busy.current = false; }, 250); // ignore a double tap
  }

  const keys = useRef(null);
  useEffect(() => {
    keys.current = (event) => {
      if (event.key === "Escape") return go(book ? `book/${book.id}` : "");
      if (!card || event.target.closest?.("button, a")) return;
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        turnOver();
      } else if (event.key === "ArrowRight" || event.key === "y") mark(true);
      else if (event.key === "ArrowLeft" || event.key === "n") mark(false);
    };
  });
  useEffect(() => {
    const onKey = (event) => keys.current(event);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!card) {
    const knew = round - missed.length;
    const none = round === 0;
    return (
      <Reward tone={book ? lookOf(book).tone : "grape"} coins={earned} talk={none ? undefined : ending(knew, round)} stars={none ? undefined : missed.length === 0 ? 3 : knew >= round / 2 ? 2 : 1}
        title={none ? "គ្មានកាតត្រូវរំលឹកទេ" : "ពូកែណាស់!"} en={none ? "No cards to review now" : "Well done!"} text={none ? null : `ចាំ ${knew} ក្នុង ${round}`}>
        {!none && <button type="button" className="button button-main" onClick={onAgain}><Label km="លេងម្តងទៀត" en="Play again" /></button>}
        <a className="button" href={book ? `#/book/${book.id}` : "#/"}><Label km="ចប់" en="Finish" /></a>
      </Reward>
    );
  }

  return (
    <main className={`stage tone-${lookOf(from).tone}`}>
      <header className="bar">
        <a className="round" href={book ? `#/book/${book.id}` : "#/"} aria-label="ត្រឡប់ទៅសៀវភៅ"><Icon.Back /></a>
        <div className="track" role="progressbar" aria-label="កាត" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={at}>
          <span style={{ width: `${(at / queue.length) * 100}%` }} />
        </div>
        {!isLetter && (
          <button type="button" className="round" onClick={() => setWordFirst(!wordFirst)} disabled={turned} aria-label={wordFirst ? "ចាប់ផ្តើមពីរូបភាព" : "ចាប់ផ្តើមពីពាក្យ"}>
            {wordFirst ? <Icon.Picture /> : <b>ក</b>}
          </button>
        )}
      </header>

      <button key={`${card.id}-${at}`} type="button" className={turned ? "card card-turned" : "card"} onClick={turnOver} aria-label={turned ? `ស្តាប់ម្តងទៀត៖ ${card.km}` : "ត្រឡប់កាត"}>
        <span className="card-side card-front">
          {isLetter || wordFirst ? <span className={isLetter ? "glyph" : "line"}>{card.km}</span> : <Art item={card} eager />}
        </span>
        <span className="card-side card-reverse">
          {turned && (
            <>
              <Art item={card} eager />
              <span className="card-text">
                {card.digit && <span className="glyph">{card.digit}</span>}
                <span className={isLetter ? "glyph" : "line"}>{card.km}</span>
                {card.word && <span className="example">{card.word}</span>}
                {card.en && <span lang="en">{card.en}</span>}
              </span>
            </>
          )}
        </span>
      </button>

      <footer className="verdict">
        {turned ? (
          <>
            <button type="button" className="mark mark-no" onClick={() => mark(false)}><Icon.Again /><Label km="មិនទាន់ចាំ" en="Not yet" /></button>
            <button type="button" className="mark mark-yes" onClick={() => mark(true)}><Icon.Check /><Label km="ខ្ញុំចាំ" en="I knew it" /></button>
          </>
        ) : (
          <p>និយាយឮៗ រួចចុចលើកាត<small lang="en">Say it out loud, then tap the card</small></p>
        )}
      </footer>
    </main>
  );
}
