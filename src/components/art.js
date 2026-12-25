"use client";

import { useEffect } from "react";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** A page's picture: an illustration, counted emoji, one emoji, or its letter. */
export function Art({ item, eager = false }) {
  if (item.art) {
    return <img className="art" src={`${base}/art/${item.art}.webp`} alt="" draggable="false" loading={eager ? "eager" : "lazy"} decoding="async" />;
  }
  if (item.count) {
    return <span className="art art-many" aria-hidden="true">{Array.from({ length: item.count }, (_, i) => <span key={i}>{item.emoji}</span>)}</span>;
  }
  if (item.emoji) return <span className="art art-emoji" aria-hidden="true"><span>{item.emoji}</span></span>;
  // Subscripts show the full letter whose small form is on the page.
  const letter = item.digit || (/\u17d2/.test(item.km) ? item.km[0] : item.km);
  return <span className="art art-letter" aria-hidden="true"><span>{letter}</span></span>;
}

/** Fetch upcoming pictures early, so they are there when the page turns. */
export function usePreload(items) {
  const names = items.map((item) => item?.art).filter(Boolean).join(" ");
  useEffect(() => {
    for (const name of names.split(" ").filter(Boolean)) {
      const image = new Image();
      image.src = `${base}/art/${name}.webp`;
      image.decode?.().catch(() => {});
    }
  }, [names]);
}

/** A character without a background, to stand in front of things. */
export function Cast({ name, className = "" }) {
  return <img className={`cast ${className}`} src={`${base}/cast/${name}.webp`} alt="" draggable="false" />;
}
