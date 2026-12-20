"""生成 PLAYER CARD 的深色卡面色背景方案（星夜 / 星夜远山）。
逻辑分辨率 192x360，导出 384x720（每个像素 = 2 CSS px）。"""
import os
import math
import random
from PIL import Image, ImageDraw

ASSETS = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets"))
W, H = 192, 360
S = 2

BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
]

SKY_STOPS = [
    (0, (18, 13, 46)),
    (26, (22, 19, 58)),
    (52, (28, 35, 78)),
    (80, (34, 52, 100)),
    (108, (33, 50, 96)),
    (128, (27, 41, 76)),
    (148, (21, 32, 61)),
    (168, (17, 26, 52)),
    (360, (17, 26, 52)),
]

STAR_COLORS = [
    (255, 241, 232, 220),
    (255, 241, 232, 150),
    (194, 195, 199, 190),
    (41, 173, 255, 180),
    (255, 236, 39, 190),
    (255, 119, 168, 160),
]


def sample_stops(y):
    for i in range(len(SKY_STOPS) - 1):
        y0, c0 = SKY_STOPS[i]
        y1, c1 = SKY_STOPS[i + 1]
        if y0 <= y < y1:
            t = (y - y0) / (y1 - y0)
            return c0, c1, t
    return SKY_STOPS[-1][1], SKY_STOPS[-1][1], 0.0


def sky():
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    px = img.load()
    for y in range(H):
        a, b, t = sample_stops(y)
        for x in range(W):
            th = (BAYER[y % 4][x % 4] + 0.5) / 16
            c = b if t > th else a
            px[x, y] = (c[0], c[1], c[2], 255)
    return img


def add_stars(img, rng, moon=None, count=120, ymin=18, ymax=150):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    placed = 0
    tries = 0
    while placed < count and tries < 5000:
        tries += 1
        x = rng.randrange(1, W - 2)
        y = rng.randrange(ymin, ymax)
        if moon and math.hypot(x - moon[0], y - moon[1]) < moon[2] + 3:
            continue
        size = 1 if rng.random() < 0.82 else 2
        col = rng.choice(STAR_COLORS)
        d.rectangle((x, y, x + size - 1, y + size - 1), fill=col)
        placed += 1
    # 几颗十字闪光
    for (x, y) in [(22, 44), (52, 86), (36, 118), (128, 92), (156, 46)]:
        if moon and math.hypot(x - moon[0], y - moon[1]) < moon[2] + 6:
            continue
        for dx, dy in [(0, 0), (-1, 0), (1, 0), (0, -1), (0, 1), (-2, 0), (2, 0)]:
            if 0 <= x + dx < W and 0 <= y + dy < H:
                d.point((x + dx, y + dy), fill=(255, 241, 232, 235))
    return Image.alpha_composite(img, layer)


def add_moon(img, cx, cy, r):
    # 光晕
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dg = ImageDraw.Draw(glow)
    for rad, alpha in [(r + 12, 12), (r + 8, 22), (r + 4, 34)]:
        dg.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), fill=(255, 236, 39, alpha))
    img = Image.alpha_composite(img, glow)
    # 月牙（被右上偏移圆切掉）
    mask = Image.new("L", (W, H), 0)
    dm = ImageDraw.Draw(mask)
    dm.ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)
    dm.ellipse((cx - r + 6, cy - r + 4, cx + r + 6, cy + r + 4), fill=0)
    moon = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    base = Image.new("RGBA", (W, H), (255, 236, 39, 255))
    moon.paste(base, mask=mask)
    img = Image.alpha_composite(img, moon)
    # 月面高光与陨石坑
    d = ImageDraw.Draw(img)
    for (x, y, col) in [
        (cx - 8, cy - 6, (255, 247, 150)), (cx - 9, cy - 2, (255, 247, 150)),
        (cx - 6, cy - 9, (255, 247, 150)), (cx - 11, cy, (230, 190, 40)),
        (cx - 6, cy - 1, (230, 190, 40)),
    ]:
        d.point((x, y), fill=col)
    return img


def add_mountains(img, rng):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)

    # 远山（中间留低谷，给名字让位）
    far = [
        (0, 158), (14, 142), (30, 150), (48, 120), (64, 144), (82, 150),
        (100, 154), (118, 150), (138, 141), (156, 116), (172, 142), (188, 132),
        (192, 148), (192, 172), (0, 172),
    ]
    d.polygon(far, fill=(28, 42, 80, 255))
    # 雪顶
    for (px, py) in [(48, 120), (156, 116), (188, 132), (14, 142)]:
        d.polygon(
            [(px - 8, py + 13), (px, py), (px + 8, py + 12),
             (px + 2, py + 10), (px - 2, py + 12)],
            fill=(124, 120, 180, 255),
        )
    d.polygon([(188, 132), (192, 128), (192, 146), (186, 140)], fill=(124, 120, 180, 255))

    # 近山
    near = [
        (0, 174), (20, 160), (40, 170), (64, 154), (84, 168), (104, 162),
        (124, 170), (146, 156), (168, 168), (192, 158), (192, 190), (0, 190),
    ]
    d.polygon(near, fill=(19, 30, 56, 255))
    return Image.alpha_composite(img, layer)


def build(kind):
    rng = random.Random(20261218 if kind == "star" else 20261219)
    img = sky()
    img = add_stars(img, rng, None)
    if kind == "mountain":
        img = add_mountains(img, rng)
    return img.convert("RGB").resize((W * S, H * S), Image.NEAREST)


build("star").save(os.path.join(ASSETS, "card-bg-star.png"))
build("mountain").save(os.path.join(ASSETS, "card-bg-mountain.png"))
print("card backgrounds done")
