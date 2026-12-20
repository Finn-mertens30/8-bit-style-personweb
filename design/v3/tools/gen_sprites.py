"""生成 V3 设计稿的像素素材：图标、云、月亮、远山、地面等。"""
import os, random, math
from PIL import Image, ImageDraw

BASE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
OUT = os.path.join(BASE, "assets")
os.makedirs(OUT, exist_ok=True)

PAL = {
    '.': (0, 0, 0, 0),
    'k': (0, 0, 0, 255),
    'w': (255, 241, 232, 255),
    'W': (255, 255, 255, 255),
    'y': (255, 236, 39, 255),
    'o': (255, 163, 0, 255),
    'r': (255, 0, 77, 255),
    'p': (255, 119, 168, 255),
    'P': (126, 37, 83, 255),
    'b': (41, 173, 255, 255),
    'B': (29, 43, 83, 255),
    'c': (194, 195, 199, 255),
    'C': (95, 87, 79, 255),
    'g': (0, 228, 54, 255),
    'G': (0, 135, 81, 255),
    'v': (131, 118, 156, 255),
    'V': (70, 52, 110, 255),
    's': (255, 204, 170, 255),
}

SPRITES = {
    'heart': [
        "........",
        ".kk..kk.",
        "krrkkrrk",
        "krwrrrrk",
        "krrrrrrk",
        ".krrrrk.",
        "..krrk..",
        "...kk...",
    ],
    'star': [
        "...kk...",
        "..kyyk..",
        ".kyyyyk.",
        "kyyyyyyk",
        ".kyyyyk.",
        "..kyyk..",
        "...kk...",
        "........",
    ],
    'coin': [
        "..kkkk..",
        ".kyyyyk.",
        "kyoyyyyk",
        "kyoyyyyk",
        "kyoyyyyk",
        "kyoyyyyk",
        ".kyyyyk.",
        "..kkkk..",
    ],
    'sword': [
        "......kk",
        ".....kwwk",
        "....kwwk.",
        "...kwwk..",
        "..kwwk...",
        ".kwwk....",
        "kykkk....",
        "kyk......",
    ],
    'shield': [
        ".kkkkkk.",
        "kyyyyyyk",
        "kybbbbyk",
        "kybbbbyk",
        ".kybbyk.",
        "..kyyk..",
        "...kk...",
        "........",
    ],
    'gear': [
        ".k.kk.k.",
        ".kkcckk.",
        "kcccccck",
        "kcckkcck",
        "kcckkcck",
        "kcccccck",
        ".kkcckk.",
        ".k.kk.k.",
    ],
    'db': [
        ".kkkkkk.",
        "kbbbbbbk",
        "kbbbbbbk",
        ".kkkkkk.",
        "kbbbbbbk",
        "kbbbbbbk",
        ".kkkkkk.",
        "........",
    ],
    'chip': [
        "..k..k..",
        ".kccccck"[:8],
        "kkcccckk",
        ".kc..ck.",
        ".kc..ck.",
        "kkcccckk",
        ".kcccck.",
        "..k..k..",
    ],
    'hammer': [
        "..kkkk..",
        ".kccck..",
        ".kccck..",
        "kkkkkkk.",
        "..kcck..",
        "..kcck..",
        "..kkkk..",
        "........",
    ],
    'scroll': [
        ".kkkkkk.",
        "kcwwwwck",
        "kcwwwwck",
        ".kkkkkk.",
        "kcwwwwck",
        "kcwwwwck",
        ".kkkkkk.",
        "........",
    ],
    'stack': [
        "..kkkk..",
        ".kwwwwk.",
        "kkwwwwkk",
        ".kwwwwk.",
        "kkwwwwkk",
        ".kwwwwk.",
        "..kkkk..",
        "........",
    ],
    'flame': [
        "...k....",
        "..kyk...",
        "..kyk...",
        ".kyyyk..",
        ".kyoyk..",
        "kyoookk.",
        "kyooooyk",
        ".kkkkkk.",
    ],
    'calendar': [
        ".kkkkkk.",
        "krrrrrrk",
        "kkkkkkkk",
        "kwwwwwwk",
        "kywwkywk",
        "kwwwwwwk",
        "kywwkywk",
        ".kkkkkk.",
    ],
    'pen': [
        "......kk",
        ".....kwk",
        "....kwk.",
        "...kwk..",
        "..kwk...",
        ".kkk....",
        ".kyk....",
        "..k.....",
    ],
    'lock': [
        "..kkkk..",
        ".kk..kk.",
        ".kk..kk.",
        "kkkkkkkk",
        "kcccccck",
        "kcckkcck",
        "kcccccck",
        "kkkkkkkk",
    ],
    'flag': [
        "kk......",
        "kyyyyk..",
        "kyyyyyk.",
        "kyyyyk..",
        "kk......",
        "kk......",
        "kk......",
        "kk......",
    ],
    'check': [
        "........",
        ".......k",
        "......kk",
        ".....kk.",
        "k...kk..",
        "kk.kk...",
        ".kkk....",
        "..k.....",
    ],
    'cursor': [
        "kk......",
        "kck.....",
        "kcck....",
        "kccck...",
        "kcccck..",
        "kcckkkk.",
        "kck.....",
        "kk......",
    ],
    'chest': [
        ".kkkkkk.",
        "kyyyyyyk",
        "kkkkkkkk",
        "krrrrrrk",
        "krryyrrk",
        "krrrrrrk",
        "kkkkkkkk",
        "........",
    ],
    'hourglass': [
        "kkkkkkkk",
        ".kyyyyk.",
        "..kyyk..",
        "...kk...",
        "...kk...",
        "..kyyk..",
        ".kyyyyk.",
        "kkkkkkkk",
    ],
    'skull': [
        ".kkkkkk.",
        "kwwwwwwk",
        "kwkwwkwk",
        "kwkwwkwk",
        "kwwwwwwk",
        ".kwkkwk.",
        "..k..k..",
        "........",
    ],
    'key': [
        "..kkkk..",
        ".kyyyyk.",
        ".kykkyk.",
        ".kyyyyk.",
        "..kyk...",
        "..kykk..",
        "..kyk...",
        "..kyk...",
    ],
}


def render_sprite(rows, scale=4):
    assert len(rows) == 8, rows
    img = Image.new("RGBA", (8, 8), (0, 0, 0, 0))
    px = img.load()
    for y, row in enumerate(rows):
        row = row.ljust(8, '.')[:8]
        for x, ch in enumerate(row):
            px[x, y] = PAL.get(ch, PAL['.'])
    return img.resize((8 * scale, 8 * scale), Image.NEAREST)


for name, rows in SPRITES.items():
    render_sprite(rows).save(os.path.join(OUT, "icon-" + name + ".png"))
print("sprites:", len(SPRITES))

# ---------------- 月亮 ----------------
mw, mh = 24, 24
moon = Image.new("RGBA", (mw, mh), (0, 0, 0, 0))
d = ImageDraw.Draw(moon)
d.ellipse((3, 3, 20, 20), fill=(255, 236, 39, 255))
d.ellipse((6, 6, 17, 17), fill=(255, 245, 160, 255))
for (x, y, r) in [(8, 8, 2), (14, 12, 2), (9, 15, 1), (16, 7, 1)]:
    d.ellipse((x - r, y - r, x + r, y + r), fill=(230, 200, 90, 255))
moon.resize((mw * 4, mh * 4), Image.NEAREST).save(os.path.join(OUT, "moon.png"))

# ---------------- 云（两张） ----------------
def make_cloud(w, h, seed, scale=4):
    rng = random.Random(seed)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dr = ImageDraw.Draw(img)
    for i in range(6):
        cx = rng.randint(w // 5, w - w // 5)
        cy = rng.randint(h // 2, h - 4)
        rw = rng.randint(w // 6, w // 3)
        rh = rng.randint(h // 4, h // 2)
        dr.ellipse((cx - rw, cy - rh, cx + rw, cy + rh), fill=(255, 241, 232, 70))
    dr.rectangle((0, h - 4, w, h - 1), fill=(255, 241, 232, 70))
    return img.resize((w * scale, h * scale), Image.NEAREST)

make_cloud(28, 12, 1).save(os.path.join(OUT, "cloud-1.png"))
make_cloud(22, 10, 2).save(os.path.join(OUT, "cloud-2.png"))

# ---------------- 远山 / 城堡 / 松树（透明底） ----------------
W, H = 480, 120
hor = Image.new("RGBA", (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(hor)

# 远山
far = [(0, H), (0, 82), (40, 60), (70, 78), (110, 46), (150, 76), (195, 52),
       (240, 80), (285, 42), (330, 74), (380, 54), (430, 78), (480, 58), (480, H)]
d.polygon(far, fill=(36, 22, 64, 255))
# 雪顶
for (px, py) in [(110, 46), (195, 52), (285, 42), (380, 54), (480, 58)]:
    d.polygon([(px - 12, py + 16), (px, py), (px + 10, py + 14), (px + 2, py + 12), (px - 4, py + 16)],
              fill=(112, 96, 160, 255))

# 近山
near = [(0, H), (0, 100), (60, 86), (120, 104), (180, 84), (250, 106), (320, 90),
        (390, 108), (450, 92), (480, 102), (480, H)]
d.polygon(near, fill=(20, 13, 40, 255))

# 城堡
cx, cy = 300, 74
d.rectangle((cx - 26, cy + 10, cx + 26, H), fill=(14, 9, 30, 255))
d.rectangle((cx - 22, cy + 2, cx - 8, cy + 26), fill=(14, 9, 30, 255))
d.rectangle((cx + 8, cy + 2, cx + 22, cy + 26), fill=(14, 9, 30, 255))
d.rectangle((cx - 4, cy - 8, cx + 4, cy + 20), fill=(14, 9, 30, 255))
# 城垛
for bx in range(cx - 22, cx - 8, 4):
    d.rectangle((bx, cy - 2, bx + 2, cy + 2), fill=(14, 9, 30, 255))
for bx in range(cx + 8, cx + 22, 4):
    d.rectangle((bx, cy - 2, bx + 2, cy + 2), fill=(14, 9, 30, 255))
for bx in range(cx - 4, cx + 4, 4):
    d.rectangle((bx, cy - 12, bx + 2, cy - 8), fill=(14, 9, 30, 255))
# 灯
for (wx, wy) in [(cx - 17, cy + 10), (cx + 13, cy + 10), (cx - 1, cy + 4)]:
    d.rectangle((wx, wy, wx + 2, wy + 3), fill=(255, 236, 39, 255))

# 松树
def pines(x0, n, col):
    rng = random.Random(x0)
    for i in range(n):
        x = x0 + i * 18 + rng.randint(-4, 4)
        h = rng.randint(18, 30)
        y = H - 6
        for k in range(0, h, 4):
            half = (h - k) // 2
            d.polygon([(x - half, y - k), (x + half, y - k), (x, y - k - 4)], fill=col)
        d.rectangle((x - 1, y - 4, x + 1, y), fill=col)

pines(28, 5, (12, 8, 26, 255))
pines(380, 5, (12, 8, 26, 255))

hor.resize((W * 2, H * 2), Image.NEAREST).save(os.path.join(OUT, "horizon.png"))

# ---------------- 地面砖块条 ----------------
gw, gh = 32, 16
ground = Image.new("RGBA", (gw, gh), (0, 0, 0, 0))
d = ImageDraw.Draw(ground)
d.rectangle((0, 0, gw, 4), fill=(0, 135, 81, 255))   # 草
for x in range(0, gw, 4):
    d.rectangle((x, 0, x + 1, 2), fill=(0, 228, 54, 255))
d.rectangle((0, 4, gw, gh), fill=(58, 38, 34, 255))   # 土
for x in range(0, gw, 8):
    d.rectangle((x + 2, 7, x + 5, 9), fill=(88, 60, 48, 255))
    d.rectangle((x + 6, 11, x + 9, 13), fill=(40, 26, 24, 255))
ground.resize((gw * 4, gh * 4), Image.NEAREST).save(os.path.join(OUT, "ground.png"))

# ---------------- 对话框光标 / 角标 ----------------
# 角标四角：小方块
for name, pts in {
    "corner-tl": [(0, 0), (1, 0), (2, 0), (3, 0), (0, 1), (0, 2), (0, 3), (1, 1), (1, 2), (2, 1)],
    "corner-br": [(7, 7), (6, 7), (5, 7), (4, 7), (7, 6), (7, 5), (7, 4), (6, 6), (6, 5), (5, 6)],
}.items():
    img = Image.new("RGBA", (8, 8), (0, 0, 0, 0))
    for (x, y) in pts:
        img.putpixel((x, y), (255, 236, 39, 255))
    img.resize((32, 32), Image.NEAREST).save(os.path.join(OUT, name + ".png"))

print("done")

# ---------------- 星星底纹 tile ----------------
rng = random.Random(7)
tile = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
tp = tile.load()
for _ in range(46):
    x, y = rng.randrange(160), rng.randrange(160)
    col = rng.choice([(255, 241, 232, 90), (41, 173, 255, 80), (255, 236, 39, 70), (255, 119, 168, 70)])
    w = rng.choice([1, 2])
    for dx in range(w):
        for dy in range(w):
            if x + dx < 160 and y + dy < 160:
                tp[x + dx, y + dy] = col
tile.save(os.path.join(OUT, "stars-tile.png"))
print("stars-tile done")

