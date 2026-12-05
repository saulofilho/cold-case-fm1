// Check the case's seams: node the-files/tools/seams.js
// A right seam: the promised root is the new root and the trumpet's landing note is in the new chord.
// A wrong seam: the promised root AND the landing note each clash (minor 2nd, major 7th or tritone) with the
// chord the new panel really plays. Exit code 1 if any seam fails.
const fs=require('fs'),vm=require('vm'),path=require('path');
const ctx={};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../../docs/the-files/proto/night.js'),'utf8')+';this.CASE=CASE;',ctx);
const C=ctx.CASE,pc=m=>((m%12)+12)%12,N=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const first=x=>x==='END'?C.end:C.panels[x].bars[0];
const tones=ch=>[ch.r,...ch.v].map(pc);
const clashes=(m,ch)=>tones(ch).filter(t=>[1,6,11].includes(pc(m-t))).map(t=>N[t]);
let fail=0;
for(const a of C.panels){const land=a.mel.find(n=>n[0]>=8)[2];
  for(const b of [...C.panels.map(p=>p.id),'END']){if(b===a.id)continue;const ch=first(b),right=b===a.next;
    const rc=clashes(a.nextR,ch),lc=clashes(land,ch);
    const ok=right?(pc(a.nextR)===pc(ch.r)&&tones(ch).includes(pc(land))):(rc.length>0&&lc.length>0);
    if(!ok)fail++;
    console.log((ok?'ok  ':'FAIL')+' '+(a.id+1)+'→'+(b==='END'?'end':b+1)+(right?' right':' wrong')+
      '  bass '+N[pc(a.nextR)]+' vs '+ch.n+(rc.length?' clashes '+rc.join(','):'')+
      '  horn '+N[pc(land)]+(lc.length?' clashes '+lc.join(','):''));}}
console.log(fail?fail+' seam(s) fail':'every seam checks');process.exit(fail?1:0);
