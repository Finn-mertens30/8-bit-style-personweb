"""生成五星卡用的 5 角像素星（12x12 逻辑 -> 24x24 导出）。"""
import os
import math
from PIL import Image, ImageDraw, ImageFilter

ASSETS = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets"))


def star_points(size, outer, inner):
    cx = cy = size / 2
    pts = []
    for i in range(10):
        ang = math.radians(-90 + i * 36)
        r = outer if i % 2 == 0 else inner
        pts.append((cx + r * math.cos(ang), cy + r * math.sin(ang)))
    return pts


size = 12
# 星形蒙版
mask = Image.new("L", (size, size), 0)
ImageDraw.Draw(mask).polygon(star_points(size, 4.6, 2.05), fill=255)
# 膨胀 1px 做黑色描边
outline = mask.filter(ImageFilter.MaxFilter(3))

img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
img.paste((0, 0, 0, 255), mask=outline)
img.paste((255, 236, 39, 255), mask=mask)
d = ImageDraw.Draw(img)
d.point((5, 5), fill=(255, 247, 150, 255))
d.point((6, 7), fill=(255, 163, 0, 255))
img.resize((24, 24), Image.NEAREST).save(os.path.join(ASSETS, "star5.png"))
img.resize((24, 24), Image.NEAREST).resize((168, 168), Image.NEAREST).save(
    os.path.join(ASSETS, "..", "tools", "star5-preview.png")
)
print("star5 done")
