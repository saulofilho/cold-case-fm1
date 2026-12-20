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

## Next

The rules core (a seeded deal, legal moves, undo, a solver for the tests), then the table, the keyboard, the rain
and the case-closed ending, phase by phase.
