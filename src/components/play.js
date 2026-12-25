"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { imageOf } from "@/lib/decks";
import { play, stopAudio } from "@/lib/audio";
import { choiceCount, makeChoices, starsFor } from "@/lib/quiz.mjs";
import { masteryStore } from "@/lib/mastery-store";
import { KramaProgress, Petals, TopBar } from "./bits";
import { Speaker } from "./icons";
import { Mascot } from "./mascot";
import { Finish } from "./finish";

const ROUND = 8;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function makeQuestion(deck, card, retry = false) {
  const box = masteryStore.getCardRecord(deck.id, card.id)?.box ?? 0;
  return {
    card,
    retry,
    choices: makeChoices(card, deck.cards, choiceCount(box)),
    // Once a word is familiar, the child reads it instead of hearing it.
    reading: deck.hasPictures && box >= 2 && !retry,
  };
}

const makeRound = (deck) => masteryStore.buildStudyQueue(deck.id, deck.cards, ROUND).map((card) => makeQuestion(deck, card));

export function PlayGame({ deck }) {
  const [round, setRound] = useState(() => makeRound(deck));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState([]);
  const [solved, setSolved] = useState(false);
  const [firstTry, setFirstTry] = useState(0);
  const alive = useRef(true);
  const question = round[index];

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; stopAudio(); };
  }, []);

  useEffect(() => {
    if (!question || question.reading) return;
    let current = true;
    (async () => {
      if (index === 0) await play("ui", "find"); // "Listen, then choose!"
      if (current) play(deck.id, question.card.id);
    })();
    return () => { current = false; };
  }, [deck.id, index, question]);

  const choose = useCallback(async (choice) => {
    if (solved || wrong.includes(choice.id)) return;
    const { card, retry } = question;
    if (choice.id !== card.id) {
      if (!wrong.length && !retry) {
        masteryStore.recordAnswer(deck.id, card.id, false);
        setRound((r) => [...r, makeQuestion(deck, card, true)]); // one more chance at the end
      }
      setWrong((w) => [...w, choice.id]);
      // Say what was tapped, then ask again: a miss teaches two words.
      if ((await play(deck.id, choice.id)) && alive.current) play(deck.id, card.id);
      return;
    }
    setSolved(true);
    if (!wrong.length && !retry) {
      masteryStore.recordAnswer(deck.id, card.id, true);
      setFirstTry((n) => n + 1);
    }
    const cheer = async () => {
      if (await play(deck.id, card.id)) await play("ui", `yes${1 + (index % 3)}`);
    };
    await Promise.all([cheer(), wait(1300)]);
    if (!alive.current) return;
    if (index + 1 >= round.length) masteryStore.recordSessionComplete();
    setWrong([]);
    setSolved(false);
    setIndex(index + 1);
  }, [deck, index, question, round.length, solved, wrong]);

  useEffect(() => {
    const onKey = (e) => {
      const choice = question?.choices[Number(e.key) - 1];
      if (choice) choose(choice);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, question]);

  if (!question) {
    const again = () => { setRound(makeRound(deck)); setIndex(0); setFirstTry(0); };
    return <Finish deck={deck} stars={starsFor(firstTry, Math.min(ROUND, deck.cards.length))} onAgain={again} next={deck.canWrite ? "write" : null} />;
  }

  return (
    <div className={`screen stage land-${deck.isScript ? "letters" : "words"}`}>
      <TopBar to={`deck/${deck.id}`}><KramaProgress value={index} max={round.length} /></TopBar>
      <main className="game">
        <div className="ask">
          <Mascot mood={solved ? "happy" : "hello"} size={104} />
          {question.reading ? (
            <div className="bubble"><span className="ask-word khmer">{question.card.khmer}</span></div>
          ) : (
            <button className="bubble" onClick={() => play(deck.id, question.card.id)} aria-label="Hear it again · ស្តាប់ម្តងទៀត"><Speaker size={52} /></button>
          )}
        </div>
        <div className={`choices choices-${question.choices.length}`} key={index}>
          {question.choices.map((choice) => {
            const state = solved && choice.id === question.card.id ? "right" : wrong.includes(choice.id) ? "wrong" : "";
            return (
              <button key={choice.id} className={`choice ${state}`} onClick={() => choose(choice)} aria-disabled={state === "wrong"}
                aria-label={choice.khmer}>
                {deck.hasPictures ? (
                  <>
                    <img src={imageOf(choice.id)} alt="" width="480" height="480" />
                    {(!question.reading || state) && <span className="khmer">{choice.khmer}</span>}
                  </>
                ) : (
                  <b className={deck.isScript ? "glyph" : "khmer long"}>{choice.khmer}</b>
                )}
              </button>
            );
          })}
        </div>
        {solved && <Petals />}
      </main>
    </div>
  );
}
