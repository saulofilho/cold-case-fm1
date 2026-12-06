/* COLD CASE: THE FILES — engine: six more places of the city (Phase 4), drawn in code like the first six.
   diner, platform, pier, corridor, rooftop, records. Same rules: 1 bit + red, rain at 72°, nothing moves except with
   the music (beatPos, musClock and the band's events in E). Each set's own parts, by name in a panel's props:

     diner     neon (the EAT sign), cup (the coffee at the counter)
     platform  signal (the lamp at the end of the track), case (the suitcase)
     pier      buoy (the light out on the water), rope
     corridor  tag (a room key's tag on the door), tray (room service on the floor)
     rooftop   neon (the sign on the next roof), coat (left on the ledge)
     records   tab (a file box's tab on the shelf), lamp-off (no desk lamp)  */
"use strict";
/* ---------- the diner: a counter, stools, the window and the rain, the night cook ---------- */
function setDiner(){
  cls(0);
  // the window: the street, rain, a neon sign seen through the glass
  box(6,10,108,52,1);line(60,10,60,61,1,.5);
  for(let y=11;y<61;y++)for(let x=7;x<113;x++)if(x!==60)dp(x,y,.06+.08*E.chord);
  rain((x,y)=>x>6&&x<114&&y>10&&y<62?1:0,1.2,62);
  const nc=col('neon');if(has('neon')){box(14,16,26,11,nc);txt('EAT',18,19,nc);for(let x=14;x<40;x++)dp(x,28+((x*3)%2),.3);}
  // hanging lamps, they sway with the beat
  const sw=Math.sin(beatPos*Math.PI)*2;
  for(const lx of [30,90]){line(lx,0,lx+sw,8,1,.6);poly([[lx+sw-5,13],[lx+sw+5,13],[lx+sw+3,8],[lx+sw-3,8]],1);
    for(let y=14;y<70;y++)for(let x=lx-20;x<lx+20;x++)if(Math.abs(x-lx-sw)<(y-13)*.4)dp(x,y,.12+.12*E.piano);}
  // the cook behind the counter, pours on the piano
  mclr();mdisc(84,52,5);mrect(78,57,13,20);mpoly([[80,48],[88,48],[87,44],[81,44]]);sil([[0,-1],[-1,0]],1);
  const pour=E.piano>.3?1:0;line(90,62,96,58-pour*2,1);rect(95,55-pour*2,4,4,0);box(95,55-pour*2,4,4,1);
  if(pour)line(97,60,97,66,1,.6);
  // the counter, the coffee cup, steam on the music clock
  rect(0,72,120,48,0);line(0,72,119,72,1);line(0,73,119,73,1,.4);line(0,86,119,86,1,.3);
  if(has('cup')){const cc=col('cup');rect(92,68,5,4,cc===2?2:0);box(92,68,5,4,cc);px(97,69,cc);
    for(let i=0;i<6;i++){const y=66-i*2,x=94+Math.sin(musClock*2+i)*1.2;dp(x,y,.6-i*.09);}}
  // stools
  for(const sx of [14,38,62]){line(sx,86,sx,112,1,.7);arc(sx,86,6,2,0,Math.PI*2,1);line(sx-5,112,sx+5,112,1,.5);}
  // a customer at the end of the counter, back to us, hat on
  mclr();mrect(98,80,16,22);mdisc(106,76,5);mrect(99,71,15,2);mrect(102,66,9,5);sil([[0,-1],[1,0],[-1,0]],.8);
}
/* ---------- the platform: tracks into the dark, the lamps, someone waiting ---------- */
function setPlatform(){
  cls(0);
  const vx=74,vy=46;   // vanishing point
  // the canopy and its lamps
  poly([[0,0],[120,0],[120,8],[vx,vy-4],[0,14]],0);line(0,14,vx,vy-4,1,.5);line(120,8,vx,vy-4,1,.4);
  for(let k=0;k<4;k++){const t=k/4,lx=10+(vx-10)*t*.9,ly=14+(vy-4-14)*t*.9;line(lx,ly,lx,ly+3,1,.6);disc(lx,ly+4,Math.max(1,2-k*.4),1);
    for(let y=ly+5;y<120;y++)for(let x=lx-18*(1-t);x<lx+18*(1-t);x++)if(Math.abs(x-lx)<(y-ly)*.35*(1-t*.6))dp(x,y,(.18-.03*k)*(1+E.chord*.5));}
  // the platform edge and the tracks
  line(0,96,vx,vy,1);line(0,97,vx,vy,1,.5);
  for(const off of [26,56]){line(off+40,120,vx,vy,1,.6);line(off+60,120,vx,vy,1,.6);}
  for(let k=0;k<10;k++){const t=Math.pow(k/10,1.6),y=120-(120-vy)*t,x0=66+(vx-66)*t,x1=120-(120-vx)*t;line(x0,y,x1,y,1,.35);}
  // the train far off: a headlight that swells with the bass
  const hl=1+E.bass*2;disc(vx,vy-1,Math.round(hl),1);for(let y=vy-8;y<vy+8;y++)for(let x=vx-14;x<vx+14;x++)dp(x,y,.25*E.bass*(1-Math.hypot(x-vx,y-vy)/14));
  // the signal at the end of the track
  if(has('signal')){const sc=col('signal');line(vx+10,vy+10,vx+10,vy-14,1,.6);disc(vx+10,vy-15,2,sc===2?2:0);arc(vx+10,vy-15,2,2,0,Math.PI*2,1);}
  rain((x,y)=>x>vx-14&&y>10?1:0,.9);   // rain over the tracks, none under the canopy
  // someone waiting under the second lamp, a suitcase by the feet; the coat stirs on the kick
  const fx=30,st=E.kick>.6?1:0;
  mclr();mdisc(fx,58,4);mrect(fx-6,54,12,1);mpoly([[fx-3,54],[fx-3,50],[fx+3,50],[fx+3,54]]);mpoly([[fx-6,63],[fx+6,63],[fx+8+st,92],[fx-7,92]]);
  mrect(fx-4,92,3,8);mrect(fx+1,92,3,8);sil([[1,0],[0,-1],[1,-1]],1);
  if(has('case')){const cc=col('case');rect(fx+10,90,11,9,cc===2?2:0);box(fx+10,90,11,9,cc);line(fx+14,88,fx+17,88,cc);}
}
/* ---------- the pier: boards into the fog, a lamp, a boat that rides the bass ---------- */
function setPier(){
  cls(0);
  // the water: lines that drift on the music clock; the lamp's reflection breaks on the kick
  for(let y=60;y<120;y+=3)for(let x=0;x<120;x++)if((x+Math.floor(musClock*6)+y*7)%9<2)dp(x,y,.3*(y-60)/60+.1);
  for(let y=62;y<118;y+=2){const w=2+(y-60)*.1+E.kick*3,x=88+Math.sin(y*.5+musClock*2)*2;line(x-w,y,x+w,y,1,.55);}
  // far shore
  line(0,58,119,58,1,.5);for(let x=0;x<120;x+=7)if((x*13)%5<3)rect(x,54-(x%3),2,2,1);
  // a boat, bobbing with the bass
  const by=72+E.bass*2;mclr();mpoly([[18,by],[48,by],[44,by+6],[22,by+6]]);mrect(30,by-8,8,8);sil([[0,-1],[1,0]],.8);line(34,by-8,34,by-20,1,.6);
  // the buoy light out in the dark
  if(has('buoy')){const bc=col('buoy');line(62,66,62,69,1,.5);if(bc===2||E.kick>.3)disc(62,64,bc===2?2:1,bc);else px(62,64,1);}   // it blinks on the kick
  // the pier: boards in perspective, posts, a lamp
  poly([[70,60],[84,60],[120,120],[40,120]],0);
  for(let k=0;k<12;k++){const t=k/12,y=60+60*t*t,x0=70-(30*t*t),x1=84+(36*t*t);line(x0,y,x1,y,1,.5);}
  line(70,60,40,120,1);line(84,60,120,120,1);
  for(const t of [.3,.6,.9]){const y=60+60*t*t;line(70-30*t*t,y,70-30*t*t,y+8,1,.7);line(84+36*t*t,y,84+36*t*t,y+8,1,.7);}
  line(88,30,88,90,1);line(88,30,94,30,1);disc(94,32,2,1);
  for(let y=34;y<100;y++)for(let x=70;x<118;x++)if(Math.abs(x-92)<(y-32)*.3)dp(x,y,.16+.14*E.piano);
  if(has('rope')){const rc=col('rope');arc(64,104,5,3,0,Math.PI*2,rc);arc(64,104,3,2,0,Math.PI*2,rc);line(69,104,76,98,rc);}
  rain(null,.9,118);
}
/* ---------- the corridor: a hotel hall, doors, the lamps, one door open on the chord ---------- */
function setCorridor(){
  cls(0);
  const vx=60,vy=52;
  // walls and ceiling lines into the far end
  line(0,0,vx-10,vy-12,1,.5);line(119,0,vx+10,vy-12,1,.5);line(0,119,vx-10,vy+14,1,.5);line(119,119,vx+10,vy+14,1,.5);
  box(vx-10,vy-12,21,27,1);mclr();mrect(vx-4,vy-6,9,21);sil([],1);rect(vx-3,vy-5,7,19,0);
  // the carpet: a diamond pattern that thins with distance
  for(let y=vy+15;y<120;y++){const t=(y-vy-15)/(120-vy-15),hw=10+50*t;for(let x=Math.ceil(vx-hw);x<vx+hw;x++){const u=(x-vx)/(hw||1)*6,v=t*10;if((Math.floor(u+v)+Math.floor(u-v))%2===0)dp(x,y,.18*t+.04);}}
  // the doors: three each side, numbers; one opens on the chord
  const doors=[[.15,'L'],[.45,'L'],[.75,'L'],[.15,'R'],[.45,'R'],[.75,'R']];
  doors.forEach(([t,s],i)=>{const k=1-t,x=s==='L'?(vx-10)*t+4*k:119-((119-vx-10)*t+4*k),w=10*k+2,h=50*k+10,y=vy-12*t+ (1-t)*20-h*.2;
    const xx=s==='L'?x:x-w;box(Math.round(xx),Math.round(y),Math.round(w),Math.round(h),1);
    if(k>.5)txt(String(402+i*2),Math.round(xx+1),Math.round(y-7),1);
    if(i===1&&E.chord>.4){for(let yy=y+1;yy<y+h-1;yy++)for(let xx2=xx+1;xx2<xx+w-1;xx2++)dp(xx2,yy,.5*E.chord);
      for(let yy=y+h;yy<120;yy++)for(let xx2=xx;xx2<xx+w+12;xx2++)dp(xx2,yy,.18*E.chord*(1-(yy-y-h)/40));}});
  // ceiling lamps flicker with the snare
  for(const t of [.2,.5,.8]){const y=(vy-12)*t,on=E.snare>.6&&t===.5?0:1;disc(vx,Math.round(y+2),on?2-t:0,1);}
  // a key tag on the near door, and a tray on the floor
  if(has('tag')){const tc=col('tag');line(18,62,18,66,1);rect(16,66,5,7,tc===2?2:0);box(16,66,5,7,tc);}
  if(has('tray')){const tc=col('tray');arc(92,108,9,3,0,Math.PI*2,tc);arc(88,105,2,1,0,Math.PI*2,1);line(95,104,99,100,1);}
  // a figure at the far end: steps closer on the beat
  const fz=(beatPos*.25)%1,fs=.4+fz*.4,fy=vy+14-0;
  mclr();mdisc(vx,Math.round(fy-30*fs),Math.round(3*fs+1));mrect(Math.round(vx-5*fs),Math.round(fy-26*fs),Math.round(10*fs)+1,Math.round(26*fs));sil([[0,-1]],.6);
}
/* ---------- the rooftop: the city below, a water tower, a sign on the next roof, the ledge ---------- */
function setRooftop(){
  cls(0);
  // the skyline: windows that turn on and off with the chords
  const H_=[44,30,52,36,60,40,48,26,56];
  H_.forEach((h,i)=>{const x=i*14-4;rect(x,h,13,80,0);line(x,h,x+12,h,1,.6);
    for(let y=h+3;y<80;y+=4)for(let wx=x+2;wx<x+12;wx+=3)if(((wx*7+y*3+i+E.chordIdx*5)%11)<3-night())rect(wx,y,1,2,1);});
  // the water tower
  mclr();mrect(84,14,20,16);mpoly([[82,14],[106,14],[94,6]]);mrect(86,30,2,14);mrect(100,30,2,14);sil([[-1,0],[0,-1]],.8);
  line(87,36,101,36,1,.4);
  // the sign on the next roof
  if(has('neon')){const nc=col('neon');line(20,30,20,40,1,.5);line(42,30,42,40,1,.5);box(14,20,34,11,nc);txt('HOTEL',16,23,nc);}
  // the roof we stand on, the ledge, a chimney with smoke on the music clock
  rect(0,84,120,36,0);line(0,84,119,84,1);line(0,86,119,86,1,.4);
  for(let x=0;x<120;x+=8)line(x,86,x,90,1,.3);
  rect(8,66,10,18,0);box(8,66,10,18,1);
  for(let i=0;i<10;i++){const y=64-i*3,x=13+Math.sin(musClock*.9+i*.7)*(1+i*.4);dp(x,y,.7-i*.06);dp(x+1,y,.5-i*.05);}
  // someone at the ledge, looking down; the coat moves on the drums
  const fx=70,w=E.drums>.5?1:0;
  mclr();mdisc(fx,57,4);mrect(fx-6,53,12,1);mrect(fx-3,49,7,4);mpoly([[fx-6,62],[fx+6,62],[fx+7+w,84],[fx-7-w,84]]);sil([[1,0],[0,-1],[-1,0]],1);
  if(has('coat')){const cc=col('coat');poly([[96,84],[112,84],[110,80],[98,81]],cc===2?2:0);line(96,84,112,84,cc);line(98,81,110,80,cc);}
  rain(null,1.1,120);
}
/* ---------- the records room: shelves of files, the desk, the lamp, the fan that turns on the beat ---------- */
function setRecords(){
  cls(0);
  // the shelves, file boxes with labels
  for(let s=0;s<4;s++){const y=10+s*20;line(0,y+16,72,y+16,1,.7);
    for(let x=2;x<70;x+=9){const hgt=12+((x+s*5)%3);rect(x,y+16-hgt,8,hgt,0);box(x,y+16-hgt,8,hgt,1);line(x+2,y+18-hgt+2,x+5,y+18-hgt+2,1,.6);}}
  if(has('tab')){const tc=col('tab');rect(47,46,6,3,tc===2?2:1);}
  // the high window, rain
  box(84,6,30,16,1);line(99,6,99,21,1,.5);rain((x,y)=>x>84&&x<114&&y>6&&y<22?1:0,1);
  // the fan on the wall: turns a step on each beat
  const a=beatPos*Math.PI/2;disc(100,40,1,1);for(let k=0;k<3;k++){const b=a+k*Math.PI*2/3;line(100,40,100+Math.cos(b)*7,40+Math.sin(b)*7,1,.8);}arc(100,40,8,8,0,Math.PI*2,1,.4);
  // the desk, the lamp, the clerk (you) from behind
  rect(70,88,50,32,0);line(70,88,119,88,1);
  if(!has('lamp-off')){line(110,88,106,74,1);poly([[99,73],[113,73],[109,68],[103,68]],0);line(99,73,113,73,1);
    for(let y=74;y<88;y++)for(let x=90;x<118;x++)if(Math.abs(x-106)<(y-72)*.9)dp(x,y,.2+.45*E.piano);}
  rect(80,84,14,4,1);line(82,85,92,85,0);
  mclr();mdisc(88,64,6);mpoly([[76,72],[100,72],[104,100],[72,100]]);sil([[1,0],[0,-1],[1,-1]],1);
  // the floor
  line(0,100,70,100,1,.4);for(let x=0;x<70;x+=6)line(x,101,x-4,119,1,.15);
}
Object.assign(SETS,{diner:setDiner,platform:setPlatform,pier:setPier,corridor:setCorridor,rooftop:setRooftop,records:setRecords});
