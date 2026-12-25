"use client";

/**
 * Flashcards, as in kflashcard: look, say it out loud, turn the card, then the
 * child decides whether they knew it. Missed cards come back in the same round.
 */

import { useEffect, useRef, useState } from "react";
import { books } from "@/content/books.mjs";
import { DONE, PRAISE, spoken, TRY_AGAIN } from "@/content/spoken.mjs";
import { hush, loadVoice, say } from "@/lib/audio";
import { requeue } from "@/lib/learning.mjs";
import { go } from "@/lib/route";
import { recordAnswer, recordDay } from "@/lib/store";
import { Art, usePreload } from "./art";
import * as Icon from "./icons";
import { colorOf } from "./library";

const bookOf = new Map(books.flatMap((book) => book.pages.map((page) => [page.id, book])));

function Finish({ book, round, missed, onAgain }) {
  const stars = missed === 0 ? 3 : missed <= round / 3 ? 2 : 1;
  const back = book ? `#/${book.shelf}` : "#/words";
  return (
    <div className="finish">
      <p className="stars" role="img" aria-label={`${stars} ផ្កាយ`}>
        {[1, 2, 3].map((n) => <span key={n} className={n <= stars ? "lit" : ""}><Icon.Star /></span>)}
      </p>
      <h1>រៀនចប់ហើយ!</h1>
      <p lang="en">You knew {round - missed} of {round} the first time</p>
      <div className="actions">
        <button type="button" className="action action-main" onClick={onAgain}><Icon.Again /><span>លេងម្តងទៀត<small lang="en">Play again</small></span></button>
        <a className="action" href={back}><Icon.Shelf /><span>សៀវភៅផ្សេង<small lang="en">Other books</small></span></a>
      </div>
    </div>
  );
}

export function Flashcards({ book, pick, onAgain }) {
  const [queue, setQueue] = useState(pick);
  const [round] = useState(queue.length);
  const [at, setAt] = useState(0);
  const [turned, setTurned] = useState(false);
  const [missed, setMissed] = useState([]);
  const [wordFirst, setWordFirst] = useState(false);
  const busy = useRef(false);
  const card = queue[at];
  const from = card && bookOf.get(card.id);
  usePreload([card, queue[at + 1]]);
  const isLetter = from?.shelf === "letters";

  useEffect(() => {
    loadVoice("app").catch(() => {});
    return hush;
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
    if (!knew) {
      setMissed((ids) => (ids.includes(card.id) ? ids : [...ids, card.id]));
      setQueue((cards) => requeue(cards, at));
    }
    // A missed card may have been put back, so the round ends only when none follow.
    const over = at + 1 >= (knew ? queue : requeue(queue, at)).length;
    if (over) recordDay();
    say("app", over ? DONE : knew ? PRAISE[at % PRAISE.length] : TRY_AGAIN);
    setTurned(false);
    setAt(at + 1);
    setTimeout(() => { busy.current = false; }, 250); // ignore a double tap
  }

  const keys = useRef(null);
  useEffect(() => {
    keys.current = (event) => {
      if (event.key === "Escape") return go(from?.shelf || "words");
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
    return (
      <main className={`table cover-${book ? colorOf(book) : 0}`}>
        {round > 0 && <Finish book={book} round={round} missed={missed.length} onAgain={onAgain} />}
        {round === 0 && <div className="finish"><h1>គ្មានកាតត្រូវរំលឹកទេ</h1><p lang="en">No cards to review now</p><div className="actions"><a className="action action-main" href="#/words"><Icon.Shelf /><span>សៀវភៅ<small lang="en">Books</small></span></a></div></div>}
      </main>
    );
  }

  return (
    <main className={`table cover-${colorOf(from)}`}>
      <header className="bar">
        <a className="round" href={book ? `#/book/${book.id}` : "#/words"} aria-label="ត្រឡប់ទៅសៀវភៅ"><Icon.Back /></a>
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
            <button type="button" className="mark mark-no" onClick={() => mark(false)}><Icon.Again /><span>មិនទាន់ចាំ<small lang="en">Not yet</small></span></button>
            <button type="button" className="mark mark-yes" onClick={() => mark(true)}><Icon.Check /><span>ខ្ញុំចាំ<small lang="en">I knew it</small></span></button>
          </>
        ) : (
          <p>និយាយឮៗ រួចចុចលើកាត<small lang="en">Say it out loud, then tap the card</small></p>
        )}
      </footer>
    </main>
  );
}
