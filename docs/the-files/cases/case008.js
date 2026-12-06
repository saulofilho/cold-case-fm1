/* COLD CASE: THE FILES — FILE 008 · THE QUEEN OF HEARTS. The whole case in one file (the format: see case001.js).
   The story, the people and the song are invented.

   The night that ties the others: the queen of hearts was in a corner of FILES 001–007. This file stays SEALED
   until the player has taken all seven cards (sealed: 7). Its places are places from the earlier nights; its song
   is in the first night's key and tempo, F minor at 68, the whole band playing.

     1 THE CLUB      | G♭m9          | E♭7(♯11)   |  → D
     2 THE CORRIDOR  | Dmaj7(♯11)    | B♭7(♯11)   |  → A
     3 THE RECORDS   | Amaj7(♯11)    | B7(♯11)    |  → B♭
     4 THE PIER      | B♭7(♭9)       | A7(♯11)    |  → A♭
     5 THE CAR       | A♭m9(♭5)      | E7(♯11)    |  → E♭
     6 THE CEMETERY  | E♭maj7(♯11)   | G♭7(♯11)   |  → F, the end: Fm(maj9)

   Check it: node the-files/tools/seams.js 008 */
"use strict";
(self.CASES=self.CASES||{})['008']={
  file:'FILE 008',title:'THE QUEEN OF HEARTS',key:'F minor',bpm:68,swing:.62,level:0.9,sealed:7,
  intro:'Six panels. Seven nights with the same card in them. Find the order, and whoever left it.',
  end:{n:'Fm(maj9)',r:41,f:48,v:[52,55,56,60]},
  suspects:[
    {id:'haldane',name:'Vera Haldane',role:'deals at a private card table'},
    {id:'lisk',name:'Otto Lisk',role:'prints playing cards'},
    {id:'penrose',name:'Jack Penrose',role:'a private eye who worked all seven nights'},
    {id:'corso',name:'Mina Corso',role:'files the cold cases at the station'},
  ],
  culprit:'corso',proof:'records',
  verdict:{
    closed:"Mina Corso filed every cold case in this city and read each one first. She sold what the police knew to whoever paid, and left a queen of hearts where the job was done, so the buyer would know whom to thank.",
    motive:"That shows she had a reason. It doesn't show she left the cards.",
    wrong:"The night doesn't hang on that person. The case stays cold.",
    weak:"Right person, maybe. That clue won't hold up in front of a judge."},
  panels:[
    {id:'club',
      clue:{name:'the glass of milk',note:"Vera Haldane's table: she deals, and pays whoever tells her what the police will do next. A glass of milk at the empty chair, nobody's drink.",points:'haldane'},
      place:'THE CLUB',time:'9:00 PM',still:.6,
      scene:{set:'club',weather:{rain:.5},ink:'piano',red:'glass',props:[{k:'glass',x:86,y:103}]},
      part:{arr:{drums:1,piano:2},
        bars:[{n:'G♭m9',r:42,f:37,v:[52,56,57,61]},{n:'E♭7(♯11)',r:39,f:46,v:[55,57,60,61]}],
        mel:[[0,1.5,73],[1.5,.5,69],[2,2,68],[4,1,67],[5,1,70],[6,1.5,73],[7.5,.5,69],[8,2,74]]},
      cap:'At a private table upstairs, a game for people who like to know things first.'},
    {id:'corridor',
      clue:{name:'the key tag',note:"Room 404 again, booked tonight by O. Lisk. He prints playing cards. He says he prints cards, not names.",points:'lisk'},
      place:'THE CORRIDOR',time:'10:20 PM',still:1,
      scene:{set:'corridor',weather:{rain:.4},ink:'drums',red:'tag',props:['tag','tray']},
      part:{arr:{drums:2,piano:1},
        bars:[{n:'Dmaj7(♯11)',r:38,f:45,v:[54,56,57,61]},{n:'B♭7(♯11)',r:34,f:41,v:[52,55,56,62]}],
        mel:[[0,1,69],[1,1,73],[2,2,68],[4,1,74],[5,1,70],[6,1,65],[7,1,67],[8,2,69]]},
      cap:'Room 404 at the Corvin, one more time. The key on the outside of the door.'},
    {id:'records',
      clue:{name:'the seven decks',note:"In Mina Corso's drawer, seven decks of cards. The queen of hearts is gone from every one, a corner torn off each.",points:'corso'},
      place:'THE RECORDS ROOM',time:'11:40 PM',still:0,
      scene:{set:'records',weather:{rain:.3},ink:'horn',red:'card',props:['tab',{k:'card',x:96,y:92}]},
      part:{arr:{drums:0,piano:2},
        bars:[{n:'Amaj7(♯11)',r:45,f:40,v:[51,52,56,61]},{n:'B7(♯11)',r:35,f:42,v:[51,53,56,57]}],
        mel:[[0,1.5,73],[1.5,.5,71],[2,2,75],[4,1,71],[5,1,75],[6,1,77],[7,1,69],[8,2,70]]},
      cap:'Every cold case in the city comes through this room. Someone here reads them first.'},
    {id:'pier',
      clue:{name:'the line',note:"A bundle of police files on a line off the pier, soaked through. The knot is a docker's knot; Penrose worked the docks.",points:'penrose'},
      place:'THE PIER',time:'1:00 AM',still:2,
      scene:{set:'pier',weather:{rain:.6,fog:.5},ink:'bass',red:'rope',props:['buoy','rope']},
      part:{arr:{drums:1,piano:2},
        bars:[{n:'B♭7(♭9)',r:34,f:41,v:[53,56,59,62]},{n:'A7(♯11)',r:45,f:40,v:[51,54,55,61]}],
        mel:[[0,1,74],[1,1,71],[2,2,68],[4,1,73],[5,1,75],[6,1.5,76],[7.5,.5,73],[8,2,68]]},
      cap:'Somebody tried to sink seven files off the end of the pier.'},
    {id:'car',
      clue:{name:'the ticket',note:"A one-way ticket on the dashboard, out of town on the first train, in Vera Haldane's name. Her table is closed for good.",points:'haldane'},
      place:'THE CAR',time:'2:30 AM',still:.3,
      scene:{set:'car',weather:{rain:.8},ink:'bass',red:'ticket',props:[{k:'ticket',x:60,y:100}]},
      part:{arr:{drums:2,piano:2},
        bars:[{n:'A♭m9(♭5)',r:44,f:38,v:[54,58,59,62]},{n:'E7(♯11)',r:40,f:47,v:[56,58,61,62]}],
        mel:[[0,1,71],[1,1,74],[2,2,70],[4,1,68],[5,1,71],[6,1,70],[7,1,73],[8,2,75]]},
      cap:'Whoever bought the city\'s secrets was leaving it on the first train.'},
    {id:'cemetery',
      clue:{name:'the rose',note:"A rose on the grave of the clerk who had the records job before Mina Corso. He fell down the station stairs; nobody filed it.",points:'corso'},
      place:'THE CEMETERY',time:'5:00 AM',still:0,
      scene:{set:'cemetery',weather:{rain:.4,fog:.7},ink:'piano',red:'rose',props:['rose']},
      part:{arr:{drums:1,piano:2},
        bars:[{n:'E♭maj7(♯11)',r:39,f:46,v:[55,57,58,62]},{n:'G♭7(♯11)',r:42,f:37,v:[51,52,58,60]}],
        mel:[[0,1.5,70],[1.5,.5,74],[2,2,69],[4,1,73],[5,1,70],[6,1,72],[7,1,76],[8,3,77]]},
      cap:'At dawn, one rose for a man whose death was never filed.'},
  ],
};
