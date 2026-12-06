// Check the cases' seams: node the-files/tools/seams.js [case id…]
// Checks the Phase 0 prototype's night (docs/the-files/proto/night.js) and every case in docs/the-files/cases/.
// A right seam: the promised root is the new root and the trumpet's landing note is in the new chord.
// A wrong seam: the promised root AND the landing note each clash (minor 2nd, major 7th or tritone) with the
// chord the new panel really plays. Exit code 1 if any seam fails.
const fs=require('fs'),vm=require('vm'),path=require('path');
const DOCS=path.join(__dirname,'../../docs/the-files');
const pc=m=>((m%12)+12)%12,N=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const want=process.argv.slice(2);

/* every case in the same shape: panels in the right order, each with bars, mel */
const cases=[];
{const ctx={};vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(DOCS,'proto/night.js'),'utf8')+';this.CASE=CASE;',ctx);
  cases.push({id:'000',c:ctx.CASE,panels:ctx.CASE.panels.map(p=>({name:p.place,bars:p.bars,mel:p.mel}))});}
for(const f of fs.readdirSync(path.join(DOCS,'cases')).filter(f=>f.endsWith('.js')).sort()){
  const ctx={};ctx.self=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(DOCS,'cases',f),'utf8'),ctx);
  for(const [id,c] of Object.entries(ctx.CASES))cases.push({id,c,panels:c.panels.map(p=>({name:p.place,bars:p.part.bars,mel:p.part.mel}))});}

let fail=0;
for(const {id,c,panels:P} of cases){if(want.length&&!want.includes(id))continue;
  console.log((c.file||'FILE '+id)+' · '+c.title+' · '+P.length+' panels');
  if(c.suspects){const S=c.suspects.map(u=>u.id),C=c.panels;   /* the evidence: every clue, the culprit, the proof */
    const bad=[...C.filter(p=>!p.clue||!S.includes(p.clue.points)).map(p=>'clue of '+p.id),
      ...(S.includes(c.culprit)?[]:['culprit']),...(C.some(p=>p.id===c.proof&&p.clue&&p.clue.points===c.culprit)?[]:['proof'])];
    if(bad.length){fail++;console.log('FAIL evidence: '+bad.join(', '));}else console.log('  ok   evidence: '+C.length+' clues, '+S.length+' suspects, the proof points at the culprit');}
  const first=x=>x==='END'?c.end:P[x].bars[0];
  const tones=ch=>[ch.r,...ch.v].map(pc);
  const clashes=(m,ch)=>tones(ch).filter(t=>[1,6,11].includes(pc(m-t))).map(t=>N[t]);
  const roots=new Set([...P.map(p=>pc(p.bars[0].r)),pc(c.end.r)]);
  if(roots.size!==P.length+1){fail++;console.log('FAIL two panels (or a panel and the end) start on the same root');}
  P.forEach((a,i)=>{const next=i+1<P.length?i+1:'END',nextR=first(next).r,land=a.mel.find(n=>n[0]>=8);
    if(!land){fail++;console.log('FAIL '+(i+1)+' has no landing note at beat 8');return;}
    for(const b of [...P.keys(),'END']){if(b===i)continue;const ch=first(b),right=b===next;
      const rc=clashes(nextR,ch),lc=clashes(land[2],ch);
      const ok=right?(pc(nextR)===pc(ch.r)&&tones(ch).includes(pc(land[2]))):(rc.length>0&&lc.length>0);
      if(!ok)fail++;
      console.log('  '+(ok?'ok  ':'FAIL')+' '+(i+1)+'→'+(b==='END'?'end':b+1)+(right?' right':' wrong')+
        '  bass '+N[pc(nextR)]+' vs '+ch.n+(rc.length?' clashes '+rc.join(','):'')+
        '  horn '+N[pc(land[2])]+(lc.length?' clashes '+lc.join(','):''));}});}
console.log(fail?fail+' seam(s) fail':'every seam checks');process.exit(fail?1:0);
