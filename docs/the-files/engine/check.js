/* COLD CASE: THE FILES — engine: the seam check, shared by the editor (browser) and the-files/tools/seams.js (node).

   A right seam: the promised root (the next panel's first root) is the new root and the trumpet's landing note
   (its note at beat 8) is in the new chord. A wrong seam: the promised root AND the landing note each clash (minor
   2nd, major 7th or tritone) with the chord the new panel really plays. Also: no two panels (or a panel and the end)
   start on the same root, every panel has a landing note, and the evidence hangs together. */
"use strict";
(function(root){
const NOTE=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const pc=m=>((m%12)+12)%12;
const tones=ch=>[ch.r,...ch.v].map(pc);
const clashes=(m,ch)=>tones(ch).filter(t=>[1,6,11].includes(pc(m-t))).map(t=>NOTE[t]);
/* c: a case ({panels:[{id, part:{bars,mel}, clue}], end, suspects, culprit, proof}), panels in the right order */
function checkCase(c){
  const P=c.panels,rows=[],errors=[],land=[];
  const first=x=>x==='END'?c.end:P[x].part.bars[0];
  const roots=new Set([...P.map(p=>pc(p.part.bars[0].r)),pc(c.end.r)]);
  if(roots.size!==P.length+1)errors.push('two panels (or a panel and the end) start on the same root');
  P.forEach((a,i)=>{const next=i+1<P.length?i+1:'END',nextR=first(next).r,ln=(a.part.mel||[]).find(n=>n[0]>=8);
    const targets=[...P.keys(),'END'].filter(b=>b!==i);
    /* the landing notes that would work here: in the next chord, clashing with every wrong one */
    land.push(tones(first(next)).filter((t,k,A)=>A.indexOf(t)===k&&targets.every(b=>b===next||clashes(t,first(b)).length)).map(t=>NOTE[t]));
    if(!ln){errors.push('panel '+(i+1)+' has no landing note at beat 8');return;}
    for(const b of targets){const ch=first(b),right=b===next,rc=clashes(nextR,ch),lc=clashes(ln[2],ch);
      const ok=right?(pc(nextR)===pc(ch.r)&&tones(ch).includes(pc(ln[2]))):(rc.length>0&&lc.length>0);
      rows.push({a:i,b,right,ok,bass:NOTE[pc(nextR)],chord:ch.n,rc,horn:NOTE[pc(ln[2])],lc});}});
  if(c.suspects){const S=c.suspects.map(u=>u.id);
    P.forEach((p,i)=>{if(!p.clue||!S.includes(p.clue.points))errors.push('panel '+(i+1)+': its clue points at no suspect');});
    if(!S.includes(c.culprit))errors.push('the culprit is not a suspect');
    if(!P.some(p=>p.id===c.proof&&p.clue&&p.clue.points===c.culprit))errors.push('the proof is not a clue that points at the culprit');}
  return {rows,errors,land,fail:errors.length+rows.filter(r=>!r.ok).length};}
root.CHECK={checkCase,NOTE,pc,tones,clashes};
})(typeof self!=='undefined'?self:this);
