"""Generate 8-bit skin assets: 5 project covers + a palette-quantised avatar."""
import os, random, math
from PIL import Image, ImageDraw

OUT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets"))
os.makedirs(OUT, exist_ok=True)

W, H, S = 100, 39, 4  # logical grid -> 400 x 156

PICO = [
    (0, 0, 0), (29, 43, 83), (126, 37, 83), (0, 135, 81), (171, 82, 54), (95, 87, 79),
    (194, 195, 199), (255, 241, 232), (255, 0, 77), (255, 163, 0), (255, 236, 39),
    (0, 228, 54), (41, 173, 255), (131, 118, 156), (255, 119, 168), (255, 204, 170),
]
INK, DEEP, PANEL = (0, 0, 0), (11, 15, 30), (29, 43, 83)
BLUE, PINK, YELLOW, GREEN, RED, PURPLE = (41, 173, 255), (255, 119, 168), (255, 236, 39), (0, 228, 54), (255, 0, 77), (131, 118, 156)
CREAM = (255, 241, 232)


def canvas(bg):
    img = Image.new("RGB", (W, H), bg)
    return img, ImageDraw.Draw(img)


def dither(d, color, density, seed, y0=0, y1=H):
    rnd = random.Random(seed)
    for y in range(y0, y1, 2):
        for x in range(0, W, 2):
            if rnd.random() < density:
                d.point((x, y), fill=color)


def save(img, name):
    img.resize((W * S, H * S), Image.NEAREST).save(os.path.join(OUT, name))
    print("saved", name)


# ---------------- 01 sakura ----------------
img, d = canvas((26, 16, 48))
dither(d, (36, 16, 65), .10, 1)
d.rectangle((0, 31, W, H), fill=(15, 27, 58))
dither(d, BLUE, .08, 2, 31, H)
cx, cy = 74, 15
for i in range(5):
    a = math.radians(i * 72 - 90)
    px, py = cx + math.cos(a) * 6, cy + math.sin(a) * 6
    d.ellipse((px - 4, py - 4, px + 4, py + 4), fill=PINK)
d.ellipse((cx - 3, cy - 3, cx + 3, cy + 3), fill=YELLOW)
for (x, y) in [(20, 12), (30, 24), (44, 9), (12, 26), (56, 30), (88, 30)]:
    d.rectangle((x, y, x + 1, y + 1), fill=BLUE)
d.rectangle((0, 37, W, H), fill=(8, 12, 26))
save(img, "cover-1.png")

# ---------------- 02 quest board ----------------
img, d = canvas((27, 22, 8))
dither(d, (42, 34, 12), .12, 3)
d.rectangle((30, 6, 74, 26), fill=(11, 15, 30), outline=YELLOW)
d.rectangle((26, 10, 70, 30), fill=(20, 16, 6), outline=YELLOW)
d.rectangle((22, 14, 66, 34), fill=(34, 27, 9), outline=YELLOW)
d.rectangle((22, 14, 66, 18), fill=(52, 42, 14), outline=YELLOW)
d.rectangle((27, 22, 30, 25), outline=YELLOW)
d.line((28, 24, 29, 25), fill=YELLOW)
d.line((29, 25, 32, 21), fill=YELLOW)
d.rectangle((35, 22, 58, 23), fill=(90, 78, 40))
d.rectangle((27, 29, 30, 32), outline=PURPLE)
d.rectangle((35, 29, 52, 30), fill=(60, 54, 30))
d.rectangle((0, 36, W, H), fill=(13, 11, 5))
save(img, "cover-2.png")

# ---------------- 03 pixel kit ----------------
img, d = canvas((20, 15, 46))
dither(d, (30, 22, 66), .1, 5)
for gx in range(0, W, 10):
    d.line((gx, 0, gx, H), fill=(34, 26, 72))
for gy in range(0, H, 10):
    d.line((0, gy, W, gy), fill=(34, 26, 72))
cells = [(22, 8), (28, 8), (34, 8), (22, 14), (34, 14), (28, 14), (22, 20), (28, 20), (34, 20)]
for i, (x, y) in enumerate(cells):
    c = PURPLE if i % 2 == 0 else BLUE
    d.rectangle((x, y, x + 4, y + 4), fill=c, outline=INK)
d.rectangle((46, 10, 52, 16), fill=BLUE, outline=INK)
d.rectangle((54, 20, 58, 24), outline=CREAM)
save(img, "cover-3.png")

# ---------------- 04 log engine ----------------
img, d = canvas((8, 22, 15))
dither(d, (12, 34, 22), .12, 7)
nodes = [(14, 29), (32, 14), (52, 25), (70, 11), (86, 19), (44, 33)]
edges = [(0, 1), (1, 2), (2, 3), (3, 4), (2, 5)]
for a, b in edges:
    d.line((nodes[a][0], nodes[a][1], nodes[b][0], nodes[b][1]), fill=(0, 120, 40))
for i, (x, y) in enumerate(nodes):
    r = 3 if i in (1, 3) else 2
    d.rectangle((x - r, y - r, x + r, y + r), fill=(4, 12, 8), outline=GREEN)
    d.rectangle((x - 1, y - 1, x, y), fill=GREEN)
save(img, "cover-4.png")

# ---------------- 05 trisolaris ----------------
img, d = canvas((7, 16, 30))
rnd = random.Random(11)
for _ in range(26):
    d.point((rnd.randrange(W), rnd.randrange(H)), fill=(120, 130, 160))
cx, cy, rx, ry = 52, 19, 40, 11
for ang in (0, 55, -55):
    a0 = math.radians(ang)
    for t in range(0, 360, 7):
        t0 = math.radians(t)
        x = rx * math.cos(t0)
        y = ry * math.sin(t0)
        xr = x * math.cos(a0) - y * math.sin(a0)
        yr = x * math.sin(a0) + y * math.cos(a0)
        d.point((int(cx + xr), int(cy + yr)), fill=(28, 96, 150))
d.ellipse((cx - 5, cy - 5, cx + 5, cy + 5), fill=PINK, outline=RED)
d.ellipse((cx - 2, cy - 2, cx + 1, cy + 1), fill=CREAM)
d.rectangle((76, 8, 78, 10), fill=YELLOW)
d.rectangle((22, 30, 24, 32), fill=PINK)
save(img, "cover-5.png")

# ---------------- avatar, drawn directly in the 8-bit palette ----------------
av = Image.new("RGB", (32, 32), DEEP)
da = ImageDraw.Draw(av)
HOOD_D, HOOD_M, HOOD_L = (24, 34, 62), (29, 43, 83), (46, 66, 118)
SKIN, SKIN_D = (255, 204, 170), (214, 156, 118)
da.ellipse((4, 2, 27, 24), fill=HOOD_D)
da.ellipse((6, 4, 25, 22), fill=HOOD_M)
da.ellipse((8, 6, 23, 20), fill=HOOD_L)
da.ellipse((10, 8, 21, 19), fill=(16, 22, 40))
da.rectangle((11, 10, 20, 18), fill=SKIN)
da.rectangle((11, 15, 20, 18), fill=SKIN_D)
da.rectangle((13, 13, 14, 14), fill=BLUE)
da.rectangle((17, 13, 18, 14), fill=BLUE)
da.rectangle((15, 17, 16, 17), fill=(150, 96, 72))
da.rectangle((2, 21, 29, 31), fill=(16, 22, 40))
da.rectangle((3, 20, 28, 22), fill=HOOD_M)
da.rectangle((10, 21, 21, 24), fill=HOOD_L)
da.rectangle((15, 21, 16, 24), fill=(70, 98, 160))
da.rectangle((15, 26, 16, 27), fill=YELLOW)
av.resize((256, 256), Image.NEAREST).save(os.path.join(OUT, "avatar-8bit.png"))
print("saved avatar-8bit.png")

