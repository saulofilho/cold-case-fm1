/* COLD CASE: THE FILES — FILE 005 · LOW TIDE. The whole case in one file (the format: see case001.js).
   The story, the people and the song are invented.

   The song: G minor, 96 BPM; the trumpet leads, busy all night. Panels in the RIGHT order; the game shuffles them.

     1 THE PIER      | E♭m6        | B7(♯11)    |  → B♭
     2 THE PLATFORM  | B♭m6        | G♭7(♯11)   |  → F
     3 THE CLUB      | Fm7(♭5)     | D♭7(♯11)   |  → C
     4 THE OFFICE    | C7(♭9)      | G7(♯11)    |  → G♭
     5 THE ROOFTOP   | G♭m9        | F7(♯11)    |  → E
     6 THE ALLEY     | Em9         | A♭7(♯11)   |  → G, the end: Gm(maj9)

   Check it: node the-files/tools/seams.js 005 */
"use strict";
(self.CASES=self.CASES||{})['005']={
  file:'FILE 005',title:'LOW TIDE',key:'G minor',bpm:96,swing:.6,feature:'horn',level:-0.5,
  intro:'Six panels. One crate off a boat. Find the order.',
  end:{n:'Gm(maj9)',r:43,f:38,v:[54,57,58,62]},
  suspects:[
    {id:'tell',name:'Max Tell',role:'clerks for customs'},
    {id:'garro',name:'Pete Garro',role:'watches the pier at night'},
    {id:'kade',name:'Rosa Kade',role:'sings at the club on the water'},
    {id:'rusk',name:'Ivo Rusk',role:'skippers a coaster'},
  ],
  culprit:'tell',proof:'office',
  verdict:{
    closed:"Max Tell stamped crate 19 inspected an hour before it landed, then sent it out of town under the watchman's name.",
    motive:"That shows he was mixed up in it. It doesn't show what he did.",
    wrong:"The night doesn't hang on that person. The case stays cold.",
    weak:"Right person, maybe. That clue won't hold up in front of a judge."},
  panels:[
    {id:'pier',
      clue:{name:'the new line',note:"Rusk's boat tied up with a new line, still stiff from the shop. He says the old one rotted.",points:'rusk'},
      place:'THE PIER',time:'9:15 PM',still:1,
      scene:{set:'pier',weather:{rain:.4,fog:.3},ink:'drums',red:'rope',props:['buoy','rope']},
      part:{arr:{drums:1,piano:2},
        bars:[{n:'E♭m6',r:39,f:46,v:[51,54,58,60]},{n:'B7(♯11)',r:35,f:42,v:[51,53,56,57]}],
        mel:[[0,.5,63],[.5,.5,66],[1,.5,70],[1.5,.5,72],[2,1,75],[3,.5,72],[3.5,.5,70],[4,.5,71],[4.5,.5,73],[5,1,75],[6,.5,77],[6.5,.5,75],[7,.5,73],[7.5,.5,71],[8,2,70]]},
      cap:"Crate 19 came off Ivo Rusk's boat on a rope too new for that boat."},
    {id:'platform',
      clue:{name:'the trunk',note:"A trunk the size of a crate, checked onto the 10:40 as P. GARRO. Garro can't lift it alone.",points:'garro'},
      place:'THE PLATFORM',time:'10:40 PM',still:0,
      scene:{set:'platform',weather:{rain:.6},ink:'bass',red:'case',props:['signal','case']},
      part:{arr:{drums:1,piano:1},
        bars:[{n:'B♭m6',r:34,f:41,v:[53,55,58,61]},{n:'G♭7(♯11)',r:42,f:37,v:[51,52,58,60]}],
        mel:[[0,1,70],[1,.5,73],[1.5,.5,77],[2,1.5,79],[3.5,.5,77],[4,1,76],[5,.5,75],[5.5,.5,72],[6,1,70],[7,.5,66],[7.5,.5,64],[8,2,65]]},
      cap:"A trunk the size of a crate went onto the 10:40, under the watchman's name."},
    {id:'club',
      thread:{x:22,y:103,beat:1,note:'face down on a table by the piano'},
      clue:{name:'the bar sign',note:'The bar sign flashed when the singer hit her high note: a signal to the back room, the barman says.',points:'kade'},
      place:'THE CLUB',time:'11:50 PM',still:.6,
      scene:{set:'club',weather:{rain:.5},ink:'horn',red:'sign',props:[]},
      part:{arr:{drums:1,piano:1},
        bars:[{n:'Fm7(♭5)',r:41,f:47,v:[51,53,56,59]},{n:'D♭7(♯11)',r:37,f:44,v:[53,55,58,59]}],
        mel:[[0,.5,65],[.5,.5,68],[1,1,71],[2,.5,75],[2.5,1.5,68],[4,1,70],[5,.5,71],[5.5,.5,70],[6,1,67],[7,.5,65],[7.5,.5,71],[8,2,72]]},
      cap:'Rosa Kade sang the high note and the bar sign answered.'},
    {id:'office',
      clue:{name:'the ledger',note:"The customs ledger: crate 19 stamped INSPECTED at 8 PM, in Tell's hand. It landed at 9:15.",points:'tell'},
      place:'THE OFFICE',time:'1:10 AM',still:0,
      scene:{set:'office',weather:{rain:.6},ink:'piano',red:'ledger',
        props:['no-papers','ember',{k:'ledger',x:63,y:82},{k:'clock',x:106,y:24}]},
      part:{arr:{drums:0,piano:2},
        bars:[{n:'C7(♭9)',r:36,f:43,v:[52,55,58,61]},{n:'G7(♯11)',r:43,f:38,v:[52,53,59,61]}],
        mel:[[0,1,72],[1,.5,73],[1.5,.5,70],[2,1,67],[3,1,64],[4,.5,71],[4.5,.5,73],[5,1,76],[6,1,77],[7,.5,71],[7.5,.5,67],[8,2,66]]},
      cap:'In the customs office one lamp burned late, over one ledger.'},
    {id:'rooftop',
      clue:{name:'the coat',note:"A customs man's coat on the ledge, the badge torn off. Tell says his was stolen last week.",points:'tell'},
      place:'THE ROOFTOP',time:'2:30 AM',still:.6,
      scene:{set:'rooftop',weather:{rain:.85},ink:'horn',red:'coat',props:['neon','coat']},
      part:{arr:{drums:2,piano:2},
        bars:[{n:'G♭m9',r:42,f:37,v:[52,56,57,61]},{n:'F7(♯11)',r:41,f:48,v:[51,57,59,62]}],
        mel:[[0,1.5,68],[1.5,.5,69],[2,1,73],[3,1,76],[4,1,75],[5,.5,74],[5.5,.5,71],[6,1,71],[7,1,69],[8,2,67]]},
      cap:'A coat on the ledge, a badge torn off it.'},
    {id:'alley',
      clue:{name:'the umbrella',note:"The watchman's red umbrella, behind the bar's back door. Garro says he never left the pier.",points:'garro'},
      place:'THE ALLEY',time:'4:45 AM',still:37,
      scene:{set:'alley',weather:{rain:.7},ink:'drums',red:'umbrella',props:['umbrella']},
      part:{arr:{drums:1,piano:1},
        bars:[{n:'Em9',r:40,f:47,v:[54,55,59,62]},{n:'A♭7(♯11)',r:44,f:39,v:[53,54,60,62]}],
        mel:[[0,.5,71],[.5,.5,74],[1,1,78],[2,.5,76],[2.5,1.5,71],[4,1,72],[5,.5,74],[5.5,.5,72],[6,1,66],[7,.5,68],[7.5,.5,72],[8,3,74]]},
      cap:"The watchman's umbrella turned up behind the bar. He said he never left the pier."},
  ],
};
