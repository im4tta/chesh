"use client";

import { useEffect, useRef, useState } from "react";
import { play, stopAudio } from "@/lib/audio";
import { KramaProgress, Petals, TopBar } from "./bits";
import { Again, Back, Next, Speaker } from "./icons";
import { Finish } from "./finish";

const SIZE = 480; // drawing units; the canvas is scaled to fit the screen
const BRUSH = 44;

/** Draw the letter as big as fits, centred on its real ink. */
function drawGlyph(ctx, text, family) {
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `400 200px ${family}`;
  const m = ctx.measureText(text);
  const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const px = 200 * Math.min((SIZE * 0.72) / width, (SIZE * 0.72) / height);
  const k = px / 200;
  ctx.font = `400 ${px}px ${family}`;
  ctx.fillText(text, (SIZE - width * k) / 2 + m.actualBoundingBoxLeft * k, (SIZE - height * k) / 2 + m.actualBoundingBoxAscent * k);
}

const inkOf = (canvas) => canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, SIZE, SIZE).data;

export function Write({ deck }) {
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const ghost = useRef(null);
  const ink = useRef(null);
  const last = useRef(null);
  const card = deck.cards[index];
  // The numbers deck teaches the digit; script decks teach the letter itself.
  const text = card ? card.secondary || card.khmer : "";

  const clear = () => {
    ink.current?.getContext("2d").clearRect(0, 0, SIZE, SIZE);
    setDone(false);
  };
  const show = (i) => { clear(); setIndex(i); };

  useEffect(() => {
    if (!card) return;
    let cancelled = false;
    (async () => {
      if (index === 0) await play("ui", "write"); // "Let's trace the letter!"
      if (!cancelled) play(deck.id, card.id);
    })();
    const canvas = ghost.current;
    const family = getComputedStyle(canvas).fontFamily;
    document.fonts.load(`400 200px ${family}`, text).catch(() => {}).then(() => {
      if (cancelled) return;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.fillStyle = "#c9d8e8";
      drawGlyph(ctx, text, family);
    });
    return () => { cancelled = true; stopAudio(); };
  }, [card, deck.id, index, text]);

  const point = (e) => {
    const box = ink.current.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * SIZE, ((e.clientY - box.top) / box.height) * SIZE];
  };
  const stroke = (e) => {
    if (!last.current) return;
    const ctx = ink.current.getContext("2d");
    const to = point(e);
    ctx.strokeStyle = "#d7263d";
    ctx.lineWidth = BRUSH;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(...last.current);
    ctx.lineTo(...to);
    ctx.stroke();
    last.current = to;
  };
  const lift = () => {
    if (!last.current) return;
    last.current = null;
    if (done) return;
    const target = inkOf(ghost.current);
    const drawn = inkOf(ink.current);
    let letter = 0, covered = 0, painted = 0;
    for (let i = 3; i < target.length; i += 16) {
      const isLetter = target[i] > 100, isInk = drawn[i] > 100;
      if (isLetter) letter++;
      if (isInk) painted++;
      if (isLetter && isInk) covered++;
    }
    // Most of the letter traced, and not by colouring in the whole page.
    if (letter && covered / letter > 0.8 && painted < letter * 3.2) {
      setDone(true);
      play("ui", `yes${1 + (index % 3)}`);
    }
  };

  if (!card) return <Finish deck={deck} stars={3} onAgain={() => setIndex(0)} next="play" />;

  return (
    <div className="screen stage land-letters">
      <TopBar to={`deck/${deck.id}`}><KramaProgress value={index + 1} max={deck.cards.length} /></TopBar>
      <main className="centre">
        <div className={`slate ${done ? "slate-done" : ""}`}>
          <canvas ref={ghost} width={SIZE} height={SIZE} className="glyph" aria-hidden="true" />
          <canvas ref={ink} width={SIZE} height={SIZE} role="img" aria-label={`Trace ${text} with your finger`}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = point(e); stroke(e); }}
            onPointerMove={stroke} onPointerUp={lift} onPointerCancel={lift} />
          {done && <Petals />}
        </div>
      </main>
      <div className="controls">
        <button className="round" onClick={() => show(index - 1)} disabled={index === 0} aria-label="Previous"><Back /></button>
        <button className="round" onClick={clear} aria-label="Start again · លុប"><Again /></button>
        <button className="round" onClick={() => play(deck.id, card.id)} aria-label="Listen · ស្តាប់"><Speaker /></button>
        <button className={`round ${done ? "pulse" : ""}`} onClick={() => show(index + 1)} aria-label="Next"><Next /></button>
      </div>
    </div>
  );
}
