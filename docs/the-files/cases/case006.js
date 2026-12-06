/* COLD CASE: THE FILES — FILE 006 · SECOND SHIFT. The whole case in one file (the format: see case001.js).
   The story, the people and the song are invented.

   The song: B minor, 104 BPM; the bass leads, kick and snare under it. Panels in the RIGHT order; the game shuffles them.

     1 THE RECORDS   | Fm9           | E♭7(♯11)   |  → D
     2 THE STATION   | D°7           | B♭7(♯11)   |  → A
     3 THE CORRIDOR  | Am9(♭5)       | D7(♯11)    |  → D♭
     4 THE CEMETERY  | D♭maj9        | A7(♯11)    |  → A♭
     5 THE DINER     | A♭maj7(♯11)   | F7(♯11)    |  → E
     6 THE CAR       | E7(♭9)        | C7(♯11)    |  → B, the end: Bm(maj9)

   Check it: node the-files/tools/seams.js 006 */
"use strict";
(self.CASES=self.CASES||{})['006']={
  file:'FILE 006',title:'SECOND SHIFT',key:'B minor',bpm:104,swing:.57,feature:'bass',level:-1.6,
  intro:'Six panels. One file gone from this room. Find the order.',
  end:{n:'Bm(maj9)',r:35,f:42,v:[54,58,61,62]},
  suspects:[
    {id:'ober',name:'Sgt. Walt Ober',role:'keeps the front desk'},
    {id:'fenn',name:'Iris Fenn',role:'works the day shift in records'},
    {id:'kell',name:'Ruth Kell',role:'night clerk at the Hotel Corvin'},
    {id:'strand',name:'Nico Strand',role:'writes crime for the morning paper'},
  ],
  culprit:'ober',proof:'car',
  verdict:{
    closed:"Sgt. Walt Ober took file 1187 off the shelf, let himself into room 210 with the station's own key, and drove what was left of it to the river at dawn.",
    motive:"That shows he could have. It doesn't put him anywhere that night.",
    wrong:"The night doesn't hang on that person. The case stays cold.",
    weak:"Right person, maybe. That clue won't hold up in front of a judge."},
  panels:[
    {id:'records',
      clue:{name:'the sign-out card',note:"File 1187 is gone. The sign-out card says I. FENN, in block capitals she never uses.",points:'fenn'},
      place:'THE RECORDS ROOM',time:'7:00 PM',still:0,
      scene:{set:'records',weather:{rain:.3},ink:'bass',red:'tab',props:['tab']},
      part:{arr:{drums:3,piano:1},
        bars:[{n:'Fm9',r:41,f:48,v:[51,55,56,60]},{n:'E♭7(♯11)',r:39,f:46,v:[55,57,60,61]}],
        mel:[[0,2,72],[3,1,68],[4,2,67],[6,1,69],[7,1,61],[8,2,62]]},
      cap:'When the second shift came on, file 1187 was already gone.'},
    {id:'station',
      thread:{x:84,y:72,beat:2,note:'on the floor by the table leg'},
      clue:{name:'the empty folder',note:"File 1187's folder, empty, in the interview room. Only the desk sergeant keeps that key.",points:'ober'},
      place:'THE STATION',time:'8:30 PM',still:.5,
      scene:{set:'station',weather:{rain:.4},ink:'horn',red:'folder',props:[]},
      part:{arr:{drums:3,piano:1},
        bars:[{n:'D°7',r:38,f:44,v:[53,56,59,62]},{n:'B♭7(♯11)',r:34,f:41,v:[52,55,56,62]}],
        mel:[[0,2,65],[2,2,68],[4,1,64],[5,1,67],[6,1.5,70],[7.5,.5,68],[8,2,69]]},
      cap:'Its folder turned up in the interview room, empty, behind a locked door.'},
    {id:'corridor',
      clue:{name:'the key tag',note:"The tag for room 210 at the Corvin. Ruth Kell, the night clerk, says she never gave that key out.",points:'kell'},
      place:'THE CORRIDOR',time:'10:15 PM',still:1,
      scene:{set:'corridor',weather:{rain:.4},ink:'drums',red:'tag',props:['tag']},
      part:{arr:{drums:3,piano:1},
        bars:[{n:'Am9(♭5)',r:45,f:39,v:[51,55,59,60]},{n:'D7(♯11)',r:38,f:45,v:[54,56,59,60]}],
        mel:[[0,2,72],[2,1,71],[3,1,67],[4,2,66],[6,1,68],[7,1,71],[8,2,68]]},
      cap:"At the Corvin, somebody let himself into room 210 with the station's own key."},
    {id:'cemetery',
      clue:{name:'the rose',note:"A rose on the grave of the girl file 1187 was about. Her brother writes for the morning paper.",points:'strand'},
      place:'THE CEMETERY',time:'12:40 AM',still:0,
      scene:{set:'cemetery',weather:{rain:.5,fog:.6},ink:'bass',red:'rose',props:['rose']},
      part:{arr:{drums:1,piano:2},
        bars:[{n:'D♭maj9',r:37,f:44,v:[51,53,56,60]},{n:'A7(♯11)',r:45,f:40,v:[51,54,55,61]}],
        mel:[[0,2,68],[2,2,72],[4,1,73],[5,1,75],[6,1.5,73],[7.5,.5,75],[8,2,74]]},
      cap:'A reporter laid a rose for the sister case 1187 was about.'},
    {id:'diner',
      clue:{name:'the second coffee',note:"Strand's notebook by his cup: '1187: ask about the key ring.' He paid for two coffees and drank one.",points:'strand'},
      place:'THE DINER',time:'2:20 AM',still:.5,
      scene:{set:'diner',weather:{rain:.6},ink:'piano',red:'cup',props:['neon','cup']},
      part:{arr:{drums:3,piano:1},
        bars:[{n:'A♭maj7(♯11)',r:44,f:39,v:[51,55,60,62]},{n:'F7(♯11)',r:41,f:48,v:[51,57,59,62]}],
        mel:[[0,2,72],[2,2,74],[4,1,69],[5,1,74],[6,1.5,75],[7.5,.5,69],[8,2,71]]},
      cap:'He wrote one question in his notebook and paid for two coffees.'},
    {id:'car',
      clue:{name:'the patrol lights',note:"A patrol car by the river at 4:50, lights on. The yard log says car 9 never went out. Ober signed the log, and drove car 9 home.",points:'ober'},
      place:'THE CAR',time:'4:50 AM',still:.3,
      scene:{set:'car',weather:{rain:.7},ink:'bass',red:'siren',props:['siren']},
      part:{arr:{drums:3,piano:2},
        bars:[{n:'E7(♭9)',r:40,f:47,v:[53,56,59,62]},{n:'C7(♯11)',r:36,f:43,v:[52,54,57,58]}],
        mel:[[0,2,68],[2,1,71],[3,1,74],[4,2,70],[6,1,69],[7,1,64],[8,3,66]]},
      cap:'A patrol car sat by the river with its lights on. The yard log says it never went out.'},
  ],
};
