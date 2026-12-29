import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { books } from "../src/content/books.mjs";
import { friends, groups, lookOf } from "../src/content/looks.mjs";
import { spokenTexts } from "../src/content/spoken.mjs";
import { answer, isDue, nextStreak, pickRound, requeue, ROUND } from "../src/lib/learning.mjs";
import { ending, greeting, opening, pickLine, reaction, remember, speaksUp } from "../src/lib/chatter.mjs";
import { stretch } from "../src/lib/stretch.mjs";
import { talk } from "../src/content/talk.mjs";
import { byText, canWrite, digitOf, makeQuiz, makeWriting, QUESTIONS, writingId } from "../src/lib/quiz.mjs";
import { extent, makeReader, passes } from "../src/lib/digits.mjs";
import { drawings } from "./drawings.mjs";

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

test("the friend goes through every line before repeating one", () => {
  for (const [kind, lines] of Object.entries(talk)) {
    let said = [];
    const heard = lines.map(() => {
      const [km, en] = pickLine(kind, said);
      assert.ok(en, km);
      said = remember(said, km);
      return km;
    });
    assert.equal(new Set(heard).size, lines.length, kind);
    assert.equal(pickLine(kind, said)[0], heard[0], `${kind}: oldest first`);
  }
});

test("the friend reacts to what happened", () => {
  const at = (hour) => new Date(2026, 0, 10, hour);
  const greet = (hoursAgo, hour, streak) => greeting({ seen: at(hour).getTime() - hoursAgo * 3600000, streak }, at(hour), () => 0);
  assert.equal(greeting({ seen: null }), "meet");
  assert.equal(greet(100, 9), "away");
  assert.equal(greet(1, 9), "again");
  assert.deepEqual([8, 13, 18, 22, 2].map((hour) => greet(20, hour)), ["morning", "day", "evening", "night", "night"]);
  assert.equal(greet(20, 9, { count: 4 }), "streak");
  assert.deepEqual([3, 2, 1].map((left) => reaction({ right: false, misses: 0, left })), ["wrong", "twoLeft", "oneLeft"]);
  assert.equal(reaction({ right: true, misses: 1, run: 0, ms: 100 }), "recovered");
  assert.deepEqual([1, 2, 3, 4, 5].map((run) => reaction({ right: true, misses: 0, run, ms: 900 })), ["right", "fast", "three", "fast", "five"]);
  assert.deepEqual([8, 5, 1].map((score) => ending(score, 8)), ["perfect", "good", "hard"]);
  for (const book of books) assert.ok(talk[opening(book)], book.id);
});

test("the friend talks as much as the settings allow", () => {
  const heard = (chatty) => Object.keys(talk).filter((kind) => speaksUp(kind, chatty));
  assert.equal(heard("lots").length, Object.keys(talk).length);
  assert.deepEqual(heard("off"), ["poke"]);
  assert.ok(heard("little").includes("wrong") && heard("little").includes("perfect"));
  assert.ok(!heard("little").includes("idle") && !heard("little").includes("open-stories"));
});

test("changing the voice speed changes the length, not the pitch or loudness", () => {
  const rate = 24000;
  const tone = Float32Array.from({ length: rate }, (_, i) => 0.5 * Math.sin((2 * Math.PI * 220 * i) / rate));
  for (const speed of [0.7, 0.85, 1.25]) {
    const out = stretch(tone, speed, rate);
    assert.equal(out.length, Math.round(rate / speed));
    const middle = out.subarray(3000, out.length - 3000);
    let crossings = 0;
    for (let i = 1; i < middle.length; i++) if (middle[i - 1] < 0 && middle[i] >= 0) crossings++;
    assert.ok(Math.abs((crossings * rate) / middle.length - 220) < 4, `${speed}: pitch`);
    const loud = Math.sqrt(middle.reduce((sum, v) => sum + v * v, 0) / middle.length);
    assert.ok(Math.abs(loud - 0.5 / Math.SQRT2) < 0.03, `${speed}: loudness ${loud}`);
  }
});

const read = makeReader(JSON.parse(readFileSync(new URL("src/content/digits.json", root))));

test("a drawn digit passes for itself, wherever and however large it is", () => {
  drawings.forEach((drawing, digit) => {
    for (const [scale, shift] of [[1, 0], [0.4, 50], [0.7, 5]]) {
      const moved = drawing.map((stroke) => stroke.map(([x, y]) => [x * scale + shift, y * scale + shift]));
      const chances = read(moved);
      assert.ok(Math.abs(chances.reduce((a, b) => a + b) - 1) < 1e-6);
      assert.equal(chances.indexOf(Math.max(...chances)), digit, `${digit} read as ${chances.map((p) => p.toFixed(2))}`);
      assert.deepEqual([...chances.keys()].filter((other) => passes(chances, other)), [digit]);
    }
  });
});

test("scribbles, lines and dots don't pass for any digit", () => {
  const zigzag = [Array.from({ length: 14 }, (_, i) => [10 + i * 6, i % 2 ? 85 : 15])];
  const tangle = [Array.from({ length: 60 }, (_, i) => [50 + 40 * Math.sin(i * 2.1), 50 + 40 * Math.cos(i * 1.3)])];
  for (const drawing of [zigzag, tangle, [[[10, 50], [90, 52]]], [[[50, 10], [50, 90]]], [[[15, 15], [85, 85]], [[85, 15], [15, 85]]]]) {
    const chances = read(drawing);
    assert.ok(drawings.every((_, digit) => !passes(chances, digit)), chances.map((p) => p.toFixed(2)).join(" "));
  }
  assert.equal(extent([]), 0);
  assert.equal(extent([[[50, 50]]]), 0);
  assert.ok(extent(drawings[0]) > 50);
});

test("the writing game asks for single digits, unknown ones first", () => {
  assert.deepEqual(books.filter(canWrite).map((b) => b.id), ["numbers"]);
  const book = books.find(canWrite);
  assert.deepEqual(book.pages.map(digitOf), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, -1]);
  const known = Object.fromEntries(book.pages.slice(0, 3).map((page) => [writingId(page), { box: 2, due: 0 }]));
  const quiz = makeWriting(book, known);
  assert.equal(new Set(quiz).size, QUESTIONS);
  assert.equal(quiz.filter((page) => writingId(page) in known).length, 1);
});
