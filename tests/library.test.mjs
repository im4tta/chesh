import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { books } from "../src/content/books.mjs";
import { friends, groups, lookOf } from "../src/content/looks.mjs";
import { spokenTexts } from "../src/content/spoken.mjs";
import { answer, isDue, nextStreak, pickRound, requeue, ROUND } from "../src/lib/learning.mjs";
import { byText, makeQuiz, QUESTIONS } from "../src/lib/quiz.mjs";

const root = new URL("..", import.meta.url);
const clips = JSON.parse(readFileSync(new URL("src/content/audio.json", root)));
const DAY = 86400000;

test("ids are unique", () => {
  const ids = [...books.map((b) => b.id), ...books.flatMap((b) => b.pages.map((p) => p.id))];
  assert.equal(new Set(ids).size, ids.length);
});

test("every picture exists and none is left over", () => {
  const used = new Set(books.flatMap((b) => [b.cover, b.end, ...b.pages]).map((p) => p?.art).filter(Boolean));
  const files = new Set(readdirSync(new URL("public/art", root)).map((f) => f.replace(".webp", "")));
  assert.deepEqual([...used].sort(), [...files].sort());
});

test("every page has something to look at", () => {
  for (const book of books) for (const page of book.pages) {
    assert.ok(page.km, page.id);
    if (book.shelf !== "letters") assert.ok(page.art || page.emoji || page.digit, page.id);
  }
});

test("every text has a recording", () => {
  for (const [book, texts] of Object.entries(spokenTexts())) {
    if (!texts.length) continue;
    assert.ok(existsSync(new URL(`public/audio/${book}.mp3`, root)), book);
    for (const text of texts) assert.ok(clips[book]?.[text]?.[1] > 0.15, `${book}: ${text}`);
  }
});

test("word timing covers each story sentence, in order", () => {
  for (const book of books.filter((b) => b.shelf === "stories")) for (const page of book.pages) {
    const [, duration, marks] = clips[book.id][page.km];
    assert.equal(marks.at(-1)[0], page.km.length, page.km);
    marks.forEach(([end, at], i) => {
      assert.ok(at < duration, page.km);
      if (i) assert.ok(end > marks[i - 1][0] && at >= marks[i - 1][1], page.km);
    });
  }
});

test("known cards move into the future, missed ones start over", () => {
  let records = {};
  const gaps = [1, 2, 4, 9, 18, 18];
  for (const days of gaps) {
    records = answer(records, "a", true, 0);
    assert.equal(records.a.due, days * DAY);
  }
  records = answer(records, "a", false, 5);
  assert.deepEqual(records.a, { box: 0, due: 5 });
  assert.ok(isDue(records, "a", 5));
});

test("a round takes due cards, then new ones, then the rest", () => {
  const cards = Array.from({ length: 14 }, (_, i) => ({ id: `c${i}` }));
  const records = { c13: { box: 1, due: 1 }, c0: { box: 1, due: 99 } };
  const ids = pickRound(records, cards, 50).map((c) => c.id);
  assert.equal(ids.length, ROUND);
  assert.ok(ids.includes("c13") && !ids.includes("c0"));
  assert.equal(pickRound({}, []).length, 0);
});

test("a missed card returns later, at most twice", () => {
  const cards = "abcdefgh".split("").map((id) => ({ id }));
  let queue = requeue(cards, 0);
  assert.equal(queue[5].id, "a");
  queue = requeue(queue, 5);
  assert.equal(queue.filter((c) => c.id === "a").length, 3);
  assert.equal(requeue(queue, queue.length - 1), queue);
});

test("the streak counts days in a row", () => {
  const one = nextStreak(null, new Date(2026, 0, 31));
  assert.equal(nextStreak(one, new Date(2026, 0, 31)).count, 1);
  assert.equal(nextStreak(one, new Date(2026, 1, 1)).count, 2);
  assert.equal(nextStreak(one, new Date(2026, 1, 2)).count, 1);
});

test("every book sits in one category and has a character", () => {
  const placed = groups.flatMap((group) => group.books);
  assert.deepEqual([...placed].sort(), books.map((b) => b.id).sort());
  const cast = [...groups, ...friends, ...books.map(lookOf)].map((look) => look.cast);
  for (const name of cast) assert.ok(existsSync(new URL(`public/cast/${name}.webp`, root)), name);
});

test("a quiz asks for one of four different answers", () => {
  for (const id of [undefined, "mix", ...books.filter((b) => b.shelf !== "stories").map((b) => b.id)]) {
    const quiz = makeQuiz(id);
    assert.ok(quiz.length > 0 && quiz.length <= QUESTIONS, id);
    for (const { book, page, choices } of quiz) {
      assert.equal(choices.length, 4);
      assert.ok(choices.includes(page));
      assert.equal(new Set(choices.map((c) => c.km)).size, 4);
      if (!byText(book)) assert.equal(new Set(choices.map((c) => c.art || c.emoji + (c.count || "") || c.digit)).size, 4, book.id);
    }
  }
});
