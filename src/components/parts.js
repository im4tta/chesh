"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { friends } from "@/content/looks.mjs";
import { fanfare } from "@/lib/audio";
import { useSaved } from "@/lib/store";
import { chat, useLine } from "@/lib/talk";
import { Cast } from "./art";
import * as Icon from "./icons";

const never = () => () => {};
/** False while prerendering: nothing saved can be read yet. */
export const useReady = () => useSyncExternalStore(never, () => true, () => false);

export const friendLook = (cast) => friends.find((friend) => friend.cast === cast) || friends[0];

export function Avatar({ cast, className = "" }) {
  const friend = friendLook(cast);
  return <span className={`avatar tone-${friend.tone} ${className}`}><Cast name={friend.cast} /></span>;
}

/** The child's friend, who says something when tapped. */
export function Friend({ cast }) {
  return <button type="button" className="friend" onClick={() => chat("poke")} aria-label="និយាយជាមួយមិត្ត"><Avatar cast={cast} /></button>;
}

/** What the friend is saying, over any screen. */
export function Bubble() {
  const line = useLine();
  const { friend } = useSaved();
  return (
    <div className="saying" role="status">
      {line && <p key={line.km}><Avatar cast={friend} /><span className="saying-text">{line.km}<small lang="en">{line.en}</small></span></p>}
    </div>
  );
}

export function Coins({ count }) {
  return <span className="pill"><span className="coin" aria-hidden="true">★</span><b>{count}</b><span className="hidden">កាក់</span></span>;
}

/** Khmer first, English small underneath. */
export function Label({ km, en }) {
  return <span className="label">{km}{en && <small lang="en">{en}</small>}</span>;
}

export function TabBar({ here }) {
  const tabs = [
    ["home", "#/", Icon.Home, "ទំព័រដើម", "Home"],
    ["play", "#/play/mix", Icon.Headphones, "លេង", "Play"],
    ["me", "#/me", Icon.Trophy, "រង្វាន់", "Rewards"],
  ];
  return (
    <nav className="tabbar" aria-label="ម៉ឺនុយ">
      {tabs.map(([id, href, Glyph, km, en]) => (
        <a key={id} href={href} aria-current={here === id ? "page" : undefined}><Glyph /><Label km={km} en={en} /></a>
      ))}
    </nav>
  );
}

const CONFETTI = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 37) % 100}%`, animationDelay: `${(i % 7) * 0.13}s`, "--turn": `${(i * 83) % 360}deg`, "--fall": `${2.2 + (i % 5) * 0.35}s`,
}));

/**
 * The prize at the end of a story, a game or a round of cards. The friend says
 * something of `talk`, after `first` (a function that returns a promise).
 */
export function Reward({ cast, tone, title, en, text, coins = 0, stars, talk, first, children }) {
  const { friend, coins: total } = useSaved();
  const newcomer = friends.find((f) => f.coins > total - coins && f.coins <= total);
  const speak = useRef(null);
  useEffect(() => {
    speak.current = async (isHere) => {
      if (first && (await first()) === false) return;
      if (isHere() && talk && (await chat(talk)) === false) return;
      if (isHere() && newcomer) chat("unlocked");
    };
  });
  useEffect(() => {
    let here = true;
    fanfare();
    const timer = setTimeout(() => speak.current(() => here), 700);
    return () => { here = false; clearTimeout(timer); };
  }, []);
  return (
    <main className={`reward tone-${tone}`}>
      <div className="confetti" aria-hidden="true">{CONFETTI.map((style, i) => <i key={i} style={style} />)}</div>
      <div className="reward-sheet">
        <Cast name={cast || friend || "star"} className="reward-cast" />
        {stars !== undefined && (
          <p className="stars" role="img" aria-label={`${stars} ផ្កាយ`}>
            {[1, 2, 3].map((n) => <span key={n} className={n <= stars ? "lit" : ""}><Icon.Star /></span>)}
          </p>
        )}
        <h1>{title}</h1>
        <p lang="en" className="reward-en">{en}</p>
        {text && <p className="reward-text">{text}</p>}
        {coins > 0 && <p className="reward-coins"><span className="coin" aria-hidden="true">★</span><b>+{coins}</b> កាក់</p>}
        {newcomer && <a className="newcomer" href="#/me"><Avatar cast={newcomer.cast} /><Label km="មិត្តថ្មី!" en="A new friend!" /></a>}
        <div className="actions">{children}</div>
      </div>
    </main>
  );
}
