/* COLD CASE: THE FILES — FILE 007 · TEN COUNT. The whole case in one file (the format: see case001.js).
   The story, the people and the song are invented.

   The song: C♯ minor, 112 BPM; the drums lead, the trumpet only answers. Panels in the RIGHT order; the game shuffles them.

     1 THE OFFICE    | Cm6           | B7(♯11)    |  → B♭
     2 THE CORRIDOR  | B♭m9          | E♭7(♯11)   |  → D
     3 THE ALLEY     | Dm6           | G7(♯11)    |  → G♭
     4 THE DINER     | G♭m9(♭5)      | F7(♯11)    |  → E
     5 THE PLATFORM  | E13(♭9)       | C7(♯11)    |  → B
     6 THE CAR       | B°7           | D7(♯11)    |  → C♯, the end: C♯m(maj9)

   Check it: node the-files/tools/seams.js 007 */
"use strict";
(self.CASES=self.CASES||{})['007']={
  file:'FILE 007',title:'TEN COUNT',key:'C♯ minor',bpm:112,swing:.56,feature:'drums',level:-1,
  intro:'Six panels. One fighter down in the eighth. Find the order.',
  end:{n:'C♯m(maj9)',r:37,f:44,v:[51,52,56,60]},
  suspects:[
    {id:'brenner',name:'Sol Brenner',role:'promotes the fights'},
    {id:'rudd',name:'Cass Rudd',role:"trains Joe Marek, the favourite"},
    {id:'amory',name:'Dutch Amory',role:"works the other fighter's corner"},
    {id:'fane',name:'Lila Fane',role:'takes bets for a book downtown'},
  ],
  culprit:'rudd',proof:'platform',
  verdict:{
    closed:"Cass Rudd cut his own fighter's water with sleeping drops and bet against him in round eight. He was on the 12:30 with the bottle before Joe Marek could stand up.",
    motive:"That shows he was close to the fighter. It doesn't show what was in the water.",
    wrong:"The night doesn't hang on that person. The case stays cold.",
    weak:"Right person, maybe. That clue won't hold up in front of a judge."},
  panels:[
    {id:'office',
      clue:{name:'the ledger',note:"Brenner's books: the gate sold twice over. He made money whoever went down.",points:'brenner'},
      place:'THE OFFICE',time:'7:00 PM',still:0,
      scene:{set:'office',weather:{rain:.4},ink:'drums',red:'ledger',
        props:['no-papers','ember',{k:'ledger',x:63,y:82},{k:'clock',x:106,y:24}]},
      part:{arr:{drums:3,piano:1},
        bars:[{n:'Cm6',r:36,f:43,v:[51,55,57,60]},{n:'B7(♯11)',r:35,f:42,v:[51,53,56,57]}],
        mel:[[0,1,67],[1,.5,70],[1.5,.5,72],[2,2,75],[4,1,75],[5,1,71],[6,1.5,69],[7.5,.5,68],[8,2,70]]},
      cap:'The promoter counted the gate before the first bell.'},
    {id:'corridor',
      thread:{x:12,y:100,beat:3,note:'on the carpet by the skirting board'},
      clue:{name:'the tray',note:"A jug of water sent up to Joe Marek's room at 8:10, signed for by C. Rudd. Marek drank it before the fight.",points:'rudd'},
      place:'THE CORRIDOR',time:'8:10 PM',still:1,
      scene:{set:'corridor',weather:{rain:.4},ink:'drums',red:'tray',props:['tray']},
      part:{arr:{drums:3,piano:1},
        bars:[{n:'B♭m9',r:34,f:41,v:[53,56,60,61]},{n:'E♭7(♯11)',r:39,f:46,v:[55,57,60,61]}],
        mel:[[0,1.5,73],[1.5,.5,72],[2,2,68],[4,1,67],[5,1,70],[6,1,73],[7,1,69],[8,2,74]]},
      cap:'Up at the hotel, the favourite rested and drank what his trainer sent up.'},
    {id:'alley',
      clue:{name:'the umbrella',note:"Dutch Amory under a red umbrella at the arena's back door, talking to the referee. He says about the weather.",points:'amory'},
      place:'THE ALLEY',time:'9:40 PM',still:37,
      scene:{set:'alley',weather:{rain:.8},ink:'drums',red:'umbrella',props:['umbrella']},
      part:{arr:{drums:3,piano:1},
        bars:[{n:'Dm6',r:38,f:45,v:[53,57,59,62]},{n:'G7(♯11)',r:43,f:38,v:[52,53,59,61]}],
        mel:[[0,1,69],[1,1,71],[2,2,74],[4,1,73],[5,1,71],[6,1.5,65],[7.5,.5,67],[8,2,66]]},
      cap:'Behind the arena, the other corner talked to the referee under one umbrella.'},
    {id:'diner',
      clue:{name:'the envelope',note:"Lila Fane at the counter at 10:50, paying out from a thick envelope. Her book took the bets that said round eight.",points:'fane'},
      place:'THE DINER',time:'10:50 PM',still:.5,
      scene:{set:'diner',weather:{rain:.6},ink:'piano',red:'cup',props:['neon','cup']},
      part:{arr:{drums:3,piano:1},
        bars:[{n:'G♭m9(♭5)',r:42,f:48,v:[52,56,57,60]},{n:'F7(♯11)',r:41,f:48,v:[51,57,59,62]}],
        mel:[[0,1,69],[1,1,72],[2,2,76],[4,1,75],[5,1,71],[6,1,69],[7,1,63],[8,2,64]]},
      cap:'Joe Marek went down in the eighth. Across the street, somebody paid out.'},
    {id:'platform',
      clue:{name:"the trainer's bag",note:"Rudd's bag on the 12:30, and in it sleeping drops, half gone, on a prescription in Marek's name. Marek never had one.",points:'rudd'},
      place:'THE PLATFORM',time:'12:30 AM',still:0,
      scene:{set:'platform',weather:{rain:.7},ink:'bass',red:'case',props:['signal','case']},
      part:{arr:{drums:3,piano:2},
        bars:[{n:'E13(♭9)',r:40,f:47,v:[53,56,61,62]},{n:'C7(♯11)',r:36,f:43,v:[52,54,57,58]}],
        mel:[[0,1,68],[1,1,71],[2,2,73],[4,1,72],[5,1,70],[6,1,66],[7,1,67],[8,2,71]]},
      cap:"The trainer didn't wait for his fighter to wake up. He caught the 12:30."},
    {id:'car',
      clue:{name:'the lights',note:"A patrol car stopped Brenner's car at 3:30. The night's gate was in the trunk in cash, not in the bank.",points:'brenner'},
      place:'THE CAR',time:'3:30 AM',still:.3,
      scene:{set:'car',weather:{rain:.6},ink:'drums',red:'siren',props:['siren']},
      part:{arr:{drums:3,piano:1},
        bars:[{n:'B°7',r:35,f:41,v:[53,56,59,62]},{n:'D7(♯11)',r:38,f:45,v:[54,56,59,60]}],
        mel:[[0,1,71],[1,1,74],[2,2,77],[4,1,72],[5,1,68],[6,1,66],[7,1,69],[8,3,73]]},
      cap:'By the end of the night the gate was in a trunk and the favourite was still asleep.'},
  ],
};
