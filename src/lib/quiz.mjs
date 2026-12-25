/** The listening game: hear a word, find it among four. */
import { bookById, books } from "../content/books.mjs";

export const QUESTIONS = 8;
const CHOICES = 4;
/** Books whose pictures don't say the word: choose between the words instead. */
const BY_TEXT = new Set(["days", "months", "time", "greetings", "relatives", "consonants", "vowels", "independent-vowels", "subscripts"]);

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const byText = (book) => BY_TEXT.has(book.id);

function question(book, page) {
  const others = shuffle(book.pages.filter((other) => other.km !== page.km)).slice(0, CHOICES - 1);
  return { book, page, choices: shuffle([page, ...others]) };
}

/** Questions from one book, or a mix of the picture books. Unknown words come first. */
export function makeQuiz(id, records = {}) {
  const from = bookById[id] ? [bookById[id]] : books.filter((book) => book.shelf === "words" && !byText(book));
  const all = shuffle(from.flatMap((book) => book.pages.map((page) => ({ book, page }))));
  all.sort((a, b) => (records[a.page.id]?.box ?? 0) - (records[b.page.id]?.box ?? 0));
  return shuffle(all.slice(0, QUESTIONS)).map(({ book, page }) => question(book, page));
}
