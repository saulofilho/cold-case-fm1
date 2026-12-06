/* COLD CASE: THE FILES — the title card and the records room: play/ with no ?case= opens here.
   The title card shows once a visit (sessionStorage), then the shelf: one folder per case file, stamped COLD,
   CLOSED or SEALED, with the clues found and the queen of hearts if it was taken. Read from each case's save;
   nothing here writes a save. Needs draw.js, sets.js, sets-more.js and files.js (FILES_LIST, threadGet, esc). */
"use strict";
function openRoom(){
  document.body.classList.add('in-room');$('#room').hidden=false;
  $('.lede').innerHTML='Eight cold cases from one city, each one night in six panels, out of order. Put a night back '+
    'together <b>by ear</b>, find the red evidence, and accuse. Every folder keeps itself in this browser.';
  /* the title card: the records room at 2 AM, still (nothing moves without the music) */
  beatPos=0;drawPanel({scene:{set:'records',weather:{rain:.55},ink:'piano',props:[]},time:'2:00 AM'});
  const c=$('#title-c'),g=c.getContext('2d'),im=g.createImageData(W,H);
  for(let j=0;j<W*H;j++){const p=PAL[B[j]];im.data[j*4]=p[0];im.data[j*4+1]=p[1];im.data[j*4+2]=p[2];im.data[j*4+3]=255;}
  g.putImageData(im,0,0);
  /* every case file, for the titles, keys and counts */
  let n=0;FILES_LIST.forEach(([id])=>{const s=document.createElement('script');s.src='../cases/case'+id+'.js';
    s.onload=s.onerror=()=>{if(++n===FILES_LIST.length)shelf();};document.body.appendChild(s);});
  let seen=false;try{seen=sessionStorage.getItem('thefiles.room')==='1';}catch(e){}
  const go=focus=>{$('#title').hidden=true;$('#shelf').hidden=false;try{sessionStorage.setItem('thefiles.room','1');}catch(e){}
    if(focus){const f=$('#folders .folder[href]');if(f)f.focus();}};
  $('#open-room').onclick=()=>go(true);
  if(seen)go(false);else $('#open-room').focus();}

function shelf(){const th=threadGet(),cards=FILES_LIST.filter(([id])=>CASES[id]&&!CASES[id].sealed&&th.includes(id)).length;
  let closedN=0;
  $('#folders').innerHTML=FILES_LIST.map(([id,t])=>{const C=CASES[id];let s=null;
    try{s=JSON.parse(localStorage.getItem('thefiles.case.'+id)||'null');}catch(e){}
    const closed=!!(s&&s.closed),found=s&&Array.isArray(s.found)?s.found.length:0,np=C?C.panels.length:6;if(closed)closedN++;
    const sealed=!!(C&&C.sealed&&cards<C.sealed),stamp=sealed?'SEALED':closed?'CLOSED':'COLD';
    const line=sealed?cards+' of '+C.sealed+' cards found':'clues '+found+' of '+np+(th.includes(id)?' · <span class="q" title="the queen of hearts, taken">Q♥</span>':'');
    const inner='<span class="tab">FILE '+id+'</span><span class="stamp'+(closed?' closed':'')+'">'+stamp+'</span>'+
      '<b class="t">'+esc(t)+'</b><span class="m">'+(C?esc(C.key)+' · '+C.bpm+' BPM':'')+'</span><span class="m">'+line+'</span>';
    return sealed?'<div class="folder sealed" aria-disabled="true" title="Sealed: find the queen of hearts in every other night">'+inner+'</div>'
      :'<a class="folder" href="?case='+id+'">'+inner+'</a>';}).join('');
  $('#room-count').textContent='closed '+closedN+' of '+FILES_LIST.length+' · the thread: '+cards+' of 7 cards';}
if(HUB)openRoom();
