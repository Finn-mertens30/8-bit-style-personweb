"""生成 V3 的像素切角边框（9-slice 用）。
三档：主框 6px / 中框 4px / 小框 3px；切角半径 = 边框厚度。
"""
import os
from PIL import Image, ImageDraw

OUT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets"))
os.makedirs(OUT, exist_ok=True)

INK = (0, 0, 0, 255)
CLEAR = (0, 0, 0, 0)
ACCENTS = {
    "blue": (58, 77, 134, 255),
    "gold": (255, 236, 39, 255),
    "dim": (63, 69, 96, 255),
    "pink": (255, 119, 168, 255),
}


def make_frame(size, thickness, accent):
    img = Image.new("RGBA", (size, size), CLEAR)
    d = ImageDraw.Draw(img)
    r = thickness
    d.rounded_rectangle((0, 0, size - 1, size - 1), radius=r, fill=INK)
    if thickness == 6:
        d.rounded_rectangle((2, 2, size - 3, size - 3), radius=r - 2, fill=accent)
        d.rounded_rectangle((4, 4, size - 5, size - 5), radius=max(1, r - 4), fill=INK)
        d.rounded_rectangle((6, 6, size - 7, size - 7), radius=max(1, r - 5), fill=CLEAR)
    elif thickness == 4:
        d.rounded_rectangle((2, 2, size - 3, size - 3), radius=max(1, r - 2), fill=accent)
        d.rounded_rectangle((3, 3, size - 4, size - 4), radius=max(1, r - 3), fill=INK)
        d.rounded_rectangle((4, 4, size - 5, size - 5), radius=max(1, r - 3), fill=CLEAR)
    elif thickness == 3:
        d.rounded_rectangle((1, 1, size - 2, size - 2), radius=max(1, r - 1), fill=accent)
        d.rounded_rectangle((2, 2, size - 3, size - 3), radius=1, fill=INK)
        d.rounded_rectangle((3, 3, size - 4, size - 4), radius=1, fill=CLEAR)
    else:
        d.rounded_rectangle((1, 1, size - 2, size - 2), radius=1, fill=accent)
        d.rounded_rectangle((2, 2, size - 3, size - 3), radius=1, fill=CLEAR)
    return img


VARIANTS = [
    (40, 6, ""),
    (28, 4, "md-"),
    (22, 3, "sm-"),
]

for name, col in ACCENTS.items():
    for size, thickness, prefix in VARIANTS:
        make_frame(size, thickness, col).save(os.path.join(OUT, "frame-%s%s.png" % (prefix, name)))

# 预览板：放大 4 倍
sheet = Image.new("RGB", (40 * 4 * 6, 40 * 4 * 6), (13, 10, 31))
x = 10
for name in ["blue", "gold", "dim", "pink"]:
    for prefix, size in [("", 40), ("md-", 28), ("sm-", 22)]:
        im = Image.open(os.path.join(OUT, "frame-%s%s.png" % (prefix, name)))
        big = im.resize((size * 4, size * 4), Image.NEAREST)
        sheet.paste(big, (x, 10), big)
        x += size * 4 + 12
    x += 20
sheet.save(os.path.join(OUT, "..", "tools", "frames-preview.png"))
print("frames done")
