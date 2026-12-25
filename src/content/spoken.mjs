import { books } from "./books.mjs";
import { talkFiles } from "./talk.mjs";

/** The words to speak for a page: subscripts are named "foot of <letter>". */
export const spoken = (page) => (/^(.)\u17d2\1$/.test(page.km) ? `ជើង ${page.km[0]}` : page.km);

/** Every text to record, as { book: [text, …] }. One book is one audio file. */
export function spokenTexts() {
  const lists = {};
  for (const [file, situations] of Object.entries(talkFiles)) {
    lists[file] = [...new Set(Object.values(situations).flat().map(([km]) => km))];
  }
  for (const book of books) {
    const texts = [book.km, ...book.pages.flatMap((page) => [spoken(page), page.word]), book.end?.km];
    lists[book.id] = [...new Set(texts.filter(Boolean))];
  }
  return lists;
}
