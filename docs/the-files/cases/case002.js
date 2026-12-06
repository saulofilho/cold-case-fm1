/* COLD CASE: THE FILES — FILE 002 · ROOM 404. The whole case in one file (the format: see case001.js).
   The story, the people and the song are invented.

   The song: A minor, 88 BPM, a little brighter on the ride. Panels in the RIGHT order; the game shuffles them.

     1 THE DINER     | D♭maj9      | E7(♯11)    |  → E♭
     2 THE CORRIDOR  | E♭m6        | C7(♯11)    |  → B
     3 THE ROOFTOP   | Bm(maj9)    | A♭7(♯11)   |  → G
     4 THE PLATFORM  | Gm9(♭5)     | D♭7(♯11)   |  → C
     5 THE PIER      | C°7         | E♭7(♯11)   |  → D
     6 THE RECORDS   | D7(♯11)     | B♭7(♯11)   |  → A, the end: Am(maj9)

   Check it: node the-files/tools/seams.js 002 */
"use strict";
(self.CASES=self.CASES||{})['002']={
  file:'FILE 002',title:'ROOM 404',key:'A minor',bpm:88,swing:.6,
  intro:'Six panels. One night at the Hotel Corvin. Find the order.',
  end:{n:'Am(maj9)',r:45,f:40,v:[52,56,59,60]},
  suspects:[
    {id:'pell',name:'Ada Pell',role:'carries stones for a jeweller'},
    {id:'brask',name:'Teo Brask',role:'night porter at the Corvin'},
    {id:'ostrow',name:'June Ostrow',role:'buys stones, no questions'},
    {id:'lind',name:'Carl Lind',role:'keeps a boat at the pier'},
  ],
  culprit:'pell',proof:'platform',
  verdict:{
    closed:"Ada Pell walked her own stones to the 2:15 and handed them to June Ostrow, then reported them stolen from 404. The insurance never paid.",
    motive:"That shows why. It doesn't put her anywhere that night.",
    wrong:"The night doesn't hang on that person. The case stays cold.",
    weak:"Right person, maybe. That clue won't hold up in front of a judge."},
  panels:[
    {id:'diner',
      thread:{x:106,y:64,beat:0,note:'propped against the napkins on the counter'},
      clue:{name:'the second cup',note:"Two coffees on Ada Pell's check. The cook says the other one was drunk by a woman in a grey hat.",points:'ostrow'},
      place:'THE DINER',time:'10:30 PM',still:.5,
      scene:{set:'diner',weather:{rain:.55},ink:'piano',red:'cup',props:['neon','cup']},
      part:{arr:{drums:1,piano:1},
        bars:[{n:'D♭maj9',r:37,f:44,v:[51,53,56,60]},{n:'E7(♯11)',r:40,f:47,v:[56,58,61,62]}],
        mel:[[0,1.5,65],[1.5,.5,68],[2,2,72],[4,1,70],[5,.5,68],[5.5,.5,66],[6,1.5,64],[7.5,.5,62],[8,2,63]]},
      cap:'Ada Pell ate a late supper across from the Hotel Corvin, her sample case under the stool.'},
    {id:'corridor',
      clue:{name:'the key tag',note:'The tag for 404 hung outside the door all night. Anyone on the fourth floor could have used it.',points:'brask'},
      place:'THE CORRIDOR',time:'11:45 PM',still:1,
      scene:{set:'corridor',weather:{rain:.3},ink:'drums',red:'tag',props:['tag','tray']},
      part:{arr:{drums:3,piano:1},
        bars:[{n:'E♭m6',r:39,f:46,v:[51,54,58,60]},{n:'C7(♯11)',r:36,f:43,v:[52,54,57,58]}],
        mel:[[0,1,66],[1,1,70],[2,1.5,72],[3.5,.5,70],[4,1,64],[5,1,66],[6,1,69],[7,.5,70],[7.5,.5,72],[8,2,71]]},
      cap:'Room 404. The key hung on the outside of the door until morning.'},
    {id:'rooftop',
      clue:{name:'the porter\'s coat',note:"A porter's coat on the ledge, wet through. Brask says he went up for a smoke and the wind took it.",points:'brask'},
      place:'THE ROOFTOP',time:'12:50 AM',still:.3,
      scene:{set:'rooftop',weather:{rain:.9},ink:'horn',red:'coat',props:['neon','coat']},
      part:{arr:{drums:2,piano:2},
        bars:[{n:'Bm(maj9)',r:35,f:42,v:[54,58,61,62]},{n:'A♭7(♯11)',r:44,f:39,v:[53,54,60,62]}],
        mel:[[0,2,73],[2,1,70],[3,1,66],[4.5,.5,72],[5,1,66],[6,1,68],[7,.5,65],[7.5,.5,66],[8,2,67]]},
      cap:'The night porter went up for a smoke and came down without his coat.'},
    {id:'platform',
      clue:{name:'the sample case',note:'A sample case on the 2:15 platform, stamped A.P. The 2:15 left with one passenger: J. Ostrow.',points:'pell'},
      place:'THE PLATFORM',time:'2:15 AM',still:0,
      scene:{set:'platform',weather:{rain:.7},ink:'bass',red:'case',props:['signal','case']},
      part:{arr:{drums:1,piano:2},
        bars:[{n:'Gm9(♭5)',r:43,f:37,v:[53,57,58,61]},{n:'D♭7(♯11)',r:37,f:44,v:[53,55,58,59]}],
        mel:[[0,1,70],[1,1,69],[2,2,65],[4,1.5,71],[5.5,.5,67],[6,1,65],[7,1,70],[8,2,72]]},
      cap:'One passenger for the 2:15. Somebody saw her to the train and stayed in the rain.'},
    {id:'pier',
      clue:{name:'the cut line',note:"A boat's line, cut clean. Lind's boat was out at 3:40; he says for eels.",points:'lind'},
      place:'THE PIER',time:'3:40 AM',still:2,
      scene:{set:'pier',weather:{rain:.5,fog:.5},ink:'drums',red:'rope',props:['buoy','rope']},
      part:{arr:{drums:2,piano:1},
        bars:[{n:'C°7',r:36,f:42,v:[51,54,57,60]},{n:'E♭7(♯11)',r:39,f:46,v:[55,57,60,61]}],
        mel:[[0,1.5,66],[1.5,.5,69],[2,2,72],[4,1,67],[5,.5,69],[5.5,.5,72],[6,1.5,61],[7.5,.5,63],[8,2,62]]},
      cap:'A boat went out with no lights. Its line was cut, not untied.'},
    {id:'records',
      clue:{name:'her file',note:"Ada Pell's policy: the stones insured a month ago, for twice what they are worth.",points:'pell'},
      place:'THE RECORDS ROOM',time:'5:30 AM',still:0,
      scene:{set:'records',weather:{rain:.2},ink:'piano',red:'tab',props:['tab']},
      part:{arr:{drums:0,piano:2},
        bars:[{n:'D7(♯11)',r:38,f:45,v:[54,56,59,60]},{n:'B♭7(♯11)',r:34,f:41,v:[52,55,56,62]}],
        mel:[[0,1,66],[1,1,68],[2,2,72],[4,1,74],[5,1,72],[6,1,68],[7,.5,67],[7.5,.5,70],[8,3,71]]},
      cap:"By dawn the stones were reported stolen. Her policy had been taken out a month before."},
  ],
};
