/* COLD CASE: THE FILES — keyboard and gamepad. Every verb on both, for the records room and the case page.
   The pad moves the same focus that Tab moves, so whatever a keyboard reaches, the pad reaches too.

   Keyboard (case page): ← → move between panels, Enter or Space picks a panel and swaps it with the next one
   picked, P plays or stops the night, S plays the seam after the panel in focus, L opens LOOK on it, T takes in
   LOOK, Esc closes LOOK or stops the band. Records room: the arrows move along the shelf, Enter opens a folder.

   Gamepad (standard mapping): the D-pad or the left stick moves; A picks, opens or takes; B closes LOOK, drops a
   picked panel or stops the band; X opens LOOK on the panel in focus; Y or Start plays the night; LB plays the
   seam after the panel in focus. Needs files.js and room.js. */
"use strict";
const FOCUSABLE='a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex="0"]';
function focusables(){const scope=look>=0?$('#lookv'):document;
  return [...scope.querySelectorAll(FOCUSABLE)].filter(e=>e.offsetParent!==null&&!e.closest('[hidden]'));}
function moveFocus(d){const f=focusables();if(!f.length)return;const i=f.indexOf(document.activeElement);
  const n=i<0?(d>0?0:f.length-1):Math.max(0,Math.min(f.length-1,i+d));f[n].focus();f[n].scrollIntoView({block:'nearest'});}
const slotIn=()=>slots.indexOf(document.activeElement);
const inForm=e=>e&&(/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)&&e.type!=='radio'&&e.type!=='checkbox');
/* the shelf is a grid: up and down jump a row */
function shelfMove(dx,dy){const f=[...document.querySelectorAll('#folders .folder[href]')];if(!f.length)return false;
  const all=[...document.querySelectorAll('#folders .folder')],i=all.indexOf(document.activeElement);if(i<0){f[0].focus();return true;}
  const cols=getComputedStyle($('#folders')).gridTemplateColumns.split(' ').length;
  let j=i+dx+dy*cols;while(j>=0&&j<all.length&&!all[j].matches('[href]'))j+=dx||dy*cols;
  if(j<0||j>=all.length){if(dy>0){moveFocus(1);}return true;}all[j].focus();all[j].scrollIntoView({block:'nearest'});return true;}
/* one move: from the pad or the arrow keys */
function nav(dx,dy){
  const none=!document.activeElement||document.activeElement===document.body;
  if(none&&!HUB&&look<0&&slots.length){slots[0].focus();return true;}          /* the first move lands on the strip */
  if(none&&HUB){const f=$('#title').hidden?$('#folders .folder[href]'):$('#open-room');if(f){f.focus();return true;}}
  if(HUB&&document.activeElement&&document.activeElement.closest('#folders'))return shelfMove(dx,dy);
  const k=HUB?-1:slotIn();
  if(k>=0&&dx){const n=Math.max(0,Math.min(NP-1,k+dx));slots[n].focus();return true;}
  moveFocus(dx||dy);return true;}
function activate(){const a=document.activeElement;
  if(!HUB&&look>=0){take(null,null);return;}                      /* in LOOK, A takes and B closes */
  const k=HUB?-1:slotIn();if(k>=0){pick(k);slots[k].focus();return;}
  if(a&&a!==document.body)a.click();else moveFocus(1);}
function back(){if(HUB)return;if(look>=0)closeLook();else if(sel>=0){sel=-1;render();}else if(playing)stop();}
function lookHere(){if(HUB||look>=0)return;const k=slotIn();openLook(k>=0?k:0);}
function seamHere(){if(HUB||look>=0)return;const k=slotIn();playSeam(k>=0?k:0);}

/* ---------- keyboard ---------- */
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||inForm(e.target))return;document.body.classList.remove('pad');
  const key=e.key;
  if(HUB){if(document.activeElement&&document.activeElement.closest('#folders')){
      const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[key];if(d){e.preventDefault();shelfMove(d[0],d[1]);}}return;}
  if(!CASE)return;
  if(look<0&&slotIn()>=0&&(key==='ArrowLeft'||key==='ArrowRight')){e.preventDefault();nav(key==='ArrowLeft'?-1:1,0);return;}
  const k=key.toLowerCase();
  if(k==='p'&&look<0){e.preventDefault();playNight();}
  else if(k==='s'){e.preventDefault();seamHere();}
  else if(k==='l'){e.preventDefault();lookHere();}
  else if(k==='t'&&look>=0){e.preventDefault();take(null,null);}});

/* ---------- gamepad: polled only while one is connected ---------- */
let padTimer=null;const padWas={},padRep={};
function padPoll(){const ps=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];
  if(!ps.length){clearInterval(padTimer);padTimer=null;return;}const p=ps[0],now=performance.now();
  const b=i=>!!(p.buttons[i]&&p.buttons[i].pressed),ax=i=>p.axes[i]||0;
  const held={a:b(0),b:b(1),x:b(2),y:b(3)||b(9),lb:b(4),
    up:b(12)||ax(1)<-.5,down:b(13)||ax(1)>.5,left:b(14)||ax(0)<-.5,right:b(15)||ax(0)>.5};
  for(const n in held){const on=held[n],was=padWas[n];padWas[n]=on;if(!on)continue;
    const dir=['up','down','left','right'].includes(n);
    if(was&&!(dir&&now>padRep[n]))continue;                  /* a direction held repeats, a button does not */
    padRep[n]=now+(was?120:380);document.body.classList.add('pad');
    if(n==='up')nav(0,-1);else if(n==='down')nav(0,1);else if(n==='left')nav(-1,0);else if(n==='right')nav(1,0);
    else if(n==='a')activate();else if(n==='b')back();else if(n==='x')lookHere();
    else if(n==='y'){if(!HUB&&look<0)playNight();}else if(n==='lb')seamHere();}}
addEventListener('gamepadconnected',()=>{if(!padTimer)padTimer=setInterval(padPoll,40);});
addEventListener('mousedown',()=>document.body.classList.remove('pad'));
