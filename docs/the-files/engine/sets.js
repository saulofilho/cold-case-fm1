/* COLD CASE: THE FILES — engine: the sets. A panel is drawn from data:

     scene:{set:'office', weather:{rain:.4, fog:0}, props:[{k:'ledger',x:66,y:81}, 'ember'], red:'ledger', ink:'piano'}
     time:'9:50 PM'   (the panel's own time: it sets the lit windows, the dawn, and the hands of any clock prop)

   set      one of SETS below (the places; the drawing of each comes from the COLD CASE site's scenes)
   weather  rain 0–1 (the drops, and the rain and crackle in the band's bed while the panel plays), fog 0–1
   props    small objects placed at x,y (PROPS), or a set's own parts by name (the office's ember, the alley
            walker's umbrella or scarf, the car's siren in the mirror, the club's sign, the station's folder,
            the cemetery's rose)
   red      the one prop or part that is the evidence: it turns red while the panel's ink voice plays
   ink      the band voice that lights the red: drums, bass, piano or horn

   1 bit + red. Nothing moves except with the music: every motion reads the music clock or the band's events. */
"use strict";
let PS={props:[],weather:{}},PT='';   /* the panel being drawn, and its time */
const pname=p=>typeof p==='string'?p:p.k;
const has=k=>PS.red===k||PS.props.some(p=>pname(p)===k);
const col=k=>PS.red===k&&red()?2:1;
/* hours since 6 PM: '9:50 PM' → 3.8, '6:00 AM' → 12 */
function hours(t){const m=/(\d+):(\d+)\s*(AM|PM)/i.exec(t||'');if(!m)return 6;let h=(+m[1]%12)+(+m[2])/60;if(/PM/i.test(m[3]))h+=12;else h+=24;return h-18;}
const night=()=>Math.min(1,Math.max(0,(hours(PT)-2)/8));          /* 8 PM → 0, 4 AM → 1 */
const dawn=()=>Math.min(1,Math.max(0,(hours(PT)-10.5)/1.5));       /* 4:30 AM → 0, 6 AM → 1 */
function fog(l){if(l<=0)return;const t=musClock;
  for(let y=60;y<H;y++)for(let x=0;x<W;x++){const n=.5+.5*Math.sin(x*.09+t*.6+y*.35)*Math.sin(x*.03-t*.3);dp(x,y,l*.3*n*Math.min(1,(y-60)/30));}}

const lit=[];for(let i=0;i<14;i++)lit.push([12+((i*37)%30),20+((i*53)%40)]);
const smoke=[];
function setOffice(){
  cls(0);
  const on=Math.round(lit.length*(1-.75*night()));
  for(let y=17;y<66;y++)for(let x=11;x<45;x++)dp(x,y,.35*dawn()*(1-(y-17)/60));
  // outside the window: far buildings, rain
  lit.forEach(([x,y],i)=>{if(i<on&&(x+y+E.chordIdx)%3)rect(x,y,2,2,1);});
  rain((x,y)=>x>10&&x<46&&y>16&&y<66,1.1);
  // blinds: slats open a little more on each chord
  const gap=E.chord>.4?3:4;
  for(let y=17;y<66;y+=gap+1)line(10,y,45,y,1);
  box(9,15,38,52,1);line(28,15,28,66,1,.5);
  // light through the blinds on the wall, plus headlights sweeping after a chord
  const sweep=50+(1-E.chord)*80;
  for(let y=8;y<118;y++)for(let x=48;x<120;x++){
    const top=16+(x-47)*.36,bot=66+(x-47)*.62;if(y<top||y>bot)continue;
    const u=y-(x-47)*.49;if(((u+200)%(gap+1))>=gap-1)continue;
    let l=.62-(x-48)/150;if(Math.abs(x-sweep)<7)l+=.35*E.chord;
    if(y>96)l*=.55;dp(x,y,l);}
  // desk
  rect(40,88,80,32,0);line(40,88,119,88,1);line(40,89,119,89,1,.4);line(44,90,44,119,1,.3);line(114,90,114,119,1,.3);
  // the detective
  mclr();mrect(72,52,26,2);mpoly([[77,53],[78,45],[90,45],[91,53]]);mdisc(84,59,6);mrect(81,63,6,6);mpoly([[68,68],[100,68],[106,88],[62,88]]);
  sil([[-1,0],[0,-1],[-1,-1]]);
  line(78,50,90,50,1,.5);
  if(E.horn>.3)px(80,58,1);
  // desk lamp
  line(108,88,104,77,1);poly([[97,75],[111,75],[107,70],[101,70]],0);line(97,75,111,75,1);line(101,70,107,70,1);
  for(let y=76;y<88;y++)for(let x=92;x<116;x++)if(Math.abs(x-104)<(y-74)*.9)dp(x,y,.18+.5*E.bass);
  // phone + papers
  rect(50,84,9,4,0);box(50,84,9,4,1);line(49,83,60,83,1);if(!has("no-papers"))rect(64,86,10,2,1);
  // cigarette: the red ember follows the ink track
  line(89,63,93,62,1);const ember=col("ember")===2;px(94,62,ember?2:1);if(ember){px(95,62,2);px(94,61,2);}
  if(frameN%5===0)smoke.push({x:94,y:60,life:1,ph:Math.random()*6});
  for(let i=smoke.length-1;i>=0;i--){const s=smoke[i];s.y-=.28;s.x+=Math.sin(s.ph+s.y*.15)*.35;s.life-=.008;
    if(s.life<=0){smoke.splice(i,1);continue;}dp(s.x,s.y,s.life*.9);dp(s.x+1,s.y,s.life*.5);}
}
const ripples=[];
function setAlley(){
  cls(0);
  let I=.95;if(E.snare>.5&&Math.random()<.35)I=.35;
  const LX=34,LY=22;
  // brick wall, only visible near the lamp
  for(let y=0;y<100;y++)for(let x=72;x<120;x++){const d=Math.hypot(x-LX,y-LY),l=I*(1.15-d/80);
    const mort=y%6===0||((x+(Math.floor(y/6)%2)*5)%10===0);if(mort)dp(x,y,l);}
  line(72,0,72,99,1,I*.8);
  // left building + fire escape
  for(let y=10;y<96;y+=22){line(0,y,14,y,1,.4);line(14,y,2,y+22,1,.25);}
  line(15,0,15,99,1,.35);
  // a doorway far back
  for(let y=64;y<98;y++)for(let x=52;x<62;x++)dp(x,y,.12);box(51,63,12,35,1);
  // lamp + cone
  line(30,22,30,100,1);line(30,20,37,20,1);poly([[33,20],[39,20],[38,24],[34,24]],1);
  const cone=(x,y)=>y>24&&y<100&&Math.abs(x-LX)<(y-24)*.32+2;
  for(let y=25;y<100;y++)for(let x=0;x<72;x++)if(cone(x,y))dp(x,y,I*.28*(1-(y-24)/100));
  // ground, wet, reflection
  line(0,100,119,100,1,.5);
  for(let y=102;y<120;y+=2)if((y+frameN)%4<3)line(LX-1+Math.sin(y+frameN*.2),y,LX+1,y,1,I*.8);
  for(let x=0;x<120;x++)if((x*7)%11===0)px(x,101+(x%5),1);
  if(E.kick>.85&&ripples.length<6)ripples.push({x:10+Math.random()*100,y:104+Math.random()*12,r:1});
  for(let i=ripples.length-1;i>=0;i--){const r=ripples[i];r.r+=.35;arc(r.x,r.y,r.r,r.r*.3,0,Math.PI*2,1,Math.max(0,1-r.r/12));if(r.r>12)ripples.splice(i,1);}
  // the walker: steps on each beat, walks into the light and out again
  const fx=-12+((beatPos*1.25)%146),fy=0,step=Math.floor(beatPos*2)%2;
  const under=(x,y)=>Math.abs(x-fx)<11&&y>48&&y<100;
  rain((x,y)=>has("umbrella")&&under(x,y)?0:(cone(x,y)?1:.33),1,100);
  mclr();mdisc(fx,57,4);mrect(fx-6,53,12,1);mpoly([[fx-4,51],[fx-3,48],[fx+3,48],[fx+4,51]]);
  mpoly([[fx-6,62],[fx+6,62],[fx+8,90],[fx-8,90]]);
  if(step){mpoly([[fx-4,90],[fx-1,90],[fx-5,100],[fx-8,100]]);mpoly([[fx+1,90],[fx+4,90],[fx+6,100],[fx+3,100]]);}
  else{mrect(fx-3,90,3,10);mrect(fx+1,90,3,10);}
  const side=fx>LX?[[-1,0],[0,-1],[-1,-1]]:[[1,0],[0,-1],[1,-1]];sil(side,Math.abs(fx-LX)<40?1:.6);
  // umbrella: red when the ink track plays
  if(has("umbrella")){const uc=col("umbrella");line(fx+5,62,fx+5,44,1);
    if(uc===2){for(let y=0;y<=9;y++)for(let x=-12;x<=12;x++)if(x*x/144+y*y/81<=1)px(fx+5+x,44-y,2);}
    arc(fx+5,44,12,9,Math.PI,Math.PI*2,uc);line(fx-7,44,fx+17,44,uc);}
  if(has("scarf")){const sc=col("scarf");rect(fx-4,61,9,2,sc);line(fx+3,63,fx+5,70,sc);line(fx+4,63,fx+6,69,sc);}
}
const glass=[];let wPrev=[10,10];
function setCar(){
  cls(0);
  const inWs=(x,y)=>y>14&&y<92&&x>6+(92-y)*.16&&x<114-(92-y)*.16;
  // outside: dark, a lamp glow, the car ahead
  for(let y=15;y<92;y++)for(let x=0;x<120;x++)if(inWs(x,y)){const d=Math.hypot(x-84,y-36);dp(x,y,.5-d/36);}
  line(84,36,84,80,1,.5);line(80,34,88,34,1);
  // the car ahead: dark shape, two tail lights, wet road
  mclr();mpoly([[40,74],[46,64],[74,64],[80,74],[80,80],[40,80]]);sil([[0,-1],[1,-1]],.8);
  rect(43,75,3,2,1);rect(74,75,3,2,1);line(44,82,44,90,1,.4);line(75,82,75,90,1,.4);line(10,84,110,84,1,.15);
  rain((x,y)=>inWs(x,y)?(Math.hypot(x-84,y-36)<30?1:.3):0,1.3);
  // drops stick to the glass, the wipers clear them, one sweep every two beats
  if(glass.length<160&&Math.random()<S.rain*1.6)glass.push([10+Math.random()*100,16+Math.random()*74]);
  const ph=(beatPos%2)/2,a=(10+112*Math.sin(Math.PI*ph))*Math.PI/180;
  const piv=[[30,92],[74,92]];
  for(let k=0;k<2;k++){const [ox,oy]=piv[k],a0=Math.min(wPrev[k],a),a1=Math.max(wPrev[k],a)+.02;
    for(let i=glass.length-1;i>=0;i--){const [gx,gy]=glass[i],ga=Math.atan2(oy-gy,gx-ox),gd=Math.hypot(gx-ox,gy-oy);
      if(gd<46&&ga>=a0&&ga<=a1)glass.splice(i,1);}wPrev[k]=a;}
  for(const [gx,gy] of glass)if(inWs(gx,gy)){px(gx,gy,1);px(gx,gy+1,0);}
  for(const [ox,oy] of piv){const ex=ox+Math.cos(a)*46,ey=oy-Math.sin(a)*46;
    for(let k=-1;k<=1;k++)line(ox+k,oy,ex+k,ey,0);line(ox-2,oy,ex-2,ey,1);line(ox+2,oy,ex+2,ey,1,.5);}
  // interior: roof, pillars, dash, wheel, hands
  poly([[0,0],[120,0],[120,14],[100,15],[60,17],[20,15],[0,14]],0);line(20,15,60,17,1,.4);line(60,17,100,15,1,.4);
  poly([[0,0],[18,14],[6,92],[0,92]],0);poly([[120,0],[102,14],[114,92],[120,92]],0);
  line(18,14,6,92,1,.5);line(102,14,114,92,1,.5);
  poly([[0,92],[120,92],[120,120],[0,120]],0);line(0,92,119,92,1);line(0,93,119,93,1,.3);
  arc(96,104,5,5,0,Math.PI*2,1,.6);line(96,104,98,101,1);
  arc(42,132,36,30,Math.PI*1.12,Math.PI*1.88,1);arc(42,132,33,27,Math.PI*1.15,Math.PI*1.85,1,.4);
  mclr();mell(15,106,5,4);mell(68,106,5,4);sil([[0,-1],[1,-1]]);
  // rear-view mirror: police lights when the ink track plays
  rect(50,17,22,7,0);box(50,17,22,7,1);line(60,14,60,17,1);
  if(has("siren")&&col("siren")===2){const f=(frameN>>3)%2;rect(52,19,9,3,f?2:1);rect(61,19,9,3,f?1:2);}
  else{px(55,20,1);px(64,20,1);}
}
function setClub(){
  cls(0);
  for(let x=2;x<120;x+=6)line(x,0,x+Math.sin(x)*2,96,1,.07);
  // spotlight with drifting smoke
  const t=musClock;
  for(let y=0;y<97;y++)for(let x=0;x<120;x++){const c=96+(70-96)*y/96,hw=3+y*.24;if(Math.abs(x-c)<hw){
    const n=Math.sin(x*.21+t*.7)*Math.sin(y*.17-t*.5)*.5+.5;dp(x,y,.16+.22*n+.12*E.horn);}}
  line(0,96,119,96,1);for(let x=50;x<92;x++)dp(x,97,.7);for(let x=46;x<96;x++)dp(x,98,.35);
  // piano + pianist; pressed keys invert
  mclr();mpoly([[4,80],[40,76],[44,88],[4,90]]);mdisc(24,67,4);mpoly([[18,72],[30,72],[32,80],[16,80]]);sil([[1,0],[0,-1]],.6);
  line(8,79,30,58,1,.7);
  for(let x=6;x<42;x++){px(x,87,1);if(x%3===0)px(x,86,0);}
  for(const m of E.keys){const kx=6+((m-44)*1.3|0);if(kx>5&&kx<42)px(kx,87,0);}
  // drummer's cymbal
  const cy=62+(E.drums>.4?1:0);arc(46,cy,7,1.4,0,Math.PI*2,1,.8);line(46,cy,46,95,1,.3);
  // sax player under the spotlight
  const lean=E.horn>.4?-1:0,bend=(E.hornM-66)*.35;
  mclr();mdisc(70+lean,44,5);mpoly([[61,52],[79,52],[78,78],[62,78]]);mpoly([[63,78],[69,78],[68,96],[63,96]]);mpoly([[71,78],[77,78],[78,96],[72,96]]);
  sil([[1,0],[0,-1],[1,-1]]);
  line(73+lean,49,77,64+bend*.3,1);line(77,64+bend*.3,76,73,1);arc(73,73,3,2,0,Math.PI,1);px(70,72,1);px(71,71,1);
  // upright bass, string shakes with the bass
  mclr();mell(104,84,7,11);mrect(103,52,2,22);sil([[-1,0],[0,-1]],.7);
  const w=Math.sin(frameN*1.7)*E.bass*1.6;line(104,54,104+w,90,1,.8);
  mclr();mdisc(112,62,4);mpoly([[107,67],[118,67],[119,96],[108,96]]);sil([[-1,0]],.5);
  // tables in front, candles, heads
  for(const [tx,ty] of [[18,110],[88,112]]){mclr();mell(tx,ty,12,3);mrect(tx-1,ty,2,8);mdisc(tx-14,ty-6,4);mdisc(tx+14,ty-7,4);sil([[0,-1]],.8);
    px(tx,ty-3,1);if(Math.random()<.8)px(tx,ty-4,1);}
  // the sign: red when the ink track plays
  const sg=col('sign');rect(6,16,15,9,0);box(6,16,15,9,sg);txt(PS.sign||'BAR',8,18,sg);line(9,12,9,16,1,.5);line(18,12,18,16,1,.5);
}
function setInterrogation(){
  cls(0);
  const ph=beatPos*Math.PI,lx=60+Math.sin(ph)*16,ly=58+Math.cos(ph*2)*2,R=44;
  const lI=(x,y)=>Math.max(0,1-Math.hypot(x-lx,y-ly)/R);
  const co=Math.cos(.21),si=Math.sin(.21);
  // tilted tile floor, seen from above
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(x-60)*co-(y-60)*si,v=(x-60)*si+(y-60)*co;
    if(((u+700)%13)<1||((v+700)%13)<1){const l=lI(x,y);dp(x,y,l>0?Math.min(1,l*1.6):.05);}}
  for(const [a,b,c,d] of [[0,0,20,18],[119,0,98,16],[0,119,22,100],[119,119,100,102]])line(a,b,c,d,1,.6);
  // table (rotated), lit by the lamp
  const T=[[-24,-14],[24,-14],[24,14],[-24,14]].map(([u,v])=>[60+u*co+v*si,62-u*si+v*co]);
  poly(T,0);
  mclr();mpoly(T);for(let i=0;i<W*H;i++)if(M[i]){const x=i%W,y=i/W|0;if(bay(x,y)<lI(x,y)*14)B[i]=1;}
  for(let k=0;k<4;k++){const [a,b]=T[k],[c,d]=T[(k+1)%4];line(a,b,c,d,1);}
  // the case folder: red when the ink track plays
  const F_=[[-8,-5],[6,-5],[6,5],[-8,5]].map(([u,v])=>[52+u*co+v*si,64-u*si+v*co]);
  if(col('folder')===2)poly(F_,2);else{poly(F_,0);for(let k=0;k<4;k++){const [a,b]=F_[k],[c,d]=F_[(k+1)%4];line(a,b,c,d,1);}}
  // cup + ashtray
  arc(76,56,3,3,0,Math.PI*2,1);arc(74,70,4,3,0,Math.PI*2,1,.7);
  // the detective (hat from above) and the suspect
  mclr();mdisc(62,34,7);sil([[0,1],[1,1],[-1,1],[Math.sign(lx-62),0]],1);arc(62,34,4,4,0,Math.PI*2,1,.4);
  mclr();mell(60,96,12,5);mdisc(60,90,5);sil([[0,-1],[1,-1],[-1,-1],[Math.sign(lx-60),0]],1);
  for(let i=0;i<10;i++)dp(56+i,88+(i%3),.5);
  mclr();mdisc(52,82,2);mdisc(68,82,2);sil([[0,-1]],1);
  // the lamp itself
  disc(lx,ly,3,0);arc(lx,ly,3,3,0,Math.PI*2,1);px(lx,ly,1);if(E.drums>.5)disc(lx,ly,1,1);
}
const clouds=[[14,18,1],[70,12,1.3],[100,26,.8]];
const graves=[[12,100,0],[30,94,1],[48,104,0],[78,98,1],[96,106,0],[110,94,1],[64,110,1]];
function setCemetery(){
  cls(0);
  for(let y=0;y<60;y++)for(let x=0;x<W;x++)dp(x,y,.45*dawn()*(y/60));
  const t=musClock;
  for(const [cx0,cy0,s] of clouds){const x=((cx0+t*1.5*s)%150)-15;
    for(let k=0;k<4;k++)arc(x+k*6*s,cy0-(k%2)*3,5*s,4*s,Math.PI,Math.PI*2,1,.8);line(x-5*s,cy0,x+23*s,cy0,1,.8);}
  // pines
  for(const tx of [10,108]){for(let k=0;k<5;k++){const y=46+k*7;line(tx-3-k*2,y+6,tx,y,1);line(tx,y,tx+3+k*2,y+6,1);}line(tx,80,tx,84,1);}
  line(0,80,119,80,1,.6);
  // chapel
  rect(44,56,32,24,0);box(44,56,32,24,1);
  poly([[40,57],[60,42],[80,57]],0);line(40,57,60,42,1);line(60,42,80,57,1);
  for(let k=1;k<6;k++)line(44+k*2,57-k*2.4,76-k*2,57-k*2.4,1,.45);
  const bs=Math.sin(frameN*.25)*E.bell*2;line(60,34,60,42,1);line(57,37,63,37,1);
  rect(57,44,6,6,0);box(57,44,6,6,1);px(60+bs,47,1);px(60+bs,48,1);
  arc(60,70,5,6,Math.PI,Math.PI*2,1);line(55,70,55,79,1);line(65,70,65,79,1);for(let x=57;x<65;x+=2)line(x,66,x,79,1,.7);
  for(const wx of [48,70]){rect(wx,62,3,6,0);box(wx,62,3,6,1);dp(wx+1,64,.5+E.piano*.5);}
  // fence
  for(let x=2;x<40;x+=3){line(x,72,x,80,1,.8);px(x,71,1);}for(let x=81;x<118;x+=3){line(x,72,x,80,1,.8);px(x,71,1);}
  line(2,74,39,74,1,.8);line(81,74,117,74,1,.8);
  // fog band
  for(let y=74;y<94;y++)for(let x=0;x<120;x++){const n=.5+.5*Math.sin(x*.09+t*.6+y*.35)*Math.sin(x*.03-t*.3);dp(x,y,.22*n*(1-Math.abs(y-84)/10));}
  // graves
  for(const [gx,gy,k] of graves){if(k){line(gx,gy-8,gx,gy,1);line(gx-3,gy-5,gx+3,gy-5,1);}else{rect(gx-4,gy-8,9,9,0);arc(gx,gy-5,4,3,Math.PI,Math.PI*2,1);line(gx-4,gy-5,gx-4,gy,1);line(gx+4,gy-5,gx+4,gy,1);}line(gx-6,gy+1,gx+6,gy+1,1,.4);}
  // mourner with umbrella; head bows on each chord
  const fx=24,b=E.chord>.5?1:0;
  mclr();mdisc(fx,94+b,3);mpoly([[fx-5,98],[fx+5,98],[fx+6,114],[fx-6,114]]);sil([[1,0],[0,-1]],.7);
  line(fx+4,98,fx+4,84,1);arc(fx+4,84,9,6,Math.PI,Math.PI*2,1);line(fx-5,84,fx+13,84,1);
  // the rose
  if(has('rose')){const rc=col('rose');line(48,104,49,98,1,.8);rect(48,96,2,2,rc);px(47,97,rc);}
  rain((x,y)=>Math.abs(x-fx-4)<10&&y>78&&y<116?0:.8,.7,116);
}
/* ---------- props: small objects, 1 bit, c = 1 paper or 2 red (the evidence, lit) ---------- */
const PROPS={
  ledger(x,y,c){rect(x,y,10,6,c===2?2:0);box(x,y,10,6,c);line(x+2,y,x+2,y+5,c===2?0:1);if(c!==2)for(let i=4;i<9;i+=2)px(i+x,y+2,1);},
  ticket(x,y,c){rect(x,y,6,4,c);px(x+5,y+1,0);px(x+5,y+2,0);px(x+1,y+1,0);px(x+3,y+1,0);px(x+2,y+2,0);},
  glove(x,y,c){rect(x,y+2,5,3,c);for(let i=0;i<4;i++)line(x+i+(i>2?1:0),y+(i===0?1:0),x+i,y+2,c);px(x+5,y+3,c);px(x+5,y+2,c);},
  hat(x,y,c){rect(x+2,y,7,3,c===2?2:0);box(x+2,y,7,3,c);line(x,y+3,x+10,y+3,c);},
  glass(x,y,c){line(x,y,x+1,y+5,c);line(x+5,y,x+4,y+5,c);line(x+1,y+5,x+4,y+5,c);if(c===2)rect(x+2,y+2,2,3,2);},
  card(x,y,c){rect(x,y,4,6,c);px(x+1,y+2,0);px(x+2,y+2,0);px(x+1,y+3,0);px(x+2,y+3,0);px(x+3,y+5,0);},   /* the queen of hearts, a corner torn */
  matchbook(x,y,c){rect(x,y,5,3,c);line(x,y+1,x+4,y+1,0);},
  meter(x,y,c){rect(x,y,9,6,0);box(x,y,9,6,1);rect(x+2,y+2,5,2,c===2?2:0);if(c!==2){px(x+2,y+2,1);px(x+4,y+2,1);px(x+6,y+2,1);}line(x+8,y,x+11,y-4,c);rect(x+10,y-6,3,2,c);},
  clock(x,y){const r=5,h=hours(PT)+18,a=(h%12)/12*Math.PI*2-Math.PI/2,m=(h%1)*Math.PI*2-Math.PI/2;
    rect(x-r,y-r,2*r+1,2*r+1,0);arc(x,y,r,r,0,Math.PI*2,1);line(x,y,x+Math.cos(a)*2.6,y+Math.sin(a)*2.6,1);line(x,y,x+Math.cos(m)*4,y+Math.sin(m)*4,1);},
};

/* the sets: one drawing each, the places of the city */
const SETS={office:setOffice,alley:setAlley,car:setCar,club:setClub,station:setInterrogation,cemetery:setCemetery};

/* draw one panel's scene into B (120×120, inks 0/1/2) */
function drawPanel(P){PS=Object.assign({props:[],weather:{}},P.scene);PT=P.time;
  S.ink=PS.ink||'piano';S.rain=PS.weather.rain==null?.6:PS.weather.rain;
  SETS[PS.set]();
  for(const p of PS.props){if(typeof p==='string'||!PROPS[p.k])continue;PROPS[p.k](p.x,p.y,col(p.k));}
  fog(PS.weather.fog||0);
  /* the thread: one panel in a night may hide the queen of hearts in a corner, paper most of the time and red on
     one beat of the bar while the band plays (thread:{x,y,beat,note}) */
  THREAD_BOX=null;
  if(P.thread){const T=P.thread,lit=threadLive&&Math.floor(beatPos)%4===(T.beat||0);PROPS.card(T.x,T.y,lit?2:1);THREAD_BOX={x:T.x,y:T.y,w:4,h:6,lit};}}
let threadLive=false,THREAD_BOX=null;   /* set by the game: true while the band plays the panel */
