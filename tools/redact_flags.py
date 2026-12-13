"""Make copies of the flags with the lettering that names the state blacked out (used only by the Flag quiz).
Coordinates are pixels on the 1200px-wide pictures in flags/full. Run from the repo root: python3 tools/redact_flags.py"""
import math
from PIL import Image, ImageDraw

def box(x1, y1, x2, y2):
    return ('box', (x1, y1, x2, y2))

def line(width, *points):
    return ('line', width, points)

def ribbon(x1, x2, y1, y2):          # covers a curved red ribbon, following its shape column by column
    return ('ribbon', (x1, y1, x2, y2))

def ring(cx, cy, inner, outer, start=0, end=360):   # degrees clockwise from 3 o'clock
    steps = [start + (end - start) * i / 90 for i in range(91)]
    at = lambda r, a: (cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a)))
    return ('poly', [at(outer, a) for a in steps] + [at(inner, a) for a in reversed(steps)])

COVER = {
    'AR': [box(372, 335, 830, 405)],
    'CA': [box(190, 548, 612, 628)],
    'FL': [ring(600, 400, 165, 199, -38, 27)],
    'IA': [box(478, 596, 716, 670)],
    'ID': [ring(598, 442, 155, 206, -14, 60), line(52, (640, 757), (680, 754), (725, 747), (772, 733))],
    'IL': [box(445, 586, 756, 652)],
    'IN': [line(46, (516, 170), (548, 138), (598, 122), (648, 138), (682, 170))],
    'KS': [box(366, 576, 836, 690)],
    'KY': [ring(604, 305, 158, 208, -74, -6)],
    'ME': [line(52, (510, 588), (545, 608), (592, 616), (640, 608), (676, 588))],
    'MT': [box(228, 128, 972, 222)],
    'NC': [box(42, 348, 124, 470), box(284, 348, 368, 470)],          # the N and C initials
    'ND': [ribbon(318, 884, 690, 938)],
    'NE': [ring(600, 362, 220, 268, -29, 37)],
    'NH': [ring(600, 400, 177, 219, -62, 54)],
    'NV': [line(46, (193, 278), (225, 292), (256, 297), (290, 292), (322, 278))],
    'OK': [box(300, 622, 896, 708)],
    'OR': [line(100, (690, 112), (770, 118), (860, 135), (940, 144), (1005, 145))],
    'SD': [ring(600, 375, 198, 308), ring(600, 375, 130, 167, 232, 355)],   # name and Mount Rushmore motto
    'VA': [line(52, (503, 248), (540, 215), (600, 201), (660, 215), (708, 250))],
    'VT': [box(543, 548, 656, 578)],
    'WA': [ring(600, 357, 168, 222, -38, 66)],
    'WI': [box(272, 52, 932, 162)],
    'WV': [line(48, (562, 180), (610, 171), (660, 170), (705, 174), (744, 182))],
    'WY': [ring(563, 358, 93, 122, 176, 262)],
}
INK = (20, 20, 15, 255)

for code, shapes in COVER.items():
    im = Image.open(f'flags/full/{code}.webp').convert('RGBA')
    draw = ImageDraw.Draw(im)
    for shape in shapes:
        if shape[0] == 'box':
            draw.rounded_rectangle(shape[1], radius=10, fill=INK)
        elif shape[0] == 'ribbon':
            x1, y1, x2, y2 = shape[1]
            px = im.load()
            for x in range(x1, x2):
                red = [y for y in range(y1, y2) if px[x, y][0] > 180 and px[x, y][1] < 80 and px[x, y][2] < 100]
                if red:
                    draw.line([(x, min(red)), (x, max(red))], fill=INK, width=1)
        elif shape[0] == 'poly':
            draw.polygon(shape[1], fill=INK)
        else:
            width, points = shape[1], shape[2]
            draw.line(points, fill=INK, width=width, joint='curve')
            for x, y in (points[0], points[-1]):
                draw.ellipse((x - width / 2, y - width / 2, x + width / 2, y + width / 2), fill=INK)
    im.save(f'flags/quiz/full/{code}.webp', quality=82, method=6)
    small = im.copy()
    small.thumbnail((520, 400), Image.LANCZOS)
    small.save(f'flags/quiz/{code}.webp', quality=80, method=6)
print(' '.join(sorted(COVER)))
