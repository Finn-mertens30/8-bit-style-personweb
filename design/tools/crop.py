import sys
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
crop_w = int(sys.argv[3]) if len(sys.argv) > 3 else 0

im = Image.open(src).convert("RGB")
w, h = im.size
px = im.load()

# find the last row that contains the magenta marker (255,0,255)
found = -1
for y in range(h - 1, max(h - 20000, -1), -1):
    for x in range(0, w, 5):
        r, g, b = px[x, y]
        if r > 200 and g < 60 and b > 200:
            found = y
            break
    if found > 0:
        break

if found > 0:
    im = im.crop((0, 0, w, min(found + 1, h)))
    print("height cropped to", im.size)
else:
    print("marker not found, kept", im.size)

if crop_w and crop_w < im.size[0]:
    im = im.crop((0, 0, crop_w, im.size[1]))
    print("width cropped to", im.size)

im.save(dst)
