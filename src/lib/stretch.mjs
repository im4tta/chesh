/**
 * Changes how fast a voice speaks without changing its pitch (WSOLA): short
 * overlapping pieces are laid out closer together or further apart, each moved
 * a little so that its waves line up with the piece before.
 * @param {Float32Array} input
 * @param {number} speed 0.8 is slower, 1.25 is faster
 * @param {number} rate samples per second
 */
export function stretch(input, speed, rate) {
  const hop = Math.round(rate * 0.018);
  const size = hop * 2;
  const reach = Math.round(rate * 0.009);
  const length = Math.round(input.length / speed);
  if (speed === 1 || input.length < size + reach) return input;

  const out = new Float32Array(length + size);
  const fade = Float32Array.from({ length: size }, (_, i) => 0.5 - 0.5 * Math.cos((Math.PI * i) / hop));
  const end = input.length - size;
  let from = 0;
  for (let at = 0; at < length; at += hop) {
    if (at > 0) {
      const natural = from + hop; // what would have followed the last piece
      const target = Math.round(at * speed);
      let best = -Infinity;
      for (let start = Math.max(0, target - reach); start <= Math.min(end, target + reach); start += 2) {
        let match = 0;
        for (let i = 0; i < size && natural + i < input.length; i += 4) match += input[natural + i] * input[start + i];
        if (match > best) [best, from] = [match, start];
      }
      if (best === -Infinity) from = Math.max(0, end);
    }
    for (let i = 0; i < size; i++) out[at + i] += input[from + i] * (at === 0 && i < hop ? 1 : fade[i]);
  }
  return out.subarray(0, length);
}
