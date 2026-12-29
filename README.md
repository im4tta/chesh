# ចេះ Chesh

Khmer picture books that read themselves aloud, with flashcards. No accounts, no tracking, works offline.

Chesh combines two earlier projects: the illustrated books of [akshara](https://github.com/im4tta/akshara) and the spaced-repetition cards of [kflashcard](https://github.com/im4tta/kflashcard).

- **39 books**: 10 stories, 4 letter books and 25 word books in 9 categories, each with its own colour and character.
- **Read to me** turns the pages by itself, and each word of a story lights up as it is spoken.
- **Listening game**: hear a word, find it among four.
- **Writing game**: hear a number, draw it with a finger. New digits are traced, known ones come from memory. A 13 KB network reads the drawing on the device; nothing is sent anywhere.
- **Flashcards**: say it, turn the card, "I knew it" or "not yet". Known cards return after 1, 2, 4, 9 and 18 days.
- **A friend that talks**: about 100 recorded lines, chosen by what just happened (time of day, a long absence, a fast answer, three in a row, two choices left…), and none repeated until the others for that moment have been used. Nothing is generated or sent anywhere.
- **Settings** (the gear on the rewards page): voice speed without changing the pitch, how much the friend talks, sound effects, English on or off, night mode, name, start over.
- **Rewards**: coins for right answers and finished books, new friends to unlock, and a podium of the child's own best books. Nothing is compared with other children.
- **Offline**: the shelf is saved on the first visit (1.9 MB); all pages and voices (about 8 MB) follow in the background.
- Recorded voices made with [KiriTTS](https://www.kiritts.com): Maly reads the lessons, Theary is the friend.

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
| `src/content/talk.mjs` | what the friend says, by situation |
| `src/content/looks.mjs` | categories, colours, characters, friends to unlock |
| `src/content/spoken.mjs` | what is said aloud for each page |
| `src/content/audio.json` | generated: where each clip starts, and when each word is spoken |
| `src/content/digits.json` | generated: the network that reads handwritten digits |
| `src/components/` | one file per screen |
| `src/lib/` | card scheduling, quiz, saved progress, sound, navigation |
| `public/art`, `public/cast`, `public/audio` | generated pictures, cut-out characters and one mp3 per book |

## Changing a book

Edit `src/content/books.mjs`. `npm test` fails while a page has no picture or no recording.

**Voice.** `node scripts/build-audio.mjs --list` prints every text. Record them with KiriTTS as wav, about ten short words per file with a blank line between, then run `npm run audio -- <folder>`. The folder needs a `batches.json`; the format is at the top of `scripts/build-audio.mjs`. It must cover every text, not only the new ones. Needs ffmpeg.

**Pictures.** `npm run art -- <akshara>/public/khmer` cuts them out of the original PDFs. An emoji works too. `npm run cast -- <akshara>/public/khmer` cuts out the characters. `npm run icons` redraws the app icons after a build.

**Handwriting.** `npm run digits -- <fonts>` teaches the network again from Khmer fonts, and with `--check` measures it on fonts it has not seen. What it needs is at the top of `scripts/train-digits.py`. `ENOUGH` and `SCRIBBLE` in `src/lib/digits.mjs` set how strict the game is.

## License

[MIT](LICENSE)
