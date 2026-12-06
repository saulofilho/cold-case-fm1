/* COLD CASE: THE FILES — FILE 003 · BLOWN. The whole case in one file (the format: see case001.js).
   The story, the people and the song are invented.

   The song: E minor, 120 BPM, a stakeout on the ride. Panels in the RIGHT order; the game shuffles them.

     1 THE CAR       | Cm9         | A♭7(♯11)   |  → G
     2 THE ROOFTOP   | Gm6         | E7(♯11)    |  → E♭
     3 THE ALLEY     | E♭7(♯11)    | B♭7(♯11)   |  → A
     4 THE PLATFORM  | A°7         | D7(♯11)    |  → D♭
     5 THE DINER     | D♭m6        | G7(♯11)    |  → G♭
     6 THE STATION   | G♭m9(♭5)    | F7(♯11)    |  → E, the end: Em(maj9)

   Check it: node the-files/tools/seams.js 003 */
"use strict";
(self.CASES=self.CASES||{})['003']={
  file:'FILE 003',title:'BLOWN',key:'E minor',bpm:120,swing:.58,level:-0.5,
  intro:'Six panels. One stakeout, blown. Find the order.',
  end:{n:'Em(maj9)',r:40,f:47,v:[51,54,55,59]},
  suspects:[
    {id:'harlan',name:'Vic Harlan',role:'runs a book; the man we watched'},
    {id:'kraus',name:'Benny Kraus',role:'informs, for a price'},
    {id:'sorel',name:'Dot Sorel',role:'drives for Harlan'},
    {id:'coyle',name:'Lt. Ray Coyle',role:'ran the stakeout'},
  ],
  culprit:'coyle',proof:'diner',
  verdict:{
    closed:"Lt. Ray Coyle sold the stakeout to Vic Harlan, then drank a coffee by the train that took him out of town. He was home in bed, he said.",
    motive:"That shows something was wrong. It doesn't put him anywhere that night.",
    wrong:"The night doesn't hang on that person. The case stays cold.",
    weak:"Right person, maybe. That clue won't hold up in front of a judge."},
  panels:[
    {id:'car',
      thread:{x:30,y:7,beat:1,note:'tucked in the sun visor'},
      clue:{name:'the lights in the mirror',note:'A patrol car flashed its lights twice behind us and drove on. No patrol was logged on that street.',points:'coyle'},
      place:'THE CAR',time:'11:20 PM',still:.3,
      scene:{set:'car',weather:{rain:.6},ink:'bass',red:'siren',props:['siren']},
      part:{arr:{drums:2,piano:1},
        bars:[{n:'Cm9',r:36,f:43,v:[51,55,58,62]},{n:'A♭7(♯11)',r:44,f:39,v:[53,54,60,62]}],
        mel:[[0,.5,67],[.5,.5,70],[1,1,74],[2,.5,72],[2.5,1.5,70],[4,1,72],[5,.5,74],[5.5,.5,72],[6,1,66],[7,.5,65],[7.5,.5,68],[8,2,67]]},
      cap:"We watched Vic Harlan's window from a parked car. Behind us a patrol car flashed twice and drove on."},
    {id:'rooftop',
      clue:{name:'the sign',note:'Somebody on the roof worked the HOTEL sign: dark, light, dark. Kraus had the key to that roof.',points:'kraus'},
      place:'THE ROOFTOP',time:'11:55 PM',still:.6,
      scene:{set:'rooftop',weather:{rain:.8},ink:'horn',red:'neon',props:['neon']},
      part:{arr:{drums:2,piano:2},
        bars:[{n:'Gm6',r:43,f:38,v:[52,55,58,62]},{n:'E7(♯11)',r:40,f:47,v:[56,58,61,62]}],
        mel:[[0,1,74],[1,.5,70],[1.5,.5,67],[2,1,64],[3,1,67],[4,.5,68],[4.5,.5,71],[5,1,74],[6,1,73],[7,.5,71],[7.5,.5,70],[8,2,69]]},
      cap:"Across the street the HOTEL sign went dark three times. Then Harlan's light went out."},
    {id:'alley',
      clue:{name:'the red umbrella',note:"Harlan went out the back under a red umbrella. He only uses the back door when he's been told about the front.",points:'harlan'},
      place:'THE ALLEY',time:'12:30 AM',still:37,
      scene:{set:'alley',weather:{rain:.9},ink:'drums',red:'umbrella',props:['umbrella']},
      part:{arr:{drums:2,piano:1},
        bars:[{n:'E♭7(♯11)',r:39,f:46,v:[55,57,60,61]},{n:'B♭7(♯11)',r:34,f:41,v:[52,55,56,62]}],
        mel:[[0,1,67],[1,1,69],[2,1,72],[3,1,73],[4,1,74],[5,.5,70],[5.5,.5,68],[6,1,67],[7,.5,64],[7.5,.5,68],[8,2,69]]},
      cap:'He left by the back, under a red umbrella, as if he knew where we were parked.'},
    {id:'platform',
      clue:{name:'the signal',note:"The 1:05 was held at the signal for six minutes. Sorel's car was parked by the crossing.",points:'sorel'},
      place:'THE PLATFORM',time:'1:05 AM',still:0,
      scene:{set:'platform',weather:{rain:.7},ink:'bass',red:'signal',props:['signal','case']},
      part:{arr:{drums:1,piano:2},
        bars:[{n:'A°7',r:45,f:39,v:[51,54,57,60]},{n:'D7(♯11)',r:38,f:45,v:[54,56,59,60]}],
        mel:[[0,1.5,72],[1.5,.5,75],[2,2,69],[4,1,66],[5,.5,68],[5.5,.5,71],[6,1,74],[7,.5,72],[7.5,.5,69],[8,2,68]]},
      cap:'The 1:05 waited at the signal for six minutes. Then it left with him.'},
    {id:'diner',
      clue:{name:"the lieutenant's cup",note:"At the station diner at 1:40, a coffee still warm and a lieutenant's hat on the next stool. The cook knows Coyle by name.",points:'coyle'},
      place:'THE DINER',time:'1:40 AM',still:.5,
      scene:{set:'diner',weather:{rain:.4},ink:'piano',red:'cup',props:['neon','cup']},
      part:{arr:{drums:1,piano:1},
        bars:[{n:'D♭m6',r:37,f:44,v:[52,56,58,61]},{n:'G7(♯11)',r:43,f:38,v:[52,53,59,61]}],
        mel:[[0,1,68],[1,1,70],[2,1.5,73],[3.5,.5,71],[4,1,71],[5,1,73],[6,1,65],[7,.5,67],[7.5,.5,65],[8,2,64]]},
      cap:"At the counter of the station diner: a lieutenant's hat and a cup of coffee, still warm."},
    {id:'station',
      clue:{name:'the log',note:"The stakeout log, signed by Lt. Coyle. The hour from midnight to one is in a different ink.",points:'coyle'},
      place:'THE STATION',time:'4:00 AM',still:.5,
      scene:{set:'station',weather:{rain:.2},ink:'horn',red:'folder',props:[]},
      part:{arr:{drums:3,piano:1},
        bars:[{n:'G♭m9(♭5)',r:42,f:48,v:[52,56,57,60]},{n:'F7(♯11)',r:41,f:48,v:[51,57,59,62]}],
        mel:[[0,1.5,69],[1.5,.5,72],[2,2,76],[4,1,75],[5,1,74],[6,1,71],[7,.5,69],[7.5,.5,72],[8,3,71]]},
      cap:'The log said the stakeout was blown by bad luck. One hour of it was written later.'},
  ],
};
