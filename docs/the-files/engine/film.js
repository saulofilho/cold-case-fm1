/* COLD CASE: THE FILES — film mode, for the promo video (Phase 7). play/?case=NNN&film=1&shot=NAME[&rec=1]
   The page goes dark and one 1920×1080 canvas plays a scripted shot: no cursor, no buttons, the band's own
   scheduler driving the picture, so every take is the same. With rec=1 the canvas and the band are recorded
   together (MediaRecorder, webm) and a link to save the take appears when the shot ends, outside the picture.

   Shots:  title  the records room at 2 AM and the title, the night playing under it
           wrong  the strip with two panels swapped, the night playing: the skips, the cracks
           right  the strip in order, straight through to the last chord, then the CLOSED stamp
           look   LOOK on the panel that proves it, the red lighting on its voice
           queen  LOOK on the panel that hides the queen of hearts, the card lighting on its beat
           end    the end card: the three links, the case's last panel playing into its last chord
   Needs draw.js, sets.js, band.js and files.js (a case loaded with ?case=). */
"use strict";
const FILM=new URLSearchParams(location.search).get('film')==='1';
const SHOT=new URLSearchParams(location.search).get('shot')||'right';
const REC=new URLSearchParams(location.search).get('rec')==='1';
const FW=1920,FH=1080;
let fc,fg,fState={rolling:false,end:0,stamp:0},fRec=null,fChunks=[];

/* the screen font, onto the film canvas */
function fText(t,x,y,s,col,last){t=norm(t);[...t].forEach((ch,k)=>{const gl=F[ch]||F[' '],c=PAL[k===t.length-1&&last!=null?last:col];
  fg.fillStyle='rgb('+c+')';for(let i=0;i<15;i++)if(gl[i]==='1')fg.fillRect(x+(k*4+i%3)*s,y+(i/3|0)*s,s,s);});}
const fTextW=(t,s)=>(norm(t).length*4-1)*s;
function fCrack(x,y,h){fg.strokeStyle='rgb('+PAL[1]+')';fg.lineWidth=4;fg.beginPath();
  [[0,0],[-5,.13],[4,.25],[-4,.39],[5,.54],[-3,.69],[3,.83],[-2,1]].forEach(([dx,f],i)=>i?fg.lineTo(x+dx,y+f*h):fg.moveTo(x+dx,y));fg.stroke();}

function filmSetup(){document.body.classList.add('film');
  fc=document.createElement('canvas');fc.width=FW;fc.height=FH;fc.id='film';fg=fc.getContext('2d');fg.imageSmoothingEnabled=false;
  document.body.appendChild(fc);
  const go=document.createElement('button');go.id='film-go';go.textContent='Roll: '+CASE.file+' · '+SHOT+(REC?' · recording':'');
  document.body.appendChild(go);go.onclick=()=>{go.remove();fRoll();};
  requestAnimationFrame(filmFrame);}

async function fRoll(){if(!ac)initAudio();voiceMix();
  if(REC){const dst=ac.createMediaStreamDestination();G.out.connect(dst);
    const st=new MediaStream([...fc.captureStream(30).getVideoTracks(),...dst.stream.getAudioTracks()]);
    const mt=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
    fRec=new MediaRecorder(st,{mimeType:mt,videoBitsPerSecond:12e6});fChunks=[];fRec.ondataavailable=e=>e.data.size&&fChunks.push(e.data);fRec.start(500);}
  fState.rolling=true;fState.t0=performance.now();await new Promise(r=>setTimeout(r,600));   /* half a second of rain first */
  const id=()=>CASE.panels.map((_,k)=>k);
  if(SHOT==='wrong'){order=id();[order[1],order[2]]=[order[2],order[1]];heard={};start('night',nightBars());}
  else if(SHOT==='right'||SHOT==='title'){order=id();heard={};start('night',nightBars());}
  else if(SHOT==='end'){order=id();heard={};start('night',seamBars(NP-1));}
  else if(SHOT==='look'){order=id();openLook(CASE.panels.findIndex(p=>p.id===CASE.proof));}
  else if(SHOT==='queen'){order=id();const k=CASE.panels.findIndex(p=>p.thread);openLook(k<0?0:k);}
  if(SHOT==='look'||SHOT==='queen')setTimeout(()=>{closeLook();fWrap();},8*4*SPB*1000+400);}   /* four times round the loop */
/* the night ends: files.js calls finished(); film mode holds the last frame, then cuts */
function fWrap(){if(SHOT==='right')fState.stamp=performance.now();
  setTimeout(()=>{fState.rolling=false;fState.done=true;if(fRec){fRec.onstop=fSave;fRec.stop();}},SHOT==='right'?3500:1800);}
function fSave(){const b=new Blob(fChunks,{type:fRec.mimeType}),a=document.createElement('a');a.id='film-save';
  a.href=URL.createObjectURL(b);a.download='thefiles-'+caseId+'-'+SHOT+'.webm';a.textContent='Save the take ('+(b.size/1048576).toFixed(1)+' MB)';
  document.body.appendChild(a);}

function fStrip(){const n=NP,s=2.5,w=W*s,gap=4,x0=(FW-(n*w+(n-1)*gap))/2,y0=(FH-H*s)/2;
  fg.fillStyle='rgb('+PAL[1]+')';fg.fillRect(x0-gap,y0-gap,n*w+(n+1)*gap,H*s+gap*2);
  const now=slots.findIndex(e=>e.classList.contains('now'));
  order.forEach((p,k)=>{const x=x0+k*(w+gap);fg.drawImage(pan[p].c,x,y0,w,H*s);
    if(k===now){fg.strokeStyle='rgb('+PAL[1]+')';fg.lineWidth=6;fg.strokeRect(x+3,y0+3,w-6,H*s-6);}
    const h=heard[seamKey(p,after(k))];if(h===false&&k<n-1){fg.fillStyle='rgb('+PAL[0]+')';fg.fillRect(x+w-2,y0,gap+4,H*s);fCrack(x+w+gap/2,y0,H*s);}});
  fText(CASE.file+' · '+CASE.title,x0,y0-70,6,1);}
function stampDraw(){const t=Math.min(1,(performance.now()-fState.stamp)/250),s=10,txt='CLOSED',w=fTextW(txt,s)+60,h=5*s+40;
  fg.save();fg.translate(FW/2,FH/2+330);fg.rotate(-.1);fg.globalAlpha=t;fg.strokeStyle='rgb('+PAL[2]+')';fg.lineWidth=10;fg.strokeRect(-w/2,-h/2,w,h);
  fg.restore();fg.save();fg.translate(FW/2,FH/2+330);fg.rotate(-.1);fg.globalAlpha=t;fText(txt,-w/2+30,-h/2+20,s,1);fg.restore();}
let titleC=null;
function titleDraw(){if(!titleC){titleC=document.createElement('canvas');titleC.width=W;titleC.height=H;}
  const at=ac&&playing?ac.currentTime-t0:0;beatPos=Math.max(0,at/SPB);rainStepped=false;S.rain=.55;
  drawPanel({scene:{set:'records',weather:{rain:.55},ink:'piano',props:[]},time:'2:00 AM'});
  const x=titleC.getContext('2d'),im=x.createImageData(W,H);for(let j=0;j<W*H;j++){const c=PAL[B[j]];im.data[j*4]=c[0];im.data[j*4+1]=c[1];im.data[j*4+2]=c[2];im.data[j*4+3]=255;}
  x.putImageData(im,0,0);fg.drawImage(titleC,180,(FH-720)/2,720,720);
  fText('THE FILES.',1000,430,16,1,2);fText('COLD CASE',1004,360,6,1);fText('EIGHT NIGHTS. ONE BAND.',1004,560,6,1);}

function endDraw(){const s=7,x=300;fText('COLD CASE',x,250,16,1,2);
  [['THE FIRMWARE, FOR THE M-VAVE FM-1','GITHUB.COM/SAULOFILHO/COLD-CASE-FM1'],
   ['THE SITE','SAULOFILHO.GITHUB.IO/COLD-CASE-FM1'],
   ['THE FILES, THE GAME','SAULOFILHO.GITHUB.IO/COLD-CASE-FM1/THE-FILES/PLAY']].forEach(([a,b],i)=>{
    fText(a,x,450+i*150,s,1);fText(b,x,450+i*150+50,s-2,1);});
  const p=pan[order[NP-1]];if(p)fg.drawImage(p.c,1440,250,360,360);}
function filmFrame(){requestAnimationFrame(filmFrame);fg.fillStyle='rgb('+PAL[0]+')';fg.fillRect(0,0,FW,FH);
  if(!fState.rolling&&!fState.done)return;
  if(SHOT==='title')titleDraw();
  else if(SHOT==='end')endDraw();
  else if(SHOT==='look'||SHOT==='queen'){const i=look>=0?look:-1;if(i>=0){const s=8;fg.drawImage(pan[i].c,(FW-W*s)/2,(FH-H*s)/2,W*s,H*s);}}
  else fStrip();
  if(fState.stamp)stampDraw();}

if(FILM){const css=document.createElement('style');css.textContent=
  'body.film{cursor:none;background:#0b0b0c}body.film .wrap{display:none}'+
  '#film{position:fixed;inset:0;margin:auto;width:100vw;height:56.25vw;max-height:100vh;max-width:177.78vh;image-rendering:pixelated}'+
  '#film-go,#film-save{position:fixed;left:16px;bottom:16px;z-index:5;cursor:pointer;font:700 14px "Courier Prime",monospace;padding:8px 14px;background:#ece6d6;color:#0b0b0c;border:0;text-decoration:none}';
  document.head.appendChild(css);
  const wait=setInterval(()=>{if(CASE&&pan&&pan.length){clearInterval(wait);filmSetup();}},50);}
