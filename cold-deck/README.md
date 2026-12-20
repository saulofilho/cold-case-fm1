# COLD DECK

Klondike solitaire in the COLD CASE city, played with a 52-card pixel-art deck. A *cold deck* is the stacked
deck a cheat swaps onto the table; here every deal is a case number, and the same number always deals the same
cards. Vanilla JS, no build step. The pages live in [`docs/cold-deck/`](../docs/cold-deck/); the tools and checks
here. (The plan, `PLAN.md`, stays local, like the firmware's.)

**[Play](https://saulofilho.github.io/cold-case-fm1/cold-deck/play/)** ·
[the deck sheet](https://saulofilho.github.io/cold-case-fm1/cold-deck/sheet/) ·
[about](https://saulofilho.github.io/cold-case-fm1/cold-deck/) · locally <http://localhost:9153/cold-deck/>
(launch config `cold-deck`).

![A case at the table, forty moves in](../docs/cold-deck/img/table.png)

## How to play

Klondike: build the four foundations up by suit from the ace to the king. On the seven piles, cards go down one rank
at a time in alternate colours, and only a king goes to an empty pile. Draw from the stock one card or three at a
time, and turn the waste back over as often as you like.

- **Mouse or touch:** click a card (or a run) and it goes to the best place; or drag it. Click the stock to draw.
- **Keyboard:** arrows to move, Enter to pick up and put down, M best place, Esc put back, D draw, A all up,
  U undo, N new case, F case files, S settings.
- **The case number** is the deal: open any number from the bar, or share one and get the same cards.
- **Settings:** auto up (safe cards go up by themselves), still (no motion), sound, rain.

![The whole deck: 52 cards in four rows and the back](../docs/cold-deck/img/deck-sheet.png)

![The black deck: the same 52 cards turned to the dark, a scene behind each suit, and the car at 3 AM on the back](../docs/cold-deck/img/deck-sheet-ink.png)

## Phase 0: the deck

**[The deck sheet](https://saulofilho.github.io/cold-case-fm1/cold-deck/sheet/)**, or locally
<http://localhost:9153/cold-deck/sheet/> (launch config `cold-deck`, serving `docs/` on port 9153): all 52 cards
and the back on one page, at 1×, 2× or 3×; click a card (or Enter) to turn it over.

- **The look.** Paper cards on the black night: COLD CASE's paper `#ece6d6`, ink `#0b0b0c`, grey `#8d887d`, and
  blood `#d3121c` as the one colour. Red is only ever the red suits' (and one torn heart on the back), as red is only
  ever evidence in the firmware. Ranks in MARQUEE, COLD CASE's title letters, taken from `assets/fonts/marquee.txt`
  by `tools/glyphs.mjs`; the names on the court cards in a 5-row type drawn in `deck.js`.
- **The suits** keep their classic pips so the game reads at a glance, and each is a part of the city with its
  people for a court, double-ended like old cards:

  | suit | the city | J | Q | K |
  |---|---|---|---|---|
  | ♠ | the night | Sal Moreno, night cab | Lena Varga, piano | the detective |
  | ♥ | the station | Jack Penrose, private eye | Mina Corso, files the cold cases | Lt. Ray Coyle |
  | ♦ | the stones and the book | Benny Kraus, informs | Vera Haldane, deals cards | Vic Harlan, runs a book |
  | ♣ | the Blue Lantern | the horn | Nina Shaw, sings | Lou Brandt, owns the club |

- **The signature cards.** The ace of spades is the maker's card: the spade is a window on the cemetery in the rain,
  a grave-digger's spade in the earth, and the line LISK & SONS · PRINTERS (Otto Lisk prints the city's playing
  cards in THE FILES, FILE 008). The queen of hearts is Mina Corso's card from that file, with a corner torn off
  the card itself. The back: rain on the black, a dark dithered lattice, the COLD DECK mark. No jokers.

### The files

| file | what |
|---|---|
| `docs/cold-deck/js/pix.js` | an indexed pixel buffer (palette, dither, lines, ellipses, polygons, bitmaps); pure, runs in Node |
| `docs/cold-deck/js/deck.js` | every card and the back, drawn by code into 64 × 90 pixels |
| `docs/cold-deck/js/glyphs.js` | MARQUEE as bit masks (generated: `node cold-deck/tools/glyphs.mjs`) |
| `docs/cold-deck/js/cardview.js` | a card on the page: front and back canvases, the 3D turn (after HOLOTYPE) |
| `docs/cold-deck/style.css` | the shared page style; the turn is a swap under `prefers-reduced-motion` |
| `docs/cold-deck/index.html` | the landing page |
| `docs/cold-deck/sheet/` | the deck sheet |
| `docs/cold-deck/js/rules.js` | the rules of Klondike, pure: deal, legal, apply, undo, bestMove, autoMove, won, replay |
| `docs/cold-deck/js/table.js` | the table: layout, click and drag, auto up, undo, the history and the save |
| `docs/cold-deck/play/` | the game page: the case, the draw, the clock and the moves |
| `docs/cold-deck/js/sound.js` | the rain bed and the cards' sounds, in WebAudio; `sound.level()` for the mix |
| `docs/cold-deck/js/rain.js` | the rain on the window, drawn behind the table |
| `docs/cold-deck/js/dialogs.js` | Cellframe windows on a desk: `dialog`, `ask`, `openWindow` |
| `docs/cold-deck/js/casebook.js` | the cases closed in this browser, and the line filed with each |
| `docs/cold-deck/js/solve.js` | a depth-first solver over the moves that can make progress |
| `cold-deck/tests/rules.test.mjs` | the rules' tests (`node --test cold-deck/tests/`) |
| `cold-deck/tools/check.mjs` | the golden check |
| `cold-deck/tools/png.mjs` | pictures, pixel for pixel: the deck (`ONLY=12:1,back COLS=4` for some cards), `--table SEED MOVES`, `--thumb` |

### The golden check

```
node cold-deck/tools/check.mjs
```

Draws every card twice in Node and fails if two draws differ, a card is not 64 × 90 or its corners are not
rounded, a red suit has almost no red or a black suit has any, a card is nearly blank, two cards have the same
pixels, or any card differs from `tools/golden.txt` (one hash a card, plus a total). After a deliberate change, run
it with `--update` and commit the new `golden.txt` with the change.

## Phase 1: the rules core

`docs/cold-deck/js/rules.js`: Klondike, pure. No DOM, no clock, no randomness but the seed.

- **A case number is a deal.** `deal(seed, draw)` shuffles with mulberry32 and Fisher–Yates, then deals the usual
  seven piles (pile *i* holds *i* + 1 cards, the top one face up) and leaves 24 in the stock. The same number always
  deals the same cards, so a game is just its case number, its draw (1 or 3) and its list of moves:
  `replay(seed, draw, moves)` rebuilds the table.
- **The moves** are data: `{ t: 'draw' }` turns one or three cards from the stock (or the waste back over, without
  limit when the stock is empty); `{ t: 'move', from, to, n }` moves `n` cards between the waste, the seven piles
  and the four foundations. `legal()` says if a move may be made; `moves()` lists every legal one.
- **The rules.** On the table: alternate colours, one rank down; only a king goes to an empty pile; a run moves
  whole, and only face-up cards that hold together are lifted. The foundations go by suit, from the ace up, one card
  at a time; a card may come back down from them. A card left face down on top of a pile turns up as part of the
  move that uncovered it.
- **Undo.** `apply()` changes the table and returns a record; `undo()` puts it back exactly, the turned card
  included.
- **For the table to come.** `bestMove(from, n)` finds where a click sends cards: the foundation first, then a pile
  with cards, then an empty pile. A king already at the bottom of its pile stays where it is. `autoMove()` gives
  the next *safe* move up: an ace or a two, or any card once both foundations of the other colour hold the rank
  below it, so the table can never need it again.
- **A solver** (`js/solve.js`) searches depth first over the moves that can make progress, takes safe moves
  without branching and sees each table once. It is not complete: it prunes moves people rarely need. Whatever it
  finds is a real list of legal moves. In 50,000 tables it solves 60 of the first 100 cases in draw-1 and 56 in
  draw-3. It will serve hints and the choice of case numbers later.

```
node --test cold-deck/tests/
```

Sixteen tests (and three more for the casebook, in `casebook.test.mjs`):

- the deal is deterministic and pinned (a change to the shuffle would renumber every case);
- every card is dealt once, in the right shape;
- legal and illegal moves on the table, for runs, foundations and an empty pile;
- draw-1 and draw-3, and turning the waste back over;
- undo after every move of whole random games;
- `bestMove`, `safe`, `autoMove`, `won`;
- cases 1 and 6, in both draws, solved and then played back move by move: every move legal, ending in a win.

Turning the colour rule round makes half of them fail.

## Phase 2: the table

**[Play](https://saulofilho.github.io/cold-case-fm1/cold-deck/play/)**, or locally
<http://localhost:9153/cold-deck/play/>. `?case=412&draw=3` opens a case.

- **The layout.** The stock, the waste and the four foundations (♠ ♥ ♦ ♣, in that order) on top, the seven piles
  under them. The size follows the window, in whole device pixels where it can, so the pixel art stays sharp. A
  long pile closes up to fit the height. In draw-3 the waste fans its top three cards.
- **Moving cards.**
  - Click a card (or a face-up run) and it goes to the best place `bestMove` finds; when there is none, it shakes.
  - Or drag it: a press that moves more than five pixels lifts the run, and it lands on the pile it overlaps most
    that will take it, or slides back.
  - Click the stock to draw; when the stock is empty, click its place (↻) to turn the waste back over.
  - Pointer events, so the mouse, a pen and touch all work.
- **Auto up** (on by default; a checkbox): after each move, every *safe* card goes up to its foundation.
  - **Undo** (the button, U, or Ctrl/⌘-Z) takes back a move together with the cards that went up after it.
- **The case.** The case number (five digits), the draw (1 or 3), New case (a random number from 1 to 99,999),
  Deal again, and Open case for a number of your own. Changing the draw deals the same case again, and so does
  Deal again.
- **Clock and moves.** The clock starts at the first move and stops when the case closes; moves count the steps on
  the table (undo takes one back).
- **The save.** After every move the case goes to `localStorage` as its number, its draw, the moves and the time;
  a reload plays the moves back and picks up where it was (the clock waits for the next move).
- **Closing a case.** When the last card goes up: CASE CLOSED, with the case number, the draw, the moves and the
  time, and Next case. (The proper noir ending comes in Phase 5.)
- `docs/cold-deck/js/table.js` lays the state out and turns pointer input into moves. All the rules stay in
  `rules.js`.

## Phase 3: the keyboard and reduced motion

The whole game plays without a mouse. The table takes the focus when the page opens.

| key | what it does |
|---|---|
| ← → | move the cursor along a row: stock, waste, the four foundations; or the seven piles |
| ↑ ↓ | between the rows; in a pile, up and down its face-up cards, to pick a whole run or part of one |
| Enter or Space | pick the cards under the cursor up, then put them down on the pile under it. On the stock: draw, or turn the waste back over |
| M | send the cards under the cursor to the best place, as a click does |
| Esc | put picked cards back |
| D | draw · A every card that can go up now (to finish a case) · U undo · N new case |

- **The cursor** is a red outline, dashed while it carries cards. The cards it carries rise a little. It shows only
  while the keyboard is in use; a click hides it.
- **Spoken.** Each step is read out by a status line, also shown at the bottom left. For example: "pile 6, 5 of
  spades, 5 face down", "picked up 3 cards from 9 of spades", "it will not go there", "took back a move". The table is
  an `application` region whose label explains the keys, and every card is labelled by name, or "face down".
- **Reduced motion.** When the system asks for reduced motion, or the player ticks **still** in the bar, nothing
  slides, turns or shakes: a card turning up swaps its face at once (as on the deck sheet), and the cursor jumps.
  The setting is kept in this browser; under the system's setting the box is ticked and locked.

## Phase 4: rain and the cards' sounds

All the sound is made in the page with WebAudio (`docs/cold-deck/js/sound.js`), from two seconds of noise: no
files. It starts with the first click or key, as browsers require.

- **The rain.** The noise darkened through two bands, the street (300–1,400 Hz) and the glass (1.8–6 kHz). Each band
  breathes on its own slow LFO as the wind turns, and now and then a drop lands on the ledge.
- **The cards** are paper, not clicks: short bursts of filtered noise, a little different every time.
  - *place*: paper on paper, and the felt under it;
  - *flip*: a snap, when a card turns up;
  - *up*: set down firmly on a foundation;
  - *draw*: a slide off the stock;
  - *shuffle*: a riffle, on a new deal and when the waste turns back over;
  - *no*: two dull taps, when a card will not go;
  - *closed*: a stamp, when the case closes.

  The safe cards going up after a move sound one after another, 70 ms apart.
- **Levels, measured.** `sound.level()` reads the master in dBFS; this was measured in the page:

  | sound | peak (dBFS) |
  |---|---|
  | the rain | −27, RMS −39 |
  | place / up | −19 / −18 |
  | flip / draw / shuffle | −20 to −22 |
  | the stamp | −17 |

  The rain sits 6 to 9 dB under every card.
- **The rain you see.** Thin slanting streaks in COLD CASE's dark grey, on a canvas behind the table, at about 25
  frames a second. They stop when the page is **still** (or the system asks for reduced motion). The sound of the
  rain stays, since it is not motion.
- **Switches** in the bar, kept in this browser:
  - **sound**: everything, fading out in about a second;
  - **rain**: the rain, heard and seen.

## Phase 5: case closed, and the windows

Menus and questions are Cellframe windows (`docs/vendor/cellframe`, the `cold-case` theme), on a desk that darkens
the table while one is open (`js/dialogs.js`). They open with Cellframe's exploding frame. Under **still** or the
system's reduced motion they simply appear.

- **The questions.** Leaving a case with moves on it, dealing it again or changing the draw asks first, in a
  window, with Yes (Y, Enter) and No (N, Esc). Nothing is asked of a case not yet touched or already closed.
- **Case closed.** When the last card goes up:
  - the stamp sounds and the table darkens;
  - the case report comes up on paper (the `pop` tone): the case number, when it was filed, the draw, the moves,
    the time, and this case's best before tonight;
  - under the report, the line the detective files with it. There are twelve lines, and the case number picks one,
    so a case always ends the same way (*"The queen of hearts had a corner missing. So did the story."*).
  - Then **CASE CLOSED** is slammed across the report in MARQUEE red, unless the table is still.
  - The buttons: Next case, Deal again, Case files, Close.
  - A case closed on an earlier visit shows its report again on reload, without filing it twice.
- **The casebook** (`js/casebook.js`, `localStorage`). Every case closed in this browser: number, draw, moves, time,
  when. **Case files** (the bar, or F) lists the last twelve, with the count, the fastest and the fewest moves.
- **Settings** (the bar, or S) moved out of the bar into a window: auto up, still, sound, rain, each with its key
  letter.
- The page's keys rest while a window is open; the window has the keyboard (arrows between buttons, the letters,
  Enter, Esc), and focus goes back where it was when it closes.

## Phase 6: polish and release

- **Small screens.** Under 560 px wide the table uses the width with half the gap and the cards grow, from 43 to
  49 px on a 375 px phone. When whole device pixels would lose more than a tenth of the size, the cards scale
  freely instead. Under 640 px the bar packs into tight rows and drops the key line, the "open case" label and
  Deal again.
- **The landing page** at `docs/cold-deck/` (`/cold-deck/` on Pages), with the table picture and the links.
- **Linked from COLD CASE.** The site's games are now THREE GAMES, with a COLD DECK card (`img/thumb.png`); the
  main README has a COLD DECK paragraph next to THE FILES.
- **Pictures drawn by code**, pixel for pixel, by `cold-deck/tools/png.mjs`:
  - `img/table.png`: case 1, forty moves in, `--table 1 40`;
  - `img/thumb.png`: the site's card, `--thumb`;
  - `img/deck-sheet.png`: the whole deck;
  - `img/cards-paper.png` and `img/cards-ink.png`: seven cards of each deck for the main README,
    `ONLY=1:0,13:0,12:1,11:2,12:3,7:1,back COLS=7` (and `FACE=ink`).

## Phase 7: the black deck

A second deck, chosen in Settings (**The deck: Paper / Black**, keys P and K) and on the deck sheet (**deck: paper /
black**, or `sheet/?deck=ink`). It is the same `deck.js`: `drawCard(rank, suit, 'ink')` draws the paper card and
turns it to the dark.

- **Colours.** Paper and ink change places, and their half tones with them; grey and blood stay. Spades and clubs
  are paper on black, hearts and diamonds still blood.
- **The scenes.** Behind the pips of the number cards and the aces, each suit's scene from COLD CASE, drawn small by
  code: the shapes in half-dithered grey, the light and the textures in dark.
  - ♠ the alley: the brick, the street lamp's cone, the door, the wet street;
  - ♥ the interrogation room from above: the lamp's circle on the tiles, the table, two chairs;
  - ♦ the office: the blinds, the light through them, the desk and its lamp;
  - ♣ the Blue Lantern: the curtains of light, the spot, the horn player.
  The scene keeps a one-pixel moat of black round every pip and index, so they read as clean as on paper.
- **The ace of spades** is already a picture: on black its cemetery becomes a lit window.
- **The courts** keep their portraits lit, as if under the desk lamp, on a black card with a grey frame.
- **The back** is the car at 3 AM: the windscreen, the wipers, rain on the glass, the tail lights ahead in red.
- **The check** (`check.mjs`) now covers both decks and both backs (106 golden hashes), and on the black deck:
  - the contrast of the suit colours on the face, by WCAG's measure: red on black 3.63:1 (the floor for graphics
    is 3:1), paper on black 15.79:1, paper against red 4.35:1;
  - the moat: no scene pixel touches a pip or an index. Removing the moat on purpose fails 39 cards.
  The paper deck's hashes did not change.

## Next

The deck is done. Open ideas: a scene for the car and the cemetery on a card of their own, a third deck.
