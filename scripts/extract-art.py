"""Cuts the illustrations out of akshara's PDF books, for the app's own pages.

    python3 scripts/extract-art.py <akshara>/public/khmer

Every printed page is one flat image: a picture in a dashed box, with the
caption under it. This saves just the picture as public/art/<book>-<page>.webp,
where <book> counts the PDFs in alphabetical order. Needs pdftoppm and Pillow.
"""
import glob, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageChops, ImageDraw

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
out = os.path.join(root, "public", "art")
SIZE = 480

content = open(os.path.join(root, "src/content/books.mjs"), encoding="utf8").read()
wanted = set(re.findall(r'(?:^|")(\d\d-\d+)(?=[|" ])', content, re.M))


def bands(image):
    """Rows holding anything but white, as [top, bottom] runs."""
    ink = ImageChops.difference(image, Image.new("RGB", image.size, "white")).convert("L").point(lambda v: 255 if v > 10 else 0)
    width, height = ink.size
    rows = ink.resize((1, height), Image.BOX).tobytes()
    runs, start = [], None
    for y, value in enumerate(rows + b"\0"):
        if value and start is None:
            # Joins the dashes down the sides of the box; the caption is further off.
            start = runs.pop()[0] if runs and y - runs[-1][1] <= 14 else y
        elif not value and start is not None:
            runs.append((start, y))
            start = None
    return ink, runs


def picture(page, bordered):
    width, height = page.size
    left = int(width * (0.12 if bordered else 0.02))  # inside the yellow page border
    body = page.crop((left, int(height * 0.03), width - left, int(height * 0.97)))
    ink, runs = bands(body)
    top, bottom = max(runs, key=lambda run: run[1] - run[0])
    box = ink.crop((0, top, body.width, bottom)).getbbox()
    inset = 6  # the dashed line around the picture
    return body.crop((box[0] + inset, top + inset, box[2] - inset, bottom - inset))


def convert(png):
    name = os.path.basename(png)[:-4]
    if name not in wanted:
        return None
    art = picture(Image.open(png).convert("RGB"), bordered=not name.startswith("14-"))
    art.thumbnail((SIZE, SIZE), Image.LANCZOS)
    # Whiten the corners, where the box's rounded dashes reach into the picture.
    mask = Image.new("L", art.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((1, 1, art.width - 2, art.height - 2), 26, fill=255)
    art = Image.composite(art, Image.new("RGB", art.size, "white"), mask)
    art.save(os.path.join(out, name + ".webp"), quality=62, method=6)
    return name, art.size


os.makedirs(out, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor(os.cpu_count()) as pool:
    pdfs = sorted(glob.glob(os.path.join(sys.argv[1], "*.pdf")))
    list(pool.map(lambda p: subprocess.run(["pdftoppm", "-r", "144", "-png", p[1], f"{tmp}/{p[0]:02d}"], check=True), enumerate(pdfs, 1)))
    done = dict(filter(None, pool.map(convert, glob.glob(tmp + "/*.png"))))
missing = wanted - set(done)
size = sum(os.path.getsize(os.path.join(out, n + ".webp")) for n in done)
print(f"{len(done)} pictures, {size / 1e6:.1f} MB; missing: {sorted(missing) or 'none'}")
print("odd shapes:", {n: s for n, s in sorted(done.items()) if min(s) < max(s) * 0.93})
