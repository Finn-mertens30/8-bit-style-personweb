"""生成 V3 的像素卡片边框（9-slice 用）。

结构（主框 8px）：外黑 2 + 彩色厚边 4（左上亮 / 右下暗）+ 内黑 2，四角阶梯切角。
中框 6px：外黑 2 + 彩边 2 + 内黑 2。
小框 4px：外黑 1 + 彩边 2 + 内黑 1。
"""
import os
from PIL import Image

OUT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets"))
os.makedirs(OUT, exist_ok=True)

INK = (0, 0, 0, 255)
CLEAR = (0, 0, 0, 0)

# (亮色, 暗色)
ACCENTS = {
    "blue": ((90, 118, 196, 255), (31, 43, 86, 255)),
    "gold": ((255, 242, 122, 255), (184, 138, 0, 255)),
    "dim": ((110, 118, 154, 255), (43, 49, 72, 255)),
    "pink": ((255, 158, 197, 255), (176, 75, 118, 255)),
}


def inside(x, y, size, inset, r):
    """像素中心在圆角矩形内。"""
    cx, cy = x + 0.5, y + 0.5
    lo, hi = inset, size - inset
    if cx < lo or cx > hi or cy < lo or cy > hi:
        return False
    dx = 0.0
    if cx < lo + r:
        dx = lo + r - cx
    elif cx > hi - r:
        dx = cx - (hi - r)
    dy = 0.0
    if cy < lo + r:
        dy = lo + r - cy
    elif cy > hi - r:
        dy = cy - (hi - r)
    return dx * dx + dy * dy <= r * r


def make_card_frame(size, tier, light, dark):
    """tier: main / md / sm"""
    if tier == "main":
        T, outer, rim, inner, hole_r = 8, 2, 4, 2, 2
    elif tier == "md":
        T, outer, rim, inner, hole_r = 6, 2, 2, 2, 2
    else:
        T, outer, rim, inner, hole_r = 4, 1, 2, 1, 1
    outer_r = T - 1
    mid1 = outer
    mid2 = outer + rim
    img = Image.new("RGBA", (size, size), CLEAR)
    px = img.load()
    for y in range(size):
        for x in range(size):
            if not inside(x, y, size, 0, outer_r):
                continue
            col = INK
            if inside(x, y, size, mid1, max(1, outer_r - mid1)):
                if inside(x, y, size, mid2, max(1, outer_r - mid2)):
                    if inside(x, y, size, T, hole_r):
                        col = CLEAR
                    else:
                        col = INK
                else:
                    # 彩边：左上亮，右下暗
                    if min(y, x) <= min(size - 1 - y, size - 1 - x):
                        col = light
                    else:
                        col = dark
            px[x, y] = col
    return img


VARIANTS = [
    ("main", 56, ""),
    ("md", 40, "md-"),
    ("sm", 28, "sm-"),
]

for name, (light, dark) in ACCENTS.items():
    for tier, size, prefix in VARIANTS:
        make_card_frame(size, tier, light, dark).save(os.path.join(OUT, "frame-%s%s.png" % (prefix, name)))

# 预览板
W = 56 * 5 * 6
sheet = Image.new("RGB", (W, 56 * 5), (13, 10, 31))
x = 10
for name in ["blue", "gold", "dim", "pink"]:
    for prefix, size in [("", 56), ("md-", 40), ("sm-", 28)]:
        im = Image.open(os.path.join(OUT, "frame-%s%s.png" % (prefix, name)))
        big = im.resize((size * 5, size * 5), Image.NEAREST)
        if x + size * 5 > W:
            break
        sheet.paste(big, (x, 0), big)
        x += size * 5 + 8
    x += 24
sheet.save(os.path.join(OUT, "..", "tools", "frames-preview.png"))
print("bevel card frames done")
