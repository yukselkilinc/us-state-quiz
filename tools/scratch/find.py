import json,re,os,sys,io,urllib.parse,html
sys.path.insert(0,'tools')
from fetch_landmark_photos import get
from PIL import Image
def api(host,**p):
    p.update(action='query',format='json',formatversion='2')
    return get(f'https://{host}/w/api.php?'+urllib.parse.urlencode(p)).get('query',{})
def meta(i):
    m=i.get('extmetadata',{})
    v=lambda k:' '.join(html.unescape(re.sub(r'<[^>]+>',' ',str(m.get(k,{}).get('value','')))).split())[:300]
    return dict(licence=v('LicenseShortName'),licence_url=v('LicenseUrl'),author=v('Artist')[:120],credit=v('Credit')[:120],
                terms=v('UsageTerms'),nonfree=v('NonFree'),date=v('DateTimeOriginal')[:40],desc=v('ImageDescription')[:200],
                source=i['descriptionurl'],w=i.get('width'),h=i.get('height'))
def save(url,path):
    im=Image.open(io.BytesIO(get(url,raw=True)))
    im=im.convert('RGBA');bg=Image.new('RGBA',im.size,'#888');bg.alpha_composite(im);im=bg.convert('RGB');im.thumbnail((960,960))
    os.makedirs(os.path.dirname(path),exist_ok=True);im.save(path,'JPEG',quality=85)
II=dict(prop='imageinfo',iiprop='url|extmetadata|size',iiurlwidth=500)

# 1. city flags: the files the build script names
src=open('tools/build_city_flags.py',encoding='utf-8').read()
src=src[src.index('SOURCES = {'):];src=src[:src.index('\n}')+2]
exec(src)
out={}
for st,f in SOURCES.items():
    name=f.replace('__',', ').replace('_',' ')
    name=re.sub(r'(\.svg|\.png|\.jpe?g|\.gif)\.webp$',r'\1',name,flags=re.I)
    rec=dict(file=f,asked=name)
    try:
        for host in ('commons.wikimedia.org','en.wikipedia.org'):
            pages=api(host,titles='File:'+name,redirects=1,**II).get('pages',[])
            if pages and pages[0].get('imageinfo'):
                i=pages[0]['imageinfo'][0];rec.update(meta(i),host=host);save(i['thumburl'],f'tools/scratch/city/{st}.jpg');break
        else:
            rec['missing']=True
            r=api('commons.wikimedia.org',list='search',srsearch=name.rsplit('.',1)[0],srnamespace=6,srlimit=6)
            rec['similar']=[x['title'] for x in r.get('search',[])]
    except Exception as e:
        rec['error']=str(e)
    out[st]=rec;print(st,rec.get('licence',rec.get('similar','?')),flush=True)
json.dump(out,open('tools/scratch/city.json','w'),ensure_ascii=False,indent=1)

# 2. plates: public domain / CC0 photos for the eight states
S=dict(AL='Alabama',GA='Georgia (U.S. state)',KS='Kansas',NE='Nebraska',NV='Nevada',NY='New York',TN='Tennessee',WY='Wyoming')
plates={}
for st,n in S.items():
    short=n.split(' (')[0];found={}
    qs=[f'{short} license plate',f'{short} license plate sample',f'{short} passenger plate',f'intitle:{short} intitle:plate']
    for q in qs:
        try:
            r=api('commons.wikimedia.org',generator='search',gsrsearch=q+' filetype:bitmap',gsrnamespace=6,gsrlimit=50,**II)
            for p in r.get('pages',[]):
                if not p.get('imageinfo'):continue
                i=p['imageinfo'][0];m=meta(i)
                if re.match(r'(cc0|public domain|pd\b)',m['licence'],re.I) and short.lower() in (p['title']+m['desc']).lower() and re.search('plate',p['title']+m['desc'],re.I):
                    found[p['title']]=dict(m,thumb=i['thumburl'])
        except Exception as e:
            print(st,q,e,flush=True)
    for k,(t,m) in enumerate(sorted(found.items())[:60]):
        m['id']=k;m['title']=t
        try: save(m.pop('thumb'),f'tools/scratch/plates/{st}/{k}.jpg')
        except Exception as e: m['error']=str(e)
    plates[st]=list(found.values())[:60] if False else [m for t,m in sorted(found.items())[:60]]
    print(st,len(found),flush=True)
    json.dump(plates,open('tools/scratch/plates.json','w'),ensure_ascii=False,indent=1)
