/**
 * Reads a Khmer digit drawn with a finger. A drawing is a list of strokes, each
 * a list of [x, y] points. The weights in src/content/digits.json come from
 * scripts/train-digits.py, which prepares its drawings in the same way.
 */
const SIZE = 28;
const OTHER = 10; // the last answer: not a digit
/** Lenient on purpose: telling a child that a good ៨ is wrong is worse than letting a poor one pass. */
const ENOUGH = 0.1;
/** But not when it is this sure that the drawing is no digit at all. */
const SCRIBBLE = 0.7;

function box(strokes) {
  const points = strokes.flat();
  const [xs, ys] = [0, 1].map((axis) => points.map((point) => point[axis]));
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { x: (left + right) / 2, y: (top + bottom) / 2, size: Math.max(right - left, bottom - top) };
}

/** How large a drawing is; 0 if there is none. */
export const extent = (strokes) => (strokes.length ? box(strokes).size : 0);

/** Fit the drawing in a 20 px box in the middle of 28 x 28 and draw it with a 2 px pen. */
export function raster(strokes) {
  const { x: cx, y: cy, size } = box(strokes);
  const place = ([x, y]) => [((x - cx) * 20) / size + (SIZE - 1) / 2, ((y - cy) * 20) / size + (SIZE - 1) / 2];
  const pixels = new Float32Array(SIZE * SIZE);
  for (const stroke of strokes) {
    const points = stroke.map(place);
    points.forEach(([bx, by], i) => {
      const [ax, ay] = points[Math.max(0, i - 1)];
      const [dx, dy] = [bx - ax, by - ay];
      const long = dx * dx + dy * dy;
      for (let y = Math.max(0, Math.floor(Math.min(ay, by) - 1)); y <= Math.min(SIZE - 1, Math.max(ay, by) + 2); y++) {
        for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - 1)); x <= Math.min(SIZE - 1, Math.max(ax, bx) + 2); x++) {
          const along = long && Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / long));
          const away = Math.hypot(x - ax - along * dx, y - ay - along * dy);
          const ink = Math.max(0, Math.min(1, 1.5 - away));
          if (ink > pixels[y * SIZE + x]) pixels[y * SIZE + x] = ink;
        }
      }
    });
  }
  return pixels;
}

/** Slide a square window over the picture, two steps at a time; negative answers become 0. */
function convolve(input, size, depth, width, kernel, bias) {
  const next = (size - width) / 2 + 1 | 0;
  const out = new Float32Array(next * next * bias.length);
  for (let y = 0; y < next; y++) for (let x = 0; x < next; x++) for (let k = 0; k < bias.length; k++) {
    let sum = bias[k];
    for (let i = 0; i < width; i++) for (let j = 0; j < width; j++) for (let d = 0; d < depth; d++) {
      sum += input[((y * 2 + i) * size + x * 2 + j) * depth + d] * kernel[((i * width + j) * depth + d) * bias.length + k];
    }
    out[(y * next + x) * bias.length + k] = Math.max(0, sum);
  }
  return out;
}

/** @returns {(strokes: number[][][]) => number[]} the chances of ០ to ៩, and last of anything else */
export function makeReader(file) {
  const [k1, b1, k2, b2, full, bias] = file.map(({ scale, data }) =>
    Float32Array.from(atob(data), (char) => ((char.charCodeAt(0) << 24) >> 24) * scale));
  return (strokes) => {
    const first = convolve(raster(strokes), SIZE, 1, 5, k1, b1);
    const second = convolve(first, 12, 12, 3, k2, b2);
    const scores = Array.from(bias, (start, k) => second.reduce((sum, value, i) => sum + value * full[i * bias.length + k], start));
    const top = Math.max(...scores);
    const raised = scores.map((score) => Math.exp(score - top));
    const total = raised.reduce((sum, value) => sum + value, 0);
    return raised.map((value) => value / total);
  };
}

/** Whether a drawing passes for `digit`, 0 to 9. */
export const passes = (chances, digit) => chances[digit] >= ENOUGH && chances[OTHER] < SCRIBBLE;
