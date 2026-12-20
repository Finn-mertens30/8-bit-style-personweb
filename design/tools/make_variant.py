"""Derive mockup-8bit.html from mockup.html without touching the source file."""
import re, os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = os.path.join(BASE, "mockup.html")
dst = os.path.join(BASE, "mockup-8bit.html")

html = open(src, encoding="utf-8").read()

# 1. swap the stylesheet
html, n = re.subn(r"<style>.*?</style>",
                  '<link rel="stylesheet" href="skin-8bit.css">',
                  html, count=1, flags=re.S)
assert n == 1, "style block not found"

# 2. swap the avatar sprite
html = html.replace("assets/avatar-pixel.png", "assets/avatar-8bit.png")

# 3. drop the neon SVG covers (8-bit skin uses pixel-art PNG covers)
html, n = re.subn(r'<svg class="art-svg".*?</svg>\s*', "", html, flags=re.S)
print("svgs removed:", n)

# 4. title
html = html.replace("NOVA//LOG — 林默的个人站 · 设计稿 v1",
                    "NOVA//LOG — 林默的个人站 · 设计稿 v2（8-BIT）")

open(dst, "w", encoding="utf-8", newline="").write(html)
print("written", dst, len(html))
