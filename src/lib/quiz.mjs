// Builds listening questions. Pure functions, no browser needed.

// Letters that sound the same can't be told apart by ear, so they never appear
// together as choices.
const SOUND_ALIKE = [
  ["consonant-12", "consonant-17"], // ឋ ថ
  ["consonant-14", "consonant-19"], // ឍ ធ
  ["subscript-12", "subscript-17"],
  ["subscript-14", "subscript-19"],
  ["vowel-dep-18", "vowel-dep-19"], // ◌ះ ◌ៈ
  ["vowel-ind-3", "vowel-ind-4", "vowel-ind-5"], // ឧ ឨ ឩ
  ["vowel-ind-6", "vowel-ind-15"], // ឪ ឳ
  ["vowel-ind-13", "vowel-ind-14"], // ឱ ឲ
];

const soundsLike = (a, b) => SOUND_ALIKE.some((group) => group.includes(a) && group.includes(b));

export function shuffle(list, random = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The answer plus wrong choices, shuffled, never two that sound alike. */
export function makeChoices(card, allCards, count, random = Math.random) {
  const picked = [card];
  for (const other of shuffle(allCards, random)) {
    if (picked.length >= count) break;
    if (picked.some((p) => p.id === other.id || p.khmer === other.khmer || soundsLike(p.id, other.id))) continue;
    picked.push(other);
  }
  return shuffle(picked, random);
}

/** Few choices for a new word, more as the child gets to know it. */
export const choiceCount = (box) => (box <= 0 ? 2 : box === 1 ? 3 : 4);

export const starsFor = (firstTry, total) => (firstTry >= total * 0.9 ? 3 : firstTry >= total * 0.6 ? 2 : 1);
