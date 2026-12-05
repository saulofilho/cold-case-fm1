/* COLD CASE: THE FILES — Phase 0: drag the panels, the band plays the strip, the seams flow or crack. */
"use strict";
const $=s=>document.querySelector(s);
const SPB=60/CASE.bpm,SWING=.62,hj=(a=.012)=>rnd(-a,a);
const NP=CASE.panels.length;

/* pixel lettering from the screen's 3×5 font */
document.querySelectorAll('[data-px]').forEach(el=>{const t=norm(el.dataset.px),s=+el.dataset.s,last=el.dataset.last;
  const c=document.createElement('canvas');c.className='px';c.width=(t.length*4-1)*s;c.height=5*s;const g=c.getContext('2d');
  [...t].forEach((ch,k)=>{const gl=F[ch]||F[' '],col=PAL[k===t.length-1&&last?+last:1];g.fillStyle='rgb('+col+')';
    for(let i=0;i<15;i++)if(gl[i]==='1')g.fillRect((k*4+i%3)*s,(i/3|0)*s,s,s);});el.setAttribute('aria-hidden','true');el.appendChild(c);});

/* ---------- the panels: one canvas each, it travels with the panel ---------- */
const STILL=[0,37,.6,.3];   /* a beat to freeze each scene on, before the band plays it (the walker in the light…) */
const pan=CASE.panels.map((p,i)=>{const c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext('2d');return {c,x,im:x.createImageData(W,H)};});
function paint(i){const P=CASE.panels[i];S.ink=P.ink;rainStepped=false;SCENES[P.scene].draw();
  const d=pan[i].im.data;for(let j=0;j<W*H;j++){const c=PAL[B[j]];d[j*4]=c[0];d[j*4+1]=c[1];d[j*4+2]=c[2];d[j*4+3]=255;}
  pan[i].x.putImageData(pan[i].im,0,0);}
CASE.panels.forEach((p,i)=>{beatPos=STILL[i];paint(i);});

/* ---------- the strip ---------- */
const strip=$('#strip'),ears=$('#ears'),say=$('#say'),stamp=$('#stamp'),playB=$('#play'),report=$('#report');
const CR='<svg class="seam cr" viewBox="0 0 16 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="8,0 3,13 12,25 4,39 13,54 5,69 11,83 6,100" fill="none" stroke="#ece6d6" stroke-width="2.5"/><polyline points="12,25 15,31" stroke="#ece6d6" stroke-width="1.5"/><polyline points="5,69 1,74" stroke="#ece6d6" stroke-width="1.5"/></svg>';
const OK='<svg class="seam ok" viewBox="0 0 16 100" preserveAspectRatio="none" aria-hidden="true"><line x1="5" y1="0" x2="5" y2="100" stroke="#ece6d6" stroke-width="1.5"/><line x1="11" y1="0" x2="11" y2="100" stroke="#ece6d6" stroke-width="1.5"/></svg>';
let order=[...Array(NP).keys()],sel=-1,tries=0,hints=0,closed=false;
const heard={};                       /* 'a>b' → true (it flowed) or false (it broke), for every seam heard so far */
const slots=[];
for(let k=0;k<NP;k++){const d=document.createElement('div');d.className='slot';d.tabIndex=0;d.innerHTML=CR+OK+'<span class="n">'+(k+1)+'</span>';
  strip.appendChild(d);slots.push(d);
  const e=document.createElement('div');const b=document.createElement('button');b.className='ear';
  b.innerHTML=k<NP-1?'▶ <span class="w">seam</span>':'▶ <span class="w">end</span>';
  b.setAttribute('aria-label',k<NP-1?'Play the seam between panels '+(k+1)+' and '+(k+2):'Play the last panel into the end');
  b.onclick=()=>playSeam(k);e.appendChild(b);ears.appendChild(e);}
const after=k=>k<NP-1?order[k+1]:'END';
function render(){order.forEach((p,k)=>{const s=slots[k];s.insertBefore(pan[p].c,s.firstChild);
  pan[p].c.setAttribute('aria-label','Panel '+(k+1)+': '+CASE.panels[p].place.toLowerCase());
  s.classList.toggle('sel',k===sel);const h=heard[p+'>'+after(k)];
  s.classList.toggle('good',h===true);s.classList.toggle('bad',h===false);});
  $('#count').textContent='nights played '+tries+' · seams heard alone '+hints;}
function reopen(){closed=false;stamp.textContent='COLD';stamp.classList.remove('closed');report.classList.remove('on');
  say.textContent='Four panels. One night. Find the order.';}
function swap(a,b){if(a===b)return;[order[a],order[b]]=[order[b],order[a]];reopen();}
function shuffle(){do{for(let i=NP-1;i>0;i--){const j=Math.random()*(i+1)|0;[order[i],order[j]]=[order[j],order[i]];}}
  while(order.some((v,i)=>i<NP-1&&order[i+1]===v+1)&&Math.random()<.97);   /* almost always: no right seam to start */
  sel=-1;reopen();render();}
$('#cracks').onchange=e=>strip.classList.toggle('hide-cracks',!e.target.checked);

/* pick by click/keys; drag by pointer (mouse and touch) */
function pick(k){if(playing)return;if(sel<0)sel=k;else{swap(sel,k);sel=-1;}render();}
let drag=null;
slots.forEach((el,k)=>{
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(k);slots[k].focus();}});
  el.addEventListener('pointerdown',e=>{if(playing||e.button>0)return;e.preventDefault();el.focus();el.setPointerCapture(e.pointerId);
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
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);});

/* ---------- the band plays the strip ----------
   A list of bars: {p: panel id or 'END', b: bar 0/1 of that panel, k: slot, prev: the panel heard just before
   this bar's downbeat (only on a panel's first bar)}. At a seam the band keeps the last panel's promise:
   the bass lands on its promised root and the trumpet on its landing note; the piano plays what the new panel has. */
let playing=null,L=[],stepN=0,nextT=0,t0=0,timer=null,live=-1;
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
  const end=bar.p==='END',P=end?null:CASE.panels[bar.p],ch=end?CASE.end:P.bars[bar.b];
  const prev=bar.prev!=null?CASE.panels[bar.prev]:null,wrong=!!prev&&prev.next!==bar.p;
  const A=end?{drums:0,piano:2}:P.arr;
  if(sb===0){ev(t,'slot',bar.k);ev(t,'chord',1,n>>3);
    if(prev){ev(t,'seam',wrong?0:1,{a:prev.id,b:bar.p});if(wrong)skip(t);}}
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
    if(sb===6)bass(tt+hj(.008),bar.b===0?P.bars[1].r+(Math.random()<.5?-1:1):P.nextR-1,rnd(.62,.74),SPB*.8);}
  // piano: laid back, rolled
  if(sb===0&&!(end&&bar.b===1)){const len=end?SPB*7:A.piano===2?SPB*3.6:SPB*1.9;
    ch.v.forEach((m,i)=>rhodes(tt+.022+i*rnd(.008,.016),m,rnd(.55,.72)-i*.03,len));}
  if(!end&&sb===5&&A.piano===1)ch.v.slice(1).forEach((m,i)=>rhodes(tt+.015+i*rnd(.006,.012),m,rnd(.36,.46),SPB*1.2));
  // trumpet: the panel's phrase, and on a seam the last panel's landing note
  if(prev&&sb===0){const ln=prev.mel.find(x=>x[0]>=8);horn(tt+.02+hj(.01),ln[2],.8,ln[1]*SPB*.94);}
  if(!end){const pos=bar.b*4+beat+off*.5;
    for(const [b,l,m] of P.mel){if(b<8&&b>=pos&&b<pos+.5){const local=b-pos;horn((local<1e-6?tt:t+local*SPB)+.02+hj(.014),m,rnd(.6,.85),l*SPB*.94);}}}
  if(end&&bar.b===0&&sb===0&&playing==='night'&&order.every((v,i)=>v===i))bell(t+.05,48,.7);
}
function tick(){while(nextT<ac.currentTime+.14){schedStep(stepN,nextT);nextT+=SPB/2;stepN++;
  if(stepN===L.length*8){ev(nextT,'done',1);clearInterval(timer);timer=null;}}}
async function start(kind,bars){if(!ac)initAudio();await ac.resume();stop(true);
  playing=kind;L=bars;stepN=0;t0=nextT=ac.currentTime+.1;G.out.gain.cancelScheduledValues(0);G.out.gain.setValueAtTime(.72,ac.currentTime);
  timer=setInterval(tick,25);tick();sel=-1;render();playB.textContent='■ Stop';}
function stop(quiet){clearInterval(timer);timer=null;Q.length=0;live=-1;slots.forEach(s=>s.classList.remove('now'));
  if(playing&&!quiet){G.out.gain.cancelScheduledValues(0);G.out.gain.setTargetAtTime(0,ac.currentTime,.05);
    setTimeout(()=>{if(!playing)G.out.gain.setTargetAtTime(.72,ac.currentTime,.05);},400);}
  playing=null;playB.textContent='▶ Play the night';}
function playNight(){if(playing)return stop();tries++;report.classList.remove('on');say.textContent='Playing the night…';start('night',nightBars());}
function playSeam(k){hints++;say.textContent=k<NP-1?'Playing the seam between panels '+(k+1)+' and '+(k+2)+'…':'Playing the last panel into the end…';start('seam',seamBars(k));}
function finished(){const kind=playing;stop(true);
  if(kind!=='night'){say.textContent='Drag the panels, or play the night.';render();return;}
  const st=order.map((p,k)=>heard[p+'>'+after(k)]),bad=st.filter(v=>v===false).length,cracks=$('#cracks').checked;
  if(!bad){closed=true;stamp.textContent='CLOSED';stamp.classList.add('closed');
    say.innerHTML='<b>The night holds.</b> Every seam flowed. Solved in '+tries+' '+(tries>1?'nights':'night')+(hints?' and '+hints+' '+(hints>1?'seams':'seam')+' heard alone.':'.');
    $('#lines').innerHTML=CASE.panels.map(p=>'<li><b>'+p.place+', '+p.time+'.</b> '+p.cap+'</li>').join('');report.classList.add('on');}
  else say.innerHTML=cracks?'<b>'+bad+' seam'+(bad>1?'s':'')+' broke.</b> Swap panels and play again.':'<b>The night didn\'t hold.</b> Listen for where it stumbles.';
  render();}
playB.onclick=playNight;$('#shuffle').onclick=()=>{if(!playing)shuffle();};
addEventListener('keydown',e=>{if(e.key==='Escape'&&playing)stop();});

/* ---------- the frame loop: only the panel being played moves ---------- */
let lastT=performance.now();
function frame(now){const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
  const at=ac?ac.currentTime:0;
  for(let i=Q.length-1;i>=0;i--){const q=Q[i];if(q.t>at)continue;Q.splice(i,1);
    if(q.k==='slot'){live=q.v<NP?order[q.v]:-1;slots.forEach((s,k)=>s.classList.toggle('now',k===q.v));}
    else if(q.k==='seam'){heard[q.m.a+'>'+q.m.b]=!!q.v;render();}
    else if(q.k==='done'){finished();}
    else if(q.k==='chord'){E.chord=1;E.chordIdx=q.m%4;}
    else{E[q.k]=Math.max(E[q.k]||0,q.v);if(q.k==='horn')E.hornM=q.m;if(q.k==='bass')E.bassM=q.m;
      if(q.k==='piano'){E.keys.push(q.m);if(E.keys.length>6)E.keys.shift();}}}
  const dk=Math.pow(.05,dt);for(const k of ['drums','bass','piano','horn','kick','snare','bell','chord','siren'])E[k]*=dk;
  if(E.piano<.1)E.keys.length=0;
  if(playing&&live>=0){frameN++;beatPos=Math.max(0,(at-t0)/SPB)+STILL[live];musClock+=dt;paint(live);}
  requestAnimationFrame(frame);}
shuffle();requestAnimationFrame(frame);
