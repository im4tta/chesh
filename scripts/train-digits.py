"""Teaches the writing game to read Khmer digits; writes src/content/digits.json.

There is no openly licensed set of children's handwriting to learn from, so the
examples come from Khmer fonts: each digit is thinned to its centre line, as a
finger would draw it, then bent, tilted and squeezed at random. Other letters
and scribbles teach it what is not a digit.

  pip install jax numpy scipy scikit-image pillow fonttools brotli
  npm pack @fontsource/<font> for each of FONTS, unpacked as <folder>/<font>/package
  python3 scripts/train-digits.py <folder> --check   accuracy on fonts it has not seen
  python3 scripts/train-digits.py <folder>           train on all, write the file

The drawing is prepared the same way in src/lib/digits.mjs: keep them in step.
"""
import base64
import io
import json
import os
import sys
from multiprocessing import get_context
from pathlib import Path

os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")  # the examples are made in parallel already
import numpy as np

# Fonts on one line are close relatives: they are held out together.
FAMILIES = """
fasthand freehand taprom
battambang content siemreap suwannaphum odor-mean-chey
angkor bayon dangrek koulen
nokora noto-sans-khmer preahvihear
hanuman khmer noto-serif-khmer kantumruy-pro
metal chenla
moul moulpali bokor
"""
FAMILIES = [line.split() for line in FAMILIES.split("\n") if line]
FONTS = [font for family in FAMILIES for font in family]
FOLD = {font: i % 4 for i, family in enumerate(FAMILIES) for font in family}
DIGITS = [chr(0x17E0 + i) for i in range(10)]
OTHER = 10  # the class for anything that is not a digit
# Letters, and the Western digits that no handwritten Khmer digit looks like: many
# people's ៦ is close to a 3, for example.
STRANGERS = list("1478") + [chr(0x1780 + i) for i in range(33)]
SIZE = 28


def centre_lines(job):
    """{(font, character): points of its centre line} for one font"""
    from fontTools.ttLib import TTFont
    from PIL import Image, ImageDraw, ImageFont
    from scipy.ndimage import gaussian_filter
    from skimage.morphology import skeletonize

    folder, name = job
    font = TTFont(Path(folder) / name / f"package/files/{name}-khmer-400-normal.woff2")
    has = font.getBestCmap()
    font.flavor = None
    data = io.BytesIO()
    font.save(data)
    data.seek(0)
    face = ImageFont.truetype(data, 200, layout_engine=ImageFont.Layout.BASIC)
    lines = {}
    for char in DIGITS + STRANGERS:
        if ord(char) not in has:
            continue
        image = Image.new("L", (420, 420), 0)
        ImageDraw.Draw(image).text((210, 210), char, font=face, fill=255, anchor="mm")
        ink = gaussian_filter((np.asarray(image) > 128).astype(float), 3) > 0.5
        if ink.any():
            points = np.argwhere(skeletonize(ink))[:, ::-1]
            # One point for each 3 x 3 square is plenty, and much faster.
            lines[name, char] = points[np.unique(points // 3, axis=0, return_index=True)[1]].astype("float32")
    return lines


def all_lines(folder):
    with get_context("fork").Pool() as pool:
        parts = pool.map(centre_lines, [(folder, name) for name in FONTS], chunksize=1)
    return {key: line for part in parts for key, line in part.items()}


def raster(points):
    """Fit the drawing in a 20 px box in the middle of 28 x 28 and draw it with a 2 px pen."""
    low, high = points.min(0), points.max(0)
    points = (points - (low + high) / 2) * (20 / max((high - low).max(), 1e-6)) + (SIZE - 1) / 2
    across, down = ((np.arange(SIZE, dtype="float32")[:, None] - points.T[:, None].astype("float32")) ** 2)
    near = np.sqrt((down[:, None] + across[None]).min(-1))
    return np.clip(1.5 - near, 0, 1)


def by_hand(points, rng):
    """The same shape as an unsteady hand might draw it."""
    low, high = points.min(0), points.max(0)
    p = (points - (low + high) / 2) / (high - low).max()
    if rng.random() < 0.5:  # a line that stops short, or a gap
        away = np.linalg.norm(p - p[rng.integers(len(p))], axis=1)
        p = p[away > rng.uniform(0, 0.08)]
    for scale, strength in ((1.2, 0.05), (3, 0.012)):
        waves = rng.normal(0, scale, (2, 4)) * np.pi
        p = p + np.sin(p @ waves + rng.uniform(0, 6.28, 4)) @ rng.normal(0, strength, (4, 2))
    turn, lean, wide = rng.normal(0, 0.13), rng.normal(0, 0.15), np.exp(rng.normal(0, 0.2))
    c, s = np.cos(turn), np.sin(turn)
    return p @ np.array([[wide, 0], [lean, 1]]) @ np.array([[c, s], [-s, c]])


def scribble(rng):
    """A straight line, a wavy one, or a wild tangle."""
    t = np.linspace(0, 1, 160)[:, None]
    parts = []
    for _ in range(rng.integers(1, 4)):
        waves = rng.integers(1, 9)
        k = np.arange(1, waves + 1)
        curve = np.sin(t * k * np.pi * rng.uniform(0.5, 2) + rng.uniform(0, 6.28, waves)) @ (rng.normal(0, 1, (waves, 2)) / k[:, None] ** rng.uniform(0, 1))
        parts.append(curve + rng.normal(0, 0.6, 2) + t * rng.normal(0, 2, 2))
    return np.concatenate(parts)


def make(job):
    lines, seed, count = job
    rng = np.random.default_rng(seed)
    keys = {c: [k for k in lines if k[1] == c] for c in DIGITS}
    strange = [k for k in lines if k[1] in STRANGERS]
    images, labels, folds = [], [], []
    for _ in range(count):
        label = rng.integers(0, 13)  # three parts in thirteen are not digits
        if label < 10:
            pick = keys[DIGITS[label]]
        elif label == 12:
            pick = strange
        else:
            images.append(raster(scribble(rng) if label == 10 else by_hand(scribble(rng), rng)))
            labels.append(OTHER)
            folds.append(rng.integers(4))
            continue
        key = pick[rng.integers(len(pick))]
        images.append(raster(by_hand(lines[key], rng).astype("float32")))
        labels.append(min(label, OTHER))
        folds.append(FOLD[key[0]])
    return (np.array(images) * 255).astype("uint8"), np.array(labels), np.array(folds)


def examples(lines, count, seed):
    with get_context("fork").Pool() as pool:
        parts = pool.map(make, [(lines, seed + i, count // 32) for i in range(32)])
    return [np.concatenate(part) for part in zip(*parts)]


def tiles(size, width):
    """Which inputs each output of a convolution with stride 2 looks at."""
    starts = np.arange(0, size - width + 1, 2)
    at = np.arange(size * size).reshape(size, size)
    return np.array([at[y:y + width, x:x + width].ravel() for y in starts for x in starts])


FIRST, SECOND = tiles(SIZE, 5), tiles(12, 3)


def network(weights, x):
    """Two small convolutions and one full layer. As products of matrices, which train much faster here."""
    import jax
    x = jax.nn.relu(x.reshape(-1, SIZE * SIZE)[:, FIRST] @ weights[0] + weights[1])
    x = jax.nn.relu(x[:, SECOND].reshape(-1, 25, 9 * 12) @ weights[2] + weights[3])
    return x.reshape(-1, 25 * 24) @ weights[4] + weights[5]


def train(images, labels, epochs, seed=0):
    import jax
    import jax.numpy as jnp
    rng = np.random.default_rng(seed)
    shapes = [(25, 12), (12,), (9 * 12, 24), (24,), (25 * 24, 11), (11,)]
    weights = [jnp.array(rng.normal(0, np.sqrt(2 / s[0]), s) if len(s) > 1 else np.zeros(s), "float32") for s in shapes]

    def loss(weights, x, y):
        logp = jax.nn.log_softmax(network(weights, x.astype("float32") / 255))
        return -(0.95 * jnp.take_along_axis(logp, y[:, None], 1).mean() + 0.05 * logp.mean())

    @jax.jit
    def epoch(state, batches, rates):
        def step(state, batch):
            weights, m, v, n = state
            x, y, rate = batch
            grads = jax.grad(loss)(weights, x, y)
            n += 1
            m = [0.9 * a + 0.1 * g for a, g in zip(m, grads)]
            v = [0.999 * a + 0.001 * g * g for a, g in zip(v, grads)]
            weights = [w - rate * (a / (1 - 0.9**n)) / (jnp.sqrt(b / (1 - 0.999**n)) + 1e-8) for w, a, b in zip(weights, m, v)]
            return (weights, m, v, n), None
        return jax.lax.scan(step, state, (*batches, rates))[0]

    zero = [jnp.zeros_like(w) for w in weights]
    state = (weights, zero, zero, 0.0)
    steps = len(images) // 128
    for i in range(epochs):
        order = rng.permutation(len(images))[: steps * 128].reshape(steps, 128)
        rates = 0.003 * 0.5 * (1 + np.cos(np.pi * (i + np.arange(steps) / steps) / epochs))
        state = epoch(state, (images[order], labels[order]), rates.astype("float32"))
    return [np.asarray(w) for w in state[0]]


def small(weights):
    """Whole numbers from -127 to 127, with one scale for each array."""
    scales = [float(np.abs(w).max() / 127) for w in weights]
    return scales, [np.round(w / s).astype("int8") for w, s in zip(weights, scales)]


def chances(weights, images):
    import jax
    run = jax.jit(lambda x: jax.nn.softmax(network(weights, x)))
    return np.concatenate([np.asarray(run(part.astype("float32") / 255)) for part in np.array_split(images, max(1, len(images) // 2000))])


def check(lines, images, labels, folds, epochs):
    tests = examples(lines, 12800, 9000)
    p, y = [], []
    for fold in range(4):
        scales, whole = small(train(images[folds != fold], labels[folds != fold], epochs))
        held = tests[2] == fold
        p.append(chances([w * np.float32(s) for w, s in zip(whole, scales)], tests[0][held]))
        y.append(tests[1][held])
    p, y = np.concatenate(p), np.concatenate(y)
    best = p.argmax(1)
    print("rows: drawn, columns: read as (last: not a digit)")
    print(np.array([[((y == a) & (best == b)).sum() for b in range(11)] for a in range(11)]))
    print(f"digits read correctly: {(best == y)[y < 10].mean():.3f}")
    print("each:", *[f"{(best == y)[y == d].mean():.3f}" for d in range(10)])
    for least in (0.1, 0.15, 0.2, 0.3, 0.5):
        yes = p[:, :10] >= least
        right = yes[y < 10][np.arange((y < 10).sum()), y[y < 10]]
        each = [yes[y == d, d].mean() for d in range(10)]
        other = np.array([yes[(y != d) & (y < 10), d].mean() for d in range(10)])
        print(f"accept from {least}: right digit {right.mean():.3f} (worst {min(each):.3f}), another digit {other.mean():.4f}, not a digit {yes[y == OTHER].mean():.4f}")


if __name__ == "__main__":
    lines = all_lines(sys.argv[1])
    images, labels, folds = examples(lines, 64000 if "--check" in sys.argv else 128000, 0)
    if "--check" in sys.argv:
        check(lines, images, labels, folds, 8)
    else:
        scales, whole = small(train(images, labels, 12))
        weights = [{"scale": float(f"{s:.6g}"), "data": base64.b64encode(w.tobytes()).decode()} for s, w in zip(scales, whole)]
        out = Path(__file__).parent.parent / "src/content/digits.json"
        out.write_text(json.dumps(weights) + "\n")
        print(f"{out}: {out.stat().st_size} bytes")
