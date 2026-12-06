// Check the cases' seams: node the-files/tools/seams.js [case id…]
// Checks the Phase 0 prototype's night (docs/the-files/proto/night.js) and every case in docs/the-files/cases/,
// with the same check the case editor runs (docs/the-files/engine/check.js):
// a right seam: the promised root is the new root and the trumpet's landing note is in the new chord;
// a wrong seam: the promised root AND the landing note each clash (minor 2nd, major 7th or tritone) with the
// chord the new panel really plays; no two panels on the same root; the evidence hangs together.
// Exit code 1 if anything fails.
const fs=require('fs'),vm=require('vm'),path=require('path');
const DOCS=path.join(__dirname,'../../docs/the-files');
const run=(file,ctx)=>{ctx.self=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(file,'utf8'),ctx);return ctx;};
const {CHECK}=run(path.join(DOCS,'engine/check.js'),{});
const want=process.argv.slice(2);

const cases=[];
{const ctx={};ctx.self=ctx;vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(DOCS,'proto/night.js'),'utf8')+';this.CASE=CASE;',ctx);
  const c=ctx.CASE;   /* the prototype's night, in the case files' shape */
  cases.push(['000',{file:c.file,title:c.title,end:c.end,panels:c.panels.map(p=>({id:String(p.id),part:{bars:p.bars,mel:p.mel}}))}]);}
for(const f of fs.readdirSync(path.join(DOCS,'cases')).filter(f=>f.endsWith('.js')).sort())
  cases.push(...Object.entries(run(path.join(DOCS,'cases',f),{}).CASES));

let fail=0;
for(const [id,c] of cases){if(want.length&&!want.includes(id))continue;
  const r=CHECK.checkCase(c);fail+=r.fail;
  console.log((c.file||'FILE '+id)+' · '+c.title+' · '+c.panels.length+' panels');
  for(const e of r.errors)console.log('  FAIL '+e);
  for(const x of r.rows)console.log('  '+(x.ok?'ok  ':'FAIL')+' '+(x.a+1)+'→'+(x.b==='END'?'end':x.b+1)+(x.right?' right':' wrong')+
    '  bass '+x.bass+' vs '+x.chord+(x.rc.length?' clashes '+x.rc.join(','):'')+'  horn '+x.horn+(x.lc.length?' clashes '+x.lc.join(','):''));}
console.log(fail?fail+' check(s) fail':'every seam checks');process.exit(fail?1:0);
