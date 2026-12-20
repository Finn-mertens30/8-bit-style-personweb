from PIL import Image, ImageDraw
import os

W = H = 32
img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(img)

# --- background: vertical gradient + faint pixel grid ---
for y in range(H):
    t = y / (H - 1)
    d.line([(0, y), (W - 1, y)], fill=(int(13 - 6 * t), int(22 - 9 * t), int(38 - 14 * t), 255))
for x in range(0, W, 8):
    d.line([(x, 0), (x, H - 1)], fill=(120, 170, 255, 12))
for y in range(0, H, 8):
    d.line([(0, y), (W - 1, y)], fill=(120, 170, 255, 12))

# --- hood ---
d.ellipse((4, 2, 27, 24), fill=(21, 33, 57, 255))
d.ellipse((5, 3, 26, 23), fill=(33, 51, 86, 255))
d.ellipse((7, 5, 24, 21), fill=(43, 66, 110, 255))
# hood opening (inner shadow)
d.ellipse((9, 7, 22, 20), fill=(9, 14, 26, 255))
d.ellipse((10, 8, 21, 19), fill=(18, 27, 46, 255))

# --- face ---
d.rectangle((11, 10, 20, 18), fill=(240, 201, 162, 255))
d.rectangle((11, 15, 20, 18), fill=(214, 168, 128, 255))
d.point((13, 17), fill=(188, 140, 104, 255))
d.point((18, 17), fill=(188, 140, 104, 255))
d.rectangle((15, 16, 16, 16), fill=(176, 124, 92, 255))

# --- eyes (glowing) ---
d.rectangle((13, 13, 14, 14), fill=(53, 231, 255, 255))
d.rectangle((17, 13, 18, 14), fill=(53, 231, 255, 255))
d.point((13, 12), fill=(150, 246, 255, 255))
d.point((17, 12), fill=(150, 246, 255, 255))

# --- shoulders / jacket ---
d.rectangle((2, 21, 29, 31), fill=(18, 28, 49, 255))
d.rectangle((3, 20, 28, 22), fill=(27, 41, 68, 255))
d.rectangle((10, 21, 21, 24), fill=(38, 58, 96, 255))
d.rectangle((15, 21, 16, 24), fill=(49, 74, 120, 255))
# chest emblem
d.rectangle((15, 26, 16, 27), fill=(53, 231, 255, 255))
d.point((14, 26), fill=(30, 120, 150, 255))
d.point((17, 27), fill=(30, 120, 150, 255))

out_dir = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets"))
os.makedirs(out_dir, exist_ok=True)
big = img.resize((512, 512), Image.NEAREST)
big.save(os.path.join(out_dir, "avatar-pixel.png"))
print("saved", os.path.join(out_dir, "avatar-pixel.png"))

