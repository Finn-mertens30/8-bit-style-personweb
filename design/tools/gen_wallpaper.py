"""Generate 8-bit wallpaper candidates for NOVA//LOG.

Logical 480x270, upscaled 4x with NEAREST -> 1920x1080.
Palette follows the site's PICO-8 skin (same as gen_8bit.py).
"""
import os
import math
import random
from PIL import Image, ImageDraw

W, H, S = 480, 270, 4
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, "..", "wallpapers"))
os.makedirs(OUT, exist_ok=True)

INK = (0, 0, 0)
DEEP = (11, 15, 30)
BG = (16, 20, 43)
PANEL = (29, 43, 83)
TEXT = (255, 241, 232)
MUTED = (194, 195, 199)
DIM = (131, 118, 156)
BLUE = (41, 173, 255)
PINK = (255, 119, 168)
YELLOW = (255, 236, 39)
GREEN = (0, 228, 54)
RED = (255, 0, 77)
ORANGE = (255, 163, 0)

BAYER4 = (
    (0, 8, 2, 10),
    (12, 4, 14, 6),
    (3, 11, 1, 9),
    (15, 7, 13, 5),
)


def bayer(x, y):
    return (BAYER4[y & 3][x & 3] + 0.5) / 16.0


def ramp(d, shades, t, x, y):
    """Ordered-dither between adjacent colors in a vertical brightness ramp."""
    n = len(shades) - 1
    f = max(0.0, min(1.0, t)) * n
    i = min(n - 1, int(f))
    frac = f - i
    d.point((x, y), fill=shades[i + 1] if frac > bayer(x, y) else shades[i])


SKY = [
    (6, 9, 20), (8, 11, 25), (10, 14, 31), (12, 17, 37),
    (15, 21, 45), (18, 25, 54), (22, 30, 64),
]


def sky(d, y0=0, y1=238):
    n = len(SKY) - 1
    for y in range(y0, y1):
        f = (y - y0) / max(1, y1 - 1 - y0) * n
        i = min(n - 1, int(f))
        frac = f - i
        for x in range(W):
            d.point((x, y), fill=SKY[i + 1] if frac > bayer(x, y) else SKY[i])


# full-height ramp for the minimal variant: rises to a glow, then darkens again
SKY_B = [
    (6, 9, 20), (8, 11, 25), (10, 14, 31), (12, 17, 37), (14, 20, 44),
    (16, 23, 50), (18, 26, 57), (20, 29, 61), (16, 23, 48), (12, 17, 37),
    (8, 11, 25), (6, 9, 20),
]


def sky_stops(d, stops):
    n = len(stops) - 1
    for y in range(H):
        f = y / max(1, H - 1) * n
        i = min(n - 1, int(f))
        frac = f - i
        for x in range(W):
            d.point((x, y), fill=stops[i + 1] if frac > bayer(x, y) else stops[i])


def stars(d, seed, n=170, avoid=None, y_max=232):
    rnd = random.Random(seed)
    for _ in range(n):
        x = rnd.randrange(W)
        y = rnd.randrange(y_max)
        if avoid and avoid(x, y):
            continue
        r = rnd.random()
        if r < 0.60:
            c = (64, 78, 112)
        elif r < 0.76:
            c = (41, 173, 255)
        elif r < 0.84:
            c = (255, 236, 39)
        elif r < 0.90:
            c = (255, 119, 168)
        else:
            c = (194, 195, 199)
        d.point((x, y), fill=c)
        if rnd.random() < 0.07:
            for ox, oy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                d.point((x + ox, y + oy), fill=c)


def planet(d, cx, cy, rad):
    shades = [(17, 25, 50), (22, 32, 63), (28, 42, 80), (36, 53, 99), (47, 68, 122)]
    for y in range(cy - rad - 1, cy + rad + 2):
        for x in range(cx - rad - 1, cx + rad + 2):
            nx = (x - cx) / rad
            ny = (y - cy) / rad
            if nx * nx + ny * ny > 1.0:
                continue
            light = -(nx * 0.55 + ny * 0.78)
            band = 0.085 * math.sin((y - cy) * 0.23 + nx * 2.2)
            v = 0.42 + 0.44 * light + band
            ramp(d, shades, v, x, y)


def ring(d, cx, cy, front, rx=78, ry=19, tilt=-16):
    shades = [(58, 52, 84), (78, 70, 108), (104, 95, 140)]
    t = math.radians(tilt)
    ct, st = math.cos(t), math.sin(t)
    prev = None
    for deg in range(0, 361, 1):
        a = math.radians(deg)
        ex, ey = rx * math.cos(a), ry * math.sin(a)
        xr = ex * ct - ey * st
        yr = ex * st + ey * ct
        if (yr > 0) != front:
            prev = None
            continue
        x, y = int(cx + xr), int(cy + yr)
        shade = shades[0] if front else shades[1]
        if front and 150 <= deg <= 215:
            shade = shades[2]
        if prev:
            d.line((prev[0], prev[1], x, y), fill=shade, width=2)
        else:
            d.line((x, y, x, y + 1), fill=shade, width=2)
        prev = (x, y)


def hills(d, base, amp, seed, color, bottom=H):
    rnd = random.Random(seed)
    ph = [rnd.random() * 6.283 for _ in range(4)]
    for x in range(W):
        yh = (base + amp * math.sin(x * 0.011 + ph[0])
              + amp * 0.52 * math.sin(x * 0.029 + ph[1])
              + amp * 0.24 * math.sin(x * 0.073 + ph[2])
              + amp * 0.10 * math.sin(x * 0.17 + ph[3]))
        top = int(yh)
        for y in range(top, bottom):
            d.point((x, y), fill=color)
    return ph


def pine(d, x, top, h, color):
    for i in range(h):
        half = max(0, (i * 3) // 10)
        d.line((x - half, top + i, x + half, top + i), fill=color)
    d.line((x, top + h, x, top + h + 4), fill=color)


def city(d, seed, base=H):
    rnd = random.Random(seed)
    x = 0
    while x < W:
        bw = rnd.randint(9, 26)
        bh = rnd.randint(10, 48)
        top = base - bh
        shade = rnd.choice([(8, 11, 22), (10, 14, 28), (7, 9, 18)])
        d.rectangle((x, top, x + bw - 1, base), fill=shade)
        if rnd.random() < 0.35:
            ax = x + bw // 2
            d.line((ax, top - rnd.randint(4, 9), ax, top), fill=(6, 8, 16))
        for wy in range(top + 3, base - 1, 4):
            for wx in range(x + 2, x + bw - 2, 3):
                r = rnd.random()
                if r < 0.10:
                    c = rnd.choice([(255, 236, 39), (255, 163, 0), (41, 173, 255)])
                    d.point((wx, wy), fill=c)
                elif r < 0.24:
                    d.point((wx, wy), fill=(30, 40, 70))
        # rooftop red beacon on the tallest-ish towers
        if bh > 36 and rnd.random() < 0.5:
            d.point((x + bw // 2, top - 1), fill=(255, 0, 77))
        x += bw + rnd.randint(0, 2)


def save(img, name):
    path = os.path.join(OUT, name)
    big = img.resize((W * S, H * S), Image.NEAREST)
    big.save(path, optimize=True)
    print("saved", name, f"{os.path.getsize(path) / 1024:.0f} KB")


def crescent(d, cx, cy, r):
    shades = [(20, 28, 54), (28, 38, 72), (40, 52, 94), (70, 86, 130)]
    for y in range(cy - r - 1, cy + r + 2):
        for x in range(cx - r - 1, cx + r + 2):
            nx = (x - cx) / r
            ny = (y - cy) / r
            if nx * nx + ny * ny > 1.0:
                continue
            # carve a crescent by skipping an offset disc
            ox = (x - (cx + r * 0.42)) / (r * 0.92)
            oy = (y - (cy - r * 0.10)) / (r * 0.92)
            if ox * ox + oy * oy < 1.0:
                continue
            v = 0.55 + 0.35 * (-(nx * 0.6 + ny * 0.75))
            ramp(d, shades, v, x, y)


# ---------------- A: planet + hills ----------------
img_a = Image.new("RGB", (W, H), SKY[0])
da = ImageDraw.Draw(img_a)
sky(da)
planet_xy = (356, 92)
stars(da, seed=7, n=170,
      avoid=lambda x, y: (x - planet_xy[0]) ** 2 + (y - planet_xy[1]) ** 2 < (46 + 10) ** 2)
ring(da, planet_xy[0], planet_xy[1], front=False)
planet(da, planet_xy[0], planet_xy[1], 44)
ring(da, planet_xy[0], planet_xy[1], front=True)
hills(da, base=232, amp=16, seed=3, color=(10, 13, 27))
hills(da, base=250, amp=10, seed=11, color=(6, 8, 16))
for tx, ty, th in ((30, 236, 26), (58, 242, 20), (416, 240, 24), (447, 246, 18)):
    pine(da, tx, ty, th, (3, 5, 11))
save(img_a, "bg-nova.png")

# ---------------- B: minimal starfield + constellation ----------------
img_b = Image.new("RGB", (W, H), SKY[0])
db = ImageDraw.Draw(img_b)
sky_stops(db, SKY_B)
stars(db, seed=21, n=200)
# faint diagonal nebula band
rnd = random.Random(5)
for y in range(0, 238):
    for x in range(W):
        band = abs((y - 150) - (x - 240) * 0.22)
        if band < 34:
            density = (1 - band / 34) * 0.055
            if rnd.random() < density:
                db.point((x, y), fill=(30, 44, 84))
# a small constellation in the upper-left
pts = [(92, 58), (118, 40), (146, 54), (138, 82), (108, 86)]
for i, (x, y) in enumerate(pts):
    if i < len(pts) - 1:
        x2, y2 = pts[i + 1]
        steps = max(abs(x2 - x), abs(y2 - y))
        for s in range(steps + 1):
            lx = round(x + (x2 - x) * s / max(steps, 1))
            ly = round(y + (y2 - y) * s / max(steps, 1))
            if (s % 2) == 0:
                db.point((lx, ly), fill=(48, 60, 94))
    db.point((x, y), fill=(255, 236, 39) if i % 2 else (194, 195, 199))
    db.point((x - 1, y), fill=(194, 195, 199))
    db.point((x + 1, y), fill=(194, 195, 199))
    db.point((x, y - 1), fill=(194, 195, 199))
    db.point((x, y + 1), fill=(194, 195, 199))
# shooting star
for i in range(7):
    db.point((300 + i * 2, 60 + i * 1), fill=(120 + i * 15, 140 + i * 12, 180 + i * 8))
save(img_b, "bg-minimal.png")

# ---------------- C: night city ----------------
img_c = Image.new("RGB", (W, H), SKY[0])
dc = ImageDraw.Draw(img_c)
sky(dc)
stars(dc, seed=33, n=160, y_max=200)
crescent(dc, 118, 74, 13)
city(dc, seed=9)
db2 = ImageDraw.Draw(img_c)
# ground strip
dc.rectangle((0, 260, W, H), fill=(4, 6, 13))
save(img_c, "bg-city.png")

print("done ->", OUT)
