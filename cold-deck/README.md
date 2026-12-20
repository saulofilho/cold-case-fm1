# COLD DECK

Klondike solitaire in the COLD CASE city, played with a 52-card pixel-art deck. A *cold deck* is the stacked
deck a cheat swaps onto the table; here every deal is a case number, and the same number always deals the same
cards. Vanilla JS, no build step. The pages live in [`docs/cold-deck/`](../docs/cold-deck/); the tools and checks
here. (The plan, `PLAN.md`, stays local, like the firmware's.)

![The whole deck: 52 cards in four rows and the back](../docs/cold-deck/img/deck-sheet.png)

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
| `docs/cold-deck/sheet/` | the deck sheet |
| `docs/cold-deck/js/rules.js` | the rules of Klondike, pure: deal, legal, apply, undo, bestMove, autoMove, won, replay |
| `docs/cold-deck/js/solve.js` | a depth-first solver over the moves that can make progress |
| `cold-deck/tests/rules.test.mjs` | the rules' tests (`node --test cold-deck/tests/`) |
| `cold-deck/tools/check.mjs` | the golden check |
| `cold-deck/tools/png.mjs` | the whole deck as a PNG, pixel for pixel (`ONLY=12:1,back COLS=4` for a proof of some cards) |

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

Sixteen tests:

- the deal is deterministic and pinned (a change to the shuffle would renumber every case);
- every card is dealt once, in the right shape;
- legal and illegal moves on the table, for runs, foundations and an empty pile;
- draw-1 and draw-3, and turning the waste back over;
- undo after every move of whole random games;
- `bestMove`, `safe`, `autoMove`, `won`;
- cases 1 and 6, in both draws, solved and then played back move by move: every move legal, ending in a win.

Turning the colour rule round makes half of them fail.

## Next

The table: the layout, click-to-move and drag, auto-move and undo, the timer and move count, then the keyboard,
the rain and the case-closed ending, phase by phase.
