"use client";

/** The listening game: hear a word, tap it. */

import { useEffect, useRef, useState } from "react";
import { lookOf } from "@/content/looks.mjs";
import { DONE, PRAISE, spoken, TRY_AGAIN } from "@/content/spoken.mjs";
import { bump, ding, hush, loadVoice, say } from "@/lib/audio";
import { byText, makeQuiz } from "@/lib/quiz.mjs";
import { getSaved, recordAnswer, recordDay } from "@/lib/store";
import { Art, usePreload } from "./art";
import * as Icon from "./icons";
import { Label, Reward } from "./parts";

export function Game({ id, book, onAgain }) {
  const [quiz] = useState(() => makeQuiz(id, getSaved().cards));
  const [at, setAt] = useState(0);
  const [wrong, setWrong] = useState([]);
  const [right, setRight] = useState(false);
  const [score, setScore] = useState(0);
  const step = useRef(0); // guards against a page that has moved on
  const now = quiz[at];
  const back = book ? `#/book/${book.id}` : "#/";
  usePreload((quiz[at + 1]?.choices || []).concat(now?.choices || []));

  useEffect(() => {
    loadVoice("app").catch(() => {});
    return () => { step.current = -1; hush(); };
  }, []);
  useEffect(() => {
    step.current = at;
    if (!now) return;
    const timer = setTimeout(() => say(now.book.id, spoken(now.page)), 350);
    return () => clearTimeout(timer);
  }, [at, now]);

  async function choose(page) {
    if (right || wrong.includes(page.id)) return;
    if (page.id !== now.page.id) {
      bump();
      if (!wrong.length) recordAnswer(now.page.id, false);
      setWrong([...wrong, page.id]);
      if (await say("app", TRY_AGAIN)) if (step.current === at) say(now.book.id, spoken(now.page));
      return;
    }
    setRight(true);
    ding();
    if (!wrong.length) {
      recordAnswer(now.page.id, true);
      setScore(score + 1);
    }
    const last = at + 1 === quiz.length;
    if (last) recordDay();
    const pause = new Promise((resolve) => setTimeout(resolve, 1100));
    await Promise.all([say("app", last ? DONE : PRAISE[at % PRAISE.length]), pause]);
    if (step.current !== at) return;
    setAt(at + 1);
    setWrong([]);
    setRight(false);
  }

  if (!now) {
    const perfect = score === quiz.length;
    const stars = perfect ? 3 : score >= quiz.length / 2 ? 2 : 1;
    return (
      <Reward tone={book ? lookOf(book).tone : "coral"} stars={stars} coins={score}
        title={perfect ? "ពូកែឥតខ្ចោះ!" : "ពូកែណាស់!"} en={perfect ? "Perfect score!" : "Well done!"} text={`ត្រូវ ${score} ក្នុង ${quiz.length}`}>
        <button type="button" className="button button-main" onClick={onAgain}><Label km="លេងម្តងទៀត" en="Play again" /></button>
        <a className="button" href={back}><Label km="ចប់" en="Finish" /></a>
      </Reward>
    );
  }
  const words = byText(now.book);
  return (
    <main className={`stage tone-${lookOf(now.book).tone}`}>
      <header className="bar">
        <a className="round" href={back} aria-label="ឈប់លេង"><Icon.Close /></a>
        <div className="track" role="progressbar" aria-label="សំណួរ" aria-valuemin={0} aria-valuemax={quiz.length} aria-valuenow={at}><span style={{ width: `${(at / quiz.length) * 100}%` }} /></div>
        <span className="pill"><span className="coin" aria-hidden="true">★</span><b>{score}</b></span>
      </header>
      <button type="button" className="ask" onClick={() => say(now.book.id, spoken(now.page))} aria-label="ស្តាប់ម្តងទៀត">
        <span className="ask-icon"><Icon.Speaker /></span>
        {words ? <Label km="ស្តាប់ ហើយជ្រើស" en="Listen and choose" /> : <span className="line">{now.page.km}</span>}
      </button>
      <div key={at} className="choices">
        {now.choices.map((page) => {
          const state = right && page.id === now.page.id ? "choice-right" : wrong.includes(page.id) ? "choice-wrong" : "";
          return (
            <button key={page.id} type="button" className={`choice ${state}`} disabled={wrong.includes(page.id)} onClick={() => choose(page)} aria-label={words ? page.km : page.en}>
              {words ? <span className={now.book.shelf === "letters" ? "glyph" : "line"}>{page.km}</span> : <Art item={page} eager />}
              {state === "choice-right" && <span className="tick"><Icon.Check /></span>}
            </button>
          );
        })}
      </div>
    </main>
  );
}
