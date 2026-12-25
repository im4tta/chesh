"use client";

import { useEffect, useSyncExternalStore } from "react";
import { friends } from "@/content/looks.mjs";
import { fanfare } from "@/lib/audio";
import { useSaved } from "@/lib/store";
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

/** The prize at the end of a story, a game or a round of cards. */
export function Reward({ cast, tone, title, en, text, coins, stars, children }) {
  const { friend } = useSaved();
  useEffect(() => { fanfare(); }, []);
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
        <div className="actions">{children}</div>
      </div>
    </main>
  );
}
