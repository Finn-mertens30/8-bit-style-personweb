"""为两个真实项目生成像素封面（100x39 逻辑像素，放大 4 倍）。"""
import os
from PIL import Image, ImageDraw

OUT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "img"))
W, H, S = 100, 39, 4

INK = (0, 0, 0)
BLUE = (41, 173, 255)
PINK = (255, 119, 168)
YELLOW = (255, 236, 39)
GREEN = (0, 228, 54)
RED = (255, 0, 77)
PURPLE = (131, 118, 156)


def grid(d, col, step=8):
    for x in range(0, W, step):
        d.line((x, 0, x, H), fill=col)
    for y in range(0, H, step):
        d.line((0, y, W, y), fill=col)


# ---------------- ISOC：盾牌 + 节点 ----------------
img = Image.new("RGB", (W, H), (10, 16, 32))
d = ImageDraw.Draw(img)
grid(d, (18, 26, 48))

cx, cy = 50, 18
shield = [(cx - 15, cy - 12), (cx + 15, cy - 12), (cx + 15, cy + 2),
          (cx, cy + 15), (cx - 15, cy + 2)]
d.polygon(shield, outline=BLUE)
inner = [(cx - 11, cy - 8), (cx + 11, cy - 8), (cx + 11, cy + 1),
         (cx, cy + 10), (cx - 11, cy + 1)]
d.polygon(inner, outline=(24, 90, 140))

# 内部三个节点 + 连线
d.line((cx - 6, cy - 2, cx, cy - 6), fill=(28, 90, 140))
d.line((cx + 6, cy - 2, cx, cy - 6), fill=(28, 90, 140))
d.line((cx - 6, cy - 2, cx + 6, cy - 2), fill=(28, 90, 140))
for (x, y) in [(cx, cy - 6), (cx - 6, cy - 2), (cx + 6, cy - 2)]:
    d.rectangle((x - 2, y - 2, x + 2, y + 2), fill=(8, 12, 24), outline=GREEN)

# 告警点
d.rectangle((18, 8, 21, 11), fill=RED)
d.rectangle((80, 26, 83, 29), fill=YELLOW)
d.rectangle((84, 10, 86, 12), fill=BLUE)
d.rectangle((14, 28, 16, 30), fill=YELLOW)

# 底部扫描带
d.rectangle((0, 34, W, H), fill=(6, 10, 20))
for x in range(0, W, 6):
    d.rectangle((x, 34, x + 3, 35), fill=(30, 60, 90))

img.resize((W * S, H * S), Image.NEAREST).save(os.path.join(OUT, "cover-isoc.png"))
print("saved cover-isoc.png")

# ---------------- AI 网关：中心枢纽 + 六个模型 ----------------
img = Image.new("RGB", (W, H), (14, 10, 32))
d = ImageDraw.Draw(img)
grid(d, (26, 20, 52))

cx, cy = 50, 19
sats = [(-30, -9, BLUE), (-26, 10, PINK), (-8, -14, PURPLE),
        (30, -8, GREEN), (26, 11, YELLOW), (10, 14, BLUE)]
for dx, dy, col in sats:
    x, y = cx + dx, cy + dy
    d.line((cx, cy, x, y), fill=(70, 58, 110))
    d.rectangle((x - 3, y - 3, x + 3, y + 3), fill=(10, 8, 24), outline=col)

d.rectangle((cx - 5, cy - 5, cx + 5, cy + 5), fill=YELLOW, outline=INK)
d.rectangle((cx - 2, cy - 2, cx + 2, cy + 2), fill=(10, 8, 24), outline=INK)

d.rectangle((8, 6, 10, 8), fill=YELLOW)
d.rectangle((88, 30, 90, 32), fill=PINK)
d.rectangle((70, 5, 72, 7), fill=BLUE)

d.rectangle((0, 35, W, H), fill=(8, 6, 20))
for x in range(0, W, 6):
    d.rectangle((x, 35, x + 3, 36), fill=(40, 32, 70))

img.resize((W * S, H * S), Image.NEAREST).save(os.path.join(OUT, "cover-ai.png"))
print("saved cover-ai.png")
