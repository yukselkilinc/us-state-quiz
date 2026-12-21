"""Make the city flags shown in the Capital quiz (flags/city/XX.webp small, flags/city/full/XX.webp large).
Usage, from the repo root:  python3 tools/build_city_flags.py FOLDER_WITH_THE_SOURCE_PICTURES

Only capitals with an official, current city flag are here; the others are left out on purpose (the quiz shows
nothing for them). XX is the state's abbreviation. Raleigh has two sides, so North Carolina gets NC and NC2.
Wherever lettering would name the state (or give its initials), it is blacked out, like the state flags in the
Flag quiz (tools/redact_flags.py). Coordinates are pixels on the picture after it is scaled to at most 1200 wide;
the small pictures that are already narrower than that keep their own size."""
import math, os, sys
from PIL import Image, ImageDraw

SOURCES = {
    'AL': 'Flag_of_Montgomery,_Alabama_(current).svg.webp',
    'AZ': 'Flag_of_Phoenix,_Arizona.svg.webp',
    'AR': 'Flag_of_Little_Rock,_Arkansas.svg.webp',
    'CA': 'Flag_of_Sacramento,_California.svg.webp',
    'CO': 'Flag_of_Denver,_Colorado.svg.webp',
    'CT': 'Flag_of_Hartford,_Connecticut.svg.webp',
    'GA': 'Flag_of_Atlanta.svg.webp',
    'ID': 'Flag_of_Boise,_Idaho.gif',
    'IL': 'Flag_of_Springfield,_Illinois.svg.webp',
    'IN': 'Flag_of_Indianapolis.svg.webp',
    'IA': 'Flag_of_Des_Moines,_Iowa.svg.webp',
    'KS': 'Flag_of_Topeka,_Kansas.svg.webp',
    'KY': 'Flag_of_Frankfort,_Kentucky.svg.webp',
    'LA': 'Flag_of_Baton_Rouge,_Louisiana.svg.webp',
    'AK': 'Flag_of_Juneau__Alaska.svg.webp',
    'DE': 'Flag_of_Dover__Delaware.gif',
    'FL': 'Flag_of_Tallahassee__Florida.svg.webp',
    'HI': 'Flag_of_Honolulu__Hawaii.svg.webp',
    'MT': 'Flag_of_Helena__Montana.gif',
    'OK': 'Flag_of_Oklahoma_City__Oklahoma.png',
    'SD': 'Flag_of_Pierre__South_Dakota.png',
    'WA': 'Flag_of_Olympia__Washington.jpeg',
    'WV': 'Flag_of_Charleston__West_Virginia.svg.webp',
    'WY': 'Flag_of_Cheyenne__Wyoming.svg.webp',
    'ME': 'AugustaMeflag.png',
    'MD': 'Flag_of_Annapolis,_Maryland.svg.webp',
    'MA': 'Flag_of_Boston.svg.webp',
    'MI': 'Flag_of_Lansing,_Michigan.svg.webp',
    'MN': 'Flag_of_Saint_Paul,_Minnesota.svg.webp',
    'MS': 'Flag_of_Jackson,_Mississippi.svg.webp',
    'MO': 'Flag_of_Jefferson_City,_Missouri.svg.webp',
    'NE': 'Flag_of_Lincoln,_Nebraska_(2022).svg.webp',
    'NV': 'Flag_of_Carson_City,_Nevada.jpg',
    'NH': 'Flag_of_Concord,_New_Hampshire.jpeg',
    'NJ': 'Flag_of_Trenton,_New_Jersey.svg.webp',
    'NM': 'Santa_Fe_New_Mexico_flag.jpg',
    'NY': 'Flag_of_Albany,_New_York.svg.webp',
    'NC': 'Flag_of_Raleigh,_North_Carolina(rear).svg.webp',            # the side with the city seal
    'NC2': 'Flag_of_Raleigh,_North_Carolina_(reverse).svg.webp',       # the side with the coat of arms
    'ND': 'Flag_of_Bismarck,_North_Dakota.svg.webp',
    'OH': 'Flag_of_Columbus,_Ohio.svg.webp',
    'OR': 'Flag_of_Salem,_Oregon_2022.svg.webp',
    'PA': 'Flag_of_Harrisburg,_Pennsylvania.svg.webp',
    'RI': 'Flag_of_Providence,_Rhode_Island.png',
    'SC': 'Flag_of_Columbia,_South_Carolina.svg.webp',
    'TN': 'Flag_of_Nashville.png',
    'TX': 'Flag_of_Austin,_Texas.svg.webp',
    'UT': 'Flag_of_Salt_Lake_City_(2020).svg.webp',
    'VT': 'Flag_of_Montpelier,_Vermont.svg.webp',
    'VA': 'Flag_of_Richmond,_Virginia.svg.webp',
    'WI': 'Flag_of_Madison,_Wisconsin_(2018\u2013present).svg.webp',
}

def box(x1, y1, x2, y2):
    return ('box', (x1, y1, x2, y2))

def line(width, *points):
    return ('line', width, points)

def ring(cx, cy, inner, outer, start=0, end=360):   # degrees clockwise from 3 o'clock
    steps = [start + (end - start) * i / 90 for i in range(91)]
    at = lambda r, a: (cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a)))
    return ('poly', [at(outer, a) for a in steps] + [at(inner, a) for a in reversed(steps)])

COVER = {
    'AK': [box(495, 424, 748, 478)],                                 # ALASKA'S
    'DE': [ring(473, 283, 87, 112, 50, 130), box(418, 346, 534, 367)],   # Delaware, CAPITAL OF THE FIRST STATE
    'HI': [ring(600, 400, 220, 274, 36, 146)],                       # STATE OF HAWAII
    'WY': [ring(600, 358, 127, 161, 208, 332), ring(600, 358, 127, 161, 58, 118)],   # THE EQUALITY STATE, WYOMING
    'AR': [ring(425, 372, 162, 208, 46, 134)],                       # ARKANSAS (with its two dots)
    'CT': [ring(597, 340, 187, 247, 40, 142)],                       # CONNECTICUT
    'GA': [ring(596, 353, 163, 213, 47, 72)],                        # the GA in ATLANTA GA
    'IL': [box(738, 598, 1110, 684)],                                # ILLINOIS
    'MI': [ring(598, 383, 211, 258, 38, 148)],                       # MICHIGAN
    'NC': [ring(601, 356, 83, 110, 20, 160)],                        # NORTH CAROLINA
    'ND': [box(540, 442, 970, 502)],                                 # NORTH DAKOTA
    'NH': [line(26, (104, 153), (125, 168), (142, 180), (159, 190), (191, 193), (225, 190), (250, 178), (266, 155))],
    'NV': [box(58, 191, 152, 226)],                                  # NEVADA
    'OH': [ring(599, 314, 122, 168, -78, -36)],                      # "Ohio" in Columbus, Ohio
    'PA': [ring(602, -15, 676, 790, 44, 64.3)],                      # the ",PA" in HARRISBURG,PA
}
INK = (20, 20, 15, 255)

def build(src_dir, out_dir='flags/city'):
    os.makedirs(out_dir + '/full', exist_ok=True)
    for code, name in SOURCES.items():
        path = os.path.join(src_dir, name)
        if not os.path.exists(path):                      # some unzip tools write the en dash as #U2013
            path = os.path.join(src_dir, name.replace('\u2013', '#U2013'))
        im = Image.open(path).convert('RGBA')
        if im.width > 1200:
            im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
        draw = ImageDraw.Draw(im)
        for shape in COVER.get(code, []):
            if shape[0] == 'box':
                draw.rounded_rectangle(shape[1], radius=6, fill=INK)
            elif shape[0] == 'poly':
                draw.polygon(shape[1], fill=INK)
            else:
                width, points = shape[1], shape[2]
                draw.line(points, fill=INK, width=width, joint='curve')
                for x, y in (points[0], points[-1]):
                    draw.ellipse((x - width / 2, y - width / 2, x + width / 2, y + width / 2), fill=INK)
        im.save(f'{out_dir}/full/{code}.webp', quality=82, method=6)
        small = im.copy()
        small.thumbnail((520, 400), Image.LANCZOS)
        small.save(f'{out_dir}/{code}.webp', quality=80, method=6)
    print(' '.join(SOURCES))

if __name__ == '__main__':
    build(sys.argv[1], *(sys.argv[2:3]))
