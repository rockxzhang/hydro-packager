# -*- coding: utf-8 -*-
"""Generate an IT-style app icon for hydro-packager -> build/icon.png + build/icon.ico"""
from PIL import Image, ImageDraw, ImageFilter
import os

S = 1024
BG_TOP = (20, 32, 70)      # deep navy
BG_BOT = (79, 140, 255)    # bright blue
WHITE = (255, 255, 255)
BLUE = (79, 140, 255)
DARK = (16, 22, 40)
GREEN = (84, 200, 120)

# ---- vertical gradient background ----
grad = Image.new('RGB', (1, S))
px = grad.load()
for y in range(S):
    t = y / (S - 1)
    px[0, y] = tuple(int(BG_TOP[i] + (BG_BOT[i] - BG_TOP[i]) * t) for i in range(3))
grad = grad.resize((S, S))

# rounded-square mask
mask = Image.new('L', (S, S), 0)
md = ImageDraw.Draw(mask)
md.rounded_rectangle([0, 0, S - 1, S - 1], radius=190, fill=255)
img = Image.new('RGB', (S, S), (0, 0, 0))
img.paste(grad, (0, 0), mask)

d = ImageDraw.Draw(img)

# ---- faint circuit grid ----
for gx in range(70, S, 150):
    d.line([(gx, 0), (gx, S)], fill=(255, 255, 255, 22), width=3)
for gy in range(70, S, 150):
    d.line([(0, gy), (S, gy)], fill=(255, 255, 255, 22), width=3)

# circuit nodes (small circles) with connecting short lines
def node(x, y, c=(255, 255, 255)):
    d.ellipse([x - 14, y - 14, x + 14, y + 14], fill=c)
    d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=BG_TOP)
for (nx, ny) in [(140, 140), (S - 140, 140), (140, S - 140), (S - 140, S - 140)]:
    d.line([(nx, ny), (S - 140, 140) if ny == 140 else (S - 140, S - 140)], fill=(255, 255, 255, 40), width=4)
    node(nx, ny)

# ---- center white card (with shadow) ----
card = Image.new('RGBA', (S, S), (0, 0, 0, 0))
cd = ImageDraw.Draw(card)
cd.rounded_rectangle([190, 180, 834, 844], radius=110, fill=(255, 255, 255, 255))
# subtle inner border
cd.rounded_rectangle([190, 180, 834, 844], radius=110, outline=(220, 228, 245, 255), width=6)
card = card.filter(ImageFilter.GaussianBlur(1))
img.paste(card, (0, 0), card)
d = ImageDraw.Draw(img)

# ---- code bracket `</>` in blue on the card ----
def chevron(x, y0, y1, dir_sign, thick=30):
    # '<' or '>' as two thick strokes meeting at the point
    mid = (y0 + y1) / 2
    if dir_sign < 0:  # '<'
        d.line([(x + 48, y0), (x, mid)], fill=BLUE, width=thick)
        d.line([(x, mid), (x + 48, y1)], fill=BLUE, width=thick)
    else:             # '>'
        d.line([(x - 48, y0), (x, mid)], fill=BLUE, width=thick)
        d.line([(x, mid), (x - 48, y1)], fill=BLUE, width=thick)

y0, y1 = 380, 660
chevron(370, y0, y1, -1)          # <
# slash /
d.line([(475, 635), (585, 400)], fill=BLUE, width=32)
chevron(660, y0, y1, +1)          # >

# ---- package box (small) on lower-right of card ----
b0_x, b0_y, bw = 700, 560, 150
# top face (lighter)
d.polygon([(b0_x, b0_y), (b0_x + bw / 2, b0_y - 60), (b0_x + bw, b0_y), (b0_x + bw / 2, b0_y + 60)], fill=(150, 190, 255))
# left face
d.polygon([(b0_x, b0_y), (b0_x + bw / 2, b0_y + 60), (b0_x + bw / 2, b0_y + 60 + 120), (b0_x, b0_y + 120)], fill=(110, 160, 250))
# right face
d.polygon([(b0_x + bw, b0_y), (b0_x + bw / 2, b0_y + 60), (b0_x + bw / 2, b0_y + 180), (b0_x + bw, b0_y + 120)], fill=(80, 130, 230))

# ---- green check on the box ----
d.line([(b0_x + 60, b0_y + 120), (b0_x + 80, b0_y + 150)], fill=GREEN, width=22)
d.line([(b0_x + 80, b0_y + 150), (b0_x + 120, b0_y + 90)], fill=GREEN, width=22)

# save PNG + ICO
outdir = os.path.dirname(os.path.abspath(__file__))
png_p = os.path.join(outdir, 'icon.png')
ico_p = os.path.join(outdir, 'icon.ico')
img.save(png_p)
img.save(ico_p, sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
print('wrote', png_p)
print('wrote', ico_p)
