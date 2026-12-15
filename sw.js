// Offline cache. Bump VERSION whenever any file changes; bump IMAGES only when pictures change.
const VERSION='state-quiz-v18',IMAGES='state-quiz-img-2';
const ABBR='AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
const SHELL=['./','index.html','style.css','app.js','data.js','counties.js','cities.js','dc/flag.svg','scene.js','fonts/overpass-latin-700-normal.woff2','fonts/overpass-latin-900-normal.woff2','fonts/pacifico-latin-400-normal.woff2','manifest.webmanifest','icons/icon-180-v2.png','icons/icon-192-v2.png','icons/icon-512-v2.png'];
// flags with a blacked-out copy for the Flag quiz (same list as NAMED_FLAGS in app.js)
const NAMED='AR CA FL IA ID IL IN KS KY ME MT NC ND NE NH NV OK OR SD VA VT WA WI WV WY'.split(' ');
const SMALL=[...ABBR.flatMap(a=>[`flags/${a}.webp`,`plates/${a}.webp`]),...NAMED.map(a=>`flags/quiz/${a}.webp`)];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  await (await caches.open(VERSION)).addAll(SHELL.map(f=>new Request(f,{cache:'reload'})));
  const img=await caches.open(IMAGES);
  await Promise.all(SMALL.map(async f=>{if(!await img.match(f))await img.add(f)}));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('state-quiz-')&&x!==VERSION&&x!==IMAGES).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith((async()=>{
    const hit=await caches.match(e.request,{ignoreSearch:true});
    if(hit)return hit;
    const res=await fetch(e.request);
    if(res.ok&&/\/(flags|plates)\//.test(e.request.url)){const copy=res.clone();e.waitUntil(caches.open(IMAGES).then(c=>c.put(e.request,copy)))}
    return res;
  })());
});
