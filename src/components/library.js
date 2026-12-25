"use client";

import { useSyncExternalStore } from "react";
import { books, shelves } from "@/content/books.mjs";
import { isKnown, ROUND } from "@/lib/learning.mjs";
import { go } from "@/lib/route";
import { toggleNight, useSaved } from "@/lib/store";
import { cardsDue } from "./app";
import { Art } from "./art";
import * as Icon from "./icons";

const COLORS = 6;
export const colorOf = (book) => books.indexOf(book) % COLORS;

function Book({ book, saved }) {
  const known = book.pages.filter((page) => isKnown(saved.cards, page.id)).length;
  return (
    <a className={`book cover-${colorOf(book)}`} href={`#/book/${book.id}`}>
      <span className="book-window"><Art item={book.cover.art || book.cover.emoji ? book.cover : book.pages[0]} eager /></span>
      <span className="book-title">{book.km}</span>
      <span className="book-en" lang="en">{book.en}</span>
      {saved.finished[book.id] && <span className="book-star" role="img" aria-label="អានចប់ហើយ"><Icon.Star /></span>}
      {known > 0 && (
        <span className="book-known" role="img" aria-label={`ចេះ ${known} ក្នុង ${book.pages.length}`}>
          <span style={{ width: `${(known / book.pages.length) * 100}%` }} />
        </span>
      )}
    </a>
  );
}

const subscribeNever = () => () => {};

export function Library({ shelf }) {
  const saved = useSaved();
  const ready = useSyncExternalStore(subscribeNever, () => true, () => false); // no clock on the server
  const due = ready ? cardsDue(saved.cards).length : 0;
  const favorites = books.filter((book) => saved.favorites.includes(book.id));
  const tabs = favorites.length ? [...shelves, { id: "favorites", km: "ចូលចិត្ត", en: "Favorites" }] : shelves;
  const open = tabs.some((tab) => tab.id === shelf) ? shelf : "stories";
  const list = open === "favorites" ? favorites : books.filter((book) => book.shelf === open);

  return (
    <main className="library">
      <header className="masthead">
        <h1>ចេះ<span lang="en">Chesh</span></h1>
        {saved.streak && <p className="streak" title="ថ្ងៃជាប់គ្នា"><b>{saved.streak.count}</b> ថ្ងៃ</p>}
        <button type="button" className="round" onClick={toggleNight} aria-label={saved.night ? "ពន្លឺថ្ងៃ" : "ពន្លឺយប់"}>
          {saved.night ? <Icon.Sun /> : <Icon.Moon />}
        </button>
      </header>
      <nav className="tabs" aria-label="ធ្នើរ">
        {tabs.map((tab) => (
          <a key={tab.id} href={`#/${tab.id}`} aria-current={tab.id === open ? "page" : undefined}>
            {tab.km}<small lang="en">{tab.en}</small>
          </a>
        ))}
      </nav>
      {due > 0 && (
        <button type="button" className="due" onClick={() => go("review")}>
          <Icon.Cards />
          <span>រំលឹកកាត<small lang="en">Cards to review</small></span>
          <b>{Math.min(due, ROUND)}</b>
        </button>
      )}
      <div className={`shelf shelf-${open}`}>
        {list.map((book) => <Book key={book.id} book={book} saved={saved} />)}
      </div>
    </main>
  );
}
