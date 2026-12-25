<div align="center">

<img src="https://raw.githubusercontent.com/im4tta/kflashcard/main/public/icon.svg" width="72" height="72" alt="App icon">

# កាតរៀនភាសាខ្មែរ — Khmer Kids Flashcards

*Bilingual Khmer/English flashcards for kids — no accounts, no tracking.*

[![Next.js](https://img.shields.io/badge/Next.js-16.2-000000?style=flat-square&logo=next.js)](https://nextjs.org)
[![PWA](https://img.shields.io/badge/PWA-ready-5A0FC8?style=flat-square)](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e?style=flat-square)](LICENSE)

</div>

---

## 🚀 Quick Start

```bash
npm install
npm run dev        # → http://localhost:3000
```

Pick a deck and start flipping cards.

---

## ✨ Features

- **Made for children who can't read yet** — tap anything and it speaks. Big pictures, big buttons, an elephant to cheer you on.
- **24 decks in two lands** — អក្សរ (letters) and ពាក្យ (words).
- **Listen, play, write** — swipe through the cards, find what you hear, or trace the letter with a finger.
- **Gentle practice** — two choices for a new word, up to four as it becomes familiar. Missed words come back at the end of the round. Progress is kept with a Leitner-box schedule in `localStorage`.
- **One clear Khmer voice, offline** — every card is recorded with [KiriTTS](https://www.kiritts.com) (voice: Maly). All recordings together are under 1 MB.
- **Works offline** — letters, words and voices are saved on the first visit (about 2 MB); pictures (about 5 MB) follow in the background.
- **No tracking** — no accounts, no analytics, nothing leaves the browser.

---

## 📁 Project structure

```
src/
├── app/            # page, fonts, globals.css (the whole look lives here)
├── components/     # home, deck, listen, play, write, finish, mascot
├── data/
│   ├── decks/      # one file per deck: the words
│   ├── phrases.json# what the app itself says ("Well done!")
│   ├── audio.json  # generated: where each clip starts in its mp3
│   └── images.json # generated: which picture belongs to which card
└── lib/            # audio player, quiz builder, saved progress
scripts/            # audio, image and offline build steps
```

## 🔊 Changing the audio

`npm test` fails if any Khmer text has no recording. To add or replace some:

1. `node scripts/audio-texts.mjs` lists every text the app speaks.
2. Read them with KiriTTS as wav, a few words per recording, **one word per line with a blank line between**. Long lists of single letters blur together; four at a time is reliable.
3. Put the wavs in a folder with a `batches.json` (format at the top of `scripts/build-audio.mjs`) and run `npm run audio -- <folder>`. It needs recordings for every text, and ffmpeg.

## 🖼️ Changing the pictures

Drop a png or jpg into `public/images/decks/<deck>/`, named after the English word (`hand-arm.jpg`) or the card id (`body-6.jpg`), then run `npm run images`. It is shrunk to WebP and linked to its card.

---

## 📚 Deck Reference

| # | Deck | Cards | Type |
|---|------|-------|------|
| 1 | Consonants (ព្យព្ជានៈ) | 33 | Literacy |
| 2 | Subscripts (ជើងព្យព្ជានៈ) | 33 | Literacy |
| 3 | Independent Vowels (ស្រៈពេញតួ) | 15 | Literacy ⚠️ |
| 4 | Dependent Vowels (ស្រៈនិស្ស័យ) | 19 | Literacy ⚠️ |
| 5 | Numbers (លេខ) | 11 | Vocabulary |
| 6 | Greetings & Phrases (ការស្វាគមន៍) | 8 | Vocabulary |
| 7 | Family (គ្រួសារ) | 8 | Vocabulary |
| 8 | Colors (ពណ៌) | 9 | Vocabulary |
| 9 | Animals (សត្វ) | 12 | Vocabulary |
| 10 | Food (អាហារ) | 10 | Vocabulary |
| 11 | Body Parts (ផ្នែករាងកាយ) | 8 | Vocabulary |
| 12 | Days (ថ្ងៃ) | 7 | Vocabulary |
| 13 | Solar System (ប្រព័ន្ធព្រះអាទិត្យ) | 10 | Vocabulary |
| 14 | Months (ខែ) | 12 | Vocabulary |
| 15 | Time (ម៉ោង) | 10 | Vocabulary |
| 16 | Everyday Items (របស់របរប្រចាំថ្ងៃ) | 12 | Vocabulary |
| 17 | Buildings & Places (អគារ និងកន្លែង) | 10 | Vocabulary |
| 18 | Relatives (សាច់ញាតិ) | 10 | Vocabulary |
| 19 | Feelings (អារម្មណ៍) | 10 | Vocabulary |
| 20 | Weather (អាកាសធាតុ) | 12 | Vocabulary |
| 21 | Transportation (យានជំនិះ) | 10 | Vocabulary |
| 22 | Nature (ធម្មជាតិ) | 10 | Vocabulary |
| 23 | Fruits (ផ្លែឈើ) | 10 | Vocabulary |
| 24 | Jobs & Professions (មុខរបរ) | 10 | Vocabulary |

⚠️ = Vowel decks need native-speaker review (romanization labels based on Unicode names)

---

## 📦 PWA

The app is a full Progressive Web App:

- **Installable** — "Add to Home Screen" on any supported browser
- **Offline-capable** — `npm run build` lists every file with its hash in `out/sw.js`, so updates download only what changed
- **Auto-updating** — notification toast when a new version is available

---

## 🛠 Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16.2 · React 19 |
| Styling | Plain CSS in `globals.css`, on the Tailwind 4 reset |
| Font | Kantumruy Pro (interface) + Battambang (letters) via `next/font/google` |
| Speech | KiriTTS recordings, played with the Web Audio API |
| PWA | Custom service worker + manifest |
| Storage | `localStorage` — no database, no accounts |
| Bundler | Turbopack (dev) · Next.js compiler (prod) |

---

## 📄 License

MIT — see [LICENSE](./LICENSE). Educational content (Khmer words/translations) is provided as-is for personal/family use.
