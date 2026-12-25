/** How books look and where they belong: colour, character, category. */
import { bookById, books } from "./books.mjs";

/** `cast` names a file in public/cast; `tone` a colour in globals.css. */
export const groups = [
  { id: "stories", km: "រឿងនិទាន", en: "Stories", cast: "puppy", tone: "sky", books: books.filter((b) => b.shelf === "stories").map((b) => b.id) },
  { id: "letters", km: "អក្សរ", en: "Letters", cast: "pencil", tone: "sun", books: ["consonants", "vowels", "independent-vowels", "subscripts"] },
  { id: "animals", km: "សត្វ", en: "Animals", cast: "tiger", tone: "leaf", books: ["farm-animals", "wild-animals"] },
  { id: "food", km: "អាហារ", en: "Food", cast: "banana", tone: "berry", books: ["fruits", "vegetables", "food"] },
  { id: "count", km: "លេខ និងពណ៌", en: "Numbers & colors", cast: "balloons", tone: "grape", books: ["numbers", "colors", "shapes"] },
  { id: "me", km: "ខ្លួនខ្ញុំ", en: "All about me", cast: "bear", tone: "coral", books: ["body", "clothes", "feelings", "routines"] },
  { id: "people", km: "មនុស្ស", en: "People", cast: "firefighter", tone: "sky", books: ["family", "relatives", "greetings", "jobs"] },
  { id: "world", km: "ជុំវិញខ្ញុំ", en: "Around me", cast: "car", tone: "sun", books: ["vehicles", "buildings", "school", "everyday", "instruments"] },
  { id: "time", km: "ពេលវេលា និងមេឃ", en: "Time & sky", cast: "astronaut", tone: "grape", books: ["days", "months", "time", "solar-system"] },
];
export const groupById = Object.fromEntries(groups.map((group) => [group.id, group]));

const CAST = {
  dragon: "dragon", monkey: "monkey", "ai-friend": "robot", astronaut: "astronaut", giraffe: "giraffe",
  firefighter: "firefighter", "little-boy": "baby", scientist: "scientist", "naughty-monkey": "monkey-apple",
  consonants: "tiger", vowels: "butterfly", "independent-vowels": "rabbit", subscripts: "turtle",
  "farm-animals": "hen", "wild-animals": "lion", vegetables: "rabbit", food: "bear", colors: "butterfly", shapes: "star",
  body: "tooth", routines: "tooth", feelings: "star", family: "elephant", relatives: "goat", greetings: "monkey", jobs: "scientist",
  vehicles: "plane", buildings: "tree", school: "pencil", everyday: "flowers", instruments: "pony", days: "pig", months: "balloons", time: "turtle",
};
const TONES = ["sky", "coral", "grape", "leaf", "berry", "sun"];

const looks = new Map();
for (const group of groups) {
  const first = TONES.indexOf(group.tone);
  group.books.forEach((id, i) => looks.set(id, { cast: CAST[id] || group.cast, tone: TONES[(first + i) % TONES.length], group: group.id }));
}
export const lookOf = (book) => looks.get(book.id);
export const booksIn = (group) => group.books.map((id) => bookById[id]);

/** Friends to choose as "me". The first six are free; coins bring the others. */
export const friends = [
  ["puppy", 0], ["rabbit", 0], ["tiger", 0], ["elephant", 0], ["dragon", 0], ["bear", 0],
  ["turtle", 20], ["giraffe", 40], ["monkey", 60], ["pony", 90], ["lion", 120], ["goat", 160],
  ["butterfly", 200], ["astronaut", 250], ["scientist", 300], ["star", 400],
].map(([cast, coins], i) => ({ cast, coins, tone: TONES[i % TONES.length] }));
