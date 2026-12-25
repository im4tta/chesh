"use client";

import { Back, Star } from "./icons";
import { go } from "@/lib/route";

export function TopBar({ to, label = "Back", children }) {
  return (
    <div className="topbar">
      <button className="round" onClick={() => go(to)} aria-label={`${label} · ត្រឡប់`}><Back /></button>
      {children}
    </div>
  );
}

/** A krama scarf that gets longer with every answer. */
export function KramaProgress({ value, max }) {
  return (
    <div className="krama-track" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label="Progress">
      <div className="krama-fill" style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
    </div>
  );
}

export function Stars({ count, size = 28 }) {
  return (
    <span className="stars" role="img" aria-label={`${count} of 3 stars`}>
      {[1, 2, 3].map((n) => <Star key={n} on={n <= count} size={size} />)}
    </span>
  );
}

const PETALS = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 37 + 5) % 100}%`,
  background: ["#f0568c", "#ffb703", "#2ba84a", "#2f80ed", "#d7263d"][i % 5],
  animationDelay: `${(i % 6) * 90}ms`,
}));
export const Petals = () => <div className="petals" aria-hidden="true">{PETALS.map((style, i) => <i key={i} style={style} />)}</div>;
