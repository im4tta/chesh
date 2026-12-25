import { getDeckList, getAllCards } from "@/data/deck-registry";
import images from "@/data/images.json";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const imageOf = (cardId) => (images[cardId] ? `${base}/images/decks/${images[cardId]}` : null);

// Big glyph on the tile of each script deck.
const GLYPHS = { consonants: "ក", "subscript-consonants": "ក្ក", "vowels-independent": "ឥ", "vowels-dependent": "កា" };
// Decks whose pictures don't identify the word by themselves: choose by reading.
const READ_ONLY = new Set(["days", "months"]);
const COVERS = { colors: "color-9", numbers: "number-2", family: "family-1", weather: "weather-7", "solar-system": "solar-1" };

export const decks = getDeckList().map((deck) => {
  const cards = getAllCards(deck.id);
  const isScript = deck.category === "literacy";
  return {
    ...deck,
    cards,
    isScript,
    glyph: GLYPHS[deck.id] || null,
    cover: imageOf(COVERS[deck.id]) || imageOf(cards[0].id),
    hasPictures: !isScript && !READ_ONLY.has(deck.id),
    canWrite: isScript || deck.id === "numbers",
  };
});

export const getDeck = (id) => decks.find((deck) => deck.id === id);
