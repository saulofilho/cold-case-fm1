# COLD CASE: THE FILES

A noir puzzle game in the world of COLD CASE. Each cold case is one night told in scene panels that came back out
of order. Put the night together by ear: in the right order the band plays as one song; at a wrong seam the
harmony breaks and the frame line cracks. The game lives in the COLD CASE repo: its notes and tools here (the plan,
`PLAN.md`, stays local, like the firmware's), its pages in
[`docs/the-files/`](../docs/the-files/) (the mood board, the game in `play/`, and the Phase 0 prototype in `proto/`).

## Phase 1: the engine

`docs/the-files/play/`: the game, played from case files. FILE 001 · TICKET 41 is the first: one night at the Blue
Lantern in six panels, F minor at 68. Play it online: <https://saulofilho.github.io/cold-case-fm1/the-files/play/>,
or locally at <http://localhost:8931/the-files/play/> (`?case=001` picks the file).

- `docs/the-files/cases/case001.js`: the whole case in ONE file. Panels in the right order, each with its scene
  (set, time, weather, props, the red object and the voice that lights it), its part of the song (two bars: chords,
  trumpet, arrangement) and its caption. The file's header shows the chord plan and how each panel promises the next.
- `docs/the-files/engine/sets.js`: the places (office, alley, car, club, station, cemetery) drawn from that data;
  the props (ledger, ticket, glove, hat, glass, matchbook, taxi meter, clock); the time sets the lit windows, the
  dawn and the clock's hands; the weather sets the rain (drops and the band's rain bed) and the fog.
- `docs/the-files/engine/files.js`: the strip for any number of panels, drag and drop, the band's scheduler, the
  seam check, and the save: after every move the case goes to `localStorage` (order, seams heard, counts, closed),
  and a reload picks it up where it was.
- `docs/the-files/engine/draw.js`, `band.js`: drawing and the band, from the prototype.
- `node the-files/tools/seams.js [001]`: checks every case (and the prototype's): every wrong seam clashes in the
  bass and the trumpet, every right one lands, no two panels start on the same root.

## Phase 2: LOOK and ACCUSE

- **LOOK** (the button on each panel) opens it full size with its two bars looping. Its red object is red only
  while the panel's ink voice plays: click it then (or press Take it, for the keyboard) and the clue goes into the
  **notebook**.
- **ACCUSE** opens once the night holds (the last night played had no broken seam): pick a suspect and the one clue
  that proves it. The case's `culprit` with its `proof` closes the case (stamp CLOSED, the case report and the
  verdict); the culprit with a clue that only shows motive, or the wrong person, leaves it COLD. Accusations count.
- In the case file: `suspects`, `culprit`, `proof` (a panel id), `verdict` lines, and a `clue` per panel (name,
  note, who it `points` at). `seams.js` checks that every clue points at a suspect and the proof at the culprit.
- The save keeps the notebook, the accusations and whether the night holds; a Phase 1 save is carried over.

Next, Phase 3: the case editor.

## Phase 0: the prototype

`docs/the-files/proto/`: one case (FILE 000, THE LAST SET), four panels, two bars of the song in each. Drag the panels into
order, play the night, listen to the seams. Play it online: <https://saulofilho.github.io/cold-case-fm1/the-files/proto/>.

```bash
python3 -m http.server 8931 --directory docs   # from the repo root
```

Then open <http://localhost:8931/the-files/proto/>.

- `docs/the-files/proto/night.js`: the case: panels, chords, bass, trumpet, captions, and how the song checks the order.
- `docs/the-files/proto/proto.js`: the strip, drag and drop, the band's scheduler, the seam check.
- `docs/the-files/proto/scenes.js`, `docs/the-files/proto/band.js`: the scenes and the band, copied from the COLD CASE site (`docs/index.html`).
- `the-files/tools/seams.js`: `node the-files/tools/seams.js` checks that every wrong seam clashes and every right one lands.
