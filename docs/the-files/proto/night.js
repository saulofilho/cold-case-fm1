/* COLD CASE: THE FILES — Phase 0. FILE 000 · THE LAST SET. One night, four panels, two bars each.

   How the song checks the order
   -----------------------------
   Every panel's second bar is a dominant chord a half step ABOVE the next panel's root (a tritone substitution),
   so each panel promises one next root and nothing else:

     1 CLUB     | B♭m6       | F7(♯11)    |  → E
     2 ALLEY    | E7(♯9)     | G7(♯11)    |  → G♭
     3 CAR      | G♭maj9     | B♭9(♯11)   |  → A
     4 STATION  | Am7(♭5)    | D♭7(♯11)   |  → C, the end: Cm(maj9)

   The band plays what the last panel promised: at each seam the bass lands on the promised root and the trumpet
   lands its phrase on the promised note, while the piano plays the chord the new panel really has. At a right seam
   they agree. At a wrong seam the bass and the trumpet clash with the piano (a minor second or a tritone in every
   one of the twelve wrong pairs, checked by tools/seams.js), the bass player corrects on beat 2, and the record
   skips. The bass's last note in every panel is a half step BELOW the promised root (with the bar's root a half step
   above, it is an enclosure: it points at one note).

   MIDI numbers. Beats count from the panel's start (0–8). A note at beat 8 is the landing: it sounds on the next
   panel's first beat, whatever that panel is. */
"use strict";
const CASE={
  file:'FILE 000',title:'THE LAST SET',bpm:76,
  end:{n:'Cm(maj9)',r:36,f:43,v:[51,55,59,62]},
  panels:[
    {id:0,scene:3,place:'THE CLUB',time:'1:10 AM',ink:'horn',arr:{drums:1,piano:1},
      bars:[{n:'B♭m6',r:34,f:41,v:[49,53,55,58]},{n:'F7(♯11)',r:41,f:48,v:[51,57,59,62]}],
      mel:[[0,1,65],[1,.5,67],[1.5,.5,65],[2,2,61],[4.5,.5,63],[5,.5,65],[5.5,.5,69],[6,1.5,72],[7.5,.5,65],[8,2,64]],
      cap:'The horn played the last tune twice. Somebody at the back was meant to hear it.'},
    {id:1,scene:1,place:'THE ALLEY',time:'1:35 AM',ink:'drums',arr:{drums:1,piano:1},
      bars:[{n:'E7(♯9)',r:40,f:47,v:[50,56,59,67]},{n:'G7(♯11)',r:43,f:50,v:[53,59,61,64]}],
      mel:[[.5,.5,67],[1,.5,68],[1.5,1.5,71],[3,1,74],[4,1.5,71],[5.5,.5,73],[6,1,74],[7,.5,71],[7.5,.5,67],[8,2,66]],
      cap:"A red umbrella went out the side door. The horn player didn't own one."},
    {id:2,scene:2,place:'THE CAR',time:'2:50 AM',ink:'bass',arr:{drums:2,piano:2},
      bars:[{n:'G♭maj9',r:42,f:49,v:[53,56,58,61]},{n:'B♭9(♯11)',r:46,f:41,v:[50,56,60,64]}],
      mel:[[0,1.5,70],[1.5,.5,72],[2,2,70],[4.5,.5,68],[5,1,65],[6,1,62],[7,.5,68],[7.5,.5,70],[8,2,69]],
      cap:'Across the street a car sat with its engine off and its wipers on.'},
    {id:3,scene:4,place:'THE STATION',time:'6:05 AM',ink:'piano',arr:{drums:3,piano:1},
      bars:[{n:'Am7(♭5)',r:33,f:39,v:[51,55,57,60]},{n:'D♭7(♯11)',r:37,f:44,v:[53,55,59,63]}],
      mel:[[0,1,72],[1,.5,67],[1.5,1.5,63],[4,1,65],[5,.66,68],[5.66,.34,71],[6,1.5,73],[7.5,.5,73],[8,3,72]],
      cap:'The driver said he was home by two. His wipers said otherwise.'},
  ],
};
/* what each panel promises: the next panel's first root, or the end's */
CASE.panels.forEach((p,i)=>{const nx=CASE.panels[i+1];p.next=nx?nx.id:'END';p.nextR=nx?nx.bars[0].r:CASE.end.r;});
