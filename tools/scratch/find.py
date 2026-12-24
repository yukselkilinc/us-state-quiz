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


import time
out={}
for st,name in dict(DE='Flag of Dover, Delaware',NC='Flag of Raleigh, North Carolina').items():
    r=api('commons.wikimedia.org',generator='search',gsrsearch=name,gsrnamespace=6,gsrlimit=10,**II)
    for k,p in enumerate(r.get('pages',[])):
        i=p['imageinfo'][0];out[f'{st}{k}']=dict(meta(i),title=p['title']);save(i['thumburl'],f'tools/scratch/city2/{st}{k}.jpg')
    for host in ('en.wikipedia.org',):
        r=api(host,generator='search',gsrsearch=name,gsrnamespace=6,gsrlimit=5,**II)
        for k,p in enumerate(r.get('pages',[])):
            if p.get('imageinfo'):
                i=p['imageinfo'][0];out[f'{st}en{k}']=dict(meta(i),title=p['title']);save(i['thumburl'],f'tools/scratch/city2/{st}en{k}.jpg')
json.dump(out,open('tools/scratch/city2.json','w'),indent=1)

names={'KS':'Kansas','NE':'Nebraska','NV':'Nevada','NY':'New York (state)','TN':'Tennessee','WY':'Wyoming','AL':'Alabama','GA':'Georgia (U.S. state)'}
plates={}
for st,n in names.items():
    cats=['Category:License plates of '+n];seen=set();files=[]
    for depth in range(3):
        nxt=[]
        for c in cats:
            if c in seen: continue
            seen.add(c)
            for m in api('commons.wikimedia.org',list='categorymembers',cmtitle=c,cmlimit=500).get('categorymembers',[]):
                if m['ns']==14: nxt.append(m['title'])
                elif m['ns']==6: files.append(m['title'])
        cats=nxt
    files=sorted(set(files));l=[]
    for a in range(0,len(files),40):
        for p in api('commons.wikimedia.org',titles='|'.join(files[a:a+40]),**II).get('pages',[]):
            if not p.get('imageinfo'):continue
            i=p['imageinfo'][0];m=meta(i)
            if re.match(r'(cc0|public domain|pd\b)',m['licence'],re.I) and re.search(r'(19[89]\d|20[0-2]\d)',p['title']+m['date']):
                l.append(dict(m,title=p['title'],thumb=i['thumburl']))
    def year(m): return max([int(y) for y in re.findall(r'(?<!\d)(19[89]\d|20[0-2]\d)(?!\d)',m['title'])] or [0])
    l=sorted(l,key=year,reverse=True)[:16]
    for k,m in enumerate(l):
        m['id']=k
        try: save(m.pop('thumb'),f'tools/scratch/plates2/{st}/{k}.jpg')
        except Exception as e: m['error']=str(e)
    plates[st]=l;print(st,len(files),len(l),flush=True)
    json.dump(plates,open('tools/scratch/plates2.json','w'),indent=1)
