/**
 * Spaced repetition, as in kflashcard: six Leitner boxes. Knowing a card moves
 * it up a box and further into the future; missing it sends it back to box 0.
 * Pure functions over { [cardId]: { box, due } }.
 */
const DAY = 24 * 60 * 60 * 1000;
const DAYS_UNTIL_DUE = [0, 1, 2, 4, 9, 18];
export const ROUND = 10;

export function answer(records, id, knew, now = Date.now()) {
  const box = knew ? Math.min((records[id]?.box ?? 0) + 1, DAYS_UNTIL_DUE.length - 1) : 0;
  return { ...records, [id]: { box, due: now + DAYS_UNTIL_DUE[box] * DAY } };
}

export const isKnown = (records, id) => (records[id]?.box ?? 0) > 0;
export const isDue = (records, id, now = Date.now()) => id in records && records[id].due <= now;

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The next round: what is due, then new cards in book order, then the rest. */
export function pickRound(records, cards, now = Date.now()) {
  const soonest = (a, b) => records[a.id].due - records[b.id].due;
  const seen = cards.filter((card) => card.id in records).sort(soonest);
  const due = seen.filter((card) => isDue(records, card.id, now));
  const later = seen.filter((card) => !isDue(records, card.id, now));
  const fresh = cards.filter((card) => !(card.id in records));
  return shuffle([...due, ...fresh, ...later].slice(0, ROUND));
}

/** A missed card comes back a few cards later, at most twice in a round. */
export function requeue(queue, at) {
  const card = queue[at];
  const shown = queue.filter((other) => other.id === card.id).length;
  if (shown > 2) return queue;
  const back = Math.min(at + 5, queue.length);
  return [...queue.slice(0, back), card, ...queue.slice(back)];
}

const dayKey = (date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

/** Days in a row, by the child's own calendar. */
export function nextStreak(streak, today = new Date()) {
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (streak?.day === dayKey(today)) return streak;
  return { day: dayKey(today), count: streak?.day === dayKey(yesterday) ? streak.count + 1 : 1 };
}
