/* COLD CASE: THE FILES — engine: the strip, drag and drop, the band's scheduler, the seam check, the save.
   Generalised from the Phase 0 prototype (proto/proto.js): any number of panels, any case file in ../cases/.

   A case file (cases/caseNNN.js) adds itself to CASES with its panels in the RIGHT order. Each panel's part holds
   two bars; its second bar promises the next panel's first root (see the case file's notes). Here the engine
   derives what each panel promises, shuffles the strip, plays it, and keeps the case in localStorage. */
"use strict";
const $=s=>document.querySelector(s);
const hj=(a=.012)=>rnd(-a,a);
let CASE,NP,SPB,SWING,KEY;

/* pixel lettering from the screen's 3×5 font */
function pxText(el){const t=norm(el.dataset.px),s=+el.dataset.s,last=el.dataset.last;el.textContent='';
  const c=document.createElement('canvas');c.className='px';c.width=(t.length*4-1)*s;c.height=5*s;const g=c.getContext('2d');
  [...t].forEach((ch,k)=>{const gl=F[ch]||F[' '],col=PAL[k===t.length-1&&last?+last:1];g.fillStyle='rgb('+col+')';
    for(let i=0;i<15;i++)if(gl[i]==='1')g.fillRect((k*4+i%3)*s,(i/3|0)*s,s,s);});el.setAttribute('aria-hidden','true');el.appendChild(c);}
document.querySelectorAll("[data-px]").forEach(pxText);

/* ---------- load the case named in the address (?case=001), then start ----------
   ?draft=1 plays the case editor's draft instead (kept in this browser by ../editor/). */
const DRAFT=new URLSearchParams(location.search).get('draft')==='1';
const caseId=DRAFT?'draft':(/^\d{3}$/.exec(new URLSearchParams(location.search).get('case')||'')||['001'])[0];
const HUB=!DRAFT&&!new URLSearchParams(location.search).get('case');   /* no case named: the records room */
if(HUB){}   /* room.js opens the room: it loads after this file */
else if(DRAFT){let d=null;try{d=JSON.parse(localStorage.getItem('thefiles.editor.draft')||'null');}catch(e){}
  setTimeout(()=>d&&d.panels&&d.panels.length>1?boot(d):fail(),0);}
else{const sc=document.createElement('script');sc.src='../cases/case'+caseId+'.js';
  sc.onload=()=>CASES&&CASES[caseId]?boot(CASES[caseId]):fail();sc.onerror=fail;document.body.appendChild(sc);}
/* the files in the records room (add a case's number here when its file is in ../cases/) */
const FILES_LIST=[['001','TICKET 41'],['002','ROOM 404'],['003','BLOWN'],['004','DEAD LETTER'],['005','LOW TIDE'],['006','SECOND SHIFT'],['007','TEN COUNT'],['008','THE QUEEN OF HEARTS']];
function filesNav(){const n=$('#files');if(!n)return;n.innerHTML='<a class="back" href="./">← the records room</a> '+FILES_LIST.map(([id,t])=>id===caseId?'<b>'+id+' · '+t+'</b>':'<a href="?case='+id+'">'+id+' · '+t+'</a>').join(' ')+(DRAFT?' <b>the editor\'s draft</b>':'');}
function fail(){$('#say').textContent='No file '+caseId+' in the records room.';}
var CASES=self.CASES||{};

/* ---------- state, and the save ----------
   Saved after every action: the order (panel ids), every seam heard, the counts, cracks on/off, whether the night
   holds (the last night played had no broken seam), the clues in the notebook, the accusations, closed or not. */
let order=[],sel=-1,tries=0,hints=0,closed=false,holds=false,found=[],accusals=0,heard={};
const store={get(){try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){return null;}},
  set(v){try{localStorage.setItem(KEY,JSON.stringify(v));}catch(e){}},
  clear(){try{localStorage.removeItem(KEY);}catch(e){}}};
const ids=()=>CASE.panels.map(p=>p.id);
function save(){if(typeof FILM!=='undefined'&&FILM)return;   /* a film take never touches the player's save */
  store.set({v:2,order:order.map(i=>CASE.panels[i].id),heard,tries,hints,closed,holds,found,accusals,cracks:$('#cracks').checked});}
function restore(){const s=store.get();if(!s||!Array.isArray(s.order))return false;
  const idx=s.order.map(id=>ids().indexOf(id));
  if(idx.length!==NP||idx.some(i=>i<0)||new Set(idx).size!==NP)return false;   /* the case file changed: start over */
  order=idx;heard=s.heard||{};tries=s.tries|0;hints=s.hints|0;closed=!!s.closed;holds=!!s.holds||closed;
  if((s.v|0)<2){holds=closed;closed=false;}   /* a Phase 1 save: closed meant the night held */accusals=s.accusals|0;
  found=(s.found||[]).filter(id=>ids().includes(id));
  $('#cracks').checked=s.cracks!==false;strip.classList.toggle('hide-cracks',!$('#cracks').checked);return true;}

/* ---------- the panels: one canvas each, it travels with the panel ---------- */
let pan=[];
let look=-1,lookRed=[],redT=-1e9;     /* LOOK: the panel open full size, where its red was last drawn, and when */
let threadT=-1e9;                      /* when the thread's card was last red in the panel being looked at */
const inThread=(j,T)=>T&&j%W>=T.x-1&&j%W<=T.x+T.w&&(j/W|0)>=T.y-1&&(j/W|0)<=T.y+T.h;
function paint(i){const P=CASE.panels[i];rainStepped=false;threadLive=!!playing;drawPanel(P);
  if(i===look){const r=[],T=THREAD_BOX;for(let j=0;j<W*H;j++)if(B[j]===2&&!inThread(j,T))r.push(j);if(r.length){lookRed=r;redT=performance.now();}
    if(T&&T.lit)threadT=performance.now();}
  const d=pan[i].im.data;for(let j=0;j<W*H;j++){const c=PAL[B[j]];d[j*4]=c[0];d[j*4+1]=c[1];d[j*4+2]=c[2];d[j*4+3]=255;}
  pan[i].x.putImageData(pan[i].im,0,0);}

/* ---------- the strip ---------- */
let strip,ears,say,stamp,playB,report;
const slots=[];
const CR='<svg class="seam cr" viewBox="0 0 16 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="8,0 3,13 12,25 4,39 13,54 5,69 11,83 6,100" fill="none" stroke="#ece6d6" stroke-width="2.5"/><polyline points="12,25 15,31" stroke="#ece6d6" stroke-width="1.5"/><polyline points="5,69 1,74" stroke="#ece6d6" stroke-width="1.5"/></svg>';
const OK='<svg class="seam ok" viewBox="0 0 16 100" preserveAspectRatio="none" aria-hidden="true"><line x1="5" y1="0" x2="5" y2="100" stroke="#ece6d6" stroke-width="1.5"/><line x1="11" y1="0" x2="11" y2="100" stroke="#ece6d6" stroke-width="1.5"/></svg>';
const after=k=>k<NP-1?order[k+1]:'END';
const seamKey=(a,b)=>CASE.panels[a].id+'>'+(b==='END'?'END':CASE.panels[b].id);
function render(){order.forEach((p,k)=>{const s=slots[k];s.insertBefore(pan[p].c,s.firstChild);
  const h=heard[seamKey(p,after(k))],P=CASE.panels[p];pan[p].c.setAttribute('aria-hidden','true');
  /* what a screen reader hears for a panel: the place, what the picture shows, picked or not, and (when the cracks
     show) the seam after it: the same things the eye gets */
  s.setAttribute('role','group');s.setAttribute('aria-roledescription','panel');   /* a group: it holds its own LOOK button */
  s.setAttribute('aria-label','Panel '+(k+1)+' of '+NP+(k===sel?', picked':'')+': '+P.place.toLowerCase()+'. '+(P.cap||'')+
    ($('#cracks').checked&&h!=null?' The seam after it '+(h?'holds.':'breaks.'):''));
  s.classList.toggle('sel',k===sel);
  s.classList.toggle('good',h===true);s.classList.toggle('bad',h===false);});
  stamp.textContent=closed?'CLOSED':'COLD';stamp.classList.toggle('closed',closed);
  $('#count').textContent='nights played '+tries+' · seams heard alone '+hints+' · clues '+found.length+' of '+NP+(accusals?' · accusations '+accusals:'');
  renderBook();}
function reopen(){holds=false;say.textContent=CASE.intro;}
function swap(a,b){if(a===b||closed)return;[order[a],order[b]]=[order[b],order[a]];reopen();save();}
function shuffle(){do{for(let i=NP-1;i>0;i--){const j=Math.random()*(i+1)|0;[order[i],order[j]]=[order[j],order[i]];}}
  while(order.some((v,i)=>i<NP-1&&order[i+1]===v+1)&&Math.random()<.97);   /* almost always: no right seam to start */
  sel=-1;reopen();render();save();}
function caseReport(){$('#lines').innerHTML=CASE.panels.map(p=>'<li><b>'+p.place+', '+p.time+'.</b> '+p.cap+'</li>').join('');
  $('#verdict').textContent=CASE.verdict.closed;report.classList.add('on');}

/* ---------- the notebook and ACCUSE ----------
   The notebook keeps every clue taken in LOOK. ACCUSE opens once the night holds: pick a suspect and the one clue
   that proves it. The culprit with the proof closes the case; anything else leaves it COLD (and counts). */
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function renderBook(){const P=CASE.panels.filter(p=>found.includes(p.id));
  $('#clues').innerHTML=P.length?P.map(p=>'<li><b>'+esc(p.clue.name)+'.</b> '+esc(p.clue.note)+'</li>').join(''):'<li class="none">Nothing yet. LOOK at a panel and take what is red.</li>';
  const th=threadGet().filter(id=>FILES_LIST.some(f=>f[0]===id)),tb=$('#thread');
  if(tb){tb.style.display=th.length?'':'none';tb.innerHTML='<h3>THE THREAD</h3><p>A queen of hearts, one corner torn off, in a corner of '+th.length+' '+(th.length>1?'nights':'night')+': FILE '+th.sort().join(', FILE ')+'. Somebody leaves it behind. Or somebody wants it found.'+(FILES_LIST.filter(f=>f[0]!=='008').every(f=>th.includes(f[0]))?' <a href="?case=008">FILE 008 is open.</a>':'')+'</p>';}
  const acc=$('#accuse'),open=holds&&!closed&&P.length>0;acc.classList.toggle('on',open);
  $('#acc-why').textContent=closed?'Closed. '+CASE.suspects.find(u=>u.id===CASE.culprit).name+', and '+CASE.panels.find(p=>p.id===CASE.proof).clue.name+' proved it.':!holds?'Put the night in order first: ACCUSE opens when every seam holds.':!P.length?'The night holds. Now LOOK for the evidence.':'';
  if(!open)return;
  const pick=(n,v)=>{const x=document.querySelector('input[name='+n+']:checked');return x?x.value:v;},ws=pick('who',''),cs=pick('clue','');
  $('#who').innerHTML=CASE.suspects.map(u=>'<label><input type="radio" name="who" value="'+u.id+'"'+(u.id===ws?' checked':'')+'> <b>'+esc(u.name)+'</b>, '+esc(u.role)+'</label>').join('');
  $('#with').innerHTML=P.map(p=>'<label><input type="radio" name="clue" value="'+p.id+'"'+(p.id===cs?' checked':'')+'> '+esc(p.clue.name)+'</label>').join('');}
function accuse(){if(!holds||closed)return;const w=document.querySelector('input[name=who]:checked'),c=document.querySelector('input[name=clue]:checked');
  if(!w||!c){say.textContent='Name somebody, and what proves it.';return;}
  accusals++;const who=w.value,clue=CASE.panels.find(p=>p.id===c.value).clue,name=CASE.suspects.find(u=>u.id===who).name;
  if(who===CASE.culprit&&c.value===CASE.proof){closed=true;
    say.innerHTML='<b>Case closed.</b> '+esc(name)+', and '+esc(clue.name)+' proves it. '+tries+' '+(tries>1?'nights':'night')+' played, '+accusals+' '+(accusals>1?'accusations':'accusation')+'.';caseReport();}
  else say.innerHTML='<b>'+esc(name)+'?</b> '+esc(who!==CASE.culprit?CASE.verdict.wrong:clue.points===who?CASE.verdict.motive:CASE.verdict.weak);
  save();render();}

/* ---------- LOOK: one panel full size, its two bars looping; take the red thing while it is red ---------- */
function openLook(k){if(look>=0)closeLook();if(playing)stop(true);look=order[k];lookRed=[];redT=-1e9;
  const P=CASE.panels[look];$('#lk-h').textContent=P.place;$('#lk-msg').textContent=found.includes(P.id)?'In the notebook: '+P.clue.name+'.':'Something here is red, but only while its voice plays: '+({drums:'the drums',bass:'the bass',piano:'the piano',horn:'the trumpet'}[P.scene.ink]||'its voice')+'. Click it then, or press Take it (T) while you hear it.';
  $('#lookv').classList.add('on');$('#lk-close').focus();
  const l=[];for(let i=0;i<16;i++)l.push({p:look,b:i&1,k:'L',prev:null});start('look',l);}
function closeLook(){if(look<0)return;const i=look;look=-1;if(playing==='look')stop();$('#lookv').classList.remove('on');beatPos=CASE.panels[i].still||0;paint(i);render();}
/* ---------- the thread: the cards found, across every case (kept apart from each case's save) ---------- */
const TKEY='thefiles.thread';
const threadGet=()=>{try{return JSON.parse(localStorage.getItem(TKEY)||'[]');}catch(e){return [];}};
function takeThread(x,y){const P=CASE.panels[look];if(!P.thread||DRAFT)return false;const T=P.thread;
  if(x!=null&&!(x>=T.x-3&&x<=T.x+7&&y>=T.y-3&&y<=T.y+9))return false;
  const m=$('#lk-msg'),got=threadGet();
  if(got.includes(caseId)){m.textContent='The queen of hearts. Already in the notebook, under THE THREAD.';return true;}
  if(performance.now()-threadT>450){if(x==null)return false;m.textContent='A playing card in the corner. It is red on one beat only: wait for it.';return true;}
  got.push(caseId);try{localStorage.setItem(TKEY,JSON.stringify(got));}catch(e){}
  m.textContent='The queen of hearts, a corner torn. It has been in other nights too. Into the notebook, under THE THREAD.';render();return true;}
function take(x,y){if(look<0)return;const P=CASE.panels[look],m=$('#lk-msg');
  if(takeThread(x,y))return;
  if(found.includes(P.id)){m.textContent='Already in the notebook: '+P.clue.name+'.';return;}
  const lit=performance.now()-redT<400,hit=lit&&(x==null||lookRed.some(j=>Math.hypot(j%W-x,(j/W|0)-y)<6));
  if(hit){found.push(P.id);save();render();m.textContent='Into the notebook: '+P.clue.name+'.';}
  else m.textContent=lit?'Not there. Look where the red is.':'Nothing red right now. Wait for its voice.';}
function lookDraw(){if(look<0)return;const g=$('#lk-c').getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(pan[look].c,0,0,W,H);}

/* pick by click/keys; drag by pointer (mouse and touch) */
function pick(k){if(playing)return;if(sel<0)sel=k;else{swap(sel,k);sel=-1;}render();}
let drag=null;
function wire(el,k){
  el.addEventListener('keydown',e=>{if(e.target!==el)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(k);slots[k].focus();}});
  el.addEventListener('pointerdown',e=>{if(e.target.closest('.look'))return;if(playing||e.button>0)return;e.preventDefault();el.focus();el.setPointerCapture(e.pointerId);
    drag={k,x:e.clientX,y:e.clientY,ghost:null,over:-1};});
  el.addEventListener('pointermove',e=>{if(!drag||drag.k!==k)return;
    if(!drag.ghost){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
      const r=el.getBoundingClientRect(),g=document.createElement('canvas');g.width=W;g.height=H;g.getContext('2d').drawImage(pan[order[k]].c,0,0);
      g.className='ghost';g.style.width=r.width+'px';drag.ghost=g;drag.dx=e.clientX-r.left;drag.dy=e.clientY-r.top;document.body.appendChild(g);el.classList.add('lift');sel=-1;render();}
    drag.ghost.style.left=(e.clientX-drag.dx)+'px';drag.ghost.style.top=(e.clientY-drag.dy)+'px';
    const t=document.elementFromPoint(e.clientX,e.clientY),s=t&&t.closest('.slot'),o=s?slots.indexOf(s):-1;
    if(o!==drag.over){slots.forEach((x,i)=>x.classList.toggle('over',i===o&&o!==k));drag.over=o;}});
  const end=e=>{if(!drag||drag.k!==k)return;const D=drag;drag=null;slots.forEach(x=>x.classList.remove('over','lift'));
    if(D.ghost){D.ghost.remove();if(D.over>=0&&D.over!==k&&e.type==='pointerup'){swap(k,D.over);}render();}
    else if(e.type==='pointerup')pick(k);};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);}

/* ---------- the band plays the strip ----------
   A list of bars: {p: panel index or 'END', b: bar 0/1 of that panel, k: slot, prev: the panel heard just before
   this bar's downbeat (only on a panel's first bar)}. At a seam the band keeps the last panel's promise:
   the bass lands on its promised root and the trumpet on its landing note; the piano plays what the new panel has. */
let playing=null,L=[],stepN=0,nextT=0,t0=0,timer=null,live=-1;
/* captions: what the band does, written, on the music's own clock (queued like every other event) */
const DR=['','brushes','the ride','kick and snare'],PI=['','piano comping','piano holding'];
const arrText=P=>'['+[DR[P.part.arr.drums],PI[P.part.arr.piano],'bass','trumpet'].filter(Boolean).join(', ')+']';
const ccOn=()=>{try{return localStorage.getItem('thefiles.cc')!=='0';}catch(e){return true;}};
function srSay(t){const r=$('#sr-live');if(r){r.textContent='';setTimeout(()=>r.textContent=t,30);}}
function setCC(t){for(const el of [$('#cc'),$('#lk-cc')])if(el)el.textContent=ccOn()?t:'';}
function nightBars(){const l=[];order.forEach((p,k)=>{l.push({p,b:0,k,prev:k?order[k-1]:null});l.push({p,b:1,k,prev:null});});
  l.push({p:'END',b:0,k:NP,prev:order[NP-1]},{p:'END',b:1,k:NP,prev:null});return l;}
function seamBars(k){const a=order[k],b=after(k),l=[{p:a,b:1,k,prev:null},{p:b,b:0,k:k+1,prev:a}];
  if(b==='END')l.push({p:'END',b:1,k:NP,prev:null});return l;}
function skip(t){/* the record skips: a dip, a click, just before the downbeat */
  const g=G.out.gain;g.cancelScheduledValues(t-.16);g.setValueAtTime(.72,t-.16);g.linearRampToValueAtTime(.06,t-.14);g.setValueAtTime(.06,t-.05);g.linearRampToValueAtTime(.72,t-.02);
  const n=nsrc(t-.15,.03),f=biq('highpass',2500),cg=ac.createGain();cg.gain.value=.5;n.connect(f).connect(cg).connect(G.out);}
function schedStep(n,t){
  const bar=L[n>>3];if(!bar)return;
  const sb=n&7,beat=sb>>1,off=sb&1,tt=t+(off?(SWING-.5)*SPB:0);
  const end=bar.p==='END',P=end?null:CASE.panels[bar.p],part=end?null:P.part,ch=end?CASE.end:part.bars[bar.b];
  const prev=bar.prev!=null?CASE.panels[bar.prev]:null,wrong=!!prev&&prev.next!==bar.p;
  const A=end?{drums:0,piano:2}:part.arr;
  if(sb===0){ev(t,'slot',bar.k);ev(t,'chord',1,n>>3);
    if(prev){ev(t,'seam',wrong?0:1,{a:bar.prev,b:bar.p});if(wrong)skip(t);
      ev(t,'cc',0,wrong?'[the bass lands a half step off · the trumpet clashes · the record skips]':'[the bass lands home · the trumpet lands with it]');}
    if(end&&bar.b===0)ev(prev?t+SPB*2:t,'cc',0,playing==='night'&&order.every((v,i)=>v===i)?'[the last chord rings · a bell: the night is in order]':'[the last chord rings]');
    else if(!end&&bar.b===0)ev(prev?t+SPB*2:t,'cc',0,arrText(P));}
  // drums (brushes 1, ride 2, kick and snare only 3)
  if(A.drums){
    if(A.drums!==3){const acc=(beat===1||beat===3)&&!off?.15:0;
      if(A.drums===2)cym(tt+hj(.006),(off?.45:.75)+acc+rnd(-.1,.1),.6,300);
      else if(off||Math.random()<.92)cym(tt+hj(.006),(off?.35:.6)+acc+rnd(-.1,.1),off&&sb===7&&Math.random()<.3?.18:.045,360);}
    if(sb===0)kick(tt+hj(.004),.9);if(sb===5)kick(tt+hj(.006),.72);
    if(sb===2||sb===6)snare(tt+.018+hj(.008),rnd(.7,.85));
    if(A.drums===1&&sb===0)swish(t,SPB*1.8,.05);}
  if(end&&bar.b===0&&sb===0)cym(t,.5,.9,300);
  // bass: the promised root on a seam's downbeat; the bar's last note leans into the promised next root
  if(end){if(bar.b===0&&sb===0)bass(tt+.008,wrong?prev.nextR:ch.r,.9,SPB*(wrong?1.6:6));
    if(bar.b===0&&wrong&&sb===3)bass(tt,ch.r,.75,SPB*4);}
  else{
    if(sb===0)bass(tt+.008+hj(.006),wrong?prev.nextR:ch.r,rnd(.82,.95),SPB*(wrong?.9:1.35));
    if(wrong&&sb===2)bass(tt+hj(.006),ch.r,.78,SPB*.85);          // the bass player hears it and corrects
    else if(sb===3)bass(tt+hj(.008),Math.random()<.6?ch.f:ch.r+12,rnd(.55,.68),SPB*.85);
    if(sb===6)bass(tt+hj(.008),bar.b===0?part.bars[1].r+(Math.random()<.5?-1:1):P.nextR-1,rnd(.62,.74),SPB*.8);}
  // piano: laid back, rolled
  if(sb===0&&!(end&&bar.b===1)){const len=end?SPB*7:A.piano===2?SPB*3.6:SPB*1.9;
    ch.v.forEach((m,i)=>rhodes(tt+.022+i*rnd(.008,.016),m,rnd(.55,.72)-i*.03,len));}
  if(!end&&sb===5&&A.piano===1)ch.v.slice(1).forEach((m,i)=>rhodes(tt+.015+i*rnd(.006,.012),m,rnd(.36,.46),SPB*1.2));
  // trumpet: the panel's phrase, and on a seam the last panel's landing note
  if(prev&&sb===0){const ln=prev.land;horn(tt+.02+hj(.01),ln[2],.8,ln[1]*SPB*.94);}
  if(!end){const pos=bar.b*4+beat+off*.5;
    for(const [b,l,m] of part.mel){if(b<8&&b>=pos&&b<pos+.5){const local=b-pos;horn((local<1e-6?tt:t+local*SPB)+.02+hj(.014),m,rnd(.6,.85),l*SPB*.94);}}}
  if(end&&bar.b===0&&sb===0&&playing==='night'&&order.every((v,i)=>v===i))bell(t+.05,48,.7);
}
function tick(){while(nextT<ac.currentTime+.14){schedStep(stepN,nextT);nextT+=SPB/2;stepN++;
  if(stepN===L.length*8){ev(nextT,'done',1);clearInterval(timer);timer=null;}}}
/* the case's featured voice (feature: 'drums' | 'bass' | 'piano' | 'horn') plays 3 dB up; level (dB) trims the
   whole band so every night is about as loud as the others (measured offline: about −16 LU, K-weighted) */
function voiceMix(){const tr=Math.pow(10,(CASE.level||0)/20);for(const k in G.base)G[k].gain.value=G.base[k]*tr*(CASE.feature===k?1.41:1);}
async function start(kind,bars){if(!ac)initAudio();voiceMix();await ac.resume();stop(true);
  playing=kind;L=bars;stepN=0;t0=nextT=ac.currentTime+.1;G.out.gain.cancelScheduledValues(0);G.out.gain.setValueAtTime(.72,ac.currentTime);
  timer=setInterval(tick,25);tick();sel=-1;render();playB.textContent='■ Stop';}
function stop(quiet){clearInterval(timer);timer=null;Q.length=0;live=-1;setCC('');slots.forEach(s=>s.classList.remove('now'));
  if(playing&&!quiet){G.out.gain.cancelScheduledValues(0);G.out.gain.setTargetAtTime(0,ac.currentTime,.05);
    setTimeout(()=>{if(!playing)G.out.gain.setTargetAtTime(.72,ac.currentTime,.05);},400);}
  playing=null;playB.textContent='▶ Play the night';}
function playNight(){if(playing)return stop();tries++;save();report.classList.remove('on');say.textContent='Playing the night…';start('night',nightBars());}
function playSeam(k){if(playing)stop(true);hints++;save();say.textContent=k<NP-1?'Playing the seam between panels '+(k+1)+' and '+(k+2)+'…':'Playing the last panel into the end…';start('seam',seamBars(k));}
function finished(){const kind=playing;stop(true);
  if(typeof FILM!=='undefined'&&FILM&&kind==='night'){fWrap();return;}   /* film mode (film.js) holds the frame, then cuts */
  if(kind==='look'){if(look>=0)start('look',L);return;}   /* keep the loop going while the panel is open */
  if(kind!=='night'){say.textContent='Drag the panels, or play the night.';render();return;}
  const bad=order.map((p,k)=>heard[seamKey(p,after(k))]).filter(v=>v===false).length,cracks=$('#cracks').checked;
  if(!bad){holds=true;
    say.innerHTML=closed?'<b>The night holds.</b> The case is closed.':'<b>The night holds.</b> Every seam flowed, in '+tries+' '+(tries>1?'nights':'night')+(hints?' and '+hints+' '+(hints>1?'seams':'seam')+' heard alone':'')+'. Now the evidence: LOOK at each panel, then ACCUSE.';}
  else say.innerHTML=cracks?'<b>'+bad+' seam'+(bad>1?'s':'')+' broke.</b> Swap panels and play again.':'<b>The night didn\'t hold.</b> Listen for where it stumbles.';
  save();render();}

/* ---------- the frame loop: only the panel being played moves ---------- */
let lastT=performance.now();
function frame(now){const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
  const at=ac?ac.currentTime:0;
  for(let i=Q.length-1;i>=0;i--){const q=Q[i];if(q.t>at)continue;Q.splice(i,1);
    if(q.k==='slot'){live=q.v==='L'?look:q.v<NP?order[q.v]:-1;slots.forEach((s,k)=>s.classList.toggle('now',k===q.v));
      if(live>=0)setRain(CASE.panels[live].scene.weather.rain||0);}           /* the city bed follows the panel's weather */
    else if(q.k==='seam'){heard[seamKey(q.m.a,q.m.b)]=!!q.v;save();render();
      if($('#cracks').checked){const k=order.indexOf(q.m.a)+1;srSay(q.m.b==='END'?'The last panel into the end: '+(q.v?'holds.':'breaks.'):'Seam '+k+' to '+(k+1)+': '+(q.v?'holds.':'breaks.'));}}
    else if(q.k==='done'){finished();}
    else if(q.k==='cc'){setCC(q.m);}
    else if(q.k==='chord'){E.chord=1;E.chordIdx=q.m%4;}
    else{E[q.k]=Math.max(E[q.k]||0,q.v);if(q.k==='horn')E.hornM=q.m;if(q.k==='bass')E.bassM=q.m;
      if(q.k==='piano'){E.keys.push(q.m);if(E.keys.length>6)E.keys.shift();}}}
  const dk=Math.pow(.05,dt);for(const k of ['drums','bass','piano','horn','kick','snare','bell','chord','siren'])E[k]*=dk;
  if(E.piano<.1)E.keys.length=0;
  if(playing&&live>=0){frameN++;beatPos=Math.max(0,(at-t0)/SPB)+CASE.panels[live].still;musClock+=dt;paint(live);}
  lookDraw();requestAnimationFrame(frame);}

/* ---------- boot: the case's data → the page ---------- */
function boot(C){
  /* a draft from the editor may not have its evidence yet */
  C.suspects=C.suspects||[];C.verdict=Object.assign({closed:'',motive:'',wrong:'',weak:''},C.verdict);C.intro=C.intro||'Find the order.';
  C.panels.forEach(p=>{p.clue=p.clue||{name:'the red thing',note:'',points:''};p.scene.weather=p.scene.weather||{};});
  CASE=C;NP=C.panels.length;SPB=60/C.bpm;SWING=C.swing||.62;KEY='thefiles.case.'+caseId;
  /* what each panel promises: the next panel's first root (or the end's), and its trumpet's landing note */
  C.panels.forEach((p,i)=>{p.next=i+1<NP?i+1:'END';p.nextR=i+1<NP?C.panels[i+1].part.bars[0].r:C.end.r;p.land=p.part.mel.find(n=>n[0]>=8);});
  document.title='THE FILES · '+C.file+' · '+C.title;filesNav();
  /* a sealed file (sealed: n) opens only when n cards of the thread from the other files are in the notebook */
  if(C.sealed&&!DRAFT){const got=threadGet().filter(id=>id!==caseId&&FILES_LIST.some(f=>f[0]===id)).length;
    if(got<C.sealed){$('#tab').textContent=C.file+' · SEALED';$('#stamp').textContent='SEALED';
      document.querySelectorAll('#strip,#ears,.file>.ctl,.desk,#report').forEach(e=>e.style.display='none');
      $('#say').textContent='Sealed. This file opens with the queen of hearts from every other night: '+got+' of '+C.sealed+' in the notebook. She hides in a corner of one panel each night, red on one beat only: LOOK for her.';return;}}
  const tab=C.file+' · '+C.title;$('#tab').textContent=tab;$('#rep-h').textContent='CASE REPORT · '+tab;
  strip=$('#strip');ears=$('#ears');say=$('#say');stamp=$('#stamp');playB=$('#play');report=$('#report');
  strip.style.setProperty('--n',NP);ears.style.setProperty('--n',NP);
  strip.setAttribute('aria-label','The night: '+NP+' panels in a row');
  pan=C.panels.map(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');return {c,x,im:x.createImageData(W,H)};});
  C.panels.forEach((p,i)=>{beatPos=p.still||0;paint(i);});
  for(let k=0;k<NP;k++){const d=document.createElement('div');d.className='slot';d.tabIndex=0;d.innerHTML=CR+OK+'<span class="n">'+(k+1)+'</span><button class="look" aria-label="Look at panel '+(k+1)+'">LOOK</button>';
    d.querySelector('.look').onclick=()=>openLook(k);
    strip.appendChild(d);slots.push(d);wire(d,k);
    const e=document.createElement('div'),b=document.createElement('button');b.className='ear';
    b.innerHTML=k<NP-1?'▶ <span class="w">seam</span>':'▶ <span class="w">end</span>';
    b.setAttribute('aria-label',k<NP-1?'Play the seam between panels '+(k+1)+' and '+(k+2):'Play the last panel into the end');
    b.onclick=()=>playSeam(k);e.appendChild(b);ears.appendChild(e);}
  $('#cracks').onchange=e=>{strip.classList.toggle('hide-cracks',!e.target.checked);save();render();};
  $('#ccs').checked=ccOn();$('#ccs').onchange=e=>{try{localStorage.setItem('thefiles.cc',e.target.checked?'1':'0');}catch(_){}if(!e.target.checked)setCC('');};
  playB.onclick=playNight;
  $('#shuffle').onclick=()=>{if(playing)return;heard={};tries=0;hints=0;closed=false;holds=false;found=[];accusals=0;report.classList.remove('on');shuffle();};
  $('#acc-go').onclick=accuse;$('#lk-close').onclick=closeLook;$('#lk-take').onclick=()=>take(null,null);
  $('#lk-c').addEventListener('pointerdown',e=>{const r=e.target.getBoundingClientRect();take((e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H);});
  $('#lookv').addEventListener('click',e=>{if(e.target.id==='lookv')closeLook();});
  addEventListener('keydown',e=>{if(e.key==='Escape'){if(look>=0)closeLook();else if(playing)stop();}});
  order=[...Array(NP).keys()];
  if(DRAFT&&new URLSearchParams(location.search).get('inorder')==='1'){render();say.textContent='The draft, in the right order: play the night to hear it through.';save();}
  else if(restore()){say.textContent=closed?'This case is closed. Shuffle to work it again.':'Back on the case: the strip and the notebook as you left them.';if(closed)caseReport();render();}
  else shuffle();
  requestAnimationFrame(frame);}
