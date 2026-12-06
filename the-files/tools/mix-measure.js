/* COLD CASE: THE FILES — measure the mix. Paste into the browser console on the records room (docs/the-files/play/,
   no ?case=), which loads every case file. Renders each night offline in the right order, rain and crackle off,
   and prints its loudness (gated 400 ms blocks, roughly K-weighted: +4 dB shelf at 1.5 kHz, highpass at 60 Hz),
   its peak (unweighted, dBFS) and each voice alone. Aim: every night within about 1 dB of −16.3, peaks under −1.
   A case's `level` (dB) trims the whole band; its `feature` puts one voice 3 dB up (engine/files.js voiceMix). */
(async()=>{
const prep=C=>{const n=C.panels.length;C.panels.forEach((p,i)=>{p.next=i+1<n?i+1:'END';p.nextR=i+1<n?C.panels[i+1].part.bars[0].r:C.end.r;p.land=p.part.mel.find(m=>m[0]>=8);});
  CASE=C;NP=n;SPB=60/C.bpm;SWING=C.swing||.62;order=C.panels.map((_,i)=>i);};
const render=async(solo,kw)=>{const SR=44100,bars=nightBars(),off=new OfflineAudioContext(2,Math.ceil(SR*(bars.length*4*SPB+5)),SR);
  const Real=window.AudioContext;window.AudioContext=function(){return off};ac=null;initAudio();voiceMix();window.AudioContext=Real;
  if(kw){G.out.disconnect();const hs=off.createBiquadFilter();hs.type='highshelf';hs.frequency.value=1500;hs.gain.value=4;
    const hp=off.createBiquadFilter();hp.type='highpass';hp.frequency.value=60;hp.Q.value=.5;G.out.connect(hs).connect(hp).connect(off.destination);}
  for(const g of [G.rainG,G.crackG]){g.gain.cancelScheduledValues(0);g.gain.setValueAtTime(0,0);}
  if(solo)for(const k of ['drums','bass','piano','horn','city'])if(k!==solo)G[k].disconnect();
  playing='night';L=bars;Q.length=0;let t=.1;for(let n=0;n<bars.length*8;n++){schedStep(n,t);t+=SPB/2;}Q.length=0;playing=null;
  const b=await off.startRendering(),x=b.getChannelData(0),y=b.getChannelData(1),W=Math.floor(SR*.4);let bl=[],pk=0;
  for(let s=0;s+W<=b.length;s+=W){let e=0;for(let i=s;i<s+W;i++){e+=x[i]*x[i]+y[i]*y[i];pk=Math.max(pk,Math.abs(x[i]),Math.abs(y[i]));}bl.push(e/(2*W));}
  const g=bl.filter(v=>v>1e-5);return {L:+(10*Math.log10(g.reduce((s,v)=>s+v,0)/(g.length||1))).toFixed(1),pk:+(20*Math.log10(pk)).toFixed(1)};};
const rows=[];
for(const [id] of FILES_LIST){prep(CASES[id]);const r={file:id,feature:CASE.feature||'',level:CASE.level||0,L:(await render(null,true)).L,peak:(await render(null,false)).pk};
  for(const v of ['drums','bass','piano','horn'])r[v]=(await render(v,true)).L;rows.push(r);console.log(r);}
console.table(rows);})();
