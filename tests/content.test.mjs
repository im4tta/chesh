import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { collect } from "../scripts/audio-texts.mjs";
import { makeChoices, starsFor } from "../src/lib/quiz.mjs";

const json = (path) => JSON.parse(fs.readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
const clips = json("src/data/audio.json");
const texts = await collect();

test("every Khmer text has a recording, with no overlaps", () => {
  for (const [sprite, items] of Object.entries(texts)) {
    assert.ok(fs.existsSync(new URL(`../public/audio/${sprite}.mp3`, import.meta.url)), `${sprite}.mp3`);
    let end = 0;
    for (const { key } of items) {
      const clip = clips[sprite]?.[key];
      assert.ok(clip, `${sprite}/${key}`);
      assert.ok(clip[0] >= end, `${sprite}/${key} starts inside the clip before it`);
      assert.ok(clip[1] > 0.15 && clip[1] < 20, `${sprite}/${key} lasts ${clip[1]}s`);
      end = clip[0] + clip[1];
    }
  }
});

test("offline audio stays small", () => {
  const dir = new URL("../public/audio/", import.meta.url);
  const total = fs.readdirSync(dir).reduce((sum, f) => sum + fs.statSync(new URL(f, dir)).size, 0);
  assert.ok(total < 5e6, `${total} bytes`);
});

test("every listed picture exists", () => {
  for (const file of Object.values(json("src/data/images.json")))
    assert.ok(fs.existsSync(new URL(`../public/images/decks/${file}`, import.meta.url)), file);
});

test("choices include the answer and never two letters that sound the same", () => {
  const cards = Array.from({ length: 33 }, (_, i) => ({ id: `consonant-${i + 1}`, khmer: `k${i}` }));
  for (let i = 0; i < 300; i++) {
    const card = cards[i % 33];
    const ids = makeChoices(card, cards, 4).map((c) => c.id);
    assert.equal(new Set(ids).size, 4);
    assert.ok(ids.includes(card.id));
    assert.ok(!(ids.includes("consonant-12") && ids.includes("consonant-17")));
    assert.ok(!(ids.includes("consonant-14") && ids.includes("consonant-19")));
  }
});

test("stars", () => assert.deepEqual([8, 5, 0].map((n) => starsFor(n, 8)), [3, 2, 1]));
