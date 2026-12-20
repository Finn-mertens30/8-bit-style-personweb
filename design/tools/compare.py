"""Side-by-side comparison sheet of the two skins."""
import os
from PIL import Image, ImageDraw, ImageFont

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
v1 = Image.open(os.path.join(BASE, "preview", "home-1440.png")).convert("RGB")
v2 = Image.open(os.path.join(BASE, "preview", "v2-8bit-1440.png")).convert("RGB")

TOP = 1420          # how many css px of each page to show
PANEL_W = 760
pad, gap, header = 40, 24, 86

def panel(im):
    crop = im.crop((0, 0, im.size[0], min(TOP, im.size[1])))
    h = int(crop.size[1] * PANEL_W / crop.size[0])
    return crop.resize((PANEL_W, h), Image.LANCZOS)

p1, p2 = panel(v1), panel(v2)
H = header + max(p1.size[1], p2.size[1]) + pad
W = pad * 2 + PANEL_W * 2 + gap

sheet = Image.new("RGB", (W, H), (8, 10, 18))
d = ImageDraw.Draw(sheet)

font_path = r"C:\Windows\Fonts\msyhbd.ttc"
f_big = ImageFont.truetype(font_path, 26)
f_small = ImageFont.truetype(font_path, 15)

d.text((pad, 26), "V1 · 霓虹 HUD", font=f_big, fill=(232, 238, 255))
d.text((pad + 250, 34), "深空底 / 细线框 / 发光", font=f_small, fill=(139, 154, 184))
d.text((pad + PANEL_W + gap, 26), "V2 · 8-BIT 像素", font=f_big, fill=(255, 236, 39))
d.text((pad + PANEL_W + gap + 250, 34), "PICO-8 调色盘 / 硬边框 / 无渐变",
       font=f_small, fill=(194, 195, 199))

sheet.paste(p1, (pad, header))
sheet.paste(p2, (pad + PANEL_W + gap, header))

# hairline separator between the two panels
x = pad + PANEL_W + gap // 2
d.line((x, header, x, H - pad), fill=(40, 46, 70), width=2)

out = os.path.join(BASE, "preview", "compare.png")
sheet.save(out)
print("saved", out, sheet.size)
