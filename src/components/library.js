"use client";

import { useEffect, useRef } from "react";
import { bookById, books } from "@/content/books.mjs";
import { booksIn, groups, lookOf } from "@/content/looks.mjs";
import { isKnown, ROUND } from "@/lib/learning.mjs";
import { greeting } from "@/lib/chatter.mjs";
import { getSaved, markSeen, toggleFavorite, useSaved } from "@/lib/store";
import { chat, loadTalk, quiet } from "@/lib/talk";
import { cardsDue } from "./app";
import { Art, Cast } from "./art";
import * as Icon from "./icons";
import { Coins, Friend, Label, TabBar, useReady } from "./parts";

export const coverOf = (book) => (book.cover.art || book.cover.emoji ? book.cover : book.pages[0]);
export const knownIn = (book, records) => book.pages.filter((page) => isKnown(records, page.id)).length;

/** What to do next: go on with an open book, review, or start a new story. */
function suggestion(saved) {
  const open = books.find((book) => saved.places[book.id] > 0);
  if (open) return { href: `#/book/${open.id}`, km: open.km, en: open.en, button: "អានបន្ត", buttonEn: "Keep reading", talk: "resume", bubble: "បន្តទៀត!", ...lookOf(open) };
  const due = cardsDue(saved.cards).length;
  if (due) return { href: "#/review", km: "តោះរំលឹកពាក្យ", en: `${Math.min(due, ROUND)} cards to review`, button: "លេងកាត", buttonEn: "Flashcards", talk: "review", bubble: "នៅចាំទេ?", cast: "elephant", tone: "grape" };
  const story = booksIn(groups[0]).find((book) => !saved.finished[book.id]) || books[0];
  return { href: `#/book/${story.id}`, km: story.km, en: story.en, button: "អានឥឡូវ", buttonEn: "Read now", talk: "idle", bubble: "មកអានខ្ញុំ!", ...lookOf(story) };
}

function Heading({ km, en, href }) {
  return (
    <div className="heading">
      <h2>{km}<small lang="en">{en}</small></h2>
      {href && <a href={href}>មើលទាំងអស់<span className="hidden"> {km}</span></a>}
    </div>
  );
}

function StoryCard({ book, saved }) {
  const { cast, tone } = lookOf(book);
  return (
    <a className={`story tone-${tone}`} href={`#/book/${book.id}`}>
      <Cast name={cast} />
      {saved.finished[book.id] && <span className="done" role="img" aria-label="អានចប់ហើយ"><Icon.Star /></span>}
      <Label km={book.km} en={book.en} />
    </a>
  );
}

/** A book with its cover stacked on a tinted card. */
function BookCard({ book, saved }) {
  const known = knownIn(book, saved.cards);
  const favorite = saved.favorites.includes(book.id);
  return (
    <div className={`book tone-${lookOf(book).tone}`}>
      <a href={`#/book/${book.id}`}>
        <span className="stack"><span className="cover"><Art item={coverOf(book)} /></span></span>
        <Label km={book.km} en={book.en} />
        {book.shelf === "stories"
          ? saved.finished[book.id] && <span className="done" role="img" aria-label="អានចប់ហើយ"><Icon.Star /></span>
          : <span className="meter" role="img" aria-label={`ចេះ ${known} ក្នុង ${book.pages.length}`}><span style={{ width: `${(known / book.pages.length) * 100}%` }} /></span>}
      </a>
      <button type="button" className={favorite ? "heart heart-on" : "heart"} onClick={() => { toggleFavorite(book.id); if (!favorite) chat("favorite"); }} aria-pressed={favorite} aria-label={`ចូលចិត្ត ${book.km}`}>
        {favorite ? <Icon.HeartFull /> : <Icon.Heart />}
      </button>
    </div>
  );
}

const IDLE = 14000;
let greeted = false; // once each time the app is opened

/** Greet the child, and offer an idea when nothing happens for a while. */
function useCompany(ready, idea) {
  const latest = useRef(idea);
  useEffect(() => { latest.current = idea; });
  useEffect(() => {
    if (!ready) return;
    let here = true;
    let timer;
    let nudges = 0;
    const wait = () => {
      clearTimeout(timer);
      if (nudges < 2) timer = setTimeout(() => { nudges++; chat(nudges === 1 ? latest.current : "idle").then(() => here && wait()); }, IDLE);
    };
    loadTalk("chat");
    if (!greeted) {
      greeted = true;
      const kind = greeting(getSaved());
      markSeen();
      chat(kind);
    }
    wait();
    window.addEventListener("pointerdown", wait);
    window.addEventListener("scroll", wait, { passive: true });
    return () => {
      here = false;
      clearTimeout(timer);
      window.removeEventListener("pointerdown", wait);
      window.removeEventListener("scroll", wait);
      quiet();
    };
  }, [ready]);
}

export function Library() {
  const saved = useSaved();
  const ready = useReady();
  const next = suggestion(saved);
  useCompany(ready, next.talk);
  if (!ready) return <main className="splash"><Cast name="star" /></main>;
  const favorites = saved.favorites.map((id) => bookById[id]).filter(Boolean);
  const grid = (ids) => <div className="grid">{ids.map((id) => <BookCard key={id} book={bookById[id]} saved={saved} />)}</div>;

  return (
    <main className="home">
      <header className="hello">
        <Friend cast={saved.friend} />
        <h1>សួស្តី{saved.name && <em> {saved.name}</em>}!<small>តោះរៀនអ្វីថ្មីថ្ងៃនេះ</small></h1>
        <Coins count={saved.coins} />
      </header>

      <a className={`hero tone-${next.tone}`} href={next.href}>
        <span className="hero-text">
          <Label km={next.km} en={next.en} />
          <span className="button button-main"><Label km={next.button} en={next.buttonEn} /></span>
        </span>
        <span className="bubble" aria-hidden="true">{next.bubble}</span>
        <Cast name={next.cast} />
      </a>

      <nav className="circles" aria-label="ប្រភេទ">
        {groups.map((group) => (
          <a key={group.id} href={`#/shelf/${group.id}`}>
            <span className={`circle tone-${group.tone}`}><Cast name={group.cast} /></span>
            <Label km={group.km} en={group.en} />
          </a>
        ))}
      </nav>

      <Heading km="រឿងនិទាន" en="Stories" href="#/shelf/stories" />
      <div className="row">{booksIn(groups[0]).map((book) => <StoryCard key={book.id} book={book} saved={saved} />)}</div>

      <section className="bento bento-home">
        <a className="tile tile-tall tone-grape" href="#/play/mix"><Label km="ស្តាប់ ហើយរក!" en="Listening game" /><Cast name="elephant" /></a>
        <a className="tile tone-coral" href="#/shelf/letters"><Label km="រៀនអក្សរ" en="Letters" /><span className="letter" aria-hidden="true">ក</span></a>
        <a className="tile tile-black" href="#/me"><Icon.Trophy /><Label km="រង្វាន់" en="Rewards" /></a>
      </section>

      {favorites.length > 0 && <><Heading km="ចូលចិត្ត" en="Favorites" />{grid(favorites.map((book) => book.id))}</>}
      {groups.slice(1).map((group) => (
        <section key={group.id}><Heading km={group.km} en={group.en} />{grid(group.books)}</section>
      ))}
      <TabBar here="home" />
    </main>
  );
}

export function Shelf({ group }) {
  const saved = useSaved();
  return (
    <main className="home">
      <header className={`shelf-top tone-${group.tone}`}>
        <a className="round" href="#/" aria-label="ត្រឡប់"><Icon.Back /></a>
        <h1>{group.km}<small lang="en">{group.en}</small></h1>
        <Cast name={group.cast} />
      </header>
      <div className="grid">{booksIn(group).map((book) => <BookCard key={book.id} book={book} saved={saved} />)}</div>
      <TabBar here="home" />
    </main>
  );
}
