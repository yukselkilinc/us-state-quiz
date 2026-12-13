'use strict';
const $=(s,el=document)=>el.querySelector(s);
const app=$('#app'),loupe=$('#loupe');
const BY=Object.fromEntries(STATES.map(s=>[s.a,s]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('sq.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('sq.'+k,JSON.stringify(v))}catch{}}};

/* ---------- pictures: small ones for the game, large ones for the viewer ---------- */
const pic=(kind,a,full)=>`${kind==='flag'?'flags':'plates'}/${full?'full/':''}${a}.webp`;
const PICS={ready:0,total:STATES.length*2,keep:[]};
function load(url){
  return new Promise(done=>{const i=new Image();i.onload=i.onerror=()=>done(i);i.src=url});
}
async function warm(){
  const run=async(urls,each)=>{let n=0;await Promise.all(Array.from({length:8},async()=>{while(n<urls.length)await each(urls[n++])}))};
  const list=full=>STATES.flatMap(s=>[pic('flag',s.a,full),pic('plate',s.a,full)]);
  // Small pictures first, kept in memory so they appear instantly.
  await run(list(false),async u=>{PICS.keep.push(await load(u));PICS.ready++;progress()});
  // Then quietly store the large ones for offline use.
  if(!('caches' in window))return;
  try{
    await navigator.serviceWorker?.ready;
    const c=await caches.open('state-quiz-img-2');
    await run(list(true),async u=>{if(!await c.match(u))await c.add(u).catch(()=>{})});
  }catch{}
}
function progress(){
  const el=$('#dl');
  if(el)el.textContent=PICS.ready<PICS.total?`Loading pictures ${PICS.ready}/${PICS.total}…`:'';
}

const flag=s=>`<img class="flag" data-zoom="${s.a}" data-kind="flag" src="${pic('flag',s.a)}" alt="${s.n} flag" draggable="false">`;
const plate=s=>`<img class="plate" data-zoom="${s.a}" data-kind="plate" src="${pic('plate',s.a)}" alt="${s.n} license plate" draggable="false">`;
const card=s=>`<section class="card"><div class="art">${flag(s)}${plate(s)}</div>
<h2>${s.n}<span class="abbr">${s.a}</span><span class="nick">${s.nick}</span></h2>
<p class="facts">Capital <b>${s.cap}</b> · State since <b>${s.joined}</b><span>${s.land}</span></p></section>`;
const row=(s,extra='',cls='',tag='button',off=false)=>`<${tag} class="row ${cls}" data-a="${s.a}"${off?' disabled':''}><span class="art">${flag(s)}${plate(s)}</span>
<span class="info"><b>${s.n}</b><span class="abbr">${s.a}</span> ${s.nick}<br>Capital ${s.cap} · ${s.joined.slice(-4)}${extra}</span></${tag}>`;

/* tap a flag or plate to see it large (list rows keep their own tap) */
document.addEventListener('click',e=>{
  if(e.target.closest('#viewer'))return $('#viewer').remove();
  const img=e.target.closest('[data-zoom]');
  if(!img||img.closest('button.row'))return;
  const s=BY[img.dataset.zoom],kind=img.dataset.kind,p=s.photo;
  const what=kind==='flag'?`Flag of ${s.n}`:`${s.n} license plate`;
  document.body.insertAdjacentHTML('beforeend',`<div id="viewer" role="dialog" aria-label="${what}">
<img class="${kind}" src="${pic(kind,s.a)}" alt="${what}"><b>${s.n}</b><span>${kind==='flag'?'State flag':p.what}</span>
${kind==='plate'&&p.old?'<span class="old">Older design, since replaced</span>':''}${kind==='plate'?`<small>${p.credit}</small>`:''}<em>Tap to close</em></div>`);
  const big=$('#viewer img');
  load(pic(kind,s.a,true)).then(i=>{if(i.naturalWidth&&big.isConnected)big.src=i.src});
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
function createMap(host,onPick){
  const box=host.getBoundingClientRect();
  const vh=Math.max(610,Math.round(975*box.height/box.width));
  // Close-up sits under the main map; on short screens it overlaps the lower right (ocean side).
  const k=Math.min(3.1,Math.max(2.4,(vh-606)/NE.h));
  const I={W:NE.w*k,H:NE.h*k};I.x=975-I.W-4;I.y=Math.max(305,Math.min(606,vh-I.H-4));
  const shapes=STATES.map(s=>`<path class="st" data-a="${s.a}" d="${s.d}"/>`).join('')+`<path class="dc" d="${DC_PATH}"/>`;
  const dots=r=>STATES.map(s=>`<circle class="cap-dot" cx="${s.cp[0]}" cy="${s.cp[1]}" r="${r}"/>`).join('');
  host.innerHTML=`<svg id="map" viewBox="0 0 975 ${vh}" preserveAspectRatio="xMidYMin meet" aria-label="United States map">
<defs><clipPath id="clip"><rect x="${NE.sx}" y="${NE.sy}" width="${NE.w}" height="${NE.h}"/></clipPath></defs>
<g id="world"><g class="main">${shapes}${dots(5)}<g class="labels"></g></g>
<g id="inset" display="none"><rect class="sea" x="${I.x}" y="${I.y}" width="${I.W}" height="${I.H}" rx="16"/>
<g transform="translate(${I.x-NE.sx*k} ${I.y-NE.sy*k}) scale(${k})"><g clip-path="url(#clip)">${shapes}${dots(2.3)}</g></g>
<rect class="frame" x="${I.x}" y="${I.y}" width="${I.W}" height="${I.H}" rx="16"/><g class="labels"></g></g></g></svg>`;
  const svg=$('#map',host),inset=$('#inset',svg);
  const main=[...svg.querySelectorAll('.main>.st')];
  const lens=document.createElementNS(NS,'svg');lens.innerHTML='<use href="#world"/>';loupe.replaceChildren(lens);
  let locked=false,down=false,current=null,blocked=new Set();

  const toSvg=(cx,cy)=>new DOMPoint(cx,cy).matrixTransform(svg.getScreenCTM().inverse());
  const open=()=>inset.getAttribute('display')!=='none';
  const showInset=on=>inset.setAttribute('display',on?'inline':'none');
  const inInset=p=>open()&&p.x>=I.x&&p.x<=I.x+I.W&&p.y>=I.y&&p.y<=I.y+I.H;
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
  function move(e){
    let p=toSvg(e.clientX,e.clientY);
    const t=NE_TOUCH;
    if(!open()&&p.x>=t.x&&p.x<=t.x+t.w&&p.y>=t.y&&p.y<=t.y+t.h)showInset(true);
    select(hit(e.clientX,e.clientY));
    const size=LOUPE_SIZE,span=size/(svg.getScreenCTM().a*LOUPE_ZOOM);
    lens.setAttribute('viewBox',`${p.x-span/2} ${p.y-span/2} ${span} ${span}`);
    let top=e.clientY-size-44,left=e.clientX-size/2;
    if(top<6){top=Math.max(6,e.clientY-size/2);left=e.clientX+(e.clientX>innerWidth/2?-size-40:40)}
    loupe.style.top=top+'px';loupe.style.left=Math.min(innerWidth-size-6,Math.max(6,left))+'px';
  }
  const end=()=>{down=false;loupe.hidden=true};
  svg.addEventListener('pointerdown',e=>{if(locked||!e.isPrimary)return;e.preventDefault();down=true;svg.setPointerCapture(e.pointerId);loupe.hidden=false;move(e)});
  svg.addEventListener('pointermove',e=>{if(down&&e.isPrimary)move(e)});
  svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
  return {
    // Show states already used; they are tinted, labelled and cannot be picked again.
    setDone(done){
      svg.querySelectorAll('.st').forEach(e=>e.classList.remove('done-ok','done-bad'));
      mainLabels.innerHTML=insetLabels.innerHTML='';
      blocked=new Set(Object.keys(done));
      for(const [a,ok] of Object.entries(done)){paint(a,ok?'done-ok':'done-bad');label(a)}
      if(current&&blocked.has(current))select(null);
    },
    reveal(target,picked){
      locked=true;end();paint(picked,'sel',false);
      paint(target,'done-ok',false);paint(target,'done-bad',false);
      const have=a=>[...mainLabels.children].some(t=>t.textContent===a);
      if(picked!==target){paint(picked,'bad');have(picked)||label(picked)}
      paint(target,'ok');have(target)||label(target);
      const [x,y]=BY[target].c;
      if(x>=NE_TOUCH.x&&y<=NE_TOUCH.y+NE_TOUCH.h)showInset(true);
    },
    reset(){
      locked=false;current=null;showInset(false);
      svg.querySelectorAll('.st').forEach(e=>e.classList.remove('sel','ok','bad','done-ok','done-bad'));
      mainLabels.innerHTML=insetLabels.innerHTML='';blocked=new Set();
    }
  };
}

/* ---------- screens ---------- */
function screen(cls,html){loupe.hidden=true;$('#viewer')?.remove();app.innerHTML=`<div class="screen ${cls}">${html}</div>`;return app.firstChild}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const GO_IDLE='Slide on the map to pick';
const verdict=(ok,p,button)=>`<div class="verdict ${ok?'':'no'}">${flag(p)}${plate(p)}<div><b>${ok?'Correct!':`That's ${p.n}`}</b>${p.a} · ${p.cap}</div><button>${button}</button></div>`;
const savedRound=()=>{const g=store.get('g1');return g?.results?g:null};

function home(){
  const g1=savedRound(),g2=store.get('g2'),best=store.get('best',{});
  const n2=g2?Object.keys(g2.done).length:0;
  const standalone=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
  screen('home',`${SCENE}<div class="menu">
${g1?`<button class="resume" id="res1">Resume Find it · ${g1.i+1} of ${g1.order.length}</button>`:''}
<button class="mode" id="m1"><b>Find it</b><span>A random state appears. Slide to it on the map.</span>${best[50]!=null?`<em>Best ${best[50]}/50</em>`:''}</button>
<button class="mode alt" id="m2"><b>Pick &amp; place</b><span>Choose a state from the list, then place it.</span>${n2&&n2<50?`<em>${n2} of 50 placed</em>`:best.all!=null?`<em>Best ${best.all}/50</em>`:''}</button>
<p class="hint" id="dl"></p>${standalone?'':'<p class="hint">iPhone: in Safari tap Share, then “Add to Home Screen”.</p>'}</div>`);
  progress();
  $('#m1').onclick=()=>{
    if(savedRound()&&!confirm('Start a new round? Your current one will be lost.'))return;
    start1(shuffle(STATES.map(s=>s.a)));
  };
  if(g1)$('#res1').onclick=()=>find(g1);
  $('#m2').onclick=()=>list();
}

/* mode 1 */
const start1=(order,practice=false)=>find({order,i:0,score:0,streak:0,missed:[],results:{},practice});
function find(g){
  store.set('g1',g);
  const el=screen('play',`<header><button class="pill" id="back">‹ Home</button><span id="count"></span><span class="pill" id="score"></span></header>
<div class="bar"><i></i></div><section class="card"></section>
<button class="track" id="track" role="switch"><span>Mark states already asked</span><i></i></button>
<div class="mapwrap"></div><div class="dock"><button class="big" id="go" disabled></button></div>`);
  let picked=null,target,map,answered=false,track=store.get('track',true);
  const go=$('#go');
  const showTracked=()=>{if(!answered)map.setDone(track?g.results:{})};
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
  $('#back').onclick=home;
  go.onclick=()=>{
    if(!picked)return;
    const ok=picked===target.a,p=BY[picked],last=g.i===g.order.length-1;
    answered=true;map.reveal(target.a,picked);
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
  screen('',`<header><button class="pill" id="back">‹ Home</button></header><div class="score">${g.score}/${n}</div>
<p class="center">${g.score===n?'Perfect round! 🏆':record?'New best! 🎉':'Nice drive. Keep going!'}</p>
<div class="scroll">${g.missed.length?'<p class="sub">Missed</p>'+g.missed.map(a=>row(BY[a],'','no','div')).join(''):''}</div>
${g.missed.length?'<button class="big alt" id="prac">Practice missed</button>':''}<button class="big" id="again">Play again</button>`);
  $('#back').onclick=home;
  $('#again').onclick=()=>start1(shuffle(STATES.map(s=>s.a)));
  if(g.missed.length)$('#prac').onclick=()=>start1(shuffle([...g.missed]),true);
  if(g.score/n>=.8)confetti(180);
}

/* mode 2 */
let listScroll=0;
const game2=()=>store.get('g2')??{done:{}};
function list(){
  const g=game2(),sort=store.get('sort','pop');
  const n=Object.keys(g.done).length,score=Object.values(g.done).filter(Boolean).length;
  const states=[...STATES].sort(sort==='pop'?(a,b)=>b.pop-a.pop:(a,b)=>a.n.localeCompare(b.n));
  const el=screen('',`<header><button class="pill" id="back">‹ Home</button><span>${n} / 50 placed</span><span class="pill">⭐ ${score}</span></header>
<div class="bar"><i style="width:${n*2}%"></i></div>
<div class="seg"><button data-s="pop" class="${sort==='pop'?'on':''}">By population</button><button data-s="az" class="${sort==='az'?'on':''}">A to Z</button></div>
<div class="scroll">${states.map((s,i)=>{const done=g.done[s.a];return row(s,`<br>${sort==='pop'?`#${i+1} · `:''}${s.pop.toLocaleString('en-US')} people${done===true?' · ✅ placed':done===false?' · ❌ missed':''}`,done===true?'ok':done===false?'no':'','button',done!==undefined)}).join('')}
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
  const el=screen('play',`<header><button class="pill" id="back">‹ List</button><span>Where is it?</span><span class="pill">${Object.keys(g.done).length}/50</span></header>
${card(target)}<div class="mapwrap"></div><div class="dock"><button class="big" id="go" disabled>${GO_IDLE}</button></div>`);
  const go=$('#go');let picked=null;
  const map=createMap($('.mapwrap',el),a=>{picked=a;go.disabled=!a;go.textContent=a?'Confirm':GO_IDLE});
  map.setDone(g.done);
  $('#back').onclick=list;
  go.onclick=()=>{
    if(!picked)return;
    const ok=picked===target.a,p=BY[picked];
    map.reveal(target.a,picked);
    g.done[target.a]=ok;store.set('g2',g);
    if(ok)confetti();
    const finished=Object.keys(g.done).length===50;
    go.hidden=true;
    go.insertAdjacentHTML('afterend',verdict(ok,p,finished?'Finish':'Next ›'));
    $('.verdict button',el).onclick=()=>{
      if(!finished)return list();
      const score=Object.values(g.done).filter(Boolean).length,best=store.get('best',{});
      best.all=Math.max(score,best.all??0);store.set('best',best);store.set('g2',null);listScroll=0;
      screen('',`<div class="score" style="margin-top:30vh">${score}/50</div><p class="center">All 50 placed! 🏁</p><button class="big" id="h">Home</button>`);
      $('#h').onclick=home;confetti(200);
    };
  };
}

home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
warm();
