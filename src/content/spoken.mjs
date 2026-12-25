import { books } from "./books.mjs";

/** What the voice says after an answer. */
export const PRAISE = ["ត្រូវហើយ!", "ល្អណាស់!", "អស្ចារ្យ!"];
export const TRY_AGAIN = "សាកម្តងទៀត!";
export const DONE = "អបអរសាទរ! រៀនចប់ហើយ!";

/** The words to speak for a page: subscripts are named "foot of <letter>". */
export const spoken = (page) => (/^(.)\u17d2\1$/.test(page.km) ? `ជើង ${page.km[0]}` : page.km);

/** Every text to record, as { book: [text, …] }. One book is one audio file. */
export function spokenTexts() {
  const lists = { app: [...PRAISE, TRY_AGAIN, DONE] };
  for (const book of books) {
    const texts = [book.km, ...book.pages.flatMap((page) => [spoken(page), page.word]), book.end?.km];
    lists[book.id] = [...new Set(texts.filter(Boolean))];
  }
  return lists;
}
