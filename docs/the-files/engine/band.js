/* COLD CASE: THE FILES — engine: the band. From the Phase 0 prototype (proto/band.js), which copied it from the
   COLD CASE site (docs/index.html), same author: brushes, upright bass, electric piano, muted trumpet, the city bed. */
/* =========================================================
   AUDIO — a small lofi noir band in WebAudio
   ========================================================= */
let ac=null,G={};
const mtof=m=>440*Math.pow(2,(m-69)/12);
const rnd=(a,b)=>a+Math.random()*(b-a);
function noiseBuf(sec){const b=ac.createBuffer(1,ac.sampleRate*sec,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}
function initAudio(){
  ac=new (window.AudioContext||window.webkitAudioContext)();
  const sr=ac.sampleRate;G.noise=noiseBuf(2);
  // master: wow/flutter → tape saturation → lofi lowpass → glue
  G.sum=ac.createGain();
  G.wow=ac.createDelay(.1);G.wow.delayTime.value=.014;
  const l1=ac.createOscillator(),g1=ac.createGain();l1.frequency.value=.45;g1.gain.value=.0012;l1.connect(g1).connect(G.wow.delayTime);l1.start();
  const l2=ac.createOscillator(),g2=ac.createGain();l2.frequency.value=6.3;g2.gain.value=.00012;l2.connect(g2).connect(G.wow.delayTime);l2.start();
  G.wowG=g1;
  G.sat=ac.createWaveShaper();const cur=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;cur[i]=Math.tanh(1.6*x)/Math.tanh(1.6);}G.sat.curve=cur;
  G.lp=ac.createBiquadFilter();G.lp.type='lowpass';G.lp.Q.value=.5;
  G.hp=ac.createBiquadFilter();G.hp.type='highpass';G.hp.frequency.value=35;
  G.comp=ac.createDynamicsCompressor();G.comp.threshold.value=-16;G.comp.ratio.value=3;G.comp.attack.value=.01;G.comp.release.value=.2;
  G.out=ac.createGain();G.out.gain.value=.72;
  G.sum.connect(G.wow).connect(G.sat).connect(G.lp).connect(G.hp).connect(G.comp).connect(G.out).connect(ac.destination);
  // room reverb
  const L=Math.floor(sr*2.6),ir=ac.createBuffer(2,L,sr);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<L;i++){lp=lp*.6+(Math.random()*2-1)*.4;d[i]=lp*Math.pow(1-i/L,3.2)*(i<sr*.012?i/(sr*.012):1);}}
  G.rev=ac.createConvolver();G.rev.buffer=ir;G.revG=ac.createGain();G.revG.gain.value=.9;G.rev.connect(G.revG).connect(G.sum);
  // band buses
  const mk=(k,lvl,send,pan=0)=>{const g=ac.createGain();g.gain.value=lvl;const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p).connect(G.sum);
    const s=ac.createGain();s.gain.value=send;g.connect(s).connect(G.rev);G[k]=g;};
  /* the mix (Phase 5, measured offline over all eight nights): the bass was carrying the mix and the trumpet, which
     plays the landing note at every seam, sat 12 dB under it. Bass −3.5 dB, piano +1.5, trumpet +3 from the site's band. */
  G.base={drums:.85,bass:.6,piano:.95,horn:1.05};
  mk('drums',G.base.drums,.12,0);mk('bass',G.base.bass,.05,0);mk('piano',G.base.piano,.28,-.12);mk('horn',G.base.horn,.4,.18);mk('city',1,.35,0);
  // tremolo on the piano bus
  const tr=ac.createOscillator(),tg=ac.createGain();tr.frequency.value=4.4;tg.gain.value=.12;tr.connect(tg).connect(G.piano.gain);tr.start();
  // city bed: rain, vinyl crackle, tape hiss
  const rs=ac.createBufferSource();rs.buffer=G.noise;rs.loop=true;
  const rh=ac.createBiquadFilter();rh.type='highpass';rh.frequency.value=500;const rl=ac.createBiquadFilter();rl.type='lowpass';rl.frequency.value=5200;
  G.rainG=ac.createGain();rs.connect(rh).connect(rl).connect(G.rainG).connect(G.out);rs.start();
  const cb=ac.createBuffer(1,sr*3,sr),cd=cb.getChannelData(0);
  for(let i=0;i<cd.length;i++){if(Math.random()<.00035){const a=rnd(-.9,.9);for(let k=0;k<12&&i+k<cd.length;k++)cd[i+k]+=a*Math.exp(-k/2.2);}}
  const cs=ac.createBufferSource();cs.buffer=cb;cs.loop=true;const chp=ac.createBiquadFilter();chp.type='highpass';chp.frequency.value=900;
  G.crackG=ac.createGain();cs.connect(chp).connect(G.crackG).connect(G.out);cs.start();
  setRain(S.rain);
}
function setRain(v){S.rain=v;if(!ac)return;const t=ac.currentTime;
  G.rainG.gain.setTargetAtTime(.012+.085*v*v,t,.2);G.crackG.gain.setTargetAtTime(.05+.32*v,t,.2);
  G.lp.frequency.setTargetAtTime(11000-8200*v,t,.2);G.wowG.gain.setTargetAtTime(.0004+.0026*v,t,.2);}
function env(g,t,a,peak,dec,sus,end,rel){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setTargetAtTime(sus,t+a,dec);g.gain.setTargetAtTime(0,end,rel);}
function nsrc(t,dur){const s=ac.createBufferSource();s.buffer=G.noise;s.start(t,Math.random()*1.5);s.stop(t+dur);return s;}
function biq(type,f,q=1){const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b;}
const Q=[];
const ev=(t,k,v,m)=>Q.push({t,k,v,m});
/* drums */
function kick(t,v){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(118,t);o.frequency.exponentialRampToValueAtTime(47,t+.09);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.5);o.connect(g).connect(G.drums);o.start(t);o.stop(t+.55);
  const n=nsrc(t,.03),f=biq('lowpass',1800),ng=ac.createGain();ng.gain.setValueAtTime(v*.25,t);ng.gain.exponentialRampToValueAtTime(.001,t+.025);n.connect(f).connect(ng).connect(G.drums);
  ev(t,'kick',v);ev(t,'drums',v);}
function snare(t,v){const n=nsrc(t,.4),f=biq('bandpass',1900+rnd(-150,150),.7),g=ac.createGain();env(g,t,.004,v*.55,.07,0,t+.3,.05);n.connect(f).connect(g).connect(G.drums);
  const o=ac.createOscillator(),og=ac.createGain();o.frequency.setValueAtTime(205,t);o.frequency.exponentialRampToValueAtTime(170,t+.06);
  og.gain.setValueAtTime(v*.18,t);og.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(og).connect(G.drums);o.start(t);o.stop(t+.1);
  ev(t,'snare',v);ev(t,'drums',v);}
function swish(t,dur,v){const n=nsrc(t,dur+.05),f=biq('bandpass',900,1.1),g=ac.createGain();f.frequency.setValueAtTime(800,t);f.frequency.linearRampToValueAtTime(2600,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+dur*.7);g.gain.linearRampToValueAtTime(0,t+dur);n.connect(f).connect(g).connect(G.drums);}
const METAL=[2,3,4.16,5.43,6.79,8.21];
function cym(t,v,dec,base){const g=ac.createGain(),hp=biq('highpass',base>300?6500:7500),bp=biq('bandpass',base>300?8000:10000,.8);
  for(const r of METAL){const o=ac.createOscillator();o.type='square';o.frequency.value=(base||330)*r*rnd(.995,1.005);o.connect(hp);o.start(t);o.stop(t+dec*3);}
  hp.connect(bp).connect(g).connect(G.drums);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.11,t+.002);g.gain.setTargetAtTime(0,t+.002,dec);ev(t,'drums',v*.6);}
/* bass: plucked string */
const KS={};
function ksBuf(m){if(KS[m])return KS[m];const sr=ac.sampleRate,f=mtof(m),N=Math.max(2,Math.round(sr/f)),len=Math.floor(sr*2),b=ac.createBuffer(1,len,sr),d=b.getChannelData(0);
  const r=new Float32Array(N);for(let i=0;i<N;i++)r[i]=Math.random()*2-1;for(let k=0;k<4;k++)for(let i=1;i<N;i++)r[i]=.5*(r[i]+r[i-1]);
  let p=0,mx=0;for(let i=0;i<len;i++){const n=(p+1)%N,y=r[p];r[p]=.99994*.5*(r[p]+r[n]);d[i]=y;mx=Math.max(mx,Math.abs(y));p=n;}
  for(let i=0;i<len;i++)d[i]/=mx||1;return KS[m]=b;}
function bass(t,m,v,dur){const s=ac.createBufferSource();s.buffer=ksBuf(m);const f=biq('lowpass',420+900*v,.7),g=ac.createGain();
  g.gain.setValueAtTime(v*.85,t);g.gain.setTargetAtTime(0,t+dur,.06);s.connect(f).connect(g).connect(G.bass);s.start(t);s.stop(t+dur+.4);
  const o=ac.createOscillator(),og=ac.createGain();o.frequency.value=mtof(m);env(og,t,.012,v*.32,.5,v*.12,t+dur,.06);o.connect(og).connect(G.bass);o.start(t);o.stop(t+dur+.4);
  ev(t,'bass',v,m);}
/* electric piano: 2-op FM + tine */
function rhodes(t,m,v,dur){const f=mtof(m)*rnd(.998,1.002),c=ac.createOscillator(),md=ac.createOscillator(),mg=ac.createGain(),tn=ac.createOscillator(),tg=ac.createGain(),g=ac.createGain(),p=ac.createStereoPanner();
  c.frequency.value=f;md.frequency.value=f;tn.frequency.value=f*14;
  mg.gain.setValueAtTime(f*(.5+1.5*v),t);mg.gain.setTargetAtTime(f*.12,t,.35);tg.gain.setValueAtTime(f*.9*v,t);tg.gain.setTargetAtTime(0,t,.02);
  md.connect(mg).connect(c.frequency);tn.connect(tg).connect(c.frequency);
  env(g,t,.003,v*.13,.7,v*.045,t+dur,.09);p.pan.value=rnd(-.35,.35);c.connect(g).connect(p).connect(G.piano);
  for(const o of [c,md,tn]){o.start(t);o.stop(t+dur+.6);}ev(t,'piano',v,m);}
/* muted trumpet */
function horn(t,m,v,dur){const f=mtof(m),o=ac.createOscillator();o.type='sawtooth';
  o.frequency.setValueAtTime(f*.966,t);o.frequency.exponentialRampToValueAtTime(f,t+.075);
  const vb=ac.createOscillator(),vg=ac.createGain();vb.frequency.value=rnd(5,5.6);vg.gain.setValueAtTime(0,t);
  if(dur>.35)vg.gain.linearRampToValueAtTime(f*.007,t+Math.min(dur,.9));vb.connect(vg).connect(o.frequency);
  const lp=biq('lowpass',500,1.2);lp.frequency.setValueAtTime(450,t);lp.frequency.exponentialRampToValueAtTime(2000+1600*v,t+.06);lp.frequency.setTargetAtTime(1500,t+.08,.25);
  const bp=biq('bandpass',1550,2.6),bg=ac.createGain();bg.gain.value=1.5;const dry=ac.createGain();dry.gain.value=.22;
  const g=ac.createGain();env(g,t,.045,v*.2,.35,v*.14,t+dur*.96,.05);
  o.connect(lp);lp.connect(bp).connect(bg).connect(g);lp.connect(dry).connect(g);g.connect(G.horn);
  const n=nsrc(t,dur+.2),nf=biq('bandpass',1800,1),ng=ac.createGain();env(ng,t,.03,v*.025,.1,v*.008,t+dur,.05);n.connect(nf).connect(ng).connect(G.horn);
  o.start(t);vb.start(t);o.stop(t+dur+.3);vb.stop(t+dur+.3);ev(t,'horn',v,m);}
/* city */
function siren(t){const o=ac.createOscillator();o.type='triangle';const dr=rnd(.97,1.03);
  for(let i=0;i<12;i++){const tt=t+i*.6;o.frequency.setValueAtTime((i%2?560:730)*dr*(1-i*.004),tt);}
  const f=biq('lowpass',1300,.7),g=ac.createGain(),p=ac.createStereoPanner();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.03,t+1.8);g.gain.linearRampToValueAtTime(0,t+7.2);
  p.pan.setValueAtTime(-.7,t);p.pan.linearRampToValueAtTime(.7,t+7.2);o.connect(f).connect(g).connect(p).connect(G.city);o.start(t);o.stop(t+7.3);ev(t,'siren',1);}
function thunder(t){const n=nsrc(t,4),f=biq('lowpass',170,.8),g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.7,t+.25);g.gain.setTargetAtTime(0,t+.3,1.1);n.connect(f).connect(g).connect(G.city);}
function bell(t,m,v){const f=mtof(m),c=ac.createOscillator(),md=ac.createOscillator(),mg=ac.createGain(),g=ac.createGain();c.frequency.value=f;md.frequency.value=f*1.4;
  mg.gain.setValueAtTime(f*2.2,t);mg.gain.setTargetAtTime(f*.3,t,.8);md.connect(mg).connect(c.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.08,t+.004);g.gain.setTargetAtTime(0,t+.004,1.4);
  c.connect(g).connect(G.city);c.start(t);md.start(t);c.stop(t+6);md.stop(t+6);ev(t,'bell',v);}
