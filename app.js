'use strict';
const $=(s,el=document)=>el.querySelector(s);
const DESKTOP=matchMedia('(hover:hover) and (pointer:fine)').matches;     // mouse, not a phone
const app=$('#app'),loupe=$('#loupe');
const BY=Object.fromEntries(STATES.map(s=>[s.a,s]));
/* landmarks: two entries are the same place if their names match apart from a note in parentheses */
const lmKey=n=>n.replace(/ \(.*\)$/,'');
const lmHas=(a,name)=>LANDMARKS[a].some(l=>lmKey(l.name)===lmKey(name));
// A name that says the state would give the answer away, so the quiz never asks it.
const lmClues=s=>{const word=s.n.replace(/^(North|South) /,'').toLowerCase();return LANDMARKS[s.a].filter(l=>!l.name.toLowerCase().includes(word))};
// photos.js lists the landmarks that have a picture, most popular first
const lmViews=Object.fromEntries(Object.keys(PHOTOS).map((k,i)=>[k,i]));
const lmPhoto=(a,name,cls)=>{const p=PHOTOS[`${a}|${name}`];return p?`<img class="${cls}" src="${p[0]}" data-photo="${a}|${name.replace(/"/g,'&quot;')}" alt="" loading="lazy" draggable="false">`:''};
const lmPlace=(l,a)=>`${l.near?'Near ':''}${l.city}${l.city.includes(', ')?'':`, ${a}`}`;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('sq.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('sq.'+k,JSON.stringify(v))}catch{}}};

/* ---------- pictures: small ones for the game, large ones for the viewer ---------- */
const pic=(kind,a,full)=>`${kind==='flag'?'flags':'plates'}/${full?'full/':''}${a}.webp`;
// Flags with the state's name (or initials) on them have a blacked-out copy for the Flag quiz (tools/redact_flags.py).
const NAMED_FLAGS='AR CA FL IA ID IL IN KS KY ME MT NC ND NE NH NV OK OR SD VA VT WA WI WV WY'.split(' ');
const flagSrc=(a,secret,full)=>secret&&NAMED_FLAGS.includes(a)?`flags/quiz/${full?'full/':''}${a}.webp`:pic('flag',a,full);
// Capitals with an official, current city flag (tools/build_city_flags.py). Raleigh's has two sides: NC and NC2.
const CITY_FLAGS=STATES.map(s=>s.a);
const cityPics=a=>a==='NC'?['NC','NC2']:[a];
const cityFlags=s=>CITY_FLAGS.includes(s.a)?`<div class="cityflags">${cityPics(s.a).map(c=>`<img class="cityflag" data-city="${c}" data-cap="${s.cap}" ${DESKTOP?`src="flags/city/full/${c}.webp" onerror="this.onerror=null;this.src='flags/city/${c}.webp'"`:`src="flags/city/${c}.webp"`} alt="Flag of ${s.cap}" draggable="false">`).join('')}</div>`:'';
const PICS={ready:0,total:STATES.length*2+NAMED_FLAGS.length+CITY_FLAGS.length+1,keep:[]};
function load(url){
  return new Promise(done=>{const i=new Image();i.onload=i.onerror=()=>done(i);i.src=url});
}
async function warm(){
  const run=async(urls,each)=>{let n=0;await Promise.all(Array.from({length:8},async()=>{while(n<urls.length)await each(urls[n++])}))};
  const list=full=>[...STATES.flatMap(s=>[pic('flag',s.a,full),pic('plate',s.a,full)]),...NAMED_FLAGS.map(a=>flagSrc(a,true,full)),...CITY_FLAGS.flatMap(cityPics).map(c=>`flags/city/${full?'full/':''}${c}.webp`)];
  // Small pictures first, kept in memory so they appear instantly.
  await run(list(false),async u=>{PICS.keep.push(await load(u));PICS.ready++;progress()});
  // Then quietly store the large ones for offline use.
  if(!('caches' in window))return;
  try{
    await navigator.serviceWorker?.ready;
    const c=await caches.open('state-quiz-img-4');
    await run([...list(true),...Object.values(PHOTOS).slice(0,150).map(p=>p[0])],async u=>{if(!await c.match(u))await c.add(u).catch(()=>{})});
  }catch{}
}
function progress(){
  const el=$('#dl');
  if(el)el.textContent=PICS.ready<PICS.total?`Loading pictures ${PICS.ready}/${PICS.total}…`:'';
}

// Big pictures use the full-size files (the small ones look soft when stretched): on a computer, and
// for the mystery flag on every device.
const sharp=(small,full,big)=>big&&(DESKTOP||big==='always')?`src="${full}" onerror="this.onerror=null;this.src='${small}'"`:`src="${small}"`;
const flag=(s,secret,big)=>`<img class="flag" data-zoom="${s.a}" data-kind="flag"${secret?' data-secret="1"':''} ${sharp(flagSrc(s.a,secret),flagSrc(s.a,secret,true),big)} alt="${secret?'Mystery flag':s.n+' flag'}" draggable="false">`;
const plate=(s,big)=>`<img class="plate" data-zoom="${s.a}" data-kind="plate" ${sharp(pic('plate',s.a),pic('plate',s.a,true),big)} alt="${s.n} license plate" draggable="false">`;
const card=s=>`<section class="card"><div class="art">${flag(s,false,true)}${plate(s,true)}</div>
<div class="guide"><h2>${s.n}<span class="abbr">${s.a}</span></h2><p class="nick">${s.nick}</p></div>
<dl class="vitals"><div><dt>Capital</dt><dd>${s.cap}</dd></div><div><dt>State since</dt><dd>${s.joined}</dd></div></dl>
<p class="land">${s.land}</p></section>`;
const row=(s,extra='',cls='',tag='button',off=false)=>`<${tag} class="row ${cls}" data-a="${s.a}"${off?' disabled':''}><span class="art">${flag(s)}${plate(s)}</span>
<span class="info"><b>${s.n}</b><span class="abbr">${s.a}</span> ${s.nick}<br>Capital ${s.cap} · ${s.joined.slice(-4)}${extra}</span></${tag}>`;

// Sources of the city flag pictures: [author, licence, file page, licence page]. See CITY_FLAGS.md.
const CITY_CREDITS={"AK":["Svgalbertian","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Juneau,_Alaska.svg",""],"AL":["Laotianbutnotreally","CC0","https://commons.wikimedia.org/wiki/File:Flag_of_Montgomery,_Alabama_%28current%29.svg","http://creativecommons.org/publicdomain/zero/1.0/deed.en"],"AR":["Dyfsunctional","Copyrighted free use","https://commons.wikimedia.org/wiki/File:Flag_of_Little_Rock,_Arkansas.svg",""],"AZ":["City of Phoenix","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Phoenix,_Arizona.svg",""],"CA":["Henry W. Schmitt, DevinCook, Svgalbertian","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Sacramento,_California.svg",""],"CO":["Margaret Overbeck","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Denver,_Colorado.svg",""],"CT":["City of Hartford","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Hartford,_Connecticut.svg",""],"DE":null,"FL":["Cityoftlh","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Tallahassee,_Florida_%282020%E2%80%93present%29.svg",""],"GA":["Unknown author","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Atlanta.svg",""],"HI":["Dyfsunctional","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Honolulu,_Hawaii.svg",""],"IA":["Mysid","CC BY-SA 3.0","https://commons.wikimedia.org/wiki/File:Flag_of_Des_Moines,_Iowa.svg","http://creativecommons.org/licenses/by-sa/3.0/"],"ID":["Zachary Harden","CC0","https://commons.wikimedia.org/wiki/File:Flag_of_Boise,_Idaho.gif","http://creativecommons.org/publicdomain/zero/1.0/deed.en"],"IL":["Unknown author","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Springfield,_Illinois.svg",""],"IN":["Roger E. Gohl","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Indianapolis.svg",""],"KS":["The Greater Topeka Partnership","CC0","https://commons.wikimedia.org/wiki/File:Flag_of_Topeka,_Kansas.svg","http://creativecommons.org/publicdomain/zero/1.0/deed.en"],"KY":["City of Frankfort","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Frankfort,_Kentucky.svg",""],"LA":["Niagara","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Baton_Rouge,_Louisiana.svg",""],"MA":["Svgalbertian","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Boston.svg",""],"MD":["RCraig09","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Annapolis,_Maryland.svg",""],"ME":["","Non-free (fair use on Wikipedia)","https://en.wikipedia.org/wiki/File:AugustaMeflag.png",""],"MI":["City of Lansing","Non-free (fair use on Wikipedia)","https://en.wikipedia.org/wiki/File:Flag_of_Lansing,_Michigan.svg",""],"MN":["Dyfsunctional","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Saint_Paul,_Minnesota.svg",""],"MO":["Isaiah Jimmerson (vectorized by Deltaspace42)","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Jefferson_City,_Missouri.svg",""],"MS":["Nameneko","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Jackson,_Mississippi.svg",""],"MT":["","Non-free (fair use on Wikipedia)","https://en.wikipedia.org/wiki/File:Flag_of_Helena,_Montana.gif",""],"NC":["Svgalbertian Original version by Miss Kate Denson","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Raleigh,_North_Carolina.svg",""],"NC2":["Sushant savla (vectorization)","CC BY-SA 4.0","https://commons.wikimedia.org/wiki/File:Flag_of_Raleigh,_North_Carolina_%28reverse%29.svg","https://creativecommons.org/licenses/by-sa/4.0"],"ND":["original by Mark Kenneweg; vectorization by Flagvisioner","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Bismarck,_North_Dakota.svg",""],"NE":["Ed Mejia, American Marketing Association Lincoln, Lincoln Young Professionals Group, City of Lincoln","CC0","https://commons.wikimedia.org/wiki/File:Flag_of_Lincoln,_Nebraska_%282022%29.svg","http://creativecommons.org/publicdomain/zero/1.0/deed.en"],"NH":["","Non-free (fair use on Wikipedia)","https://en.wikipedia.org/wiki/File:Flag_of_Concord,_New_Hampshire.jpeg",""],"NJ":["Dyfsunctional","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Trenton,_New_Jersey.svg",""],"NM":["Oskiwiki1986","CC BY-SA 4.0","https://commons.wikimedia.org/wiki/File:Santa_Fe_New_Mexico_flag.jpg","https://creativecommons.org/licenses/by-sa/4.0"],"NV":["","Non-free (fair use on Wikipedia)","https://en.wikipedia.org/wiki/File:Flag_of_Carson_City,_Nevada.jpg",""],"NY":["Albany Common Council","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Albany,_New_York.svg",""],"OH":["Alex43223","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Columbus,_Ohio.svg",""],"OK":["City Council of Oklahoma City","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Oklahoma_City,_Oklahoma.png",""],"OR":["JKeaglePhD","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Salem,_Oregon_2022.svg",""],"PA":["Unknown author","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Harrisburg,_Pennsylvania.svg",""],"RI":["City of Providence","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Providence,_Rhode_Island.png",""],"SC":["Nate Puza","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Columbia,_South_Carolina.svg",""],"SD":["Unknown author, colorized by John G. Moisan.","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Pierre,_South_Dakota.png",""],"TN":["City of Nashville","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Nashville.png",""],"TX":["Alex Microbe","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Austin,_Texas.svg",""],"UT":["Arianna Meinking and Elio Kennedy-Yoon","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Salt_Lake_City_%282020%29.svg",""],"VA":["HoosierMan1816","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Richmond,_Virginia.svg",""],"VT":["Original: Chet Larrow Vector: Jack Ryan Morris","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Montpelier,_Vermont.svg",""],"WA":["","Non-free (fair use on Wikipedia)","https://en.wikipedia.org/wiki/File:Flag_of_Olympia,_Washington.jpeg",""],"WI":["Original: Alan De Smet at English Wikipedia Updated edit: HarJIT","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Madison,_Wisconsin_%282018%E2%80%93present%29.svg",""],"WV":["City of Charleston, West Virginia (Original) Vectorized Flag by TheVexillologistofKingwood","CC BY-SA 4.0","https://commons.wikimedia.org/wiki/File:Flag_of_Charleston,_West_Virginia.svg","https://creativecommons.org/licenses/by-sa/4.0"],"WY":["Jack Ryan Morris","Public domain","https://commons.wikimedia.org/wiki/File:Flag_of_Cheyenne,_Wyoming.svg",""]};
const deed=l=>{const t=l.toLowerCase().replace(/-/g,' '),m=t.match(/^cc by( sa)? (\d\.\d)(?: (igo|us))?$/);
  return t.startsWith('cc0')?'https://creativecommons.org/publicdomain/zero/1.0/':m?`https://creativecommons.org/licenses/by${m[1]?'-sa':''}/${m[2]}/${m[3]?m[3]+'/':''}`:t==='fal'?'https://artlibre.org/licence/lal/en/':''};
const ext=(url,text)=>url?`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`:esc(text);
const cityCredit=c=>{const v=CITY_CREDITS[c];return v?`${v[0]?`Image: ${esc(v[0])} · `:''}${ext(v[3],v[1])} · ${ext(v[2],'Source')}`:'Source and licence not recorded'};

/* tap a flag or plate to see it large (list rows keep their own tap) */
document.addEventListener('click',e=>{
  if(e.target.closest('#viewer'))return e.target.closest('a')?undefined:$('#viewer').remove();
  const ph=e.target.closest('[data-photo]');
  if(ph){
    const [file,author,licence,source]=PHOTOS[ph.dataset.photo],name=ph.dataset.photo.split('|')[1];
    document.body.insertAdjacentHTML('beforeend',`<div id="viewer" role="dialog"><img src="${file}" alt=""><b>${esc(name)}</b><small>Photo: ${esc(author)} · ${ext(deed(licence),licence)} · ${ext(source,'Source')} (resized)</small><em>Tap to close</em></div>`);
    return;
  }
  const city=e.target.closest('[data-city]');
  if(city&&!city.closest('button.row')){
    const {city:c,cap}=city.dataset;
    document.body.insertAdjacentHTML('beforeend',`<div id="viewer" role="dialog" aria-label="Flag of ${cap}"><img class="flag" src="flags/city/${c}.webp" alt="Flag of ${cap}"><b>${cap}</b><span>City flag</span><small>${cityCredit(c)}</small><em>Tap to close</em></div>`);
    const big=$('#viewer img');
    load(`flags/city/full/${c}.webp`).then(i=>{if(i.naturalWidth&&big.isConnected)big.src=i.src});
    return;
  }
  const img=e.target.closest('[data-zoom]');
  if(!img||img.closest('button.row'))return;
  if(img.dataset.zoom==='DC'){
    const plateK=img.dataset.kind==='plate';
    document.body.insertAdjacentHTML('beforeend',`<div id="viewer" role="dialog" aria-label="${plateK?'D.C. license plate':'Flag of D.C.'}">${plateK?dcPlate('dcz'):'<img class="flag" src="dc/flag.svg" alt="Flag of D.C.">'}<b>District of Columbia</b><span>${plateK?'Standard license plate (illustration)':'D.C. flag'}</span><em>Tap to close</em></div>`);
    return;
  }
  const s=BY[img.dataset.zoom],kind=img.dataset.kind,p=s.photo;
  const secret=img.dataset.secret,what=secret?'Mystery flag':kind==='flag'?`Flag of ${s.n}`:`${s.n} license plate`;
  document.body.insertAdjacentHTML('beforeend',`<div id="viewer" role="dialog" aria-label="${what}">
<img class="${kind}" src="${kind==='flag'?flagSrc(s.a,secret):pic(kind,s.a)}" alt="${what}"><b>${secret?'Which state?':s.n}</b><span>${kind==='flag'?'State flag':p.what}</span>
${kind==='plate'&&p.old?'<span class="old">Older design, since replaced</span>':''}${kind==='plate'?`<small>${esc(p.credit)}<br>${p.deed?ext(p.deed,'Licence')+' · ':''}${ext(p.src,'Source')}</small>`:''}<em>Tap to close</em></div>`);
  const big=$('#viewer img');
  load(kind==='flag'?flagSrc(s.a,secret,true):pic(kind,s.a,true)).then(i=>{if(i.naturalWidth&&big.isConnected)big.src=i.src});
});

/* ---------- confetti ---------- */
function confetti(n=90){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const c=$('#confetti'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
  const P=Array.from({length:n},()=>({x:c.width/2,y:c.height*.55,vx:(Math.random()-.5)*13,vy:-Math.random()*15-4,c:`hsl(${Math.random()*360} 85% 55%)`,r:Math.random()*6}));
  let f=0;cancelAnimationFrame(confetti.id);
  (function step(){x.clearRect(0,0,c.width,c.height);
    if(++f>80)return;
    for(const p of P){p.vy+=.55;p.x+=p.vx;p.y+=p.vy;x.fillStyle=p.c;x.fillRect(p.x,p.y,8,5+p.r*Math.abs(Math.sin(f/5+p.r)))}
    confetti.id=requestAnimationFrame(step)})();
}

/* ---------- map ---------- */
const NE={sx:778,sy:98,w:176,h:190};           // area shown in the northeast close-up
const NE_TOUCH={x:775,y:20,w:215,h:280};       // touching here on the main map opens it
const LOUPE_SIZE=150,LOUPE_ZOOM=1.45;          // mild zoom: neighbouring states stay visible
const NS='http://www.w3.org/2000/svg';
const DCP=[827.8,267.6],DCL=[881,308];           // D.C. is too small to label in place: a small arrow points to it from out in the ocean
function dcMark(k,ox,oy,at=DCL){
  const x=ox+DCP[0]*k,y=oy+DCP[1]*k,lx=ox+at[0]*k,ly=oy+at[1]*k,tx=lx-3,ty=ly;
  const L=Math.hypot(tx-x,ty-y),vx=(tx-x)/L,vy=(ty-y)/L,gap=3*k,len=9,wd=3.2;     // the tip stops just short of D.C. so the district itself stays visible
  const p=[x+vx*gap,y+vy*gap],q=[p[0]+vx*len,p[1]+vy*len];
  return `<g class="dcm"><line class="dc-line" x1="${q[0].toFixed(2)}" y1="${q[1].toFixed(2)}" x2="${tx}" y2="${ty}"/><polygon class="dc-arrow" points="${p[0].toFixed(2)},${p[1].toFixed(2)} ${(q[0]-vy*wd).toFixed(2)},${(q[1]+vx*wd).toFixed(2)} ${(q[0]+vy*wd).toFixed(2)},${(q[1]-vx*wd).toFixed(2)}"/><text class="dc-lbl" x="${lx}" y="${ly}">D.C.</text></g>`;
}
function createMap(host,onPick){
  const box=host.getBoundingClientRect();
  let W=975,vh=Math.max(610,Math.round(975*box.height/box.width)),k,I;
  if(DESKTOP){
    // Close-up sits beside the map at the north east, never on top of it.
    k=2.4;vh=610;I={W:NE.w*k,H:NE.h*k,x:985,y:2};W=Math.ceil(I.x+I.W+2);
  }else{
    // Close-up sits under the main map; on short screens it overlaps the lower right (ocean side).
    k=Math.min(3.1,Math.max(2.4,(vh-606)/NE.h));
    I={W:NE.w*k,H:NE.h*k};I.x=975-I.W-4;I.y=Math.max(305,Math.min(606,vh-I.H-4));
  }
  const shapes=STATES.map(s=>`<path class="st" data-a="${s.a}" d="${s.d}"/>`).join('')+`<path class="dc" d="${DC_PATH}"/>`;
  const dots=r=>STATES.map(s=>`<circle class="cap-dot" data-a="${s.a}" cx="${s.cp[0]}" cy="${s.cp[1]}" r="${r}"/>`).join('');
  host.innerHTML=`<svg id="map" viewBox="0 0 ${W} ${vh}" preserveAspectRatio="xMid${DESKTOP?'YMid':'YMin'} meet" aria-label="United States map">
<defs><clipPath id="clip"><rect x="${NE.sx}" y="${NE.sy}" width="${NE.w}" height="${NE.h}"/></clipPath>${STATES.map(s=>`<pattern id="fl-${s.a}" patternUnits="userSpaceOnUse" x="0" y="0" width="1" height="1"><image href="${pic('flag',s.a)}" x="0" y="0" width="1" height="1" preserveAspectRatio="xMidYMid slice"/></pattern>`).join('')}</defs>
<g id="world"><g class="main">${shapes}${dots(5)}<g class="labels"></g>${dcMark(1,0,0)}</g>
<g id="inset" display="none"><rect class="sea" x="${I.x}" y="${I.y}" width="${I.W}" height="${I.H}" rx="16"/>
<g transform="translate(${I.x-NE.sx*k} ${I.y-NE.sy*k}) scale(${k})"><g clip-path="url(#clip)">${shapes}${dots(2.3)}</g></g>
${dcMark(k,I.x-NE.sx*k,I.y-NE.sy*k,[900,277])}<rect class="frame" x="${I.x}" y="${I.y}" width="${I.W}" height="${I.H}" rx="16"/><g class="labels"></g></g></g></svg>`;
  const svg=$('#map',host),inset=$('#inset',svg);
  // Size each flag pattern to its state's bounding box; "slice" then scales it evenly (no stretching) and crops the overflow.
  svg.querySelectorAll('.main>.st').forEach(e=>{
    const b=e.getBBox(),pt=svg.querySelector(`#fl-${e.dataset.a}`);
    pt.setAttribute('x',b.x);pt.setAttribute('y',b.y);   // the image inside starts at 0,0 of its tile
    for(const n of [pt,pt.firstChild]){n.setAttribute('width',b.width);n.setAttribute('height',b.height)}
  });
  const main=[...svg.querySelectorAll('.main>.st')];
  const lens=document.createElementNS(NS,'svg');lens.innerHTML='<use href="#world"/>';loupe.replaceChildren(lens);
  let locked=false,down=false,current=null,blocked=new Set();

  const toSvg=(cx,cy)=>new DOMPoint(cx,cy).matrixTransform(svg.getScreenCTM().inverse());
  const open=()=>inset.getAttribute('display')!=='none';
  const showInset=on=>inset.setAttribute('display',on?'inline':'none');
  const inInset=p=>open()&&p.x>=I.x&&p.x<=I.x+I.W&&p.y>=I.y&&p.y<=I.y+I.H;
  const inNE=({x,y})=>x>=NE_TOUCH.x&&x<=NE_TOUCH.x+NE_TOUCH.w&&y>=NE_TOUCH.y&&y<=NE_TOUCH.y+NE_TOUCH.h;
  const closeAway=p=>{if(!inNE(p)&&!inInset(p))showInset(false)};     // otherwise it keeps covering the southeast
  function hitAt(p){
    let q=p;
    if(inInset(p))q=new DOMPoint(NE.sx+(p.x-I.x)/k,NE.sy+(p.y-I.y)/k);
    else if(p.y>610)return null;
    return main.find(e=>e.isPointInFill(q))?.dataset.a??null;
  }
  function hit(cx,cy){
    const direct=hitAt(toSvg(cx,cy));
    if(direct)return blocked.has(direct)?null:direct;   // a used state never snaps to a neighbour
    for(let r=4;r<=14;r+=5)for(let i=0;i<12;i++){
      const a=hitAt(toSvg(cx+r*Math.cos(i*Math.PI/6),cy+r*Math.sin(i*Math.PI/6)));
      if(a&&!blocked.has(a))return a;
    }
    return null;
  }
  const paint=(a,cls,on=true)=>svg.querySelectorAll(`.st[data-a="${a}"]`).forEach(e=>e.classList.toggle(cls,on));
  const [mainLabels,insetLabels]=svg.querySelectorAll('.labels');
  function label(a){
    const [x,y]=BY[a].c,text=(px,py)=>`<text class="lbl" x="${px}" y="${py}">${a}</text>`;
    mainLabels.insertAdjacentHTML('beforeend',text(x,y));
    if(x>NE.sx&&x<NE.sx+NE.w&&y>NE.sy&&y<NE.sy+NE.h)insetLabels.insertAdjacentHTML('beforeend',text(I.x+(x-NE.sx)*k,I.y+(y-NE.sy)*k));
  }
  function select(a){
    if(a===current)return;
    if(current)paint(current,'sel',false);
    if(a)paint(a,'sel');
    current=a;onPick(a);
  }
  function openNear(p){
    if(!open()&&inNE(p))showInset(true);
  }
  function move(e){
    let p=toSvg(e.clientX,e.clientY);
    openNear(p);
    select(hit(e.clientX,e.clientY));
    if(DESKTOP)return;                       // the mouse pointer is precise enough, no magnifier
    const size=LOUPE_SIZE,span=size/(svg.getScreenCTM().a*LOUPE_ZOOM);
    lens.setAttribute('viewBox',`${p.x-span/2} ${p.y-span/2} ${span} ${span}`);
    let top=e.clientY-size-44,left=e.clientX-size/2;
    if(top<6){top=Math.max(6,e.clientY-size/2);left=e.clientX+(e.clientX>innerWidth/2?-size-40:40)}
    loupe.style.top=top+'px';loupe.style.left=Math.min(innerWidth-size-6,Math.max(6,left))+'px';
  }
  const end=()=>{down=false;loupe.hidden=true};
  svg.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    const p=toSvg(e.clientX,e.clientY);
    closeAway(p);                              // before picking, so the state underneath can be hit
    if(locked)return openNear(p);
    e.preventDefault();down=true;svg.setPointerCapture(e.pointerId);loupe.hidden=DESKTOP;move(e);
  });
  svg.addEventListener('pointermove',e=>{
    if(down&&e.isPrimary)move(e);
    else if(DESKTOP&&!locked)openNear(toSvg(e.clientX,e.clientY));    // hovering the northeast is enough
  });
  // A slide that ends away from the northeast closes it too (not during the slide: the way down to it must stay open).
  svg.addEventListener('pointerup',e=>{if(down)closeAway(toSvg(e.clientX,e.clientY));end()});
  svg.addEventListener('pointercancel',end);
  return {
    // Show states already used; they are tinted, labelled and cannot be picked again.
    // With flags on, a used state shows its flag and loses its capital dot and abbreviation.
    setDone(done,flags=false){
      svg.querySelectorAll('.st').forEach(e=>{e.classList.remove('done-ok','done-bad');e.style.fill=''});
      svg.querySelectorAll('.cap-dot').forEach(e=>e.style.display='');
      mainLabels.innerHTML=insetLabels.innerHTML='';
      blocked=new Set(Object.keys(done));
      for(const [a,ok] of Object.entries(done)){
        if(flags){
          svg.querySelectorAll(`.st[data-a="${a}"]`).forEach(e=>e.style.fill=`url(#fl-${a})`);
          svg.querySelectorAll(`.cap-dot[data-a="${a}"]`).forEach(e=>e.style.display='none');
        }else{paint(a,ok?'done-ok':'done-bad');label(a)}
      }
      if(current&&blocked.has(current))select(null);
    },
    reveal(target,picked,flags=false){
      locked=true;end();paint(picked,'sel',false);
      paint(target,'done-ok',false);paint(target,'done-bad',false);
      svg.querySelectorAll(`.st[data-a="${target}"]`).forEach(e=>e.style.fill='');
      svg.querySelectorAll(`.cap-dot[data-a="${target}"]`).forEach(e=>e.style.display='');
      const have=a=>[...mainLabels.children].some(t=>t.textContent===a);
      if(picked!==target){paint(picked,'bad');have(picked)||label(picked)}
      paint(target,'ok');
      if(flags){   // the flag appears the moment the answer is confirmed
        svg.querySelectorAll(`.st[data-a="${target}"]`).forEach(e=>e.style.fill=`url(#fl-${target})`);
        svg.querySelectorAll(`.cap-dot[data-a="${target}"]`).forEach(e=>e.style.display='none');
        [...mainLabels.children,...insetLabels.children].forEach(t=>{if(t.textContent===target)t.remove()});
      }else have(target)||label(target);
      const [x,y]=BY[target].c;
      showInset(x>=NE_TOUCH.x&&y<=NE_TOUCH.y+NE_TOUCH.h);   // closed otherwise, so it never hides the answer
    },
    reset(){
      locked=false;current=null;showInset(false);
      svg.querySelectorAll('.st').forEach(e=>{e.classList.remove('sel','ok','bad','done-ok','done-bad');e.style.fill=''});
      svg.querySelectorAll('.cap-dot').forEach(e=>e.style.display='');
      mainLabels.innerHTML=insetLabels.innerHTML='';blocked=new Set();
    },
    lock(){locked=true},                                   // look only: no picking (touching the northeast still opens the close-up)
    point(a){const [x,y]=BY[a].c,p=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());return [p.x,p.y]},   // where a state's label sits on screen
    flash(a){paint(a,'ok');setTimeout(()=>paint(a,'ok',false),700)}
  };
}

// Tapping outside the map also closes the close-up. The bottom button is left alone.
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#map,#viewer,.dock'))$('#inset')?.setAttribute('display','none')});

/* ---------- screens ---------- */
function screen(cls,html){loupe.hidden=true;$('#viewer')?.remove();document.documentElement.classList.toggle('at-home',cls==='home');app.innerHTML=`<div class="screen ${cls}">${html}</div>`;return app.firstChild}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const GO_IDLE='Slide on the map to pick';
const verdict=(ok,p,button)=>`<div class="verdict ${ok?'':'no'}">${flag(p)}${plate(p)}<div><b>${ok?'Correct!':`That's ${p.n}`}</b>${p.a} · ${p.cap}</div><button>${button}</button></div>`;
const savedRound=()=>{const g=store.get('g1');return g?.results?g:null};

const QUIZ={
  nick:{title:'Nickname',ask:'Which state has this nickname?',clue:s=>`<p class="clue-text">${s.nick}</p>`},
  flag:{title:'Flag',ask:'Whose flag is this?',clue:s=>flag(s,true,'always')},
  cap:{title:'Capital',ask:'Which state has this capital?',clue:s=>`<p class="clue-text">${s.cap}</p>${cityFlags(s)}`},
  land:{title:'Landmark',ask:'Which state is this landmark in?',clue:(s,g)=>`${lmPhoto(s.a,g.mark,'lm-pic')}<p class="clue-text lm-clue">${g.mark}</p>`}
};
const ICON={
  land:'<svg viewBox="0 0 40 32"><path d="M1 29 14 7l8 13 5-7 12 16Z" fill="#0f6b4c"/><path d="m10 14 4-7 4 7-4-2Z" fill="#fff"/><circle cx="32" cy="7" r="4" fill="#f2b32a"/></svg>',
  nick:'<svg viewBox="0 0 40 32"><path d="M4 3h32a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H18l-9 7v-7H4a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z" fill="#c8323c"/><path d="m20 6 2.3 5 5.5.6-4.1 3.7 1.2 5.4-4.9-2.8-4.9 2.8 1.2-5.4-4.1-3.7 5.5-.6Z" fill="#fff"/></svg>',
  flag:'<svg viewBox="0 0 40 32"><path d="M5 2v29" stroke="#5b4a32" stroke-width="3" stroke-linecap="round"/><path d="M7 4q8-4 16 0t15 0v17q-7 4-15 0t-16 0Z" fill="#1d4f91"/><circle cx="22" cy="12" r="5" fill="#f2b32a"/></svg>',
  cap:'<svg viewBox="0 0 40 32"><path d="M20 1v4" stroke="#0f6b4c" stroke-width="2"/><path d="M11 17q0-12 9-12t9 12Z" fill="#0f6b4c"/><path d="M8 17h24v4H8Zm2 5h3v6h-3Zm6 0h3v6h-3Zm6 0h3v6h-3Zm5 0h3v6h-3ZM4 28h32v3H4Z" fill="#0f6b4c"/></svg>'
};
function home(){
  const g1=savedRound(),g2=store.get('g2'),best=store.get('best',{});
  const n2=g2?Object.keys(g2.done).length:0;
  const standalone=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
  const status1=g1?`Resume ${g1.i+1}/${g1.order.length}`:best[50]!=null?`Best ${best[50]}/50`:'Random state';
  const status2=n2&&n2<50?`${n2}/50 placed`:best.all!=null?`Best ${best.all}/50`:'From the list';
  const status3=best.type?`Best ${best.type.n}/50 · ${clock(best.type.t)}`:'Against the clock';
  const stamp=m=>{const g=store.get('q.'+m);return `<button class="stamp" data-q="${m}">${ICON[m]}<b>${QUIZ[m].title}</b><em>${g?`${g.i+1}/50`:best[m]!=null?`Best ${best[m]}`:'Play'}</em></button>`};
  screen('home',`<div class="menu">
<section class="sign" aria-label="Map games"><h2><i>50</i>Map Road Trip</h2><div>
<button class="exit" id="m1"><b>Find it</b><em>${status1}</em></button>
<button class="exit" id="m2"><b>Pick &amp; place</b><em>${status2}</em></button>
<button class="exit wide" id="m3"><b>Type it</b><em>${status3}</em></button></div></section>
<section class="postcard" aria-label="Guess the state"><div><h2>Greetings from…</h2><p>Guess the state from one clue</p>
<div class="stamps">${Object.keys(QUIZ).map(stamp).join('')}</div></div></section>
<div class="foot"><button class="cline dcb" id="mdc" aria-label="Washington, D.C."><svg viewBox="0 0 40 40" aria-hidden="true"><defs><clipPath id="dcd"><path d="M20 2 38 20 20 38 2 20Z"/></clipPath></defs><path d="M20 2 38 20 20 38 2 20Z" fill="#fff"/><g clip-path="url(#dcd)" fill="#c8323c"><rect y="21" width="40" height="5"/><rect y="29" width="40" height="5"/>${[12.5,20,27.5].map(x=>`<polygon points="${star(x,15,3.6)}"/>`).join('')}</g><path d="M20 2 38 20 20 38 2 20Z" fill="none" stroke="#26322b" stroke-width="2.6" stroke-linejoin="round"/></svg><span>D.C.</span></button>
<button class="cline" id="ml" aria-label="Landmarks by state">Landmarks<b>›</b></button>
<button class="cline" id="mc" aria-label="Cities and counties by population"><i></i>Cities &amp; counties<b>›</b></button></div>
<p class="hint" id="dl"></p>${standalone?'':'<p class="hint install">iPhone: in Safari tap Share, then “Add to Home Screen”.</p>'}</div>`);
  progress();fitScene();dragMenu($('.menu'));
  $('#m1').onclick=()=>{const g=savedRound();g?find(g):start1(shuffle(STATES.map(s=>s.a)))};
  $('#m2').onclick=()=>list();
  $('#m3').onclick=()=>typing();
  $('#mc').onclick=()=>places();
  $('#ml').onclick=()=>landmarks();
  $('#mdc').onclick=()=>dcpage();
  app.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>quiz(b.dataset.q));
}

/* The menu follows a drag in any direction with growing resistance, like an iOS bounce, then springs back.
   It is never clipped. If it is taller than the screen, the hidden part can be pulled into view and stays there. */
const band=(o,dim)=>Math.sign(o)*(1-1/(Math.abs(o)*.55/dim+1))*dim;             // finger distance → movement
const unband=(o,dim)=>Math.sign(o)*(1/(1-Math.min(.95,Math.abs(o)/dim))-1)*dim/.55;
function dragMenu(menu){
  const safeTop=parseFloat(getComputedStyle(app).paddingTop)+8;
  const range=()=>{const top=menu.offsetTop,bottom=top+menu.offsetHeight;return [Math.min(0,innerHeight-bottom),Math.max(0,safeTop-8-top)]};
  const current=()=>{const [x='0',y='0']=getComputedStyle(menu).translate.replace('none','0px').split(' ');return [parseFloat(x),parseFloat(y)]};
  const put=(x,y)=>menu.style.translate=`${x}px ${y}px`;
  let id=null,start,from,moved=false;
  menu.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    const [x,y]=current(),[lo,hi]=range(),over=y-Math.min(hi,Math.max(lo,y));
    id=e.pointerId;start=[e.clientX,e.clientY];moved=false;
    from=[unband(x,innerWidth),y-over+unband(over,innerHeight)];
    menu.style.transition='none';put(x,y);
  });
  menu.addEventListener('pointermove',e=>{
    if(e.pointerId!==id)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];
    if(!moved&&Math.hypot(dx,dy)<8)return;          // small wobbles are still taps
    if(!moved){moved=true;menu.setPointerCapture(id)}
    const [lo,hi]=range(),y=from[1]+dy,inside=Math.min(hi,Math.max(lo,y));
    put(band(from[0]+dx,innerWidth),inside+band(y-inside,innerHeight));
  });
  const end=e=>{
    if(e.pointerId!==id)return;
    id=null;
    const [lo,hi]=range(),[,y]=current();
    menu.style.transition='translate .45s cubic-bezier(.2,.8,.2,1)';
    put(0,Math.min(hi,Math.max(lo,y)));
  };
  menu.addEventListener('pointerup',end);menu.addEventListener('pointercancel',end);
  // letting go after a drag must not open a game
  menu.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
}

/* clue quizzes: nickname, flag or capital → state name */
// "Beaver" and "Badger" are too easy to mix up, so the nickname round never offers Oregon and Wisconsin together.
const APART={nick:[['OR','WI']]};
// In the landmark round, a place shared by two states (Hoover Dam, say) never has both of them as choices.
const clash=(mode,opts,answer,mark)=>(APART[mode]??[]).some(pair=>pair.every(a=>opts.includes(a)))||(mode==='land'&&opts.some(a=>a!==answer&&lmHas(a,mark)));
function options(mode,answer,mark){
  const opts=[answer];
  for(const a of shuffle(STATES.map(s=>s.a))){
    if(opts.length===4)break;
    if(!opts.includes(a)&&!clash(mode,[...opts,a],answer,mark))opts.push(a);
  }
  return shuffle(opts);
}
function newQuiz(){return {order:shuffle(STATES.map(s=>s.a)),i:0,score:0,opts:null,wrong:[]}}
function quiz(mode,g=store.get('q.'+mode)??newQuiz()){
  const Q=QUIZ[mode],target=BY[g.order[g.i]],last=g.i===g.order.length-1;
  // a different landmark for each state every round, kept while the question is open
  if(mode==='land'&&!(g.mark&&LANDMARKS[target.a].some(l=>l.name===g.mark))){g.mark=shuffle(lmClues(target))[0].name;g.opts=null;g.wrong=[]}
  if(!g.opts||clash(mode,g.opts,target.a,g.mark)){g.opts=options(mode,target.a,g.mark);g.wrong=g.wrong.filter(a=>g.opts.includes(a))}
  store.set('q.'+mode,g);
  const el=screen('play quiz',`<header><button class="pill" id="back" aria-label="Home">✕</button><div class="bar"><i style="width:${g.i*2}%"></i></div><span>${g.i+1} / ${g.order.length}</span><button class="pill" id="re" aria-label="Start over">↺</button><span class="pill" id="score">⭐ ${g.score}</span></header>
<div class="body"><section class="card clue ${mode}"><p class="ask">${Q.ask}</p>${Q.clue(target,g)}</section>
<div class="choices">${g.opts.map(a=>`<button class="choice" data-a="${a}"${g.wrong.includes(a)?' disabled':''}>${BY[a].n}</button>`).join('')}</div></div>
<div class="dock"><button class="big" id="go" disabled>Choose a state</button></div>`);
  const go=$('#go');let picked=null;
  $('#back').onclick=home;
  $('#re').onclick=()=>{if(confirm('Start this round again?'))quiz(mode,newQuiz())};
  el.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{
    picked=b.dataset.a;
    el.querySelectorAll('.choice').forEach(c=>c.classList.toggle('on',c===b));
    go.disabled=false;go.textContent='Confirm';
  });
  go.onclick=()=>{
    if(!picked)return;
    if(picked!==target.a){
      const b=$(`.choice[data-a="${picked}"]`,el);b.classList.remove('on');b.disabled=true;
      g.wrong.push(picked);store.set('q.'+mode,g);
      picked=null;go.disabled=true;go.textContent='Not quite. Try again';return;
    }
    const first=!g.wrong.length;
    if(first)g.score++;
    const next={...g,i:g.i+1,opts:null,wrong:[],mark:null};
    store.set('q.'+mode,last?null:next);
    reveal(target,first,g,last,()=>last?quizResult(mode,next):quiz(mode,next),mode==='land'?LANDMARKS[target.a].find(l=>l.name===g.mark):null);
    confetti(first?90:40);
  };
}
/* everything about the state, including where it is */
function reveal(s,first,g,last,onward,mark){
  const el=screen('play answer',`<header><button class="pill" id="back">‹ Home</button><span>${first?'✅ Correct!':'👍 Got it'}</span><span class="pill">⭐ ${g.score}</span></header>
${card(s)}${mark?`<div class="lm-found">${lmPhoto(s.a,mark.name,'lm-thumb')}<span><b>${mark.name}</b>${lmPlace(mark,s.a)}</span><button class="pill" id="more">All ${LANDMARKS[s.a].length} ›</button></div>`:''}<div class="mapwrap"></div><div class="dock"><button class="big" id="next">${last?'Finish':'Next ›'}</button></div>`);
  createMap($('.mapwrap',el),()=>{}).reveal(s.a,s.a);
  $('#back').onclick=home;$('#next').onclick=onward;
  // look at the state's other landmarks, then come back to this same answer
  if(mark)$('#more').onclick=()=>landmarks(s.a,()=>reveal(s,first,g,last,onward,mark));
}
function quizResult(mode,g){
  const best=store.get('best',{}),record=best[mode]==null||g.score>best[mode];
  if(record){best[mode]=g.score;store.set('best',best)}
  screen('quizend',`<header><button class="pill" id="back">‹ Home</button></header><div class="score" style="margin-top:22vh">${g.score}/50</div>
<p class="center">${QUIZ[mode].title} round: right on the first try.${record?' New best! 🎉':''}</p><button class="big" id="again">Play again</button>`);
  $('#back').onclick=home;$('#again').onclick=()=>quiz(mode,newQuiz());
  if(g.score>=40)confetti(180);
}

/* Washington, D.C. */
// Standard plate, redrawn as an illustration (the Census/plate photo collections have no photo of it).
const dcPlate=cls=>`<svg class="plate ${cls||''}" data-zoom="DC" data-kind="plate" viewBox="0 0 600 300" role="img" aria-label="D.C. standard license plate (illustration)"><rect x="4" y="4" width="592" height="292" rx="28" fill="#fff" stroke="#8f98a3" stroke-width="5"/><rect x="20" y="20" width="560" height="260" rx="16" fill="none" stroke="#1d3b8f" stroke-width="3"/><circle cx="48" cy="48" r="7" fill="#c5ccd4"/><circle cx="552" cy="48" r="7" fill="#c5ccd4"/><text x="300" y="82" text-anchor="middle" font-family="Overpass,system-ui,sans-serif" font-weight="900" font-size="46" letter-spacing="4" fill="#1d3b8f">WASHINGTON, DC</text><text x="300" y="203" text-anchor="middle" font-family="Overpass,system-ui,sans-serif" font-weight="900" font-size="118" fill="#1d3b8f" textLength="470" lengthAdjust="spacingAndGlyphs">AB 1234</text><text x="300" y="253" text-anchor="middle" font-family="Overpass,system-ui,sans-serif" font-weight="900" font-size="25" fill="#c8102e" textLength="510" lengthAdjust="spacingAndGlyphs">END TAXATION WITHOUT REPRESENTATION</text></svg>`;
const DC_NICKS=['The District','The (Nation’s) Capital','Chocolate City','DC'];
const DC_HISTORY=[
  ['1790','The Residence Act (July 16) lets Congress pick a federal district on the Potomac “not exceeding ten miles square”. George Washington chooses the exact spot.'],
  ['1791–92','Land from Maryland and Virginia is surveyed into a 100-square-mile diamond. Pierre L’Enfant draws the plan of the city.'],
  ['1800','The federal government moves in from Philadelphia.'],
  ['1814','British troops burn the Capitol and the White House in August.'],
  ['1846','Congress gives the Virginia side (about 39 square miles) back to Virginia. That is why D.C. is no longer a full diamond.'],
  ['1862','On April 16 slavery ends in D.C., months before the Emancipation Proclamation. April 16 is still a D.C. holiday, Emancipation Day.'],
  ['1871','The separate city governments of Washington and Georgetown are replaced by a single government for the whole District.'],
  ['1957','Washington becomes the first major U.S. city with a majority-Black population.'],
  ['1961','The 23rd Amendment gives D.C. three electoral votes in presidential elections.'],
  ['1973','The Home Rule Act lets residents elect their own mayor and council. Walter Washington is elected the first mayor in 1974.'],
  ['2020–21','The U.S. House twice passes a bill to make D.C. a state. It does not pass the Senate.']];
function dcpage(){
  const pop=COUNTIES.DC.list[0][1].toLocaleString('en-US');
  const el=screen('dcp',`<header><button class="pill" id="back">‹ Home</button><span>Washington, D.C.</span><span class="pill" aria-hidden="true" style="visibility:hidden">‹ Home</span></header>
<div class="scroll dcs">
<section class="dchero"><img class="dcflag" data-zoom="DC" data-kind="flag" src="dc/flag.svg" alt="Flag of the District of Columbia" draggable="false"><h2>District of Columbia</h2><p>Flag adopted in 1938. Its three stars and two bars come from the coat of arms of George Washington’s family.</p></section>
<section class="dccard"><h3>Nicknames</h3><div class="nicks">${DC_NICKS.map(n=>`<b>${n}</b>`).join('')}</div></section>
<section class="dccard"><h3>At a glance</h3><dl class="dcfacts">
<dt>Status</dt><dd>Federal district, not a state</dd>
<dt>Motto</dt><dd><i>Justitia Omnibus</i>, “Justice for all”</dd>
<dt>Population</dt><dd>${pop} (2025 estimate)</dd>
<dt>Area</dt><dd>About 68 square miles</dd>
<dt>In Congress</dt><dd>One delegate who cannot vote, no senators</dd>
<dt>Presidential votes</dt><dd>3 electoral votes since 1961</dd></dl></section>
<section class="dccard"><h3>License plate</h3>${dcPlate()}
<p>Since 2017 the standard plate reads “End Taxation Without Representation”. Earlier plates said “Taxation Without Representation”. D.C. residents pay federal taxes but have no voting member of Congress.</p><small>Tap to enlarge. This is an illustration with approximate colors, not a photo.</small></section>
<section class="dccard"><h3>History</h3><ol class="hist">${DC_HISTORY.map(([y,t])=>`<li><b>${y}</b><span>${t}</span></li>`).join('')}</ol></section>
</div>`);
  $('#back',el).onclick=home;
}

/* cities and counties of one state, biggest first; the capital is marked. D.C. is listed too. */
const DC={a:'DC',n:'District of Columbia',cap:'Washington'};
const star=(cx,cy,r)=>Array.from({length:10},(_,i)=>{const t=i*Math.PI/5-Math.PI/2,q=i%2?r*.4:r;return `${(cx+q*Math.cos(t)).toFixed(1)},${(cy+q*Math.sin(t)).toFixed(1)}`}).join(' ');
const DC_FLAG='<img class="flag" src="dc/flag.svg" alt="Flag of D.C." draggable="false">';
const KIND={AK:'boroughs & census areas',LA:'parishes',CT:'planning regions',VA:'counties & cities',DC:'county equivalent'};
const SUBDIV='Towns and townships that the Census Bureau counts as county subdivisions are not listed.';
const CITY_NOTE={HI:'Hawaii has no incorporated cities, so Honolulu is listed as a Census-designated place.',
  ...Object.fromEntries('CT MA ME NH RI VT NJ PA NY MI WI'.split(' ').map(a=>[a,SUBDIV]))};
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const loadCities=()=>typeof CITIES!=='undefined'?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='cities.js';s.onload=ok;s.onerror=no;document.head.append(s)});
// Search across every state: exact names first, then names that start with the text, then words, then anything that contains it.
const norm=t=>t.normalize('NFD').replace(/ʻ/g,'').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[.’'`]/g,'').replace(/\bsaint\b/g,'st').replace(/\s+/g,' ').trim();
const COUNTY_SUFFIX=/ (county|parish|borough|census area|city and borough|municipality|city)$/;
const SEARCH={};
function searchIndex(tab){
  if(SEARCH[tab])return SEARCH[tab];
  const src=tab==='cities'?CITIES:COUNTIES,out=[];
  for(const a in src){const d=src[a];d.list.forEach((c,i)=>{const n=norm(c[0]);
    out.push({a,i,c,n,base:tab==='counties'?n.replace(COUNTY_SUFFIX,''):n,cap:tab==='cities'?i===d.cap:c[0]===d.cap})})}
  return SEARCH[tab]=out;
}
function searchFor(tab,q){
  const qn=norm(q);if(!qn)return null;
  const hits=[];
  for(const e of searchIndex(tab)){
    const g=e.base===qn||e.n===qn?0:e.n.startsWith(qn)||e.base.startsWith(qn)?1:(' '+e.n).includes(' '+qn)?2:e.n.includes(qn)?3:-1;
    if(g>=0)hits.push([g,e]);
  }
  hits.sort((x,y)=>x[0]-y[0]||y[1].c[1]-x[1].c[1]||x[1].a.localeCompare(y[1].a));
  return hits;
}
const PAGE=250;
// Rounded for skimming; a tap on the row shows the exact figure.
const short=n=>n>=999500?`${(n/1e6).toFixed(1)}M`:n>=9950?`${Math.round(n/1e3)}K`:n>=1000?`${(n/1e3).toFixed(1)}K`:String(n);
const popCell=n=>`<span class="cp"><b>${short(n)}</b><em>${n.toLocaleString('en-US')}</em></span>`;
// The name stands out; the word every county repeats (County, Parish…) is set quietly after it.
const placeName=(tab,c)=>{
  if(tab==='counties'){const m=c[0].match(/^(.*?) (County|Parish|Borough|Census Area|City and Borough|Municipality|Planning Region|city)$/);return m?`${esc(m[1])} <i class="ty">${m[2]}</i>`:esc(c[0])}
  return esc(c[0]);
};
// Cities are listed by what they legally are, each group ranked on its own.
const PLACE_GROUPS=['Cities','Towns','Villages','Boroughs','Municipalities','Merged county governments'];
const placeGroup=c=>{
  const t=CITY_TYPES[c[2]]??'';
  if(t==='town')return 1;
  if(t==='village')return 2;
  if(t==='borough')return 3;
  if((t==='municipality'&&c[0]!=='Anchorage')||(!t&&c[0]==='Princeton'))return 4;    // Pennsylvania's home-rule places and Princeton, N.J.
  return /County/.test(c[0])&&c[1]<50000?5:0;                                        // small counties that merged with their towns
};
const TIERS={0:'Top 10',10:'11 to 50',50:'51 to 100',100:'The rest'};
function places(){
  let tab=store.get('ctab','cities'),a=store.get('cstate','AL');
  if(tab!=='counties')tab='cities';
  if(a!=='DC'&&!BY[a])a='AL';
  const states=[...STATES,DC].sort((x,y)=>x.n.localeCompare(y.n));
  const el=screen('cty cc rt',`<header><button class="pill" id="back" aria-label="Home">✕</button><span id="ct"></span><span id="cn"></span></header>
<div class="seg"><button data-t="cities">Cities</button><button data-t="counties">Counties</button></div>
<div class="srch"><input id="q" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Search all states"><button id="qx" aria-label="Clear search" hidden>×</button></div>
<div class="pick"><select id="cst" aria-label="State">${states.map(s=>`<option value="${s.a}">${s.n}</option>`).join('')}</select><button id="hide" aria-pressed="false">Hide names</button></div>
<div class="csum"></div><div class="chips"></div><div class="scroll"></div>`);
  const bar=$('.chips',el),sel=$('#cst',el),sum=$('.csum',el),sc=$('.scroll',el),pill=$('#cn',el),inp=$('#q',el),qx=$('#qx',el);
  let q='',shown=PAGE,hits=null,hide=false;
  sel.value=a;
  const total=(all)=>Object.values(all).reduce((n,c)=>n+c.list.length,0).toLocaleString('en-US')+' in all';
  async function show(){
    store.set('ctab',tab);store.set('cstate',a);
    el.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
    $('#ct',el).textContent=tab==='cities'?'Cities':'Counties';
    const s=a==='DC'?DC:BY[a],mine=tab+a+q;
    inp.placeholder=tab==='cities'?'Search cities in all states':'Search counties in all states';
    qx.hidden=!inp.value;el.classList.toggle('searching',!!norm(q));
    bar.innerHTML='';
    sc.scrollTop=0;
    if(tab==='cities'&&typeof CITIES==='undefined'){
      sc.innerHTML='<p class="sub center">Loading cities…</p>';sum.innerHTML='';pill.textContent='…';
      try{await loadCities()}catch{if(mine===tab+a+q)sc.innerHTML='<p class="sub center">Couldn’t load the city list. Check your connection and try again.</p>';return}
      if(mine!==tab+a+q)return;                     // the person switched while it loaded
    }
    if(norm(q)){hits=searchFor(tab,q);pill.textContent=total(tab==='cities'?CITIES:COUNTIES);return renderHits()}
    const d=tab==='cities'?CITIES[a]:COUNTIES[a],list=d.list,top=list[0][1],sumPop=list.reduce((n,c)=>n+c[1],0);
    const capIdx=tab==='cities'?d.cap:list.findIndex(c=>c[0]===d.cap);
    const capTag=a==='DC'?'U.S. capital':'State capital';
    pill.textContent=total(tab==='cities'?CITIES:COUNTIES);
    const cities=tab==='cities';
    const kind=cities?(list.length===1?'place':'places'):KIND[a]||'counties',note=cities?CITY_NOTE[a]:a==='CT'?'The Census Bureau now counts Connecticut by planning region, not county.':'';
    sum.innerHTML=`${a==='DC'?DC_FLAG:flag(s)}<span><b>${s.n}</b>${list.length.toLocaleString('en-US')} ${kind} · ${short(sumPop)} people${note?`<small>${note}</small>`:''}</span>`;
    // counties are one group; places are split by type, each keeping the population order
    const groups=(cities?PLACE_GROUPS:[null]).map((name,g)=>({name,g,items:list.map((c,i)=>[c,i]).filter(([c])=>!cities||placeGroup(c)===g)})).filter(x=>x.items.length);
    const rankOf=i=>groups.find(x=>x.items.some(e=>e[1]===i)).items.findIndex(e=>e[1]===i)+1;
    const fact=(label,i,extra='')=>`<button class="fact${i===capIdx?' cap':''}" data-go="${i}"><small>${label}</small><b>${placeName(tab,list[i])}</b><span>${extra}${short(list[i][1])} people</span></button>`;
    const facts=list.length<2?'':`<div class="facts">${capIdx===0?fact(cities?'★ Biggest and capital':`★ Biggest, with ${s.cap}`,0):fact('Biggest',0)+(capIdx>0?fact(cities?'★ Capital':`★ Home of ${s.cap}`,capIdx,`#${rankOf(capIdx)} · `):'')}</div>`;
    bar.innerHTML=groups.length<2?'':groups.map(x=>`<button data-grp="${x.g}">${x.name} <em>${x.items.length.toLocaleString('en-US')}</em></button>`).join('');
    sc.innerHTML=facts+groups.map(({name,g,items})=>{
      const top=items[0][0][1];
      return `<i class="anchor" data-anchor="${g}"></i>`+items.map(([c,i],r)=>{
        const isCap=i===capIdx;
        const tag=isCap?`<small>★ ${cities?capTag:`${capTag==='U.S. capital'?'U.S. capital':'Capital'}: ${s.cap}`}</small>`:'';
        let head='';
        if(name&&list.length>1&&(r===0||TIERS[r]&&items.length>10))head=`${name}${items.length>10?` · ${TIERS[r]}`:''}`;
        else if(!name&&list.length>10&&TIERS[r])head=TIERS[r];
        return `${head?`<h3 class="tier">${head}</h3>`:''}<div class="crow${isCap?' cap':''}" data-i="${i}" style="--w:${(c[1]/top*100).toFixed(1)}%"><span class="rk">${r+1}</span><span class="cn"><span class="nm">${placeName(tab,c)}</span>${tag}</span>${popCell(c[1])}</div>`}).join('')}).join('');
  }
  function renderHits(){
    const n=hits.length,exact=hits.filter(h=>h[0]===0),states=new Set(hits.map(h=>h[1].a)).size,exStates=new Set(exact.map(h=>h[1].a)).size;
    const what=tab==='cities'?['place','places']:['county','counties'];
    sum.innerHTML=n?`<span><b>“${esc(q.trim())}”</b>${exact.length?`${exact.length} named exactly this, in ${exStates} ${exStates===1?'state':'states'}${n>exact.length?`<small>${(n-exact.length).toLocaleString('en-US')} more ${n-exact.length===1?'name contains':'names contain'} it, ${states} ${states===1?'state':'states'} in all</small>`:''}`:`${n.toLocaleString('en-US')} ${n===1?what[0]:what[1]} in ${states} ${states===1?'state':'states'}`}</span>`:`<span><b>“${esc(q.trim())}”</b>No ${tab} match.</span>`;
    const cities=tab==='cities',grp=e=>cities?placeGroup(e.c):0;
    const sorted=hits.map(h=>h[1]).sort((x,y)=>grp(x)-grp(y));          // cities first; the match order holds inside each group
    const top=Math.max(1,...sorted.slice(0,shown).map(e=>e.c[1]));
    let last=-1,rank=0;
    sc.innerHTML=sorted.slice(0,shown).map(e=>{
      const st=e.a==='DC'?DC:BY[e.a],g=grp(e);let head='';
      if(g!==last){last=g;rank=0;if(cities)head=`<h3 class="tier">${PLACE_GROUPS[g]} · ${sorted.filter(x=>grp(x)===g).length.toLocaleString('en-US')}</h3>`}
      return `${head}<button class="crow res${e.cap?' cap':''}" data-a="${e.a}" data-i="${e.i}" style="--w:${(e.c[1]/top*100).toFixed(1)}%"><span class="rk">${++rank}</span><span class="cn"><span class="nm">${placeName(tab,e.c)}</span><small class="sn">${st.n}${e.cap?` · <em>★ ${e.a==='DC'?'U.S.':'State'} capital</em>`:''}</small></span>${popCell(e.c[1])}</button>`}).join('')
      +(n>shown?`<button class="more">Show ${Math.min(PAGE,n-shown)} more of ${(n-shown).toLocaleString('en-US')}</button>`:'');
  }
  async function jump(st,i){          // open that state's own list, scrolled to the tapped row
    q='';inp.value='';a=st;sel.value=a;await show();
    find(i);
  }
  function find(i){
    const row=sc.querySelector(`.crow[data-i="${i}"]`);if(!row)return;
    row.classList.remove('flash');void row.offsetWidth;
    row.scrollIntoView({block:'center'});setTimeout(()=>row.scrollIntoView({block:'center'}),60);
    row.classList.add('flash');
  }
  sc.onclick=e=>{
    const r=e.target.closest('.res');if(r)return jump(r.dataset.a,+r.dataset.i);
    const go=e.target.closest('[data-go]');if(go)return find(+go.dataset.go);
    const row=e.target.closest('.crow');
    if(row)return row.classList.toggle(hide&&!row.classList.contains('shown')?'shown':'exact');
    if(e.target.closest('.more')){shown+=PAGE;renderHits()}
  };
  sc.addEventListener('touchstart',()=>{if(document.activeElement===inp)inp.blur()},{passive:true});
  bar.onclick=e=>{
    const chip=e.target.closest('[data-grp]');if(!chip)return;
    const mark=sc.querySelector(`[data-anchor="${chip.dataset.grp}"]`),to=()=>mark.scrollIntoView();
    to();setTimeout(to,80);
    let row=mark.nextElementSibling;while(row&&!row.classList.contains('crow'))row=row.nextElementSibling;
    if(row){row.classList.remove('flash');void row.offsetWidth;row.classList.add('flash')}     // shows where the group starts, even at the end of the list
  };
  let timer;
  inp.oninput=()=>{clearTimeout(timer);qx.hidden=!inp.value;timer=setTimeout(()=>{q=inp.value;shown=PAGE;show()},120)};
  qx.onclick=()=>{inp.value='';q='';shown=PAGE;show();inp.focus()};
  sel.onchange=()=>{a=sel.value;show()};
  const hb=$('#hide',el);
  hb.onclick=()=>{hide=!hide;hb.setAttribute('aria-pressed',hide);hb.textContent=hide?'Show names':'Hide names';el.classList.toggle('hiding',hide);sc.querySelectorAll('.shown').forEach(r=>r.classList.remove('shown'))};
  el.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;show()});
  $('#back').onclick=home;
  show();
}

/* every landmark, by state, with a search across all of them */
const LM_KINDS={C:'',H:'History & monuments',A:'Attractions & city icons',N:'Nature & parks'};
function landmarks(only,back=home){
  let a=only??store.get('lstate','AL');if(!BY[a])a='AL';
  const total=Object.values(LANDMARKS).reduce((n,l)=>n+l.length,0);
  const el=screen('cty lms',`<header><button class="pill" id="back">‹ ${only?'Back':'Home'}</button><span>Landmarks</span><span class="pill">${total}</span></header>
<div class="srch"><input id="q" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Search landmarks or cities" aria-label="Search all landmarks"><button id="qx" aria-label="Clear search" hidden>×</button></div>
<select id="cst" aria-label="State">${[...STATES].sort((x,y)=>x.n.localeCompare(y.n)).map(s=>`<option value="${s.a}">${s.n}</option>`).join('')}</select>
<div class="scroll"></div>`);
  const sel=$('#cst',el),sc=$('.scroll',el),inp=$('#q',el),qx=$('#qx',el);
  const item=(l,a,where)=>`<div class="crow">${lmPhoto(a,l.name,'lm-thumb')}<span class="cn">${l.name}<small class="sn">📍 ${lmPlace(l,a)}${where?` · ${BY[a].n}`:''}</small></span></div>`;
  function show(){
    const q=norm(inp.value).replace(/ʻ/g,'');
    qx.hidden=!inp.value;el.classList.toggle('searching',!!q);sc.scrollTop=0;
    if(!q){
      const list=LANDMARKS[a];
      sc.innerHTML=['H','A','N'].map(k=>{const views=x=>lmViews[`${a}|${x.name}`]??1e9,l=list.filter(x=>x.kind===k).sort((x,y)=>views(x)-views(y));return l.length?`<h3 class="lm-head">${LM_KINDS[k]}</h3>`+l.map(x=>item(x,a)).join(''):''}).join('')
        +'<p class="sub center lm-note">“Near” means the place is outside city limits or spread over a wide area.</p>';
      return;
    }
    const hits=STATES.flatMap(s=>LANDMARKS[s.a].filter(l=>norm(`${l.name} ${l.city}`).replace(/ʻ/g,'').includes(q)).map(l=>item(l,s.a,true)));
    sc.innerHTML=hits.join('')||'<p class="sub center">No landmark matches.</p>';
  }
  sel.value=a;
  sel.onchange=()=>{a=sel.value;store.set('lstate',a);show()};
  inp.oninput=show;
  qx.onclick=()=>{inp.value='';show();inp.focus()};
  sc.addEventListener('touchstart',()=>{if(document.activeElement===inp)inp.blur()},{passive:true});
  $('#back').onclick=back;
  show();
}

/* mode 1 */
const start1=(order,practice=false)=>find({order,i:0,score:0,streak:0,missed:[],results:{},practice});
function find(g){
  store.set('g1',g);
  const el=screen('play rt',`<header><button class="pill" id="back" aria-label="Home">✕</button><div class="bar"><i></i></div><span id="count"></span><button class="pill" id="re" aria-label="Start over">↺</button><span class="pill" id="score"></span></header>
<p class="ask">Find it on the map</p><section class="card"></section>
<div class="tracks"><button class="track" id="track" role="switch"><span>Mark asked</span><i></i></button>
<button class="track" id="flagsw" role="switch"><span>Show flags</span><i></i></button></div>
<div class="mapwrap"></div><div class="dock"><button class="big" id="go" disabled></button></div>`);
  let picked=null,target,map,answered=false,track=store.get('track',true),flags=store.get('flags',false);
  const go=$('#go');
  const showTracked=()=>{if(!answered)map.setDone(track?g.results:{},flags)};
  function ask(){
    target=BY[g.order[g.i]];picked=null;answered=false;
    $('.card',el).outerHTML=card(target);
    $('.verdict',el)?.remove();
    go.hidden=false;go.disabled=true;go.textContent=GO_IDLE;
    map??=createMap($('.mapwrap',el),a=>{picked=a;go.disabled=!a;go.textContent=a?'Confirm':GO_IDLE});
    map.reset();showTracked();head();
  }
  function head(){
    $('#count').textContent=`${g.i+1} / ${g.order.length}`;
    $('#score').textContent=`⭐ ${g.score}${g.streak>1?`  🔥${g.streak}`:''}`;
    $('.bar i',el).style.width=g.i/g.order.length*100+'%';
  }
  const sw=$('#track');sw.setAttribute('aria-checked',track);
  sw.onclick=()=>{track=!track;store.set('track',track);sw.setAttribute('aria-checked',track);showTracked()};
  const fsw=$('#flagsw');fsw.setAttribute('aria-checked',flags);
  fsw.onclick=()=>{flags=!flags;store.set('flags',flags);fsw.setAttribute('aria-checked',flags);showTracked()};
  $('#back').onclick=home;
  $('#re').onclick=()=>{if(confirm('Start this round again?'))start1(shuffle(STATES.map(s=>s.a)))};
  go.onclick=()=>{
    if(!picked)return;
    const ok=picked===target.a,p=BY[picked],last=g.i===g.order.length-1;
    answered=true;map.reveal(target.a,picked,flags);
    g.results[target.a]=ok;
    if(ok){g.score++;g.streak++;confetti(g.streak>4?160:70)}else{g.streak=0;g.missed.push(target.a)}
    head();
    store.set('g1',last?null:{...g,i:g.i+1});
    go.hidden=true;
    go.insertAdjacentHTML('afterend',verdict(ok,p,last?'Finish':'Next ›'));
    $('.verdict button',el).onclick=()=>{if(last)return result(g);g.i++;ask()};
  };
  ask();
}
function result(g){
  const n=g.order.length,best=store.get('best',{});
  const record=!g.practice&&(best[50]==null||g.score>best[50]);
  if(record){best[50]=g.score;store.set('best',best)}
  screen('list rt',`<header><button class="pill" id="back">‹ Home</button></header><div class="score">${g.score}/${n}</div>
<p class="center">${g.score===n?'Perfect round! 🏆':record?'New best! 🎉':'Nice drive. Keep going!'}</p>
<div class="scroll">${g.missed.length?'<p class="sub">Missed</p>'+g.missed.map(a=>row(BY[a],'','no','div')).join(''):''}</div>
${g.missed.length?'<button class="big alt" id="prac">Practice missed</button>':''}<button class="big" id="again">Play again</button>`);
  $('#back').onclick=home;
  $('#again').onclick=()=>start1(shuffle(STATES.map(s=>s.a)));
  if(g.missed.length)$('#prac').onclick=()=>start1(shuffle([...g.missed]),true);
  if(g.score/n>=.8)confetti(180);
}

/* mode 2 */
const MONTHS='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const joinedKey=s=>{const [m,d,y]=s.joined.replace(',','').split(' ');return +y*10000+(MONTHS.indexOf(m.slice(0,3))+1)*100+ +d};
const SORTS={
  pop:['Population',(a,b)=>b.pop-a.pop],
  az:['A to Z',(a,b)=>a.n.localeCompare(b.n)],
  date:['Statehood',(a,b)=>joinedKey(a)-joinedKey(b)||a.n.localeCompare(b.n)]   // ties by name: North Dakota before South
};
const TWINS={ND:'South Dakota',SD:'North Dakota'};
function rowNote(s,i,sort){
  if(sort!=='date')return `<br>${sort==='pop'?`#${i+1} · `:''}${s.pop.toLocaleString('en-US')} people`;
  const twin=TWINS[s.a]?`<span class="twin">Same moment as ${TWINS[s.a]}. The signing order was deliberately kept unknown.</span>`:'';
  return `<br>#${i+1} · Joined <strong>${s.joined}</strong>${twin}`;
}
let listScroll=0;
const game2=()=>store.get('g2')??{done:{}};
function list(){
  const g=game2(),saved=store.get('sort','pop'),sort=saved in SORTS?saved:'pop';
  const n=Object.keys(g.done).length,score=Object.values(g.done).filter(Boolean).length;
  const states=[...STATES].sort(SORTS[sort][1]);
  const el=screen('list rt',`<header><button class="pill" id="back" aria-label="Home">✕</button><div class="bar"><i style="width:${n*2}%"></i></div><span>${n} / 50 placed</span><span class="pill">⭐ ${score}</span></header>
<div class="seg">${Object.entries(SORTS).map(([k,[label]])=>`<button data-s="${k}" class="${sort===k?'on':''}">${label}</button>`).join('')}</div>
<div class="scroll">${states.map((s,i)=>{const done=g.done[s.a];return row(s,`${rowNote(s,i,sort)}${done===true?' · ✅ placed':done===false?' · ❌ missed':''}`,done===true?'ok':done===false?'no':'','button',done!==undefined)}).join('')}
${n?'<button class="big alt" id="reset">Start over</button>':''}</div>`);
  const sc=$('.scroll',el);sc.scrollTop=listScroll;
  $('#back').onclick=()=>{listScroll=sc.scrollTop;home()};
  el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{store.set('sort',b.dataset.s);listScroll=0;list()});
  el.querySelectorAll('.row').forEach(b=>b.onclick=()=>{listScroll=sc.scrollTop;place(BY[b.dataset.a])});
  if(n)$('#reset').onclick=()=>{if(confirm('Clear your progress and start over?')){store.set('g2',null);listScroll=0;list()}};
}
function place(target){
  const g=game2();
  if(target.a in g.done)return list();
  const el=screen('play rt',`<header><button class="pill" id="back" aria-label="Back to the list">‹</button><div class="bar"><i style="width:${Object.keys(g.done).length*2}%"></i></div><span id="count">${Object.keys(g.done).length} / 50</span></header>
<p class="ask">Where is it?</p>${card(target)}<div class="tracks"><button class="track" id="flagsw" role="switch"><span>Show flags</span><i></i></button></div><div class="mapwrap"></div><div class="dock"><button class="big" id="go" disabled>${GO_IDLE}</button></div>`);
  const go=$('#go');let picked=null,flags=store.get('flags',false);
  const map=createMap($('.mapwrap',el),a=>{picked=a;go.disabled=!a;go.textContent=a?'Confirm':GO_IDLE});
  const fsw=$('#flagsw');fsw.setAttribute('aria-checked',flags);
  const showDone=()=>map.setDone(g.done,flags);
  fsw.onclick=()=>{flags=!flags;store.set('flags',flags);fsw.setAttribute('aria-checked',flags);if(go.hidden)return;showDone()};
  showDone();
  $('#back').onclick=list;
  go.onclick=()=>{
    if(!picked)return;
    const ok=picked===target.a,p=BY[picked];
    map.reveal(target.a,picked,flags);
    g.done[target.a]=ok;store.set('g2',g);
    $('#count').textContent=`${Object.keys(g.done).length} / 50`;$('.bar i',el).style.width=Object.keys(g.done).length*2+'%';
    if(ok)confetti();
    const finished=Object.keys(g.done).length===50;
    go.hidden=true;
    go.insertAdjacentHTML('afterend',verdict(ok,p,finished?'Finish':'Next ›'));
    $('.verdict button',el).onclick=()=>{
      if(!finished)return list();
      const score=Object.values(g.done).filter(Boolean).length,best=store.get('best',{});
      best.all=Math.max(score,best.all??0);store.set('best',best);store.set('g2',null);listScroll=0;
      screen('quizend',`<div class="score" style="margin-top:30vh">${score}/50</div><p class="center">All 50 placed! 🏁</p><button class="big" id="h">Home</button>`);
      $('#h').onclick=home;confetti(200);
    };
  };
}

/* mode 3: type all 50 state names against the clock */
const NAME_KEY=t=>t.toLowerCase().replace(/[^a-z]/g,'');                 // "New York", "new  york" and "newyork" are the same
const BY_NAME=Object.fromEntries(STATES.map(s=>[NAME_KEY(s.n),s]));
const clock=ms=>{const t=Math.floor(ms/100),m=Math.floor(t/600);return `${m}:${((t%600)/10).toFixed(1).padStart(4,'0')}`};
const beats=(a,b)=>!b||a.n>b.n||(a.n===b.n&&a.t<b.t);                    // more states first, then the faster time
const clearFlies=()=>document.querySelectorAll('.fly').forEach(f=>f.remove());
function typing(){
  const found={},landed={};                      // typed so far / already shown on the map
  let count=0,started=false,run=false,since=0,acc=0,last=0,over=false;
  const now=()=>acc+(run?performance.now()-since:0);
  const resume=()=>{if(!run){run=true;since=performance.now()}};
  const pause=()=>{acc=now();run=false};
  const el=screen('tg rt',`<header><button class="pill" id="back" aria-label="Home">✕</button><div class="bar"><i style="width:0"></i></div><span class="pill clock" id="clock">0:00.0</span><span class="pill" id="score">0 / 50</span></header>
<div class="typebox"><input id="ty" type="text" enterkeyhint="done" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type to start the clock" aria-label="Type a state name"><button class="pill" id="quit">Give up</button></div>
<div class="mapwrap"></div>`);
  const inp=$('#ty',el),clockEl=$('#clock',el);
  const map=createMap($('.mapwrap',el),()=>{});map.lock();
  const tick=setInterval(()=>{if(!el.isConnected)return clearInterval(tick);if(run)clockEl.textContent=clock(now())},100);
  document.addEventListener('visibilitychange',function vis(){     // the clock waits while the app is in the background
    if(!el.isConnected||over)return document.removeEventListener('visibilitychange',vis);
    if(started)document.hidden?pause():resume();
  });

  // The typed name lifts off from the textbox and flies to its state.
  function fly(s,landing){
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return landing();
    const cs=getComputedStyle(inp),r=inp.getBoundingClientRect();
    const sx=r.left+parseFloat(cs.paddingLeft)+parseFloat(cs.borderLeftWidth),sy=r.top+r.height/2;
    const [tx,ty]=map.point(s.a);
    const f=document.createElement('span');f.className='fly';f.textContent=s.n;
    Object.assign(f.style,{fontSize:cs.fontSize,fontWeight:cs.fontWeight,fontFamily:cs.fontFamily,letterSpacing:cs.letterSpacing});
    document.body.append(f);
    const at=(x,y,k)=>`translate(${x}px,${y}px) translate(-50%,-50%) scale(${k})`,from=at(sx+f.offsetWidth/2,sy,1);
    f.style.transform=from;                      // already in place on its first frame
    f.animate([{transform:from,opacity:1},{opacity:1,offset:.7},{transform:at(tx,ty,.45),opacity:0}],{duration:560,easing:'cubic-bezier(.45,0,.25,1)',fill:'forwards'})
      .onfinish=()=>{f.remove();landing()};
  }
  function check(){
    if(over)return;
    const v=inp.value;
    if(!v)return;
    if(!started){started=true;resume()}
    const s=BY_NAME[NAME_KEY(v)];
    if(!s)return;
    inp.value='';                                // emptied inside the input event, before the browser draws: the last letter is never seen
    if(found[s.a]){                              // typed twice: nudge the box and pulse the state
      inp.classList.remove('shake');void inp.offsetWidth;inp.classList.add('shake');
      if(landed[s.a])map.flash(s.a);
      return;
    }
    found[s.a]=true;count++;last=now();
    $('#score',el).textContent=`${count} / 50`;$('.bar i',el).style.width=count*2+'%';
    if(count===50){over=true;pause();clearInterval(tick);clockEl.textContent=clock(last);inp.disabled=true;inp.blur()}
    fly(s,()=>{
      if(!el.isConnected)return;
      landed[s.a]=true;map.setDone(landed);map.flash(s.a);
      if(count===50&&Object.keys(landed).length===50)setTimeout(()=>el.isConnected&&finish(),800);
    });
  }
  function finish(){
    const total=over&&count===50?last:now();
    over=true;pause();clearInterval(tick);clearFlies();
    const n=count,t=n?last:0,best=store.get('best',{}),record=n>0&&beats({n,t},best.type);
    if(record){best.type={n,t};store.set('best',best)}
    const missed=STATES.filter(s=>!found[s.a]).sort((a,b)=>a.n.localeCompare(b.n));
    screen('list rt',`<header><button class="pill" id="back">‹ Home</button></header><div class="score">${n}/50</div>
<p class="center">${n===50?`All 50 in <b>${clock(t)}</b> 🏆`:n?`Last one found at <b>${clock(t)}</b> · stopped at ${clock(total)}`:'No states found this time.'}</p>
<p class="center sub">${record?'New best! 🎉':best.type?`Best: ${best.type.n}/50 · ${clock(best.type.t)}`:''}</p>
<div class="scroll">${missed.length?'<p class="sub">Missed</p>'+missed.map(s=>row(s,'','no','div')).join(''):''}</div>
${missed.length?'<button class="big alt" id="prac">Find the missed ones on the map</button>':''}<button class="big" id="again">Play again</button>`);
    $('#back').onclick=home;
    $('#again').onclick=typing;
    if(missed.length)$('#prac').onclick=()=>start1(shuffle(missed.map(s=>s.a)),true);
    if(n>=40)confetti(n===50?200:150);
  }
  inp.addEventListener('input',check);
  inp.addEventListener('compositionend',check);   // phone keyboards that compose words
  $('.mapwrap',el).addEventListener('click',()=>{if(!over)inp.focus()});
  $('#back').onclick=()=>{if(!started||over||!count||confirm('Leave this round? Your progress will be lost.')){clearInterval(tick);clearFlies();home()}};
  $('#quit').onclick=()=>{if(!started)return home();if(over||confirm('Stop here and see what you missed?'))finish()};
  inp.focus();
}

home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
warm();
