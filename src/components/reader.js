"use client";

/**
 * A picture book. On a phone each page is a sheet with the picture above the
 * words; on a wide screen it lies open, picture on the left, words on the right,
 * and the leaf between them turns.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { spoken } from "@/content/spoken.mjs";
import { loadVoice, rustle, say, wordMarks } from "@/lib/audio";
import { opening } from "@/lib/chatter.mjs";
import { canWrite } from "@/lib/quiz.mjs";
import { go } from "@/lib/route";
import { BOOK_COINS, finishBook, getSaved, savePlace, toggleFavorite, useSaved } from "@/lib/store";
import { chat, loadTalk, quiet } from "@/lib/talk";
import { Art, Cast, usePreload } from "./art";
import * as Icon from "./icons";
import { booksIn, groupById, lookOf } from "@/content/looks.mjs";
import { knownIn } from "./library";
import { Label, Reward } from "./parts";

const WIDE = "(min-width: 760px) and (min-aspect-ratio: 1/1)";
const subscribeWide = (onChange) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const useWide = () => useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);

/** Story text whose words light up as they are read. */
function Sentence({ book, text, word }) {
  const marks = wordMarks(book.id, text);
  if (!marks) return text;
  return marks.map(([end], i) => (
    <span key={i} className={i === word ? "word word-now" : "word"}>{text.slice(i ? marks[i - 1][0] : 0, end)}</span>
  ));
}

function Words({ book, index, word }) {
  const page = book.pages[index - 1];
  return (
    <div className={`words words-${book.shelf}`}>
      {page.digit && <p className="glyph">{page.digit}</p>}
      <p className={book.shelf === "letters" ? "glyph" : "line"}><Sentence book={book} text={page.km} word={word} /></p>
      {page.word && <p className="example">{page.word}</p>}
      {page.en && <p lang="en">{page.en}</p>}
    </div>
  );
}

const Picture = ({ book, index }) => <div className="picture"><Art item={book.pages[index - 1]} eager /></div>;

export function Reader({ book }) {
  const look = lookOf(book);
  const wide = useWide();
  const saved = useSaved();
  const last = book.pages.length + 1;
  const [at, setAt] = useState(0);
  const [turn, setTurn] = useState(null); // { from, to, key } while a leaf is moving
  const [mode, setMode] = useState("voice"); // "auto" turns pages by itself, "quiet" lets the child read
  const [word, setWord] = useState(-1);
  usePreload([book.pages[at], book.pages[at + 1], book.end]); // pages[at] is the one after this
  const reading = useRef(0); // changes whenever the current reading is out of date

  const stop = useCallback(() => {
    reading.current++;
    quiet();
  }, []);

  useEffect(() => {
    loadVoice(book.id).catch(() => {});
    loadTalk("chat");
    // Title first, then a word from the friend, unless the child is already off.
    say(book.id, book.km).then((heard) => heard && chat(opening(book)));
    return stop;
  }, [book, stop]);

  const linesOn = (index) => {
    if (index === 0) return [book.km];
    const page = book.pages[index - 1];
    return [spoken(page), page.word].filter(Boolean);
  };

  /** Read a page aloud; in "auto" go on to the next one. */
  async function read(index, as) {
    stop();
    const id = reading.current;
    setWord(-1);
    let heard = true;
    for (const line of linesOn(index)) {
      heard = await say(book.id, line, setWord);
      if (reading.current !== id) return;
      if (!heard) break;
    }
    setWord(-1);
    if (as !== "auto") return;
    if (!heard) return setMode("voice"); // no sound here: leave the pages to the child
    await new Promise((resolve) => setTimeout(resolve, 900));
    if (reading.current === id) open(index + 1, index, as);
  }

  function open(to, from = at, as = mode) {
    if (to < 0 || to > last || to === from) return;
    // The cover and the prize are screens of their own; only pages turn.
    setTurn([from, to].some((n) => n === 0 || n === last) ? null : { from, to, key: `${from}-${to}` });
    setAt(to);
    setMode(as);
    rustle();
    if (to === last) finishBook(book.id);
    else savePlace(book.id, to);
    if (as === "quiet" || to === last) { // the prize does its own talking
      stop();
      setWord(-1);
      if (to === last) setMode("voice");
    } else read(to, as);
  }

  const begin = (as) => open(Math.max(1, getSaved().places[book.id] || 0), 0, as);
  const toggleAuto = () => {
    if (at === last) return;
    if (mode === "auto") {
      stop();
      setWord(-1);
      setMode("voice");
    } else {
      setMode("auto");
      read(at, "auto");
    }
  };

  const keys = useRef(null);
  useEffect(() => {
    keys.current = (event) => {
      if (event.key === "ArrowRight") open(at + 1);
      else if (event.key === "ArrowLeft") open(at - 1);
      else if (event.key === "Escape") go(`shelf/${look.group}`);
      else if (event.key === " " && event.target === document.body) {
        event.preventDefault();
        if (at === 0) begin("auto");
        else toggleAuto();
      }
    };
  });
  useEffect(() => {
    const onKey = (event) => keys.current(event);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const swipe = useRef(null);
  const onPointerDown = (event) => { swipe.current = { x: event.clientX, y: event.clientY }; };
  const onPointerUp = (event) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start || event.target.closest("button, a")) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) open(dx < 0 ? at + 1 : at - 1);
    else if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && at > 0) read(at, mode);
  };

  const isStory = book.shelf === "stories";
  const favorite = saved.favorites.includes(book.id);
  const place = saved.places[book.id] || 0;
  const heart = (
    <button type="button" className={favorite ? "round round-on" : "round"} onClick={() => { toggleFavorite(book.id); if (!favorite && at === 0) chat("favorite"); }} aria-pressed={favorite} aria-label="ចូលចិត្ត">
      {favorite ? <Icon.HeartFull /> : <Icon.Heart />}
    </button>
  );
  const shelf = <a className="round" href={at === 0 ? "#/" : `#/book/${book.id}`} onClick={at === 0 ? undefined : (event) => { event.preventDefault(); open(0, at, "voice"); }} aria-label="ត្រឡប់"><Icon.Back /></a>;

  if (at === 0) {
    const known = knownIn(book, saved.cards);
    return (
      <main className={`cover-page tone-${look.tone}`}>
        <header className="bar">{shelf}<span className="spacer" />{heart}</header>
        <button type="button" className="cover-cast" onClick={() => read(0, "voice")} aria-label={`ស្តាប់ ${book.km}`}><Cast name={look.cast} /></button>
        <div className="cover-sheet">
          <h1>{book.km}</h1>
          <p lang="en">{book.en}</p>
          <p className="facts"><span>{book.pages.length} ទំព័រ</span>{isStory ? saved.finished[book.id] && <span>អានចប់ហើយ ★</span> : <span>ចេះ {known} / {book.pages.length}</span>}</p>
          <div className="actions">
            <button type="button" className="button button-main" onClick={() => begin("auto")}><Icon.Play /><Label km={place ? "អានបន្ត" : "អានឱ្យខ្ញុំស្តាប់"} en={place ? `Read to me from page ${place}` : "Read to me"} /></button>
            {isStory ? (
              <button type="button" className="button" onClick={() => begin("quiet")}><Icon.Eye /><Label km="ខ្ញុំអានខ្លួនឯង" en="I’ll read it" /></button>
            ) : (
              <>
                <a className="button" href={`#/play/${book.id}`}><Icon.Headphones /><Label km="ស្តាប់ ហើយរក" en="Listening game" /></a>
                <a className="button" href={`#/cards/${book.id}`}><Icon.Cards /><Label km="លេងកាត" en="Flashcards" /></a>
                {canWrite(book) && <a className="button" href={`#/write/${book.id}`}><Icon.Pencil /><Label km="សរសេរ" en="Writing" /></a>}
              </>
            )}
          </div>
        </div>
      </main>
    );
  }
  if (at === last) {
    const siblings = booksIn(groupById[look.group]);
    const following = siblings[(siblings.indexOf(book) + 1) % siblings.length];
    return (
      <Reward cast={look.cast} tone={look.tone} title={book.end?.km || "អានចប់ហើយ!"} en={book.end?.en || "You finished the book!"} coins={BOOK_COINS}
        talk={isStory ? "finished" : "finishedWords"} first={book.end && (() => say(book.id, book.end.km))}>
        {isStory
          ? <a className="button button-main" href={`#/book/${following.id}`}><Label km={`បន្ទាប់៖ ${following.km}`} en={`Next: ${following.en}`} /></a>
          : <a className="button button-main" href={`#/play/${book.id}`}><Label km="ស្តាប់ ហើយរក" en="Listening game" /></a>}
        <button type="button" className="button" onClick={() => open(0, at, "voice")}><Label km="អានម្តងទៀត" en="Read again" /></button>
        <a className="button button-plain" href="#/"><Label km="ទំព័រដើម" en="Home" /></a>
      </Reward>
    );
  }

  const words = (index, live) => (
    <Words book={book} index={index} word={live ? word : -1} />
  );
  const picture = (index) => <Picture book={book} index={index} />;
  const sheet = (index, live) => <>{picture(index)}{words(index, live)}</>;

  const forward = turn && turn.to > turn.from;
  // What lies still, and what is printed on the two sides of the moving leaf.
  const left = turn && forward ? turn.from : at;
  const right = turn && !forward ? turn.from : at;
  const leafFront = forward ? turn?.from : turn?.to;
  const leafBack = forward ? turn?.to : turn?.from;

  return (
    <main className={`stage reader tone-${look.tone}`}>
      <header className="bar">
        {shelf}
        <div className="track" role="progressbar" aria-label="ទំព័រ" aria-valuemin={0} aria-valuemax={book.pages.length} aria-valuenow={Math.min(at, book.pages.length)}>
          <span style={{ width: `${(Math.min(at, book.pages.length) / book.pages.length) * 100}%` }} />
        </div>
        {heart}
      </header>

      <div className={wide ? "volume volume-wide" : "volume"} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { swipe.current = null; }}>
        {wide ? (
          <>
            <div className="half half-left">{picture(left)}</div>
            <div className="half half-right">{words(right, right === at)}</div>
          </>
        ) : (
          <div className="sheet">{sheet(forward || !turn ? at : turn.from, !turn || forward)}</div>
        )}
        {turn && (
          <div key={turn.key} className={`leaf ${forward ? "leaf-forward" : "leaf-back"}`} onAnimationEnd={() => setTurn(null)} aria-hidden="true" inert>
            <div className="face face-front">{wide ? words(leafFront) : sheet(leafFront)}</div>
            <div className="face face-back">{wide && picture(leafBack)}</div>
          </div>
        )}
      </div>

      <footer className="controls">
        <button type="button" className="big" onClick={() => open(at - 1)} aria-label="ទំព័រមុន"><Icon.Back /></button>
        <button type="button" className="big big-play" onClick={toggleAuto} aria-label={mode === "auto" ? "ឈប់អាន" : "អានឱ្យខ្ញុំស្តាប់"}>
          {mode === "auto" ? <Icon.Pause /> : <Icon.Play />}
        </button>
        <button type="button" className="big" onClick={() => open(at + 1)} aria-label="ទំព័របន្ទាប់"><Icon.Next /></button>
      </footer>
    </main>
  );
}
