"use client";

/**
 * A picture book. On a phone each page is a sheet with the picture above the
 * words; on a wide screen it lies open, picture on the left, words on the right,
 * and the leaf between them turns.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { books } from "@/content/books.mjs";
import { spoken, DONE } from "@/content/spoken.mjs";
import { hush, loadVoice, rustle, say, wordMarks } from "@/lib/audio";
import { go } from "@/lib/route";
import { finishBook, getSaved, savePlace, toggleFavorite, useSaved } from "@/lib/store";
import { Art, usePreload } from "./art";
import * as Icon from "./icons";
import { colorOf } from "./library";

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

function Words({ book, index, word, actions }) {
  const page = book.pages[index - 1];
  if (index === 0) {
    return (
      <div className="words words-cover">
        <h1>{book.km}</h1>
        <p lang="en">{book.en}</p>
        {actions}
      </div>
    );
  }
  if (!page) {
    return (
      <div className="words words-end">
        <h2>{book.end?.km || "ចប់"}</h2>
        <p lang="en">{book.end?.en || "The end"}</p>
        {actions}
      </div>
    );
  }
  return (
    <div className={`words words-${book.shelf}`}>
      {page.digit && <p className="glyph">{page.digit}</p>}
      <p className={book.shelf === "letters" ? "glyph" : "line"}><Sentence book={book} text={page.km} word={word} /></p>
      {page.word && <p className="example">{page.word}</p>}
      {page.en && <p lang="en">{page.en}</p>}
    </div>
  );
}

function Picture({ book, index }) {
  const first = book.cover.art || book.cover.emoji ? book.cover : book.pages[0];
  const item = index === 0 ? first : book.pages[index - 1] || book.end || { emoji: "🌟" };
  return <div className="picture"><Art item={item} eager /></div>;
}

export function Reader({ book }) {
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
    hush();
  }, []);

  useEffect(() => {
    loadVoice(book.id).catch(() => {});
    say(book.id, book.km);
    return stop;
  }, [book, stop]);

  const linesOn = (index) => {
    if (index === 0) return [book.km];
    const page = book.pages[index - 1];
    if (page) return [spoken(page), page.word].filter(Boolean);
    return [book.end?.km];
  };

  /** Read a page aloud; in "auto" go on to the next one. */
  async function read(index, as) {
    stop();
    const id = reading.current;
    setWord(-1);
    let heard = true;
    for (const line of linesOn(index)) {
      heard = line ? await say(book.id, line, setWord) : await say("app", DONE);
      if (reading.current !== id) return;
      if (!heard) break;
    }
    setWord(-1);
    if (as !== "auto") return;
    if (!heard || index >= last) return setMode("voice"); // no sound here: leave the pages to the child
    await new Promise((resolve) => setTimeout(resolve, 900));
    if (reading.current === id) open(index + 1, index, as);
  }

  function open(to, from = at, as = mode) {
    if (to < 0 || to > last || to === from) return;
    setTurn({ from, to, key: `${from}-${to}` });
    setAt(to);
    setMode(as);
    rustle();
    if (to === last) finishBook(book.id);
    else savePlace(book.id, to);
    if (as === "quiet" && to !== last) {
      stop();
      setWord(-1);
    } else read(to, as);
  }

  const begin = (as) => open(Math.max(1, getSaved().places[book.id] || 0), 0, as);
  const toggleAuto = () => {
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
      else if (event.key === "Escape") go(book.shelf);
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
  const siblings = books.filter((other) => other.shelf === book.shelf);
  const following = siblings[(siblings.indexOf(book) + 1) % siblings.length];

  const coverActions = (
    <div className="actions">
      <button type="button" className="action action-main" onClick={() => begin("auto")}>
        <Icon.Play /><span>អានឱ្យខ្ញុំស្តាប់<small lang="en">Read to me{place > 0 && ` · page ${place}`}</small></span>
      </button>
      {isStory ? (
        <button type="button" className="action" onClick={() => begin("quiet")}>
          <Icon.Eye /><span>ខ្ញុំអានខ្លួនឯង<small lang="en">I’ll read it</small></span>
        </button>
      ) : (
        <a className="action" href={`#/cards/${book.id}`}>
          <Icon.Cards /><span>លេងកាត<small lang="en">Flashcards</small></span>
        </a>
      )}
    </div>
  );
  const endActions = (
    <div className="actions">
      {isStory ? (
        <a className="action action-main" href={`#/book/${following.id}`}>
          <Icon.Next /><span>{following.km}<small lang="en">Next: {following.en}</small></span>
        </a>
      ) : (
        <a className="action action-main" href={`#/cards/${book.id}`}>
          <Icon.Cards /><span>លេងកាត<small lang="en">Flashcards</small></span>
        </a>
      )}
      <button type="button" className="action" onClick={() => open(0, at, "voice")}>
        <Icon.Again /><span>អានម្តងទៀត<small lang="en">Read again</small></span>
      </button>
    </div>
  );
  const words = (index, live) => (
    <Words book={book} index={index} word={live ? word : -1} actions={index === 0 ? coverActions : endActions} />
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
    <main className={`reader cover-${colorOf(book)}`}>
      <header className="bar">
        <a className="round" href={`#/${book.shelf}`} aria-label="ត្រឡប់ទៅធ្នើរសៀវភៅ"><Icon.Shelf /></a>
        <div className="track" role="progressbar" aria-label="ទំព័រ" aria-valuemin={0} aria-valuemax={book.pages.length} aria-valuenow={Math.min(at, book.pages.length)}>
          <span style={{ width: `${(Math.min(at, book.pages.length) / book.pages.length) * 100}%` }} />
        </div>
        <button type="button" className={favorite ? "round round-on" : "round"} onClick={() => toggleFavorite(book.id)} aria-pressed={favorite} aria-label="ចូលចិត្ត">
          {favorite ? <Icon.HeartFull /> : <Icon.Heart />}
        </button>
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
        <button type="button" className="big" onClick={() => open(at - 1)} disabled={at === 0} aria-label="ទំព័រមុន"><Icon.Back /></button>
        {at > 0 && at < last && (
          <button type="button" className="big big-play" onClick={toggleAuto} aria-label={mode === "auto" ? "ឈប់អាន" : "អានឱ្យខ្ញុំស្តាប់"}>
            {mode === "auto" ? <Icon.Pause /> : <Icon.Play />}
          </button>
        )}
        <button type="button" className="big" onClick={() => open(at + 1)} disabled={at === last} aria-label="ទំព័របន្ទាប់"><Icon.Next /></button>
      </footer>
    </main>
  );
}
