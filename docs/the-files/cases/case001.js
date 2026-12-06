/* COLD CASE: THE FILES — FILE 001 · TICKET 41. The whole case in one file: the night, its six panels, its song.
   The story, the people and the song are invented.

   The song: F minor, 68 BPM, swung. Panels are listed in the RIGHT order; the game shuffles them.
   Every panel's second bar is a dominant a half step above the next panel's root, so it promises one root only:

     1 THE OFFICE    | E♭m6        | A7(♯11)    |  → A♭
     2 THE CLUB      | A♭m6        | F7(♯11)    |  → E
     3 THE ALLEY     | Em(maj9)    | C7(♯11)    |  → B
     4 THE CAR       | B°7         | E♭7(♯11)   |  → D
     5 THE CEMETERY  | D13(♭9)     | A♭7(♯11)   |  → G
     6 THE STATION   | Gm9(♭5)     | G♭7(♯11)   |  → F, the end: Fm(maj9)

   At every wrong seam the promised root (the bass) and the trumpet's landing note (its note at beat 8) clash with
   the chord the new panel really plays: `node the-files/tools/seams.js` checks all thirty.

   Chords: n name, r bass root, f the bass's other note, v the piano's voicing (MIDI).
   mel: the trumpet, [beat, length, MIDI]; beats 0–8 from the panel's start; the note at beat 8 is the landing.
   arr: drums 0 none, 1 brushes, 2 ride, 3 kick and snare only; piano 1 comps, 2 holds. still: the beat each
   panel's picture rests on before the band plays it.

   The evidence (Phase 2): each panel's red object is a clue. LOOK at the panel full size and take it while it is
   red (it is red only while the panel's ink voice plays). clue: name, the notebook's note, and who it points at.
   To close the case, ACCUSE the culprit with the one clue that proves it (proof); anything else leaves it COLD. */
"use strict";
(self.CASES=self.CASES||{})['001']={
  file:'FILE 001',title:'TICKET 41',key:'F minor',bpm:68,swing:.62,level:0.8,
  intro:'Six panels. One night at the Blue Lantern. Find the order.',
  suspects:[
    {id:'brandt',name:'Lou Brandt',role:'owns the Blue Lantern'},
    {id:'vale',name:'Rita Vale',role:'works the coat check'},
    {id:'moreno',name:'Sal Moreno',role:'drives a night cab'},
    {id:'shaw',name:'Nina Shaw',role:'sings the late set'},
  ],
  culprit:'brandt',proof:'cemetery',
  verdict:{
    closed:"Lou Brandt wore his bookkeeper's coat out of his own club, took the page that named him to Hollins Hill and buried it. He kept one glove. Walt Danner was never seen again.",
    motive:"That shows why. It doesn't put him anywhere that night.",
    wrong:"The night doesn't hang on that person. The case stays cold.",
    weak:"Right person, maybe. That clue won't hold up in front of a judge."},
  end:{n:'Fm(maj9)',r:41,f:48,v:[56,60,64,67]},
  panels:[
    {id:'office',
      clue:{name:'the ledger',note:"Danner's ledger. One page in another hand: 'L.B. — 2,000, cash, no receipt.'",points:'brandt'},place:'THE OFFICE',time:'9:50 PM',still:0,
      scene:{set:'office',weather:{rain:.35},ink:'piano',red:'ledger',
        props:['no-papers','ember',{k:'ledger',x:63,y:82},{k:'clock',x:106,y:24}]},
      part:{arr:{drums:0,piano:2},
        bars:[{n:'E♭m6',r:39,f:46,v:[54,58,60,63]},{n:'A7(♯11)',r:45,f:40,v:[55,61,63,66]}],
        mel:[[0,1.5,63],[1.5,.5,66],[2,1,70],[3,1,72],[4.5,.5,73],[5,1,69],[6,1,66],[7,.5,67],[7.5,.5,69],[8,2,68]]},
      cap:"Walt Danner kept the Blue Lantern's books. Tonight one page had a name on it he hadn't written."},
    {id:'club',
      clue:{name:'ticket 41',note:'A coat-check stub, number 41, on the table by the stage. The counter had written 41 twice.',points:'vale'},place:'THE CLUB',time:'11:15 PM',still:.6,
      scene:{set:'club',weather:{rain:.5},ink:'horn',red:'ticket',
        props:[{k:'ticket',x:84,y:106},{k:'glass',x:12,y:103}]},
      part:{arr:{drums:1,piano:1},
        bars:[{n:'A♭m6',r:44,f:39,v:[51,53,56,59]},{n:'F7(♯11)',r:41,f:48,v:[51,57,59,62]}],
        mel:[[.5,.5,63],[1,1,65],[2,2,68],[4,1,69],[5,.5,71],[5.5,.5,69],[6,1.5,63],[7.5,.5,68],[8,2,67]]},
      cap:'He checked his coat at eleven. Ticket 41. The girl at the counter wrote the number twice.'},
    {id:'alley',
      thread:{x:110,y:40,beat:2,note:'stuck in the bricks by the back door'},
      clue:{name:'the red scarf',note:'Red silk. The club sells them at the bar; the singer wears one on stage.',points:'shaw'},place:'THE ALLEY',time:'12:40 AM',still:37,
      scene:{set:'alley',weather:{rain:.7},ink:'drums',red:'scarf',props:['scarf']},
      part:{arr:{drums:1,piano:1},
        bars:[{n:'Em(maj9)',r:40,f:47,v:[55,59,63,66]},{n:'C7(♯11)',r:36,f:43,v:[52,54,57,58]}],
        mel:[[0,2,66],[2,1,71],[3,1,75],[4.5,.5,70],[5,1,66],[6,1,64],[7,.5,64],[7.5,.5,63],[8,2,62]]},
      cap:"A man in Danner's coat went out the back way, a red scarf up to his eyes."},
    {id:'car',
      clue:{name:'the meter',note:'The meter ran 12:45 to 3:30: a fare to Hollins Hill and back. The driver says the fare paid in a dead man\'s coat.',points:'moreno'},place:'THE CAR',time:'1:30 AM',still:.3,
      scene:{set:'car',weather:{rain:.85},ink:'bass',red:'meter',props:[{k:'meter',x:76,y:100}]},
      part:{arr:{drums:2,piano:2},
        bars:[{n:'B°7',r:35,f:41,v:[50,53,56,59]},{n:'E♭7(♯11)',r:39,f:46,v:[55,57,60,61]}],
        mel:[[0,1,68],[1,.5,65],[1.5,1.5,62],[3,1,59],[4,1,67],[5,.5,69],[5.5,.5,72],[6,1.5,73],[7.5,.5,67],[8,2,66]]},
      cap:'A cab sat on Mercer Street with the meter running and nobody in the back.'},
    {id:'cemetery',
      clue:{name:'the glove',note:"A man's driving glove, small, stitched inside: L.B.",points:'brandt'},place:'THE CEMETERY',time:'3:10 AM',still:0,
      scene:{set:'cemetery',weather:{rain:.5,fog:.6},ink:'piano',red:'glove',props:[{k:'glove',x:45,y:99}]},
      part:{arr:{drums:0,piano:2},
        bars:[{n:'D13(♭9)',r:38,f:45,v:[54,59,60,63]},{n:'A♭7(♯11)',r:44,f:39,v:[54,60,62,65]}],
        mel:[[0,1,71],[1,.5,72],[1.5,1.5,75],[3,1,66],[4.5,.5,72],[5,1,74],[6,1,66],[7,.5,66],[7.5,.5,68],[8,2,67]]},
      cap:'Somebody buried a book on Hollins Hill and left one glove on the stone.'},
    {id:'station',
      clue:{name:'the statement',note:"Rita Vale's statement: ticket 41 never claimed. Written in pencil, in words she doesn't use.",points:'vale'},place:'THE STATION',time:'6:00 AM',still:.5,
      scene:{set:'station',weather:{rain:.15},ink:'horn',red:'folder',props:[{k:'ticket',x:66,y:58}]},
      part:{arr:{drums:3,piano:1},
        bars:[{n:'Gm9(♭5)',r:43,f:37,v:[53,57,58,61]},{n:'G♭7(♯11)',r:42,f:49,v:[52,58,60,63]}],
        mel:[[0,1.5,70],[1.5,.5,67],[2,1,65],[3,1,61],[4.5,.5,70],[5,1,72],[6,1,68],[7,.5,65],[7.5,.5,63],[8,3,64]]},
      cap:"The coat girl said ticket 41 was never claimed. Her statement said it in somebody else's words."},
  ],
};
