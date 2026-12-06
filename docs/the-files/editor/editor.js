/* COLD CASE: THE FILES — the case editor (Phase 3). Build a case in the browser: pick the sets, place the props,
   write the song's parts, test the seams, then export the case file (cases/caseNNN.js).

   The draft lives in this browser (localStorage 'thefiles.editor.draft') and is saved on every change; the game
   plays it at ../play/?draft=1 (shuffled) or ../play/?draft=1&inorder=1 (in the right order, to listen through). */
"use strict";
const $=s=>document.querySelector(s),DKEY='thefiles.editor.draft';
const NN=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const midiName=m=>NN[CHECK.pc(m)]+(Math.floor(m/12)-1);
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);

/* ---------- chords: root + quality → name, bass root, bass's other note, piano voicing ---------- */
const QUAL={'m6':[3,7,9,0],'m7':[3,7,10,0],'m9':[3,7,10,2],'m(maj9)':[3,7,11,2],'m7(♭5)':[3,6,10,0],'m9(♭5)':[3,6,10,2],'°7':[3,6,9,0],
  'maj7':[4,7,11,0],'maj9':[4,7,11,2],'maj7(♯11)':[4,7,11,6],'6/9':[4,7,9,2],
  '7(♯11)':[10,4,6,9],'7(♭9)':[4,10,1,7],'7(♯9)':[4,10,3,7],'13(♭9)':[4,9,10,1],'7(♭13)':[4,10,8,2],'9':[4,10,2,7]};
function chord(rootPc,q){let r=36+rootPc;if(r>45)r-=12;const f=r+7<=48?r+7:r-5;
  const v=QUAL[q].map(i=>{let m=51;while(CHECK.pc(m)!==CHECK.pc(rootPc+i))m++;return m;}).sort((a,b)=>a-b);
  return {n:NN[rootPc]+q,r,f,v};}
/* the promise: bar 2 is a 7(♯11) a half step above the next panel's first root */
const promise=nextR=>chord(CHECK.pc(nextR+1),'7(♯11)');

/* ---------- the parts of each set (drawn by the set itself, not placed) ---------- */
const PARTS={office:['ember','no-papers'],alley:['umbrella','scarf'],car:['siren'],club:['sign'],station:['folder'],cemetery:['rose'],
  diner:['neon','cup'],platform:['signal','case'],pier:['buoy','rope'],corridor:['tag','tray'],rooftop:['neon','coat'],records:['tab','lamp-off']};
const SETNAMES={office:'office',alley:'alley',car:'car',club:'club',station:'station (interrogation)',cemetery:'cemetery',
  diner:'diner',platform:'train platform',pier:'pier',corridor:'hotel corridor',rooftop:'rooftop',records:'records room'};

/* ---------- the draft ---------- */
function blankPanel(i,set){return {id:'p'+(i+1),place:'THE '+set.toUpperCase(),time:(9+i)%12+1+':00 '+(i<2?'PM':'AM'),still:0,
  scene:{set,weather:{rain:.5},ink:'piano',red:'',props:[]},
  part:{arr:{drums:1,piano:1},bars:[chord(0,'m9'),chord(1,'7(♯11)')],mel:[[0,2,67],[4,2,65],[8,2,60]]},
  clue:{name:'',note:'',points:''},cap:''};}
/* a new case starts from a chord plan that already checks (FILE 001's, a whole step up: G minor): change what you like */
const SEED=[[5,'m6'],[10,'m6'],[6,'m(maj9)'],[1,'°7'],[4,'13(♭9)'],[9,'m9(♭5)']],SEED_END=[7,'m(maj9)'];
function seedSong(c){c.panels.forEach((p,i)=>{const [r,q]=SEED[i%SEED.length];p.part.bars[0]=chord(r,q);});c.end=chord(...SEED_END);
  c.panels.forEach((p,i)=>{const n=c.panels[i+1];p.part.bars[1]=promise(n?n.part.bars[0].r:c.end.r);});
  const L=CHECK.checkCase(c).land;
  c.panels.forEach((p,i)=>{const b=p.part.bars,want=(L[i]||[])[0];let m=62;if(want)while(NN[CHECK.pc(m)]!==want)m++;
    p.part.mel=[[0,2,b[0].v[2]+12],[2,1.5,b[0].v[3]+12],[4,2,b[1].v[1]+12],[6,1.5,b[1].v[2]+12],[8,2,m]];});}
function blankCase(){const sets=['office','club','alley','car','cemetery','station'];
  const c={file:'FILE 002',title:'UNTITLED',key:'',bpm:72,swing:.62,intro:'Six panels. One night. Find the order.',
    end:chord(0,'m(maj9)'),panels:sets.map((s,i)=>blankPanel(i,s)),
    suspects:[{id:'a',name:'',role:''},{id:'b',name:'',role:''},{id:'c',name:'',role:''}],culprit:'a',proof:'p1',
    verdict:{closed:'',motive:"That shows why. It doesn't put them anywhere that night.",wrong:"The night doesn't hang on that person. The case stays cold.",weak:"That clue won't hold up in front of a judge."}};
  seedSong(c);return c;}
let D=null,cur=0,placing="",showRed=false;
const saveDraft=()=>{try{localStorage.setItem(DKEY,JSON.stringify(D));}catch(e){}};
function changed(){saveDraft();drawPreview();renderSeams();renderExport();}

/* ---------- small form helpers: an input bound to obj[key] ---------- */
function field(label,obj,key,opt={}){const w=document.createElement('label');w.className='f'+(opt.wide?' wide':'');w.innerHTML='<span>'+label+'</span>';
  let el;
  if(opt.options){el=document.createElement('select');el.innerHTML=opt.options.map(o=>{const [v,t]=Array.isArray(o)?o:[o,o];return '<option value="'+esc(v)+'">'+esc(t)+'</option>';}).join('');}
  else if(opt.area){el=document.createElement('textarea');el.rows=opt.rows||2;}
  else{el=document.createElement('input');el.type=opt.type||'text';if(opt.step)el.step=opt.step;if(opt.min!=null)el.min=opt.min;if(opt.max!=null)el.max=opt.max;}
  el.value=obj[key]==null?'':obj[key];
  el.addEventListener(opt.options?'change':'input',()=>{let v=el.value;if(opt.num)v=+v;obj[key]=v;if(opt.then)opt.then(v);changed();});
  w.appendChild(el);return w;}
const div_=(cls,html)=>{const d=document.createElement('div');d.className=cls;if(html)d.innerHTML=html;return d;};

/* ---------- the case header ---------- */
function renderCase(){const h=$('#case');h.innerHTML='';
  h.append(field('file',D,'file',{then:renderExport}),field('title',D,'title'),field('key',D,'key'),field('BPM',D,'bpm',{type:'number',num:1,min:40,max:200}),
    field('swing',D,'swing',{type:'number',num:1,step:.01,min:.5,max:.75}),
    field('featured voice (3 dB up)',D,'feature',{options:[['','none'],['drums','drums'],['bass','bass'],['piano','piano'],['horn','trumpet']]}),
    field('level (dB, trims the band: the-files/tools/mix-measure.js)',D,'level',{type:'number',num:1,step:.1,min:-6,max:6}),field('intro (the first line the player reads)',D,'intro',{wide:1}));
  const e=div_('chordrow');e.append(chordPicker('the end chord',D,'end'));h.append(e);}

/* a chord: pick root + quality, or edit name / bass / voicing by hand */
function chordPicker(label,obj,key){const ch=obj[key],w=div_('chord');
  w.innerHTML='<b>'+esc(label)+'</b> ';
  const root=document.createElement('select');root.innerHTML=NN.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('');root.value=CHECK.pc(ch.r);
  const q=document.createElement('select');q.innerHTML='<option value="">by hand</option>'+Object.keys(QUAL).map(k=>'<option>'+esc(k)+'</option>').join('');
  const set=()=>{if(!q.value)return;obj[key]=chord(+root.value,q.value);renderPanel();renderCase();changed();};
  root.onchange=set;q.onchange=set;
  const nm=document.createElement('input');nm.value=ch.n;nm.className='nm';nm.oninput=()=>{ch.n=nm.value;changed();};
  const r=document.createElement('input');r.type='number';r.value=ch.r;r.className='num';r.title='bass root (MIDI)';r.oninput=()=>{ch.r=+r.value;changed();};
  const f=document.createElement('input');f.type='number';f.value=ch.f;f.className='num';f.title="the bass's other note (MIDI)";f.oninput=()=>{ch.f=+f.value;changed();};
  const v=document.createElement('input');v.value=ch.v.join(' ');v.className='vc';v.title='piano voicing (MIDI)';
  v.oninput=()=>{const a=v.value.trim().split(/[\s,]+/).map(Number).filter(n=>n>20&&n<100);if(a.length){ch.v=a;changed();}};
  w.append(root,q,' ',nm,' bass ',r,' ',f,' piano ',v,div_('names',esc(ch.v.map(midiName).join(' '))));return w;}

/* ---------- the panels: tabs in the right order ---------- */
function renderTabs(){const t=$('#tabs');t.innerHTML='';
  D.panels.forEach((p,i)=>{const b=document.createElement('button');b.className='tab'+(i===cur?' on':'');b.textContent=(i+1)+' '+p.place.replace(/^THE /,'');
    b.onclick=()=>{cur=i;placing='';renderAll();};t.appendChild(b);});
  const mk=(txt,title,fn)=>{const b=document.createElement('button');b.className='tool';b.textContent=txt;b.title=title;b.onclick=()=>{fn();renderAll();changed();};t.appendChild(b);};
  mk('◀','Move this panel earlier in the night',()=>{if(cur>0){[D.panels[cur-1],D.panels[cur]]=[D.panels[cur],D.panels[cur-1]];cur--;}});
  mk('▶','Move this panel later in the night',()=>{if(cur<D.panels.length-1){[D.panels[cur+1],D.panels[cur]]=[D.panels[cur],D.panels[cur+1]];cur++;}});
  mk('+','Add a panel after this one',()=>{if(D.panels.length>=8)return;const p=blankPanel(D.panels.length,'alley');p.id='p'+Date.now().toString(36).slice(-4);D.panels.splice(cur+1,0,p);cur++;});
  mk('×','Remove this panel',()=>{if(D.panels.length<=2||!confirm('Remove panel '+(cur+1)+'?'))return;D.panels.splice(cur,1);cur=Math.min(cur,D.panels.length-1);});}

/* ---------- one panel: the scene, the props, the song's part, the clue ---------- */
function renderPanel(){const P=D.panels[cur],S=P.scene,w=$('#panel');w.innerHTML='';
  const sc=div_('col');sc.innerHTML='<h3>SCENE</h3>';
  sc.append(field('id (short, unique)',P,'id',{then:renderSuspectsEtc}),field('place',P,'place',{then:renderTabs}),field('time (9:50 PM)',P,'time'),
    field('set',S,'set',{options:Object.keys(SETS).map(k=>[k,SETNAMES[k]]),then:()=>{renderPanel();}}),
    field('rain 0–1',S.weather,'rain',{type:'number',num:1,step:.05,min:0,max:1}),field('fog 0–1',S.weather,'fog',{type:'number',num:1,step:.05,min:0,max:1}),
    field('red lights with',S,'ink',{options:['drums','bass','piano','horn']}),
    field('still (beat the picture rests on)',P,'still',{type:'number',num:1,step:.1}));
  /* props */
  const pr=div_('props');pr.innerHTML='<h4>PROPS</h4>';
  S.props.forEach((p,k)=>{const r=div_('prop');r.innerHTML=esc(typeof p==='string'?p+' (part of the set)':p.k+' at '+p.x+','+p.y);
    const x=document.createElement('button');x.className='tool';x.textContent='×';x.title='Remove';x.onclick=()=>{S.props.splice(k,1);if(S.red===(p.k||p)&&!S.props.some(q=>(q.k||q)===S.red))S.red='';renderPanel();changed();};r.appendChild(x);pr.appendChild(r);});
  const add=document.createElement('select');add.innerHTML='<option value="">add…</option>'+Object.keys(PROPS).map(k=>'<option value="'+k+'">'+k+' (click the picture to place)</option>').join('')+
    (PARTS[S.set]||[]).map(k=>'<option value="part:'+k+'">'+k+' (part of the set)</option>').join('');
  add.onchange=()=>{const v=add.value;if(v.startsWith('part:')){const k=v.slice(5);if(!S.props.includes(k))S.props.push(k);renderPanel();changed();}
    else if(v){placing=v;$('#hint').textContent='Click the picture to place the '+v+'.';}};
  pr.appendChild(add);sc.appendChild(pr);
  const reds=[...new Set([...S.props.map(p=>typeof p==='string'?p:p.k).filter(k=>!['no-papers','lamp-off'].includes(k)),...(['club','station'].includes(S.set)?PARTS[S.set]:[])])];
  sc.append(field('the red object (the evidence)',S,'red',{options:[['','none yet'],...reds]}));
  /* the thread: the queen of hearts in a corner, red on one beat (one panel a night) */
  const th=div_('props');th.innerHTML='<h4>THE THREAD · the queen of hearts, red on one beat</h4>';
  const cb=document.createElement('label');cb.innerHTML='<input type="checkbox"'+(P.thread?' checked':'')+'> hide it in this panel';
  cb.firstChild.onchange=e=>{if(e.target.checked){D.panels.forEach(q=>delete q.thread);P.thread={x:100,y:10,beat:0,note:''};}else delete P.thread;renderPanel();changed();};
  th.appendChild(cb);
  if(P.thread)th.append(field('x',P.thread,'x',{type:'number',num:1}),field('y',P.thread,'y',{type:'number',num:1}),
    field('beat 0–3',P.thread,'beat',{type:'number',num:1,min:0,max:3}),field('where (the notebook)',P.thread,'note',{wide:1}));
  sc.appendChild(th);
  /* the song's part */
  const so=div_('col');so.innerHTML='<h3>THE SONG · TWO BARS</h3>';
  so.append(field('drums',P.part.arr,'drums',{options:[[0,'none'],[1,'brushes'],[2,'ride'],[3,'kick and snare']],num:1}),
    field('piano',P.part.arr,'piano',{options:[[1,'comps'],[2,'holds']],num:1}));
  so.append(chordPicker('bar 1',P.part.bars,0),chordPicker('bar 2',P.part.bars,1));
  const nb=document.createElement('button');nb.textContent='Bar 2 promises the next panel';nb.title='A 7(♯11) a half step above the next panel\'s first root (or the end\'s)';
  nb.onclick=()=>{const n=D.panels[cur+1];P.part.bars[1]=promise(n?n.part.bars[0].r:D.end.r);renderPanel();changed();};so.appendChild(nb);
  const ml=div_('mel');ml.innerHTML='<h4>TRUMPET · one note a line: beat length note (63 or E♭4); beats 0–8, the note at 8 is the landing</h4>';
  const ta=document.createElement('textarea');ta.rows=10;ta.value=P.part.mel.map(([b,l,m])=>b+' '+l+' '+midiName(m)).join('\n');
  ta.oninput=()=>{const m=parseMel(ta.value);if(m){P.part.mel=m;ta.classList.remove('bad');changed();}else ta.classList.add('bad');};
  ml.appendChild(ta);ml.appendChild(div_('land','<span id="land"></span>'));so.appendChild(ml);
  /* the clue */
  const cl=div_('col');cl.innerHTML='<h3>THE CLUE · THE CAPTION</h3>';
  cl.append(field('clue name (the glove)',P.clue,'name'),field('the notebook\'s note',P.clue,'note',{area:1,rows:3,wide:1}),
    field('points at',P.clue,'points',{options:[['','nobody'],...D.suspects.map(u=>[u.id,u.name||u.id])]}),
    field('caption (the case report\'s line)',P,'cap',{area:1,rows:3,wide:1}));
  w.append(sc,so,cl);drawPreview();renderLand();}
function parseMel(t){const out=[];for(const line of t.split('\n')){const s=line.trim();if(!s)continue;const a=s.split(/[\s,]+/);if(a.length<3)return null;
  const b=+a[0],l=+a[1];let m=+a[2];if(isNaN(m)){const x=/^([A-G])([♭b♯#]?)(-?\d)$/.exec(a[2]);if(!x)return null;
    m=12*(+x[3]+1)+NN.indexOf(x[1])+({'♭':-1,b:-1,'♯':1,'#':1}[x[2]]||0);if(NN.indexOf(x[1])<0)m=12*(+x[3]+1)+[0,2,4,5,7,9,11]['CDEFGAB'.indexOf(x[1])]+({'♭':-1,b:-1,'♯':1,'#':1}[x[2]]||0);}
  if(isNaN(b)||isNaN(l)||isNaN(m))return null;out.push([b,l,m]);}return out.length?out.sort((x,y)=>x[0]-y[0]):null;}

/* ---------- the picture: the panel drawn from the draft; click to place a prop ---------- */
function drawPreview(){const P=D.panels[cur];if(!P)return;const c=$('#pv'),g=c.getContext('2d'),im=g.createImageData(W,H);
  for(const k of ['drums','bass','piano','horn'])E[k]=showRed?1:0;beatPos=P.still||0;rainStepped=false;
  try{drawPanel(P);}catch(e){$('#hint').textContent='This scene does not draw: '+e.message;return;}
  for(let j=0;j<W*H;j++){const q=PAL[B[j]];im.data[j*4]=q[0];im.data[j*4+1]=q[1];im.data[j*4+2]=q[2];im.data[j*4+3]=255;}g.putImageData(im,0,0);}
function onPicture(e){const r=e.target.getBoundingClientRect(),x=Math.round((e.clientX-r.left)/r.width*W),y=Math.round((e.clientY-r.top)/r.height*H);
  $('#xy').textContent=x+','+y;if(e.type!=='pointerdown'||!placing)return;
  D.panels[cur].scene.props.push({k:placing,x:x-3,y:y-2});$('#hint').textContent='Placed the '+placing+' at '+(x-3)+','+(y-2)+'.';placing='';renderPanel();changed();}

/* ---------- the seams: the same check as tools/seams.js ---------- */
function renderSeams(){const r=CHECK.checkCase(D),N=D.panels.length,t=$('#seams');
  let h='<table><tr><th>from \\ to</th>'+D.panels.map((p,i)=>'<th>'+(i+1)+'</th>').join('')+'<th>end</th></tr>';
  D.panels.forEach((p,i)=>{h+='<tr><th>'+(i+1)+' '+esc(p.place.replace(/^THE /,''))+'</th>';
    for(const b of [...Array(N).keys(),'END']){if(b===i){h+='<td class="x">·</td>';continue;}const x=r.rows.find(q=>q.a===i&&q.b===b);
      if(!x){h+='<td class="x">?</td>';continue;}
      const tip=(x.right?'right':'wrong')+' seam · bass '+x.bass+' vs '+x.chord+(x.rc.length?' clashes '+x.rc.join(','):' no clash')+' · horn '+x.horn+(x.lc.length?' clashes '+x.lc.join(','):' no clash');
      h+='<td class="'+(x.ok?'ok':'no')+(x.right?' r':'')+'" title="'+esc(tip)+'">'+(x.right?(x.ok?'flows':'BROKE'):(x.ok?'clash':'FITS'))+'</td>';}
    h+='</tr>';});
  t.innerHTML=h+'</table>';
  $('#verdict').innerHTML=r.fail?'<b class="bad">'+r.fail+' to fix.</b> '+[...r.errors.map(esc),...(r.rows.some(x=>!x.ok)?['hover a light cell for why']:[])].join(' · ')
    :'<b>Every seam checks.</b> Each wrong seam clashes in the bass and the trumpet; each right one lands.';
  renderLand(r);}
function renderLand(r){r=r||CHECK.checkCase(D);const el=$('#land');if(!el)return;const L=r.land[cur]||[];
  const ln=(D.panels[cur].part.mel||[]).find(n=>n[0]>=8);
  el.innerHTML='Landings that work here: <b>'+(L.length?L.join(' '):'none: change a chord')+'</b>'+(ln?' · now: '+midiName(ln[2]):' · no note at beat 8');}

/* ---------- the evidence: suspects, culprit, proof, verdict ---------- */
function renderSuspectsEtc(){const w=$('#evidence');w.innerHTML='';
  const s=div_('col');s.innerHTML='<h3>SUSPECTS</h3>';
  D.suspects.forEach((u,k)=>{const r=div_('sus');r.append(field('id',u,'id',{then:renderSuspectsEtc}),field('name',u,'name'),field('who they are',u,'role'));
    const x=document.createElement('button');x.className='tool';x.textContent='×';x.onclick=()=>{if(D.suspects.length>2){D.suspects.splice(k,1);renderSuspectsEtc();changed();}};r.appendChild(x);s.appendChild(r);});
  const a=document.createElement('button');a.textContent='Add a suspect';a.onclick=()=>{D.suspects.push({id:'s'+(D.suspects.length+1),name:'',role:''});renderSuspectsEtc();changed();};s.appendChild(a);
  const v=div_('col');v.innerHTML='<h3>THE ANSWER</h3>';
  v.append(field('culprit',D,'culprit',{options:D.suspects.map(u=>[u.id,u.name||u.id])}),field('the clue that proves it',D,'proof',{options:D.panels.map(p=>[p.id,(p.clue.name||'?')+' ('+p.place+')'])}),
    field('closed: the verdict',D.verdict,'closed',{area:1,rows:3,wide:1}),field('culprit, but a motive clue',D.verdict,'motive',{area:1,wide:1}),
    field('the wrong person',D.verdict,'wrong',{area:1,wide:1}),field('a weak clue',D.verdict,'weak',{area:1,wide:1}));
  w.append(s,v);}

/* ---------- export: the case file, ready to drop into cases/ ---------- */
const caseNo=()=>(/(\d{3})/.exec(D.file)||[,'002'])[1];
function lit_(v,ind){const pad='  '.repeat(ind);
  if(Array.isArray(v)){if(v.every(x=>typeof x!=='object'||Array.isArray(x)&&x.every(y=>typeof y!=='object')))return JSON.stringify(v).replace(/,/g,',');
    return '[\n'+v.map(x=>pad+'  '+lit_(x,ind+1)).join(',\n')+',\n'+pad+']';}
  if(v&&typeof v==='object'){const ks=Object.keys(v),flat=ks.every(k=>typeof v[k]!=='object'||Array.isArray(v[k])&&v[k].every(y=>typeof y!=='object'));
    const kv=k=>(/^[a-z_]\w*$/i.test(k)?k:JSON.stringify(k))+':'+lit_(v[k],ind+1);
    return flat&&ks.length<=6?'{'+ks.map(kv).join(',')+'}':'{\n'+ks.map(k=>pad+'  '+kv(k)).join(',\n')+',\n'+pad+'}';}
  return JSON.stringify(v);}
function caseFile(){const c=JSON.parse(JSON.stringify(D)),N=caseNo();
  const plan=c.panels.map((p,i)=>'     '+(i+1)+' '+(p.place+'              ').slice(0,15)+'| '+(p.part.bars[0].n+'            ').slice(0,12)+'| '+(p.part.bars[1].n+'           ').slice(0,11)+'|').join('\n');
  return '/* COLD CASE: THE FILES — '+c.file+' · '+c.title+'. Made in the case editor (docs/the-files/editor/).\n'+
    '   The story, the people and the song are invented.\n\n   The song: '+(c.key||'?')+', '+c.bpm+' BPM. Panels in the RIGHT order; the game shuffles them.\n\n'+plan+
    '\n     end: '+c.end.n+'\n\n   Check it: node the-files/tools/seams.js '+N+'  (the format is described in cases/case001.js) */\n"use strict";\n'+
    '(self.CASES=self.CASES||{})[\''+N+'\']='+lit_(c,0)+';\n';}
function renderExport(){const t=$('#out');if(t)t.value=caseFile();$('#fname').textContent='cases/case'+caseNo()+'.js';}

function renderAll(){renderCase();renderTabs();renderPanel();renderSuspectsEtc();renderSeams();renderExport();}

/* ---------- start: ?from=001 loads that case file into the draft; otherwise the saved draft, or a new case ---------- */
function start(){
  $('#pv').addEventListener('pointerdown',onPicture);$('#pv').addEventListener('pointermove',onPicture);
  $('#lit').onchange=e=>{showRed=e.target.checked;drawPreview();};
  $('#new').onclick=()=>{if(!confirm('Start a new case? The draft in this browser is replaced.'))return;D=blankCase();cur=0;saveDraft();renderAll();};
  $('#test').onclick=()=>{saveDraft();open('../play/?draft=1','thefiles-draft');};
  $('#inorder').onclick=()=>{saveDraft();try{localStorage.removeItem('thefiles.case.draft');}catch(e){}open('../play/?draft=1&inorder=1','thefiles-draft');};
  $('#copy').onclick=()=>{$('#out').select();navigator.clipboard&&navigator.clipboard.writeText($('#out').value);$('#copied').textContent='copied';};
  $('#dl').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([caseFile()],{type:'text/javascript'}));a.download='case'+caseNo()+'.js';a.click();};
  const from=(/^\d{3}$/.exec(new URLSearchParams(location.search).get('from')||'')||[])[0];
  if(from){const sc=document.createElement('script');sc.src='../cases/case'+from+'.js';
    sc.onload=()=>{D=JSON.parse(JSON.stringify(self.CASES[from]));saveDraft();renderAll();$('#hint').textContent='Loaded '+D.file+' into the draft.';};
    sc.onerror=()=>{$('#hint').textContent='No file '+from+'.';};document.body.appendChild(sc);return;}
  try{D=JSON.parse(localStorage.getItem(DKEY)||'null');}catch(e){}
  if(!D||!D.panels)D=blankCase();renderAll();}
start();
