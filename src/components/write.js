"use client";

/** The writing game: hear a number, draw it with a finger. */

import { useEffect, useRef, useState } from "react";
import weights from "@/content/digits.json";
import { lookOf } from "@/content/looks.mjs";
import { spoken } from "@/content/spoken.mjs";
import { bump, ding, loadVoice, say } from "@/lib/audio";
import { ending, reaction } from "@/lib/chatter.mjs";
import { extent, makeReader, passes } from "@/lib/digits.mjs";
import { isKnown } from "@/lib/learning.mjs";
import { digitOf, makeWriting, writingId } from "@/lib/quiz.mjs";
import { getSaved, recordAnswer, recordDay } from "@/lib/store";
import { chat, loadTalk, quiet } from "@/lib/talk";
import * as Icon from "./icons";
import { Label, Reward } from "./parts";

const read = makeReader(weights);
const PAD = 100; // the pad is 100 units wide and high
const SMALL = 12; // anything smaller is a stray touch
const line = (stroke) => stroke.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** The sheet to draw on. A faint `guide` shows what to trace. */
function Pad({ strokes, onChange, guide, state, label }) {
  const pen = useRef(null); // the finger that is drawing: a resting palm is ignored
  const point = (event) => {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    return [((event.clientX - left) / width) * PAD, ((event.clientY - top) / height) * PAD];
  };
  const down = (event) => {
    if (state || pen.current !== null || event.button) return;
    pen.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    const start = point(event);
    onChange((all) => [...all, [start]]);
  };
  const move = (event) => {
    if (pen.current !== event.pointerId) return;
    const next = point(event);
    onChange((all) => {
      const last = all.at(-1);
      if (!last || Math.hypot(next[0] - last.at(-1)[0], next[1] - last.at(-1)[1]) < 0.8) return all;
      return [...all.slice(0, -1), [...last, next]];
    });
  };
  const up = (event) => { if (pen.current === event.pointerId) pen.current = null; };
  return (
    <div className={`pad ${state ? `pad-${state}` : ""}`}>
      <svg viewBox={`0 0 ${PAD} ${PAD}`} role="img" aria-label={label} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {guide && <text x="50" y="82" className="guide">{guide}</text>}
        {strokes.map((stroke, i) => <polyline key={i} points={line(stroke.length > 1 ? stroke : [stroke[0], stroke[0]])} />)}
      </svg>
      {state === "right" && <span className="tick"><Icon.Check /></span>}
    </div>
  );
}

export function Write({ book, onAgain }) {
  const [quiz] = useState(() => makeWriting(book, getSaved().cards));
  // A digit not yet written from memory is traced first.
  const [traced] = useState(() => quiz.map((page) => !isKnown(getSaved().cards, writingId(page))));
  const [at, setAt] = useState(0);
  const [strokes, setStrokes] = useState([]);
  const [state, setState] = useState(null); // "right" or "wrong" while the answer is shown
  const [misses, setMisses] = useState(0);
  const [helped, setHelped] = useState(false);
  const [score, setScore] = useState(0);
  const step = useRef(0); // guards against a page that has moved on
  const run = useRef(0); // right answers in a row
  const idle = useRef(null);
  const now = quiz[at];
  const back = `#/book/${book.id}`;
  const ready = extent(strokes) >= SMALL && !state;

  useEffect(() => {
    loadTalk("play");
    loadVoice(book.id).catch(() => {});
    return () => { step.current = -1; clearTimeout(idle.current); quiet(); };
  }, [book]);
  useEffect(() => {
    step.current = at;
    if (!now) return;
    const ask = async (nudge) => {
      const done = await say(book.id, spoken(now));
      if (step.current !== at || !done || !nudge) return;
      // Nothing drawn for a while: say so kindly, and read the word once more.
      idle.current = setTimeout(async () => { if ((await chat("waiting")) !== false && step.current === at) ask(false); }, 9000);
    };
    const timer = setTimeout(async () => {
      if (at === 0 && (await chat("startWriting")) === false) return;
      if (step.current === at) ask(true);
    }, 350);
    return () => { clearTimeout(timer); clearTimeout(idle.current); };
  }, [at, now, book]);

  const draw = (change) => {
    clearTimeout(idle.current);
    setStrokes(change);
  };
  /** The first miss, or asking for help, settles this one: it is traced again next time. */
  const settle = () => { if (!misses && !helped) recordAnswer(writingId(now), false); };
  const help = () => {
    settle();
    setHelped(true);
    setStrokes([]);
  };
  function next() {
    if (at + 1 === quiz.length) recordDay();
    setAt(at + 1);
    setStrokes([]);
    setState(null);
    setMisses(0);
    setHelped(false);
  }

  async function check() {
    if (!ready) return;
    clearTimeout(idle.current);
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    if (!passes(read(strokes), digitOf(now))) {
      bump();
      settle();
      setState("wrong");
      setMisses(misses + 1);
      run.current = 0;
      chat("wrongWriting");
      await wait(900);
      if (step.current !== at) return;
      setStrokes([]);
      setState(null);
      return;
    }
    setState("right");
    ding();
    const first = !misses && !helped;
    if (first) {
      recordAnswer(writingId(now), true);
      setScore(score + 1);
    }
    run.current = first ? run.current + 1 : 0;
    const kind = reaction({ right: true, misses: first ? 0 : 1, run: run.current });
    await Promise.all([chat(kind === "right" ? "rightWriting" : kind), wait(1100)]);
    if (step.current === at) next();
  }

  if (!now) {
    const perfect = score === quiz.length;
    return (
      <Reward tone={lookOf(book).tone} stars={perfect ? 3 : score >= quiz.length / 2 ? 2 : 1} coins={score} talk={ending(score, quiz.length)}
        title={perfect ? "ពូកែឥតខ្ចោះ!" : "ពូកែណាស់!"} en={perfect ? "Perfect score!" : "Well done!"} text={`ត្រូវ ${score} ក្នុង ${quiz.length}`}>
        <button type="button" className="button button-main" onClick={onAgain}><Label km="សរសេរម្តងទៀត" en="Write again" /></button>
        <a className="button" href={back}><Label km="ចប់" en="Finish" /></a>
      </Reward>
    );
  }
  const guided = traced[at] || helped || misses > 0;
  return (
    <main className={`stage tone-${lookOf(book).tone}`}>
      <header className="bar">
        <a className="round" href={back} aria-label="ឈប់លេង"><Icon.Close /></a>
        <div className="track" role="progressbar" aria-label="សំណួរ" aria-valuemin={0} aria-valuemax={quiz.length} aria-valuenow={at}><span style={{ width: `${(at / quiz.length) * 100}%` }} /></div>
        <span className="pill"><span className="coin" aria-hidden="true">★</span><b>{score}</b></span>
      </header>
      <button type="button" className="ask" onClick={() => say(book.id, spoken(now))} aria-label="ស្តាប់ម្តងទៀត">
        <span className="ask-icon"><Icon.Speaker /></span>
        <span className="line">{now.km}<small lang="en">{now.en}</small></span>
      </button>
      <div className="desk"><Pad key={at} strokes={strokes} onChange={draw} guide={guided && now.digit} state={state} label={`សរសេរលេខ ${now.km}`} /></div>
      <footer className="controls">
        <button type="button" className="big" onClick={() => setStrokes([])} disabled={!strokes.length || Boolean(state)} aria-label="លុបចោល"><Icon.Again /></button>
        <button type="button" className="big big-play" onClick={check} disabled={!ready} aria-label="រួចរាល់"><Icon.Check /></button>
        {misses > 2
          ? <button type="button" className="big" onClick={next} disabled={Boolean(state)} aria-label="លេខបន្ទាប់"><Icon.Next /></button>
          : <button type="button" className="big" onClick={help} disabled={guided || Boolean(state)} aria-label="បង្ហាញលេខ"><Icon.Eye /></button>}
      </footer>
    </main>
  );
}
