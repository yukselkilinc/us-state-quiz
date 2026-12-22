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
FREE = re.compile(r'^(cc0|cc[- ]by([- ]sa)?[- ]\d|public domain|pd\b|attribution|no restrictions|fal\b|gfdl)', re.I)
STOP = set('the of and a at in on national state park historic site monument museum memorial center house'.split())

def get(url, raw=False):
    for attempt in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': AGENT}), timeout=60) as r:
                data = r.read()
            time.sleep(0.2)
            return data if raw else json.loads(data)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503) or attempt == 5:
                raise
            time.sleep(int(e.headers.get('Retry-After') or 0) or 5 * 2 ** attempt)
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

PROPS = dict(prop='pageimages|extracts|pageviews|pageprops', piprop='name', pilicense='free',
             exintro=1, explaintext=1, exlimit='max', ppprop='disambiguation', redirects=1)

def pages(**params):
    """All pages of one query, following continuation so no property is missing."""
    found, cont = {}, {}
    while True:
        params_now = dict(PROPS, **params, **cont, action='query', format='json', formatversion='2')
        data = get(API + '?' + urllib.parse.urlencode(params_now))
        for p in data.get('query', {}).get('pages', []):
            old = found.setdefault(p['title'], {})
            for k, v in p.items():
                if isinstance(v, dict):
                    old.setdefault(k, {}).update(v)
                else:
                    old[k] = v
        if 'continue' not in data:
            return sorted(found.values(), key=lambda p: p.get('index', 0))
        cont = data['continue']

def usable(page, name, state, forced):
    if page.get('missing') or 'disambiguation' in page.get('pageprops', {}):
        return False
    if not re.search(r'\.jpe?g$', page.get('pageimage', ''), re.I):
        return False                                   # logos, maps and drawings are usually svg or png
    if forced:
        return True
    return state in page.get('extract', '') and bool(words(name) & words(page['title']))

def resolve(st, name, city, state, override):
    short = re.sub(r' \(.*\)$', '', name)
    if override:
        for p in pages(titles=override):
            if usable(p, short, state, True):
                return p
        return None
    for query in (dict(titles=short), dict(generator='search', gsrsearch=f'{short} {city} {state}', gsrlimit=5),
                  dict(generator='search', gsrsearch=f'{short} {state}', gsrlimit=5)):
        for p in pages(**query):
            if usable(p, short, state, False):
                return p
    return None

def credit(file):
    q = api(titles='File:' + file, prop='imageinfo', iiprop='url|extmetadata', iiurlwidth=500)
    info = q['pages'][0]['imageinfo'][0]
    meta = info.get('extmetadata', {})
    value = lambda k: ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', str(meta.get(k, {}).get('value', '')))).split())
    licence = value('LicenseShortName')
    if not FREE.search(licence):
        return None
    return info['thumburl'], value('Artist')[:80] or 'Unknown author', licence, info['descriptionurl']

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

def write(done):
    order = sorted(done, key=lambda k: (-done[k]['views'], k))
    with open('photos.js', 'w', encoding='utf-8') as f:
        f.write('// Generated by tools/fetch_landmark_photos.py, most viewed first. "ST|name": [file, author, licence]\n')
        f.write('const PHOTOS=' + json.dumps({k: [done[k]['file'], done[k]['author'], done[k]['licence']] for k in order},
                                             ensure_ascii=False, separators=(',', ':')) + ';\n')
    with open('PHOTO_CREDITS.md', 'w', encoding='utf-8') as f:
        f.write('# Landmark photo credits\n\nFrom Wikimedia Commons, resized to 500 px wide and converted to WebP.\n\n')
        for k in order:
            d = done[k]
            f.write(f"- {k.replace('|', ': ')}: [{d['licence']}]({d['source']}), {d['author'].replace('[', '(').replace(']', ')')}\n")
    with open('tools/photo_report.json', 'w', encoding='utf-8') as f:
        json.dump({k: done[k] for k in order}, f, ensure_ascii=False, indent=1)

def main():
    names, overrides = states(), json.load(open('tools/photo_overrides.json', encoding='utf-8'))
    done = json.load(open('tools/photo_report.json', encoding='utf-8')) if os.path.exists('tools/photo_report.json') else {}
    todo, everything = [], list(landmarks())
    keys = {f'{st}|{name}' for st, name, _ in everything}
    done = {k: v for k, v in done.items() if k in keys and overrides.get(k, v['title']) == v['title']}

    matches = json.load(open(MATCHES, encoding='utf-8')) if os.path.exists(MATCHES) else {}
    matches = {k: v for k, v in matches.items() if k in keys and overrides.get(k, v[1]) == v[1]}

    print(f'Matching {len(everything) - len(done)} landmarks to articles', flush=True)
    write(done)
    for st, name, city in everything:
        key = f'{st}|{name}'
        if key in done or overrides.get(key, '') is None:      # null in the overrides = no photo wanted
            continue
        if key in matches:
            todo.append((matches[key][0], key, *matches[key][1:]))
            continue
        try:
            p = resolve(st, name, city, names[st], overrides.get(key))
        except Exception as e:
            print('ERROR', key, e, flush=True)
            continue
        if not p:
            print('no match', key, flush=True)
            continue
        views = sum(v or 0 for v in p.get('pageviews', {}).values())
        todo.append((views, key, p['title'], p['pageimage']))
        matches[key] = [views, p['title'], p['pageimage']]
        if len(matches) % 100 == 0:
            save_matches(matches)
            checkpoint()
            print(f'matched {len(matches)}', flush=True)

    save_matches(matches)
    checkpoint()

    todo.sort(key=lambda t: (-t[0], t[1]))
    print(f'Downloading {len(todo)} photos, most popular first', flush=True)
    for n, (views, key, title, file) in enumerate(todo, 1):
        st, name = key.split('|')
        try:
            c = credit(file)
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
    sys.exit(main())
