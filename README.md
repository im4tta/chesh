# ចេះ Chesh

Khmer picture books that read themselves aloud, with flashcards. No accounts, no tracking, works offline.

Chesh combines two earlier projects: the illustrated books of [akshara](https://github.com/im4tta/akshara) and the spaced-repetition cards of [kflashcard](https://github.com/im4tta/kflashcard).

- **39 books on three shelves**: stories, letters and words.
- **Read to me** turns the pages by itself, and each word of a story lights up as it is spoken.
- **Flashcards** for every letter and word book: say it, turn the card, "I knew it" or "not yet". Missed cards come back in the same round; known ones return after 1, 2, 4, 9 and 18 days.
- **Offline**: the shelf is saved on the first visit (1.3 MB); all pages and voices (about 6 MB) follow in the background.
- One recorded voice throughout, made with [KiriTTS](https://www.kiritts.com) (voice: Maly).

## Run it

```bash
npm install
npm run dev
```

`npm test`, `npm run lint` and `npm run build` check it and build the static site into `out/`. Pushing to `main` publishes to GitHub Pages.

## Where things are

| | |
|---|---|
| `src/content/books.mjs` | every book: its text, English and pictures |
| `src/content/spoken.mjs` | what is said aloud for each page |
| `src/content/audio.json` | generated: where each clip starts, and when each word is spoken |
| `src/components/` | library, reader, flashcards |
| `src/lib/` | card scheduling, saved progress, sound, navigation |
| `public/art`, `public/audio` | generated pictures and one mp3 per book |

## Changing a book

Edit `src/content/books.mjs`. `npm test` fails while a page has no picture or no recording.

**Voice.** `node scripts/build-audio.mjs --list` prints every text. Record them with KiriTTS as wav, about ten short words per file with a blank line between, then run `npm run audio -- <folder>`. The folder needs a `batches.json`; the format is at the top of `scripts/build-audio.mjs`. It must cover every text, not only the new ones. Needs ffmpeg.

**Pictures.** `npm run art -- <akshara>/public/khmer` cuts them out of the original PDFs. An emoji works too.

## License

[MIT](LICENSE)
