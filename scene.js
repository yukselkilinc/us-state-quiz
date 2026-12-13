// Main-menu artwork: Mount Rushmore, the Statue of Liberty and the Golden Gate Bridge.
const SCENE=(()=>{
  const stone='#d9cfc0',shade='#b3a593',line='#8a7b69';
  const head=(x,y,s,extra,hair)=>`<g transform="translate(${x} ${y}) scale(${s})">
<path d="M-27-30Q-26-52 0-53Q27-52 28-28L27-6Q30 2 25 6L23 22Q18 40 2 46Q-14 44-21 28L-25 6Q-31 2-28-8Z" fill="${stone}"/>
<path d="M2-53Q27-52 28-28L27-6Q30 2 25 6L23 22Q18 40 2 46Q14 30 11 14L15 10 6 6Q10-10 5-20Z" fill="${shade}"/>${hair}
<path d="M-21-17q9-6 17-1M6-18q9-4 16 2" stroke="${line}" stroke-width="3.2" fill="none"/>
<path d="M-18-10q6 3 11 0M9-10q5 3 11 0" stroke="${line}" stroke-width="2.4" fill="none"/>
<path d="M1-15 -2 7q4 4 10 1" stroke="${line}" stroke-width="2.4" fill="none"/>
<path d="M-9 20q10 4 21-1" stroke="${line}" stroke-width="2.6" fill="none"/>${extra}</g>`;
  const washington=head(52,212,1.12,'',`<path d="M-27-30Q-30-58 0-60Q30-58 29-30Q18-46 0-44Q-18-46-27-30ZM-28-28q-13 14-8 36l12 6-2-24zM28-28q13 14 7 36l-11 6 3-24z" fill="#e8e0d2"/>`);
  const jefferson=head(116,226,1.02,'',`<path d="M-27-28Q-34-56-2-58Q32-60 30-24Q22-44 4-38Q-10-48-27-28Z" fill="#c8bba9"/>`);
  const roosevelt=head(172,240,.9,`<g stroke="${line}" stroke-width="2" fill="none"><circle cx="-12" cy="-10" r="9"/><circle cx="15" cy="-10" r="9"/><path d="M-3-11h9"/></g><path d="M-16 17q17-12 35-1q-17-3-35 1Z" fill="${line}"/>`,`<path d="M-26-32Q-20-56 4-55Q28-54 28-32Q10-44-26-32Z" fill="#c8bba9"/>`);
  const lincoln=head(226,232,1.04,`<path d="M-22 16Q-20 46 2 50Q24 46 25 14Q18 30 12 30Q2 22-10 30Q-18 28-22 16Z" fill="#9c8d7a"/>`,`<path d="M-28-24Q-34-58 0-58Q34-58 30-22Q20-40 8-42Q-12-36-28-24Z" fill="#9c8d7a"/>`);
  const pines=Array.from({length:32},(_,i)=>{const x=i*16-212,y=306+((i*37)%23);return `<path d="M${x} ${y-30}l11 34h-22Z" fill="${i%2?'#1f4a37':'#163a2b'}"/>`}).join('');
  const liberty=`<g transform="translate(336 308)">
<path d="M-44 108V92h10V66h68v26h10v16Z" fill="#c9b08a"/><path d="M-26 66V30h52v36Z" fill="#d8c29c"/><path d="M-32 30h64v-9h-64Z" fill="#b99f78"/>
<path d="M-22 21Q-20-22-9-52L10-55Q22-24 24 21Z" fill="#5fb3a1"/><path d="M2-54L10-55Q22-24 24 21H8Q14-20 2-54Z" fill="#3f8f80"/>
<path d="M-8-48-26-86-31-118-23-119-17-90 3-55Z" fill="#5fb3a1"/><path d="M-33-118h13l-2-9h-9Z" fill="#3f8f80"/><path d="M-27-127q-12-12 1-27q-1 9 6 12q7 8-1 15Z" fill="#ffb627"/>
<circle cx="1" cy="-68" r="12" fill="#6fc0ae"/><path d="M-13-74-24-84-10-80-14-96-4-83 1-100 6-83 16-96 12-80 26-84 15-73Q1-85-13-74Z" fill="#5fb3a1"/>
<path d="M9-44 27-26 19-9 8-16Z" fill="#3f8f80"/></g>`;
  const bridge=`<g transform="translate(0 -60)" stroke="#c4432b" fill="none"><path d="M-10 432Q55 408 72 352Q98 418 170 424Q232 418 258 352Q280 410 420 430" stroke-width="3"/>
<path d="M20 424v14M45 402v36M98 390v48M124 412v26M150 422v16M196 420v18M222 408v30M284 388v50M312 408v30M346 420v18" stroke-width="1.5"/>
<path d="M66 350v106M80 350v106M252 350v106M266 350v106M66 362h14M66 384h14M66 408h14M252 362h14M252 384h14M252 408h14" stroke-width="5"/><path d="M-10 440h430" stroke-width="7"/></g>`;
  const stars=Array.from({length:34},(_,i)=>`<circle cx="${(i*97)%560-80}" cy="${(i*53)%140}" r="${i%5?1:1.8}" fill="#fff" opacity="${.35+(i%4)*.18}"/>`).join('');
  const island=`<ellipse cx="336" cy="432" rx="62" ry="9" fill="#0c1d33" opacity=".45"/>
<path d="M266 420Q272 404 292 406Q336 396 382 406Q402 408 406 420Q386 431 336 431Q286 431 266 420Z" fill="#23503a"/>
<path d="M266 420Q286 431 336 431Q386 431 406 420Q392 437 336 437Q280 437 266 420Z" fill="#8d7b63"/>
<path d="M290 443h92M306 453h60" stroke="#d8c29c" stroke-width="3" stroke-linecap="round" opacity=".4"/>`;
  // Extra scenery either side, only shown on wide desktop screens (see style.css).
  const farStars=Array.from({length:60},(_,i)=>`<circle cx="${i<30?-600+(i*97)%520:480+(i*89)%520}" cy="${(i*53)%140}" r="${i%5?1:1.8}" fill="#fff" opacity="${.35+(i%4)*.18}"/>`).join('');
  const morePines=Array.from({length:37},(_,i)=>{const x=-804+i*16,y=306+((i*37)%23);return `<path d="M${x} ${y-30}l11 34h-22Z" fill="${i%2?'#1f4a37':'#163a2b'}"/>`}).join('');
  const wideLand=`<g class="wide"><path d="M-800 340V290L-690 240L-610 272L-520 196L-440 262L-360 222L-280 270L-198 280V340Z" fill="#a79884"/>
<path d="M-800 340V310L-700 276L-600 300L-500 252L-400 296L-300 270L-198 300V340Z" fill="#8b7c69"/>
<path d="M-800 350V326L-680 306L-560 332L-430 296L-320 330L-198 330V350Z" fill="#776955"/>${morePines}<path d="M-800 322H-190V384H-800Z" fill="#163a2b"/>
<path d="M470 384Q540 352 610 362T760 340T900 358T1200 336V384Z" fill="#4f4a72" opacity=".75"/></g>`;
  const wideBridge=`<g class="wide" stroke="#c4432b" stroke-width="7" fill="none"><path d="M-800 380H-8M418 380H1200"/></g>`;
  return `<svg class="scene" viewBox="0 0 400 800" preserveAspectRatio="xMidYMin slice" role="img" aria-label="Mount Rushmore, the Statue of Liberty and the Golden Gate Bridge at sunset">
<defs><linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="390"><stop offset="0" stop-color="#101a3f"/><stop offset=".42" stop-color="#4b3b78"/><stop offset=".72" stop-color="#e8745a"/><stop offset="1" stop-color="#ffc56e"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d5f8c"/><stop offset="1" stop-color="#0c1d33"/></linearGradient></defs>
<rect x="-800" y="-10" width="2000" height="420" fill="url(#sky)"/>${stars}<g class="wide">${farStars}</g><circle cx="284" cy="262" r="46" fill="#ffd98a" opacity=".85"/>
<g transform="translate(200 56)" text-anchor="middle" fill="#fff"><text font-family="Pacifico,cursive" font-size="52">State Quiz</text><text y="30" font-family="Overpass,system-ui,sans-serif" font-size="14" font-weight="900" letter-spacing="3" opacity=".85">ALL 50 STATES</text></g>
<g transform="translate(0 -40)">${wideLand}<path d="M-200 340V280L-80 250L-10 214 14 172 42 160 66 142 96 168 126 158 150 182 182 188 204 170 236 166 262 196 270 250 300 330V340Z" fill="#a79884"/>
<path d="M-200 340V300L-80 290L-10 262 30 250 62 278 96 262 132 290 176 280 214 292 254 264 300 330V340Z" fill="#8b7c69"/>
${washington}${jefferson}${roosevelt}${lincoln}
<path d="M-200 350V330L-80 320L-10 350 30 288 70 300 112 276 150 312 196 298 236 316 272 290 310 350Z" fill="#776955"/>
${pines}<path d="M-200 322H-10Q80 312 150 330T300 330L340 384H-200Z" fill="#163a2b"/></g>
<rect x="-800" y="340" width="2000" height="500" fill="url(#sea)"/>${wideBridge}${bridge}${island}${liberty}
<path d="M24 420h60M118 446h90M40 480h78M230 500h96" stroke="#ffc56e" stroke-width="3" stroke-linecap="round" opacity=".35"/></svg>`;
})();
document.getElementById('scene').innerHTML=SCENE;
// Scale the artwork so Liberty's island always sits just above the menu.
function fitScene(){
  const svg=document.querySelector('.scene'),menu=document.querySelector('.menu');
  const desktop=matchMedia('(hover:hover) and (pointer:fine)').matches;
  if(!menu||(!desktop&&innerWidth>innerHeight))return svg.setAttribute('viewBox','0 0 400 800');
  const {width:w,height:h}=svg.getBoundingClientRect();
  const top=menu.offsetTop+menu.offsetParent.offsetTop;   // unaffected by the slide-in animation
  // Desktop: size by the room above the menu, so the whole artwork shows and the title stays modest.
  const k=desktop?Math.min(w/400,Math.max(.6,(top-4)/445)):Math.max(w/720,Math.min(w/400,(top-4)/440));
  svg.setAttribute('viewBox',`${200-w/k/2} 0 ${w/k} ${h/k}`);
}
addEventListener('resize',fitScene);
