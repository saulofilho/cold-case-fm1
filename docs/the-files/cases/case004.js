/* COLD CASE: THE FILES — FILE 004 · DEAD LETTER. The whole case in one file (the format: see case001.js).
   The story, the people and the song are invented.

   The song: D minor, 62 BPM, slow; the piano holds. Panels in the RIGHT order; the game shuffles them.

     1 THE OFFICE    | C7(♭9)        | F7(♯11)    |  → E
     2 THE CLUB      | Emaj7(♯11)    | D7(♯11)    |  → D♭
     3 THE CORRIDOR  | D♭m9(♭5)      | C7(♯11)    |  → B
     4 THE PIER      | B°7           | B7(♯11)    |  → B♭
     5 THE CEMETERY  | B♭m9          | A♭7(♯11)   |  → G
     6 THE RECORDS   | Gm9           | E♭7(♯11)   |  → D, the end: Dm(maj9)

   Check it: node the-files/tools/seams.js 004 */
"use strict";
(self.CASES=self.CASES||{})['004']={
  file:'FILE 004',title:'DEAD LETTER',key:'D minor',bpm:62,swing:.64,feature:'piano',level:0.8,
  intro:'Six panels. One last letter. Find the order.',
  end:{n:'Dm(maj9)',r:38,f:45,v:[52,53,57,61]},
  suspects:[
    {id:'ritter',name:'Hal Ritter',role:"Brill's partner in the pawn shop"},
    {id:'varga',name:'Lena Varga',role:'plays piano at the Velvet Room'},
    {id:'doyle',name:'Mae Doyle',role:'a maid at the Hotel Corvin'},
    {id:'yost',name:'Dr. Simon Yost',role:"Brill's doctor"},
  ],
  culprit:'ritter',proof:'records',
  verdict:{
    closed:"Hal Ritter typed his partner's last letter on his own machine. The e's sat low on every page he ever wrote.",
    motive:"That shows he was near it. It doesn't show he wrote it.",
    wrong:"The night doesn't hang on that person. The case stays cold.",
    weak:"Right person, maybe. That clue won't hold up in front of a judge."},
  panels:[
    {id:'office',
      clue:{name:'the matchbook',note:"A Velvet Room matchbook on Brill's desk, a phone number inside in a woman's hand.",points:'varga'},
      place:'THE OFFICE',time:'8:40 PM',still:0,
      scene:{set:'office',weather:{rain:.3},ink:'horn',red:'matchbook',
        props:['no-papers','ember',{k:'matchbook',x:66,y:85},{k:'clock',x:106,y:24}]},
      part:{arr:{drums:0,piano:2},
        bars:[{n:'C7(♭9)',r:36,f:43,v:[52,55,58,61]},{n:'F7(♯11)',r:41,f:48,v:[51,57,59,62]}],
        mel:[[0,2,67],[2,1,70],[3,1,73],[4,1.5,69],[5.5,.5,71],[6,1.5,62],[7.5,.5,63],[8,2,64]]},
      cap:'Oskar Brill typed one letter that night and burned the first draft.'},
    {id:'club',
      clue:{name:'the second glass',note:"Two glasses of rye at the back table. Ritter drinks rye; he says he wasn't there.",points:'ritter'},
      place:'THE CLUB',time:'10:10 PM',still:.6,
      scene:{set:'club',weather:{rain:.4},ink:'piano',red:'glass',props:[{k:'glass',x:86,y:103}]},
      part:{arr:{drums:1,piano:2},
        bars:[{n:'Emaj7(♯11)',r:40,f:47,v:[51,56,58,59]},{n:'D7(♯11)',r:38,f:45,v:[54,56,59,60]}],
        mel:[[0,1.5,68],[1.5,.5,70],[2,2,75],[4,1,72],[5,1,68],[6,1,66],[7,1,72],[8,2,71]]},
      cap:'At the back table of the Velvet Room: two glasses of rye and one man.'},
    {id:'corridor',
      clue:{name:'the tray',note:'Room service for two to 410, signed O. Brill. Mae Doyle took it up and says one man answered.',points:'doyle'},
      place:'THE CORRIDOR',time:'11:30 PM',still:1,
      scene:{set:'corridor',weather:{rain:.4},ink:'drums',red:'tray',props:['tray']},
      part:{arr:{drums:1,piano:1},
        bars:[{n:'D♭m9(♭5)',r:37,f:43,v:[51,52,55,59]},{n:'C7(♯11)',r:36,f:43,v:[52,54,57,58]}],
        mel:[[0,1,64],[1,1,67],[2,2,71],[4,1,70],[5,1,69],[6,1.5,66],[7.5,.5,70],[8,2,71]]},
      cap:'Room service for two went up to 410. The maid swore only one man answered.'},
    {id:'pier',
      clue:{name:'the rope',note:"The rope came up tied in a surgeon's knot. Dr. Yost ties his sutures that way.",points:'yost'},
      place:'THE PIER',time:'1:15 AM',still:2,
      scene:{set:'pier',weather:{rain:.6,fog:.4},ink:'bass',red:'rope',props:['buoy','rope']},
      part:{arr:{drums:1,piano:2},
        bars:[{n:'B°7',r:35,f:41,v:[53,56,59,62]},{n:'B7(♯11)',r:35,f:42,v:[51,53,56,57]}],
        mel:[[0,1.5,68],[1.5,.5,65],[2,2,62],[4,1,63],[5,1,65],[6,1,68],[7,1,69],[8,2,70]]},
      cap:'Something heavy went off the end of the pier. The rope came back up without it.'},
    {id:'cemetery',
      clue:{name:'the rose',note:"A fresh rose on Brill's wife's grave, laid hours before he was found. Lena Varga buys roses on Thursdays.",points:'varga'},
      place:'THE CEMETERY',time:'3:20 AM',still:0,
      scene:{set:'cemetery',weather:{rain:.4,fog:.5},ink:'piano',red:'rose',props:['rose']},
      part:{arr:{drums:0,piano:2},
        bars:[{n:'B♭m9',r:34,f:41,v:[53,56,60,61]},{n:'A♭7(♯11)',r:44,f:39,v:[53,54,60,62]}],
        mel:[[0,1,72],[1,1,73],[2,2,77],[4,1,74],[5,1,72],[6,1,66],[7,1,68],[8,2,67]]},
      cap:'Someone left a rose on his wife\'s grave, hours before anyone knew.'},
    {id:'records',
      thread:{x:112,y:93,beat:3,note:'under the blotter on the desk'},
      clue:{name:'the typed note',note:"Brill's last letter, typed: every e sits low on the line. Ritter's machine drops its e's.",points:'ritter'},
      place:'THE RECORDS ROOM',time:'6:00 AM',still:0,
      scene:{set:'records',weather:{rain:.2},ink:'horn',red:'tab',props:['tab']},
      part:{arr:{drums:0,piano:2},
        bars:[{n:'Gm9',r:43,f:38,v:[53,57,58,62]},{n:'E♭7(♯11)',r:39,f:46,v:[55,57,60,61]}],
        mel:[[0,1.5,70],[1.5,.5,69],[2,2,65],[4,1,67],[5,1,69],[6,1,72],[7,1,67],[8,3,69]]},
      cap:'The note said he went into the water on his own. Its e\'s said otherwise.'},
  ],
};
