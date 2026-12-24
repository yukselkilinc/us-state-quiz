#!/usr/bin/env python3
"""Downloads one freely licensed photo per landmark from Wikipedia / Wikimedia Commons, most popular first.

Popularity = the article's Wikipedia page views over the last 60 days. An article is accepted only if its
introduction names the state (or it is listed in tools/photo_overrides.json) and its title matches the landmark.
Writes photos/<ST>/<slug>.webp, photos.js, PHOTO_CREDITS.md and tools/photo_report.json (what matched what).
Run again at any time: pictures already downloaded are kept. Needs Pillow."""
import html, io, json, os, re, subprocess, sys, time, unicodedata, urllib.error, urllib.parse, urllib.request
from PIL import Image, ImageOps

API = 'https://en.wikipedia.org/w/api.php'
AGENT = 'us-state-quiz-photos/1.0 (https://github.com/yukselkilinc/us-state-quiz)'
FREE = re.compile(r'^(cc0|cc[- ]by([- ]sa)?[- ]\d|public domain|pd\b|no restrictions|fal\b)', re.I)
STOP = set('the of and a at in on national state park historic site monument museum memorial center house'.split())

def get(url, raw=False):
    for attempt in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': AGENT}), timeout=60) as r:
                data = r.read()
            time.sleep(1)
            return data if raw else json.loads(data)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503) or attempt == 5:
                raise
            wait = int(e.headers.get('Retry-After') or 0) or 5 * 2 ** attempt
            print(f'HTTP {e.code}, waiting {wait}s', flush=True)
            time.sleep(wait)
        except (urllib.error.URLError, TimeoutError):
            if attempt == 5:
                raise
            time.sleep(5 * 2 ** attempt)

def api(**params):
    params.update(action='query', format='json', formatversion='2')
    return get(API + '?' + urllib.parse.urlencode(params)).get('query', {})

def plain(t):
    t = unicodedata.normalize('NFKD', t.replace('ʻ', ''))
    return ''.join(c for c in t if not unicodedata.combining(c)).lower()

def words(t):
    all_ = set(re.findall(r'[a-z0-9]+', plain(t)))
    return all_ - STOP or all_

def landmarks():
    text = open('landmarks.js', encoding='utf-8').read()
    for st, block in re.findall(r'^([A-Z]{2}):`(.*?)`', text, re.S | re.M):
        for line in block.split('\n'):
            _, name, city = line.split('|')
            yield st, name, city.lstrip('~')

def states():
    return dict(re.findall(r'"a":"(\w\w)","n":"([^"]+)"', open('data.js', encoding='utf-8').read()))

PROPS = dict(prop='pageimages|extracts|pageprops', piprop='name', pilicense='free',
             exintro=1, explaintext=1, exlimit='max', ppprop='disambiguation', redirects=1)

def query(**params):
    """One query, following continuation so no property is missing. Returns (pages by title, title renames)."""
    found, renamed, cont = {}, {}, {}
    while True:
        data = get(API + '?' + urllib.parse.urlencode(dict(params, **cont, action='query', format='json', formatversion='2')))
        q = data.get('query', {})
        for r in q.get('normalized', []) + q.get('redirects', []):
            renamed[r['from']] = r['to']
        for p in q.get('pages', []):
            old = found.setdefault(p['title'], {})
            for k, v in p.items():
                if isinstance(v, dict):
                    old.setdefault(k, {}).update(v)
                elif isinstance(v, list):
                    old.setdefault(k, []).extend(v)
                else:
                    old[k] = v
        if 'continue' not in data:
            return found, renamed
        cont = data['continue']

def by_title(titles, size, **params):
    """{asked title: page}, asking for many titles in one request."""
    out, titles = {}, sorted(set(titles))
    for i in range(0, len(titles), size):
        batch = titles[i:i + size]
        found, renamed = query(titles='|'.join(batch), **params)
        for asked in batch:
            t = asked
            for _ in range(4):
                t = renamed.get(t, t)
            if t in found:
                out[asked] = found[t]
    return out

def search(text):
    found, _ = query(generator='search', gsrsearch=text, gsrlimit=5, **PROPS)
    return sorted(found.values(), key=lambda p: p.get('index', 0))

def usable(page, name, state, forced):
    if page.get('missing') or 'disambiguation' in page.get('pageprops', {}):
        return False
    if not re.search(r'\.jpe?g$', page.get('pageimage', ''), re.I):
        return False                                   # logos, maps and drawings are usually svg or png
    if forced:
        return True
    return state in page.get('extract', '') and bool(words(name) & words(page['title']))

def short_name(name):
    return re.sub(r' \(.*\)$', '', name)

def resolve(name, city, state):
    short = short_name(name)
    for text in (f'{short} {city} {state}', f'{short} {state}'):
        for p in search(text):
            if usable(p, short, state, False):
                return p
    return None

def other_photo(images, name):
    """For an article that opens with a logo or map: a photo on it whose file name has the landmark's words."""
    skip = re.compile(r'logo|map|seal|sign|plan|poster|ticket|stamp|postcard|drawing|diagram|portrait', re.I)
    fits = [t[5:] for t in images if re.search(r'\.jpe?g$', t, re.I) and words(name) <= words(t[5:]) and not skip.search(t)]
    return sorted(fits)[0].replace(' ', '_') if fits else None

def credits(files):
    """{file: (thumbnail url, author, licence, source page)} for the freely licensed ones."""
    info = by_title(['File:' + f for f in files], 40, prop='imageinfo', iiprop='url|extmetadata', iiurlwidth=500)
    out = {}
    for f in files:
        if not info.get('File:' + f, {}).get('imageinfo'):
            continue
        i = info['File:' + f]['imageinfo'][0]
        meta = i.get('extmetadata', {})
        value = lambda k: ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', str(meta.get(k, {}).get('value', '')))).split())
        licence = value('LicenseShortName')
        if FREE.search(licence):
            out[f] = i['thumburl'], value('Artist')[:80] or 'Unknown author', licence, i['descriptionurl']
    return out

def slug(t):
    return re.sub(r'[^a-z0-9]+', '-', plain(t)).strip('-')

MATCHES = 'tools/photo_matches.json'    # which article each landmark matched, so a restart need not search again

def checkpoint():
    """In the GitHub Action, commit and push what there is so far."""
    if os.environ.get('CHECKPOINT'):
        subprocess.run(['bash', os.environ['CHECKPOINT']], check=False)

def save_matches(matches):
    with open(MATCHES, 'w', encoding='utf-8') as f:
        json.dump(matches, f, ensure_ascii=False, indent=0, sort_keys=True)

def deed(licence):
    """The page that states the terms of a licence ('' for public domain)."""
    t = licence.lower().replace('-', ' ')
    if t.startswith('cc0'):
        return 'https://creativecommons.org/publicdomain/zero/1.0/'
    m = re.match(r'cc by( sa)? (\d\.\d)( (igo|us))?$', t)
    if m:
        return f"https://creativecommons.org/licenses/by{'-sa' if m[1] else ''}/{m[2]}/{m[4] + '/' if m[4] else ''}"
    return 'https://artlibre.org/licence/lal/en/' if t == 'fal' else ''

def write(done):
    used = {d['file'] for d in done.values()}
    for root, _, files in os.walk('photos'):
        for name in files:
            if os.path.join(root, name).replace(os.sep, '/') not in used:
                os.remove(os.path.join(root, name))
    order = sorted(done, key=lambda k: (-done[k]['views'], k))
    with open('photos.js', 'w', encoding='utf-8') as f:
        f.write('// Generated by tools/fetch_landmark_photos.py, most viewed first. "ST|name": [file, author, licence, source page]\n')
        f.write('const PHOTOS=' + json.dumps({k: [done[k]['file'], done[k]['author'], done[k]['licence'], done[k]['source']] for k in order},
                                             ensure_ascii=False, separators=(',', ':')) + ';\n')
    with open('PHOTO_CREDITS.md', 'w', encoding='utf-8') as f:
        f.write('# Landmark photo credits\n\nFrom Wikimedia Commons, resized to 500 px wide and converted to WebP (the only change made). A resized copy keeps the licence of its original.\n\n')
        for k in order:
            d = done[k]
            lic = f"[{d['licence']}]({deed(d['licence'])})" if deed(d['licence']) else d['licence']
            f.write(f"- {k.replace('|', ': ')}: [photo]({d['source'].replace('(', '%28').replace(')', '%29')}) by {d['author'].replace('[', '(').replace(']', ')')}, {lic}\n")
    with open('tools/photo_report.json', 'w', encoding='utf-8') as f:
        json.dump({k: done[k] for k in order}, f, ensure_ascii=False, indent=1)

def main(searching):
    names, overrides = states(), json.load(open('tools/photo_overrides.json', encoding='utf-8'))
    done = json.load(open('tools/photo_report.json', encoding='utf-8')) if os.path.exists('tools/photo_report.json') else {}
    everything = list(landmarks())
    keys = {f'{st}|{name}' for st, name, _ in everything}
    done = {k: v for k, v in done.items() if k in keys and overrides.get(k, v['title']) == v['title']}
    matches = json.load(open(MATCHES, encoding='utf-8')) if os.path.exists(MATCHES) else {}
    matches = {k: v for k, v in matches.items() if k in keys and overrides.get(k, v[1]) == v[1]}
    write(done)

    # null in the overrides = no photo wanted
    need = [(st, name, city, f'{st}|{name}') for st, name, city in everything
            if f'{st}|{name}' not in done and f'{st}|{name}' not in matches and overrides.get(f'{st}|{name}', '') is not None]
    print(f'Matching {len(need)} landmarks to articles', flush=True)
    # 1. the exact titles, twenty to a request
    exact = by_title([overrides.get(key) or short_name(name) for _, name, _, key in need], 20, **PROPS)
    left = []
    for st, name, city, key in need:
        forced = overrides.get(key)
        p = exact.get(forced or short_name(name))
        if p and usable(p, short_name(name), names[st], bool(forced)):
            matches[key] = [0, forced or p['title'], p['pageimage']]
        elif not forced:
            left.append((st, name, city, key))
        else:
            print('no match', key, flush=True)
    # 1b. the article is there but has no usable lead picture
    lost = {}
    for st, name, city, key in need:
        p = exact.get(overrides.get(key) or short_name(name))
        if key not in matches and p and not p.get('missing') and (overrides.get(key) or names[st] in p.get('extract', '')):
            lost[key] = (name, p['title'])
    listed = by_title([t for _, t in lost.values()], 20, prop='images', imlimit='max', redirects=1)
    for key, (name, title) in lost.items():
        file = other_photo([i['title'] for i in listed.get(title, {}).get('images', [])], short_name(name))
        if file:
            matches[key] = [0, overrides.get(key) or title, file]
            left = [t for t in left if t[3] != key]
    save_matches(matches)
    checkpoint()
    # 2. search for the rest, one at a time
    if not searching:
        left = []
    print(f'Searching for {len(left)}', flush=True)
    for n, (st, name, city, key) in enumerate(left, 1):
        try:
            p = resolve(name, city, names[st])
        except Exception as e:
            print('ERROR', key, e, flush=True)
            continue
        if p:
            matches[key] = [0, p['title'], p['pageimage']]
        else:
            print('no match', key, flush=True)
        if n % 50 == 0:
            save_matches(matches)
            checkpoint()
            print(f'searched {n}', flush=True)
    save_matches(matches)
    checkpoint()

    # 3. how popular each article is
    views = by_title([v[1] for k, v in matches.items() if k not in done], 50, prop='pageviews', redirects=1)
    for v in matches.values():
        if v[1] in views:
            v[0] = sum(x or 0 for x in views[v[1]].get('pageviews', {}).values())
    save_matches(matches)
    checkpoint()
    todo = [(v[0], k, v[1], v[2]) for k, v in matches.items() if k not in done]
    todo.sort(key=lambda t: (-t[0], t[1]))
    print(f'Downloading {len(todo)} photos, most popular first', flush=True)
    licences = credits([t[3] for t in todo])
    for n, (views, key, title, file) in enumerate(todo, 1):
        st, name = key.split('|')
        try:
            c = licences.get(file)
            if not c:
                print('not free', key, file, flush=True)
                continue
            url, author, licence, source = c
            im = ImageOps.exif_transpose(Image.open(io.BytesIO(get(url, raw=True)))).convert('RGB')
            im.thumbnail((500, 500))
            path = f'photos/{st}/{slug(name)}.webp'
            os.makedirs(os.path.dirname(path), exist_ok=True)
            im.save(path, 'WEBP', quality=72, method=6)
        except Exception as e:
            print('ERROR', key, e, flush=True)
            continue
        done[key] = dict(file=path, title=title, views=views, author=author, licence=licence, source=source)
        if n % 100 == 0:
            write(done)
            checkpoint()
            print(f'{n}/{len(todo)}', flush=True)
    write(done)
    print(f'{len(done)} of {len(everything)} landmarks have a photo')

if __name__ == '__main__':
    # Titles only by default. Wikipedia allows very few searches from GitHub's machines, so --search is for running
    # at home; in the Action, name the article in tools/photo_overrides.json instead.
    main('--search' in sys.argv)
