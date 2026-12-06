/* COLD CASE: THE FILES — engine: drawing primitives, the 3×5 font, rain, the shared music state.
   From the Phase 0 prototype (proto/scenes.js), which copied them from the COLD CASE site (docs/index.html), same author. */
/* =========================================================
   SCREEN — 120×120, 3 inks: 0 ink, 1 paper, 2 blood
   ========================================================= */
const W=120,H=120,B=new Uint8Array(W*H),M=new Uint8Array(W*H);
const PAL=[[11,11,12],[236,230,214],[211,18,28]];
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const bay=(x,y)=>BAY[((y&3)<<2)|(x&3)];
function px(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=W||y>=H)return;B[y*W+x]=c;}
function dp(x,y,l,c=1){if(l<=0)return;x=Math.floor(x);y=Math.floor(y);if(bay(x,y)<l*16)px(x,y,c);}
function cls(c=0){B.fill(c);}
function rect(x,y,w,h,c){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)px(i,j,c);}
function box(x,y,w,h,c){for(let i=x;i<x+w;i++){px(i,y,c);px(i,y+h-1,c);}for(let j=y;j<y+h;j++){px(x,j,c);px(x+w-1,j,c);}}
function line(x0,y0,x1,y1,c,l=1){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
  let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,e=dx+dy;
  for(;;){l>=1?px(x0,y0,c):dp(x0,y0,l,c);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}}
function disc(cx_,cy,r,c){for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r+r*.6)px(cx_+x,cy+y,c);}
function arc(cx_,cy,rx,ry,a0,a1,c,l=1){const n=Math.max(8,Math.ceil((rx+ry)*(a1-a0)));let lx=null,ly;
  for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,x=cx_+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;if(lx!==null)line(lx,ly,x,y,c,l);lx=x;ly=y;}}
/* mask + silhouette with rim light */
function mclr(){M.fill(0);}
function mset(x,y){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=W||y>=H)return;M[y*W+x]=1;}
function mrect(x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)mset(i,j);}
function mdisc(cx_,cy,r){for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r+r*.6)mset(cx_+x,cy+y);}
function mell(cx_,cy,rx,ry){for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++)if((x*x)/(rx*rx)+(y*y)/(ry*ry)<=1.05)mset(cx_+x,cy+y);}
function mpoly(p){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const [x,y] of p){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
  for(let y=Math.floor(y0);y<=Math.ceil(y1);y++)for(let x=Math.floor(x0);x<=Math.ceil(x1);x++){let ins=false;const tx=x+.5,ty=y+.5;
    for(let i=0,j=p.length-1;i<p.length;j=i++){const [xi,yi]=p[i],[xj,yj]=p[j];if((yi>ty)!==(yj>ty)&&tx<(xj-xi)*(ty-yi)/(yj-yi)+xi)ins=!ins;}
    if(ins)mset(x,y);}}
const mget=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&M[y*W+x];
/* fill mask in ink, then draw a 1px rim where the light comes from */
function sil(dirs,l=1,c=1){for(let i=0;i<W*H;i++)if(M[i])B[i]=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!M[y*W+x])continue;
    for(const [dx,dy] of dirs)if(!mget(x+dx,y+dy)){l>=1?px(x,y,c):dp(x,y,l,c);break;}}}
function poly(p,c){mclr();mpoly(p);for(let i=0;i<W*H;i++)if(M[i])B[i]=c;}
/* 3×5 font */
const F={A:"010101111101101",B:"110101110101110",C:"011100100100011",D:"110101101101110",E:"111100110100111",F:"111100110100100",
G:"011100101101011",H:"101101111101101",I:"111010010010111",J:"001001001101010",K:"101101110101101",L:"100100100100111",M:"101111111101101",
N:"110101101101101",O:"010101101101010",P:"110101110100100",Q:"010101101110011",R:"110101110101101",S:"011100010001110",T:"111010010010010",
U:"101101101101111",V:"101101101101010",W:"101101111111101",X:"101101010101101",Y:"101101010010010",Z:"111001010100111",
"0":"111101101101111","1":"010110010010111","2":"110001010100111","3":"110001010001110","4":"101101111001001","5":"111100110001110",
"6":"011100111101111","7":"111001010010010","8":"111101111101111","9":"111101111001110"," ":"000000000000000",".":"000000000000010",
":":"000010000010000","-":"000000111000000","·":"000000010000000","/":"001001010100100","!":"010010010000010","'":"010010000000000",",":"000000000010100"};
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase();
function txt(s,x,y,c){s=norm(s);for(const ch of s){const g=F[ch]||F[" "];for(let i=0;i<15;i++)if(g[i]==="1")px(x+i%3,y+(i/3|0),c);x+=4;}}
function caption(s,x,y,inv=false){s=norm(s);const w=s.length*4+3;rect(x,y,w,9,inv?0:1);box(x,y,w,9,inv?1:0);txt(s,x+2,y+2,inv?1:0);}

/* rain: one pool, diagonal ~72° */
const drops=[];for(let i=0;i<260;i++)drops.push({x:Math.random()*150,y:Math.random()*130,l:3+Math.random()*5,s:2.3+Math.random()*1.7});
const splash=[];
let rainStepped=false;
/* reduced motion: the rain stands still (the music still plays; the red still lights on its voice) */
const STILL=!!(self.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function rain(vis,k=1,ground=999){const n=S.rain<=0?0:Math.min(drops.length,Math.floor((18+230*S.rain)*k));
  for(let i=0;i<n;i++){const d=drops[i];if(!rainStepped&&!STILL){d.y+=d.s;d.x-=d.s*.32;}
    if(d.y>ground&&!rainStepped&&!STILL){if(Math.random()<.5)splash.push({x:d.x,y:ground+Math.random()*16,t:3});d.y=-Math.random()*20;d.x=Math.random()*160;}
    if(d.y>126){d.y=-Math.random()*20;d.x=Math.random()*160;}
    // vis(x,y) < 1 thins the rain out: whole drops disappear, never half-dithered streaks
    const keep=(i*.618034)%1;
    for(let j=0;j<d.l;j++){const x=d.x+j*.32,y=d.y-j,v=vis?vis(x,y):1;if(v===true||v>=1||(v>0&&keep<v))px(x,y,1);}}
  rainStepped=true;
  for(let i=splash.length-1;i>=0;i--){const s=splash[i];px(s.x-1,s.y-1,1);px(s.x+1,s.y-1,1);if(--s.t<=0)splash.splice(i,1);}}

/* ---------- shared state from the audio ---------- */
let musClock=0;   /* seconds of music heard: the only clock the scenes move on */
const S={rain:.6,ink:'piano',scene:0,auto:true,playing:false};
const E={drums:0,bass:0,piano:0,horn:0,kick:0,snare:0,bell:0,chord:0,chordIdx:0,hornM:67,bassM:36,flash:0,siren:0,keys:[]};
let beatPos=0,capT=0,frameN=0;
const red=()=>E[S.ink]>.18;

