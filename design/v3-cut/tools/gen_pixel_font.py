"""生成 5x7 像素字体 PixelQuest.ttf（仅 ASCII，中文走系统字体回退）。"""
import struct, os, sys

OUT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets"))
os.makedirs(OUT, exist_ok=True)

G = {}

def g(ch, *rows):
    assert len(rows) == 7 and all(len(r) == 5 for r in rows), ch
    G[ch] = rows

g(' ', '.....', '.....', '.....', '.....', '.....', '.....', '.....')
g('!', '..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..')
g('"', '.#.#.', '.#.#.', '.....', '.....', '.....', '.....', '.....')
g('#', '.#.#.', '.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.#.#.')
g('$', '..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..')
g('%', '##..#', '##..#', '...#.', '..#..', '.#...', '#..##', '#..##')
g('&', '.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#')
g("'", '..#..', '..#..', '.....', '.....', '.....', '.....', '.....')
g('(', '...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.')
g(')', '.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...')
g('*', '.....', '..#..', '#.#.#', '.###.', '#.#.#', '..#..', '.....')
g('+', '.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....')
g(',', '.....', '.....', '.....', '.....', '.##..', '..#..', '.#...')
g('-', '.....', '.....', '.....', '#####', '.....', '.....', '.....')
g('.', '.....', '.....', '.....', '.....', '.....', '.##..', '.##..')
g('/', '....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....')
g('0', '.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.')
g('1', '..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.')
g('2', '.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####')
g('3', '####.', '....#', '....#', '.###.', '....#', '....#', '####.')
g('4', '...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.')
g('5', '#####', '#....', '####.', '....#', '....#', '#...#', '.###.')
g('6', '.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.')
g('7', '#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...')
g('8', '.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.')
g('9', '.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.')
g(':', '.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....')
g(';', '.....', '.##..', '.##..', '.....', '.##..', '..#..', '.#...')
g('<', '...#.', '..#..', '.#...', '#....', '.#...', '..#..', '...#.')
g('=', '.....', '.....', '#####', '.....', '#####', '.....', '.....')
g('>', '.#...', '..#..', '...#.', '....#', '...#.', '..#..', '.#...')
g('?', '.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..')
g('@', '.###.', '#...#', '#.###', '#.#.#', '#.###', '#....', '.###.')
g('A', '.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#')
g('B', '####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.')
g('C', '.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.')
g('D', '####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.')
g('E', '#####', '#....', '#....', '####.', '#....', '#....', '#####')
g('F', '#####', '#....', '#....', '####.', '#....', '#....', '#....')
g('G', '.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.')
g('H', '#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#')
g('I', '#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####')
g('J', '..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..')
g('K', '#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#')
g('L', '#....', '#....', '#....', '#....', '#....', '#....', '#####')
g('M', '#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#')
g('N', '#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#')
g('O', '.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.')
g('P', '####.', '#...#', '#...#', '####.', '#....', '#....', '#....')
g('Q', '.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#')
g('R', '####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#')
g('S', '.####', '#....', '#....', '.###.', '....#', '....#', '####.')
g('T', '#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..')
g('U', '#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.')
g('V', '#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..')
g('W', '#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#')
g('X', '#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#')
g('Y', '#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..')
g('Z', '#####', '....#', '...#.', '..#..', '.#...', '#....', '#####')
g('[', '.###.', '.#...', '.#...', '.#...', '.#...', '.#...', '.###.')
g('\\', '#....', '.#...', '.#...', '..#..', '...#.', '...#.', '....#')
g(']', '.###.', '...#.', '...#.', '...#.', '...#.', '...#.', '.###.')
g('^', '..#..', '.#.#.', '#...#', '.....', '.....', '.....', '.....')
g('_', '.....', '.....', '.....', '.....', '.....', '.....', '#####')
g('`', '.#...', '..#..', '.....', '.....', '.....', '.....', '.....')
g('{', '...##', '..#..', '..#..', '.#...', '..#..', '..#..', '...##')
g('|', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..')
g('}', '##...', '..#..', '..#..', '...#.', '..#..', '..#..', '##...')
g('~', '.....', '.....', '.#..#', '#.#.#', '#..#.', '.....', '.....')

# 小写字母复用大写形状（小字风格，等宽）
for c in 'abcdefghijklmnopqrstuvwxyz':
    G[c] = G[c.upper()]

MISSING = [chr(c) for c in range(32, 127) if chr(c) not in G]
if MISSING:
    print("missing glyphs:", MISSING)
    for c in MISSING:
        G[c] = G['?']

# ---------- 构建字形 ----------
UPM = 1000
PX = 100

def glyph_bytes(ch, is_notdef=False):
    if is_notdef:
        rows = G['0']
    else:
        rows = G[ch]
    rects = []
    for r, row in enumerate(rows):
        y0 = (6 - r) * PX
        for c, v in enumerate(row):
            if v == '#':
                rects.append((c * PX, y0, (c + 1) * PX, y0 + PX))

    if not rects:
        return struct.pack(">hhhhhH", 0, 0, 0, 0, 0, 0)  # 空字形

    pts = []
    contours = []
    for (x0, y0, x1, y1) in rects:
        start = len(pts)
        pts += [(x0, y0), (x0, y1), (x1, y1), (x1, y0)]
        contours.append(len(pts) - 1)

    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    xmin, xmax, ymin, ymax = min(xs), max(xs), min(ys), max(ys)

    out = bytearray()
    out += struct.pack(">hhhhh", len(rects), xmin, ymin, xmax, ymax)
    for e in contours:
        out += struct.pack(">H", e)
    out += struct.pack(">H", 0)  # instructions length

    # flags: on-curve, no short vectors
    flags = bytes([0x01] * len(pts))
    out += flags

    prev = (0, 0)
    for (x, y) in pts:
        out += struct.pack(">h", x - prev[0])
        prev = (x, prev[1])
    prev = (0, 0)
    for (x, y) in pts:
        out += struct.pack(">h", y - prev[1])
        prev = (prev[0], y)

    while len(out) % 4:
        out += b'\0'
    return bytes(out)


codepoints = list(range(32, 127))
# gid: 0 = .notdef, 1..95 = codepoints 32..126
glyph_list = [glyph_bytes('0', True)]
for cp in codepoints:
    glyph_list.append(glyph_bytes(chr(cp)))

num_glyphs = len(glyph_list)

# 计算 loca / glyf
glyf = bytearray()
loca = [0]
for gdata in glyph_list:
    glyf += gdata
    loca.append(len(glyf))

# maxp 统计
import re
max_pts = 0
max_con = 0
# 从 glyph 里不好反推，直接按 rects 算
def counts(ch):
    rows = G[ch]
    rects = sum(row.count('#') for row in rows)
    return rects * 4, rects
for cp in codepoints:
    pt, co = counts(chr(cp))
    max_pts = max(max_pts, pt)
    max_con = max(max_con, co)

# ---------- tables ----------
def pad4(b):
    return b + b'\0' * ((4 - len(b) % 4) % 4)

def checksum(b):
    b = pad4(b)
    return sum(struct.unpack('>%dI' % (len(b) // 4), b)) & 0xFFFFFFFF

# head (checkSumAdjustment 先填 0)
head = struct.pack(">IIIIHHQQhhhhHHhhh",
    0x00010000, 0x00010000, 0, 0x5F0F3CF5, 0x0003, UPM,
    0, 0, 0, 0, 500, 700, 0, 8, 2, 1, 0)

# hhea
hhea = struct.pack(">IhhhhhhhhhhhhhhhH",
    0x00010000, 1000, -200, 200, 600,
    0, 0, 500,
    1, 0, 0,
    0, 0, 0, 0,
    0, num_glyphs)

# maxp
maxp = struct.pack(">IHHHHHHHHHHHHHH",
    0x00010000, num_glyphs, max_pts, max_con,
    0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0)

# hmtx
hmtx = b''.join(struct.pack(">Hh", 600, 0) for _ in range(num_glyphs))

# cmap format 4
sub = struct.pack(">HHHHHHH", 4, 32, 0, 4, 4, 1, 0)
sub += struct.pack(">HH", 126, 0xFFFF)
sub += struct.pack(">H", 0)
sub += struct.pack(">HH", 32, 0xFFFF)
sub += struct.pack(">HH", 65505, 1)
sub += struct.pack(">HH", 0, 0)
sub = sub[0:2] + struct.pack(">H", len(sub)) + sub[4:]  # 修正 length（32）
cmap = struct.pack(">HHHHI", 0, 1, 3, 1, 12) + sub

# loca (long)
loca_data = b''.join(struct.pack(">I", x) for x in loca)

# name
strings = {
    1: "PixelQuest",
    2: "Regular",
    4: "PixelQuest Regular",
    6: "PixelQuest-Regular",
}
records = b''
str_blob = b''
for nid, text in strings.items():
    data = text.encode("utf-16-be")
    records += struct.pack(">HHHHHH", 3, 1, 0x409, nid, len(data), len(str_blob) + 6 + 12 * len(strings))
    str_blob += data
name = struct.pack(">HHH", 0, len(strings), 6 + 12 * len(strings)) + records + str_blob

# post
post = struct.pack(">IihhIIIII", 0x00030000, 0, 0, 0, 1, 0, 0, 0, 0)

# OS/2 v4
os2 = bytearray()
for v in [4, 600, 400, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0]:
    os2 += struct.pack(">H", v & 0xFFFF)
os2 += bytes([0, 0, 0, 0, 0, 0, 0, 0, 0, 0])          # panose
os2 += struct.pack(">IIII", 1, 0, 0, 0)               # unicode ranges
os2 += b"PIXL"                                         # vendor
os2 += struct.pack(">HHH", 0x0040, 32, 126)            # fsSelection, first, last
os2 += struct.pack(">hhh", 1000, -200, 200)            # typo
os2 += struct.pack(">HH", 1000, 200)                   # win
os2 += struct.pack(">II", 1, 0)                        # codepage ranges
os2 += struct.pack(">hh", 500, 700)                    # sxHeight, sCapHeight
os2 += struct.pack(">HHH", 0, 32, 0)                   # default, break, maxContext
os2 = bytes(os2)

tables = {
    b'OS/2': os2,
    b'cmap': cmap,
    b'glyf': bytes(glyf),
    b'head': head,
    b'hhea': hhea,
    b'hmtx': hmtx,
    b'loca': loca_data,
    b'maxp': maxp,
    b'name': name,
    b'post': post,
}

# ---------- 组装 sfnt ----------
tags = sorted(tables.keys())
num_tables = len(tags)
import math
pow2 = int(math.floor(math.log2(num_tables)))
search_range = pow2 * 16
entry_selector = pow2
range_shift = num_tables * 16 - search_range

header = struct.pack(">IHHHH", 0x00010000, num_tables, search_range, entry_selector, range_shift)
offset = 12 + 16 * num_tables

records = b''
body = b''
for tag in tags:
    data = tables[tag]
    records += struct.pack(">4sIII", tag, checksum(data), offset, len(data))
    padded = pad4(data)
    body += padded
    offset += len(padded)

font = bytearray(header + records + body)

# 设置 head.checkSumAdjustment
total = checksum(bytes(font))
adj = (0xB1B0AFBA - total) & 0xFFFFFFFF

# head 的偏移
head_off = 12 + 16 * num_tables
for i, tag in enumerate(tags):
    if tag == b'head':
        head_off += sum(len(pad4(tables[t])) for t in tags[:i])
        break
font[head_off + 8:head_off + 12] = struct.pack(">I", adj)

out_path = os.path.join(OUT, "pixelquest.ttf")
open(out_path, "wb").write(bytes(font))
print("wrote", out_path, len(font), "bytes,", num_glyphs, "glyphs")
