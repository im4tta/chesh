"""Cuts characters out of akshara's white-background pictures, with transparency.

    python3 scripts/extract-cast.py <akshara>/public/khmer

They stand in front of cards all over the app. Saved as public/cast/<name>.webp.
Needs pdftoppm, Pillow, numpy and scipy.
"""
import glob, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "cast")
SIZE = 400
# name: page of the book, and how many separate pieces to keep (the biggest ones)
CAST = {
    "puppy": ("02-01", 1), "monkey": ("03-01", 1), "monkey-apple": ("04-01", 1), "baby": ("05-01", 1),
    "star": ("07-9", 1), "tiger": ("13-03", 1), "banana": ("13-07", 1),
    "pig": ("13-09", 1), "elephant": ("13-12", 1), "lion": ("13-17", 1), "flowers": ("13-18", 1),
    "rabbit": ("13-19", 1), "dragon": ("13-21", 1), "goat": ("13-24", 1), "butterfly": ("13-26", 1),
    "plane": ("13-27", 1), "pony": ("13-31", 1), "car": ("13-33", 1),
    "turtle": ("13-34", 1), "robot": ("14-1", 1), "bear": ("18-02", 1), "balloons": ("18-04", 1),
    "giraffe": ("21-01", 1), "pencil": ("24-04", 1), "astronaut": ("28-01", 1), "firefighter": ("30-01", 2),
    "scientist": ("31-01", 1), "tooth": ("13-20", 1), "tree": ("13-10", 1), "hen": ("23-05", 1),
}


def cut(job):
    name, (page, keep), pdf, tmp = job
    prefix = f"{tmp}/{name}"
    number = str(int(page.split("-")[1]))
    subprocess.run(["pdftoppm", "-r", "300", "-f", number, "-l", number, "-singlefile", "-png", pdf, prefix], check=True)
    im = Image.open(prefix + ".png").convert("RGB")
    w, h = im.size
    x = int(w * (0.02 if page.startswith("14-") else 0.125))
    im = im.crop((x, int(h * 0.045), w - x, int(h * 0.68)))
    rgb = np.asarray(im).astype(int)
    white = rgb.min(axis=2) > (160 if name == "star" else 236)  # the star floats on pastel clouds
    # Background is the white that reaches the edge; enclosed white belongs to the character.
    regions, _ = ndimage.label(white)
    edge = np.unique(np.concatenate([regions[0], regions[-1], regions[:, 0], regions[:, -1]]))
    solid = ~np.isin(regions, edge[edge > 0])
    solid = ndimage.binary_opening(solid, iterations=2)
    # Drop the yellow page border: a thin strip right across.
    pieces, _ = ndimage.label(solid)
    for number, (rows, cols) in enumerate(ndimage.find_objects(pieces), 1):
        if cols.stop - cols.start > solid.shape[1] * 0.9 and rows.stop - rows.start < 60:
            solid[pieces == number] = False
    # The dashed picture box and stray marks are other pieces.
    pieces, count = ndimage.label(solid)
    size = ndimage.sum(solid, pieces, range(1, count + 1))
    solid = np.isin(pieces, np.argsort(size)[::-1][:keep] + 1)
    if name == "scientist":  # an open white coat: close it at the hem, then fill it
        rows = np.flatnonzero(solid.any(axis=1))
        hem = np.flatnonzero(solid[rows[-1] - 12])
        solid[rows[-1] - 12:rows[-1] - 6, hem[0]:hem[-1]] = True
        solid = ndimage.binary_fill_holes(solid)
        solid[rows[-1] - 8:] = False
    alpha = Image.fromarray((ndimage.binary_erosion(solid, iterations=2) * 255).astype("uint8"))
    im.putalpha(alpha)
    im = im.crop(alpha.getbbox())
    im.thumbnail((SIZE, SIZE), Image.LANCZOS)
    im.save(os.path.join(out, name + ".webp"), quality=74, method=6)
    return name


os.makedirs(out, exist_ok=True)
pdfs = sorted(glob.glob(os.path.join(sys.argv[1], "*.pdf")))
with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor(os.cpu_count()) as pool:
    done = list(pool.map(cut, [(n, c, pdfs[int(c[0][:2]) - 1], tmp) for n, c in CAST.items()]))
total = sum(os.path.getsize(os.path.join(out, n + ".webp")) for n in done)
print(f"{len(done)} characters, {total / 1e3:.0f} kB")
