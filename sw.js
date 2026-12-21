// Offline cache. Bump VERSION whenever any file changes; bump IMAGES only when pictures change.
const VERSION='state-quiz-v23',IMAGES='state-quiz-img-3';
const ABBR='AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
const SHELL=['./','index.html','style.css','app.js','data.js','counties.js','cities.js','dc/flag.svg','scene.js','fonts/overpass-latin-700-normal.woff2','fonts/overpass-latin-900-normal.woff2','fonts/pacifico-latin-400-normal.woff2','manifest.webmanifest','icons/icon-180-v3.png','icons/icon-192-v3.png','icons/icon-512-v3.png'];
// flags with a blacked-out copy for the Flag quiz (same list as NAMED_FLAGS in app.js)
const NAMED='AR CA FL IA ID IL IN KS KY ME MT NC ND NE NH NV OK OR SD VA VT WA WI WV WY'.split(' ');
// capitals with an official city flag (same list as CITY_FLAGS in app.js; Raleigh has two sides, NC and NC2)
const CITY='AL AZ AR CA CO CT GA ID IL IN IA KS KY LA ME MD MA MI MN MS MO NE NV NH NJ NM NY NC NC2 ND OH OR PA RI SC TN TX UT VT VA WI'.split(' ');
const SMALL=[...ABBR.flatMap(a=>[`flags/${a}.webp`,`plates/${a}.webp`]),...NAMED.map(a=>`flags/quiz/${a}.webp`),...CITY.map(c=>`flags/city/${c}.webp`)];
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
