'use strict';
const $=(s,el=document)=>el.querySelector(s);
const app=$('#app'),loupe=$('#loupe');
const BY=Object.fromEntries(STATES.map(s=>[s.a,s]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('sq.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('sq.'+k,JSON.stringify(v))}catch{}}};
let muted=store.get('muted',false);

/* ---------- artwork ---------- */
const plate=s=>`<img class="plate" data-zoom="${s.a}" src="plates/${s.a}.webp" alt="${s.n} license plate" loading="lazy" draggable="false">`;
const flag=s=>`<img class="flag" src="flags/${s.a}.webp" alt="${s.n} flag" loading="lazy" draggable="false">`;
const card=s=>`<section class="card"><div class="art">${flag(s)}${plate(s)}</div><h2>${s.n}<span class="abbr">${s.a}</span></h2><p class="nick">${s.nick}</p><p class="facts">🏛️ Capital: <b>${s.cap}</b><br>🗓️ State since <b>${s.joined}</b><br><span>${s.land}</span></p></section>`;
const row=(s,extra='',cls='',tag='button')=>`<${tag} class="row ${cls}" data-a="${s.a}">${flag(s)}<div><b>${s.n}</b><span class="abbr">${s.a}</span><br>${s.nick}<br>🏛️ ${s.cap} · ${s.joined.slice(-4)}${extra}</div>${plate(s)}</${tag}>`;

/* plate viewer: tap a plate to see every detail (list rows keep their own tap) */
document.addEventListener('click',e=>{
  if(e.target.closest('#viewer'))return $('#viewer').remove();
  const img=e.target.closest('[data-zoom]');
  if(!img||img.closest('button.row'))return;
  const s=BY[img.dataset.zoom],p=s.photo;
  document.body.insertAdjacentHTML('beforeend',`<div id="viewer" role="dialog" aria-label="${s.n} license plate">
<img src="plates/${s.a}.webp" alt="${s.n} license plate"><b>${s.n}</b><span>${p.what}</span>${p.old?'<span class="old">Older design, since replaced</span>':''}<small>${p.credit}</small><em>Tap to close</em></div>`);
});

/* ---------- sound & confetti ---------- */
let ac;
function beep(notes){
  if(muted)return;
  try{ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume();
    notes.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;
      o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);
      o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.25)})}catch{}
}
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
const INSET={sx:778,sy:98,w:176,h:190,k:3.1,x:215,y:612};
INSET.W=INSET.w*INSET.k;INSET.H=INSET.h*INSET.k;
const NS='http://www.w3.org/2000/svg';
function createMap(host,onPick){
  const paths=STATES.map(s=>`<path class="st" data-a="${s.a}" d="${s.d}"/>`).join('')+`<path class="dc" d="${DC_PATH}"/>`;
  const I=INSET;
  host.innerHTML=`<svg id="map" viewBox="0 0 975 ${I.y+I.H+6}" aria-label="United States map">
<defs><clipPath id="clip"><rect x="${I.sx}" y="${I.sy}" width="${I.w}" height="${I.h}"/></clipPath></defs>
<g id="world"><g>${paths}</g><rect class="frame" x="${I.sx}" y="${I.sy}" width="${I.w}" height="${I.h}"/>
<rect class="sea" x="${I.x}" y="${I.y}" width="${I.W}" height="${I.H}" rx="16"/>
<g transform="translate(${I.x-I.sx*I.k} ${I.y-I.sy*I.k}) scale(${I.k})"><g clip-path="url(#clip)">${paths}</g></g>
<rect class="frame" x="${I.x}" y="${I.y}" width="${I.W}" height="${I.H}" rx="16"/>
<text class="cap" x="${I.x+I.W-16}" y="${I.y+I.H-18}" text-anchor="end">Northeast zoom</text><g class="labels"></g></g></svg>`;
  const svg=$('#map',host);
  const main=[...svg.querySelectorAll('#world>g:first-child .st')];
  const zoomLoupe=document.createElementNS(NS,'svg');
  zoomLoupe.innerHTML='<use href="#world"/>';
  loupe.replaceChildren(zoomLoupe);
  let locked=false,down=false,current=null;

  const toSvg=(cx,cy)=>new DOMPoint(cx,cy).matrixTransform(svg.getScreenCTM().inverse());
  function hitAt(p){
    let q=p;
    if(p.x>=I.x&&p.x<=I.x+I.W&&p.y>=I.y&&p.y<=I.y+I.H)q=new DOMPoint(I.sx+(p.x-I.x)/I.k,I.sy+(p.y-I.y)/I.k);
    else if(p.y>=I.y)return null;
    return main.find(e=>e.isPointInFill(q))?.dataset.a??null;
  }
  function hit(cx,cy){
    let a=hitAt(toSvg(cx,cy));
    for(let r=4;!a&&r<=16;r+=4)for(let i=0;!a&&i<12;i++)a=hitAt(toSvg(cx+r*Math.cos(i*Math.PI/6),cy+r*Math.sin(i*Math.PI/6)));
    return a;
  }
  const paint=(a,cls,on=true)=>svg.querySelectorAll(`.st[data-a="${a}"]`).forEach(e=>e.classList.toggle(cls,on));
  function label(a){
    const [x,y]=BY[a].c,g=$('.labels',svg),pts=[[x,y]];
    if(x>I.sx&&x<I.sx+I.w&&y>I.sy&&y<I.sy+I.h)pts.push([I.x+(x-I.sx)*I.k,I.y+(y-I.sy)*I.k]);
    for(const [px,py] of pts)g.insertAdjacentHTML('beforeend',`<text class="lbl" x="${px}" y="${py}">${a}</text>`);
  }
  function move(e){
    const a=hit(e.clientX,e.clientY);
    if(a!==current){if(current)paint(current,'sel',false);if(a)paint(a,'sel');current=a;onPick(a)}
    const p=toSvg(e.clientX,e.clientY),scale=svg.getScreenCTM().a,size=136;
    const inInset=p.y>INSET.y,z=inInset?1.6:Math.max(2.6,1.1/scale),span=size/(scale*z);
    zoomLoupe.setAttribute('viewBox',`${p.x-span/2} ${p.y-span/2} ${span} ${span}`);
    let top=e.clientY-size-48,left=e.clientX-size/2;
    if(top<6){top=Math.max(6,e.clientY-size/2);left=e.clientX+(e.clientX>innerWidth/2?-size-40:40)}
    loupe.style.top=top+'px';loupe.style.left=Math.min(innerWidth-size-6,Math.max(6,left))+'px';
  }
  const end=()=>{down=false;loupe.hidden=true};
  svg.addEventListener('pointerdown',e=>{if(locked||!e.isPrimary)return;e.preventDefault();down=true;svg.setPointerCapture(e.pointerId);loupe.hidden=false;move(e)});
  svg.addEventListener('pointermove',e=>{if(down&&e.isPrimary)move(e)});
  svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
  return {
    mark(a,ok){paint(a,ok?'done-ok':'done-bad');label(a)},
    reveal(target,picked){
      locked=true;end();paint(picked,'sel',false);
      if(picked!==target){paint(picked,'bad');label(picked)}
      paint(target,'ok');label(target);
    },
    reset(){locked=false;current=null;svg.querySelectorAll('.st').forEach(e=>e.classList.remove('sel','ok','bad','done-ok','done-bad'));$('.labels',svg).innerHTML=''}
  };
}

/* ---------- screens ---------- */
function screen(cls,html){loupe.hidden=true;app.innerHTML=`<div class="screen ${cls}">${html}</div>`;return app.firstChild}
const soundBtn=()=>`<button class="pill" id="snd" aria-label="Toggle sound">${muted?'🔇':'🔊'}</button>`;
function wireSound(){const b=$('#snd');b.onclick=()=>{muted=!muted;store.set('muted',muted);b.textContent=muted?'🔇':'🔊'}}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

function home(){
  const g1=store.get('g1'),g2=store.get('g2'),best=store.get('best',{}),len=store.get('len',10);
  const n2=g2?Object.keys(g2.done).length:0;
  const standalone=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
  const el=screen('',`<header><span></span>${soundBtn()}</header><div class="scroll">
<h1>State Quiz</h1><p class="sub" style="margin:6px 0 18px">All 50 states. How well do you know the map?</p>
${g1?`<button class="big" id="res1" style="margin-bottom:12px">Resume Find it (${g1.i+1} of ${g1.order.length})</button>`:''}
<button class="mode" id="m1"><b>📍 Find it</b><span>A random state appears. Slide your finger to it on the map, then confirm.</span></button>
<div class="seg" style="margin-bottom:18px">${[10,25,50].map(n=>`<button data-n="${n}" class="${n===len?'on':''}">${n} states${best[n]!=null?`<br><small>best ${best[n]}</small>`:''}</button>`).join('')}</div>
<button class="mode" id="m2"><b>📋 Pick &amp; place</b><span>${n2&&n2<50?`In progress: ${n2} of 50 placed.`:'Choose any state from the list, then place it on the map.'}${best.all!=null?` Best: ${best.all}/50.`:''}</span></button>
${standalone?'':'<p class="sub center" style="font-size:13px;margin-top:8px">Install on iPhone: in Safari tap Share, then “Add to Home Screen”.</p>'}</div>`);
  wireSound();
  el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{store.set('len',+b.dataset.n);home()});
  $('#m1').onclick=()=>start1(shuffle(STATES.map(s=>s.a)).slice(0,store.get('len',10)));
  if(g1)$('#res1').onclick=()=>find(g1);
  $('#m2').onclick=()=>list();
}

/* mode 1 */
const start1=(order,practice=false)=>find({order,i:0,score:0,streak:0,missed:[],practice});
function find(g){
  store.set('g1',g);
  const el=screen('play',`<header><button class="pill" id="back">‹ Home</button><span id="count"></span><span class="pill" id="score"></span></header>
<div class="bar"><i></i></div><section class="card"></section><div class="mapwrap"></div><button class="big" id="go" disabled></button>`);
  const go=$('#go'),map=createMap($('.mapwrap',el),a=>{picked=a;go.disabled=!a;go.textContent=a?'Confirm':'Slide on the map to pick'});
  let picked=null,target;
  $('#back').onclick=home;
  function ask(){
    target=BY[g.order[g.i]];picked=null;map.reset();
    $('.card',el).outerHTML=card(target);
    $('.verdict',el)?.remove();
    go.hidden=false;go.disabled=true;go.textContent='Slide on the map to pick';
    head();
  }
  function head(){
    $('#count').textContent=`${g.i+1} / ${g.order.length}`;
    $('#score').textContent=`⭐ ${g.score}${g.streak>1?`  🔥${g.streak}`:''}`;
    $('.bar i',el).style.width=g.i/g.order.length*100+'%';
  }
  go.onclick=()=>{
    if(!picked)return;
    const ok=picked===target.a,p=BY[picked];
    map.reveal(target.a,picked);
    if(ok){g.score++;g.streak++;beep([523,659,784]);confetti(g.streak>4?160:70)}else{g.streak=0;g.missed.push(target.a);beep([220,165])}
    head();
    const last=g.i===g.order.length-1;
    g.i++;last?store.set('g1',null):store.set('g1',g);g.i--;
    go.hidden=true;
    go.insertAdjacentHTML('afterend',`<div class="verdict ${ok?'':'no'}">${flag(p)}${plate(p)}<div><b>${ok?'Correct!':`That's ${p.n}`}</b>${p.a} · ${p.nick} · ${p.cap}</div><button>${last?'Finish':'Next ›'}</button></div>`);
    $('.verdict button',el).onclick=()=>{if(last)return result(g);g.i++;ask()};
  };
  ask();
}
function result(g){
  const n=g.order.length,best=store.get('best',{});
  const record=!g.practice&&(best[n]==null||g.score>best[n]);
  if(record){best[n]=g.score;store.set('best',best)}
  screen('',`<header><button class="pill" id="back">‹ Home</button></header><div class="score">${g.score}/${n}</div>
<p class="center">${g.score===n?'Perfect round! 🏆':record?'New best! 🎉':'Nice drive. Keep going!'}</p>
<div class="scroll">${g.missed.length?'<p class="sub" style="margin-bottom:8px">Missed</p>'+g.missed.map(a=>row(BY[a],'','no','div')).join(''):''}</div>
${g.missed.length?'<button class="big alt" id="prac">Practice missed</button>':''}<button class="big" id="again">Play again</button>`);
  $('#back').onclick=home;
  $('#again').onclick=()=>start1(shuffle(STATES.map(s=>s.a)).slice(0,store.get('len',10)));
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
<div class="scroll">${states.map((s,i)=>{const done=g.done[s.a];return row(s,`<br>${sort==='pop'?`#${i+1} · `:''}${s.pop.toLocaleString('en-US')}${done===true?' · ✅':done===false?' · ❌':''}`,done===true?'ok':done===false?'no':'')}).join('')}
${n?'<button class="big alt" id="reset">Start over</button>':''}</div>`);
  const sc=$('.scroll',el);sc.scrollTop=listScroll;
  $('#back').onclick=()=>{listScroll=sc.scrollTop;home()};
  el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{store.set('sort',b.dataset.s);listScroll=0;list()});
  el.querySelectorAll('.row').forEach(b=>b.onclick=()=>{if(b.dataset.a in g.done)return;listScroll=sc.scrollTop;place(BY[b.dataset.a])});
  if(n)$('#reset').onclick=()=>{if(confirm('Clear your progress and start over?')){store.set('g2',null);listScroll=0;list()}};
}
function place(target){
  const g=game2();
  const el=screen('play',`<header><button class="pill" id="back">‹ List</button><span>Where is it?</span>${soundBtn()}</header>
${card(target)}<div class="mapwrap"></div><button class="big" id="go" disabled>Slide on the map to pick</button>`);
  wireSound();
  const go=$('#go');let picked=null;
  const map=createMap($('.mapwrap',el),a=>{picked=a;go.disabled=!a;go.textContent=a?'Confirm':'Slide on the map to pick'});
  for(const [a,ok] of Object.entries(g.done))map.mark(a,ok);
  $('#back').onclick=list;
  go.onclick=()=>{
    if(!picked)return;
    const ok=picked===target.a,p=BY[picked];
    map.reveal(target.a,picked);
    g.done[target.a]=ok;store.set('g2',g);
    ok?(beep([523,659,784]),confetti()):beep([220,165]);
    const finished=Object.keys(g.done).length===50;
    go.hidden=true;
    go.insertAdjacentHTML('afterend',`<div class="verdict ${ok?'':'no'}">${flag(p)}${plate(p)}<div><b>${ok?'Correct!':`That's ${p.n}`}</b>${p.a} · ${p.nick} · ${p.cap}</div><button>${finished?'Finish':'Next ›'}</button></div>`);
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
