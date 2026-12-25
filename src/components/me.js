"use client";

/** The child's own rewards: best books on a podium, and friends to win. */

import { useEffect } from "react";
import { books } from "@/content/books.mjs";
import { friends, lookOf } from "@/content/looks.mjs";
import { isKnown } from "@/lib/learning.mjs";
import { getSaved, setProfile, toggleNight, useSaved } from "@/lib/store";
import { chat, loadTalk, quiet } from "@/lib/talk";
import { Art, Cast } from "./art";
import * as Icon from "./icons";
import { coverOf, knownIn } from "./library";
import { Avatar, Coins, Friend, TabBar, useReady } from "./parts";

function Step({ rank, entry }) {
  return (
    <div className={`step step-${rank}`}>
      {rank === 1 && <span className="crown" aria-hidden="true">👑</span>}
      {entry ? (
        <a href={`#/book/${entry.book.id}`}>
          <span className={`circle tone-${lookOf(entry.book).tone}`}><Cast name={lookOf(entry.book).cast} /></span>
          <b>{entry.book.km}</b>
          <span className="step-score">{entry.known} / {entry.book.pages.length}</span>
        </a>
      ) : <span className="circle circle-empty" aria-hidden="true">?</span>}
      <span className="block" aria-hidden="true">{rank}</span>
    </div>
  );
}

let admired = false; // the friend talks about the prizes once, not on every visit

export function Me() {
  const saved = useSaved();
  useEffect(() => {
    loadTalk("chat");
    if (!admired && getSaved().coins > 0) {
      admired = true;
      chat("rewards");
    }
    return quiet;
  }, []);
  if (!useReady()) return <main className="splash"><Cast name="star" /></main>;
  const started = books
    .filter((book) => book.shelf !== "stories")
    .map((book) => ({ book, known: knownIn(book, saved.cards) }))
    .filter((entry) => entry.known > 0)
    .sort((a, b) => b.known - a.known || b.known / b.book.pages.length - a.known / a.book.pages.length);
  const words = Object.keys(saved.cards).filter((id) => isKnown(saved.cards, id)).length;
  const stats = [
    [words, "ពាក្យ", "words"],
    [Object.keys(saved.finished).length, "សៀវភៅ", "books read"],
    [saved.streak?.count || 0, "ថ្ងៃជាប់គ្នា", "days in a row"],
  ];

  return (
    <main className="home me">
      <header className="hello">
        <Friend cast={saved.friend} />
        <h1>{saved.name || "ខ្ញុំ"}<small lang="en">My rewards</small></h1>
        <Coins count={saved.coins} />
        <button type="button" className="round" onClick={() => { toggleNight(); chat(saved.night ? "lightsOn" : "lightsOff"); }} aria-label={saved.night ? "ពន្លឺថ្ងៃ" : "ពន្លឺយប់"}>{saved.night ? <Icon.Sun /> : <Icon.Moon />}</button>
      </header>

      <h2 className="podium-title">សៀវភៅដែលខ្ញុំពូកែ<small lang="en">My best books</small></h2>
      <div className="podium">
        <Step rank={2} entry={started[1]} /><Step rank={1} entry={started[0]} /><Step rank={3} entry={started[2]} />
      </div>

      <div className="sheet-up">
        <dl className="stats">
          {stats.map(([count, km, en]) => <div key={en}><dd>{count}</dd><dt>{km}<small lang="en">{en}</small></dt></div>)}
        </dl>
        {started.length === 0 && <a className="button button-main" href="#/play/mix">លេងដើម្បីឡើងវេទិកា<small lang="en">Play to fill the podium</small></a>}
        {started.slice(3, 9).map(({ book, known }) => (
          <a key={book.id} className="ranked" href={`#/book/${book.id}`}>
            <span className="ranked-cover"><Art item={coverOf(book)} /></span>
            <span className="label">{book.km}<small lang="en">{book.en}</small></span>
            <span className="score">{known} / {book.pages.length}</span>
          </a>
        ))}
        <div className="heading"><h2>មិត្តរបស់ខ្ញុំ<small lang="en">My friends: earn coins to meet them all</small></h2></div>
        <div className="friends">
          {friends.map((friend) => {
            const locked = saved.coins < friend.coins;
            return (
              <button key={friend.cast} type="button" aria-disabled={locked} aria-pressed={saved.friend === friend.cast} aria-label={locked ? `${friend.cast}, ${friend.coins} កាក់` : friend.cast} className={locked ? "locked" : ""} onClick={() => { if (!locked) setProfile({ friend: friend.cast }); chat(locked ? "locked" : "meet"); }}>
                <Avatar cast={friend.cast} />
                {locked && <span className="price"><span className="coin" aria-hidden="true">★</span>{friend.coins}</span>}
              </button>
            );
          })}
        </div>
      </div>
      <TabBar here="me" />
    </main>
  );
}
