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

## Phase 3: the case editor

`docs/the-files/editor/`, online at <https://saulofilho.github.io/cold-case-fm1/the-files/editor/>. A new case in an
evening:

- **The panels**, in the right order: move, add (up to 8), remove. Each panel's picture is drawn live from the draft
  as the game draws it: pick the set, the time, the rain and fog, the voice that lights the red; add props and click
  the picture to place them (x,y shown under it); pick the red object. "show the red lit" previews the evidence.
- **The song**: two bars a panel. Each chord from a root and a quality (or by hand: name, bass, piano voicing in
  MIDI). **Bar 2 promises the next panel** writes the 7(♯11) a half step above the next root. The trumpet is text, one
  note a line (`beat length note`, `63` or `E♭4`); under it, the landing notes that would work at beat 8.
- **The seam table**: every panel against every other, the same check as `seams.js` (`engine/check.js`): `flows`
  and `clash` are right; a wrong seam that FITS or a right one that BROKE shows light, with the why on hover.
- **The evidence**: suspects, the culprit, the clue that proves it, the verdict lines; each panel's clue and caption.
- **Test in the game** plays the draft at `play/?draft=1` (shuffled); **Hear it in order** at `play/?draft=1&inorder=1`.
- **Export**: the case file, to copy or download as `caseNNN.js` (the number from the file field) into
  `docs/the-files/cases/`; then `node the-files/tools/seams.js NNN` and `play/?case=NNN`.
- The draft is saved in the browser on every change. **New case** starts from a chord plan that already checks
  (FILE 001's, a whole step up, in G minor), with the trumpet's landings set: change what you like and watch the
  table. `?from=001` loads a case file into the draft.

## Phase 5: polish (under way)

- **The title card and the records room.** `play/` with no `?case=` opens on a title card (the records room at
  2 AM, drawn by the engine and still, since nothing moves without the music), shown once a visit, then the shelf:
  one folder per case file, stamped COLD, CLOSED or SEALED, with the key, the tempo, the clues found and the queen
  of hearts if it was taken. It only reads the saves. `engine/room.js`; every case page links back to it.

- **Captions.** Under the strip and in LOOK, on the music's own clock: who is playing in each panel (brushes, the
  ride or kick and snare; the piano comping or holding; bass; trumpet), and at each seam `[the bass lands home ·
  the trumpet lands with it]` or `[the bass lands a half step off · the trumpet clashes · the record skips]`, then
  the last chord (and the bell when the night is in order). On by default; the setting is kept in this browser.
  Turn them off, with the cracks, to play by ear alone.

- **The mix.** Measured, not guessed: `tools/mix-measure.js`, pasted into the console on the records room,
  renders every night offline in the right order and prints its loudness (roughly K-weighted, gated), its peak and
  each voice alone. The first pass found the trumpet, which plays the landing note at every seam, 12 dB under the
  bass; the band now has the bass 3.5 dB down, the piano 1.5 up and the trumpet 3 up (about 7 dB apart). A case
  can put one voice 3 dB up (`feature`: FILE 004 the piano, 005 the trumpet, 006 the bass, 007 the drums) and trim
  the whole band (`level`, dB), so every night sits within 0.6 dB of −16.3, peaks under −1.5 dBFS. Both fields are
  in the editor.

- **Keyboard and gamepad.** `engine/input.js`. Keys: ← → between panels, Enter picks and swaps, P plays the night,
  S the seam after the panel in focus, L looks, T takes, Esc closes or stops; the arrows move along the shelf. A
  gamepad (standard mapping, polled only while one is connected) moves the same focus Tab moves, so it reaches
  everything the keyboard does: D-pad or stick to move, A picks, opens or takes (in LOOK it always takes), B closes
  LOOK, drops a picked panel or stops the band, X looks, Y or Start plays the night, LB plays the seam. Focus moved
  by the pad shows as a manila dashed line.

- **Accessibility.** Text contrast measured (grey 5.6:1, paper 15.8:1); the two that failed are fixed: the main
  buttons are now paper with ink (they were paper on red, 4.35:1, and red is only ever evidence) and the CLOSED
  stamp keeps its red border with the word in paper. With `prefers-reduced-motion` the rain stands still; the
  music still plays and the red still lights on its voice. For a screen reader each panel is a labelled group (its
  place and its caption, "picked", and the seam after it when the cracks show), each seam is announced as it is
  heard (also only with the cracks on), and LOOK names the voice that lights the red, so Take it (T) works by ear.
- **The playtest.** [`PLAYTEST.md`](PLAYTEST.md): two people who have not seen the game, an hour each, one with the
  sound off at first and one on a gamepad; what to watch, five questions after, and a sheet to fill in.

Still to do in Phase 5: run the playtest.

## Phase 6: the release (prepared)

- **The itch.io build.** `sh the-files/tools/build-itch.sh` copies the game page, the engine and the case files into
  `build/the-files-itch/` with flat paths (index.html at the root, the way itch serves an HTML game) and zips it,
  about 60 KB. Links that leave the game go to the Pages site in a new tab. Checked by serving the folder (preview
  config `the-files-itch`, port 8932): the room, a case playing, the way back.
- **The release notes.** [`RELEASE.md`](RELEASE.md): the itch page (description, embed size, tags, accessibility,
  screenshots, cover) and the checklist. The release itself waits for the two playtests and their fixes; Steam is
  decided after it.

## Phase 7: the promo video (first cut)

One promo video for the whole project (the firmware, the site and the game), with one scene of the FM-1 in hand.
The final cut comes when everything is released; what is ready now:

- **Film mode.** `play/?case=NNN&film=1&shot=NAME` turns the page dark and plays a scripted shot on one 1920×1080
  canvas, with no cursor or buttons, driven by the band's own scheduler so every take is the same: `title` (the
  records room at 2 AM and the title), `wrong` (two panels swapped: the skips, the cracks), `right` (straight through,
  then the CLOSED stamp), `look` (the red on its voice), `queen` (the card on its beat), `end` (the three links).
  With `&rec=1` the canvas and the band are recorded together (MediaRecorder, webm) and a link saves the take. A take
  never touches the saves. `engine/film.js`.
- **The shot list and the captions.** [`film/SHOTS.md`](film/SHOTS.md): the film (about 3½ minutes, no narration,
  every sound the firmware's or the game's own) and the 30-second teaser, shot by shot, where each take comes from
  (the FM-1 in hand, filmed by you; the web emulator; the site; film mode), and how to film the FM-1 scene.
  [`film/film.srt`](film/film.srt) and [`film/teaser.srt`](film/teaser.srt): the English captions.
- **The first cut.** The takes recorded in the browser (film mode, the web emulator, the site at full width) and cut
  by [`film/cut.html`](film/cut.html), served with the takes by [`film/takes.py`](film/takes.py): a film of about
  3:40 and the 30-second teaser, in `build/film/` (git-ignored), the captions above timed from the cut. The emulator
  stands in for the FM-1 in hand until that scene is filmed. How: [`film/SHOTS.md`](film/SHOTS.md#cutting-it-the-first-cut-2026-12-06).

## Phase 4: the sets and the cases (done)

- **Twelve sets.** `engine/sets-more.js` adds six places to the first six: the diner, the train platform, the pier,
  the hotel corridor, the rooftop and the records room, each with two parts that can be the evidence (the diner's
  EAT sign and the coffee cup; the platform's signal and suitcase; the pier's buoy and cut rope; the corridor's key
  tag and room-service tray; the rooftop's HOTEL sign and the coat on the ledge; the records room's file tab).
  Same rules: 1 bit + red, rain at 72°, every motion on the music (the lamps sway on the beat, the train's light
  swells with the bass, the buoy blinks on the kick, the fan turns a step a beat).
- **FILE 002 · ROOM 404**: a night at the Hotel Corvin, A minor at 88, in the six new sets. Play it at
  `play/?case=002`; the game page lists the case files.

- **FILE 003 · BLOWN** (E minor, 120, a stakeout on the ride) and **FILE 004 · DEAD LETTER** (D minor, 62, slow,
  the piano holding): `play/?case=003`, `play/?case=004`.

- **The thread.** A queen of hearts, one corner torn off, hides in one panel of every night (`thread:{x,y,beat,note}`
  in the panel). It turns red on one beat of the bar only; click it in LOOK while it is red and it goes into the
  notebook under THE THREAD. The cards found are kept apart from each case's save (`thefiles.thread`), so the
  thread runs across all the cases. The editor has fields for it.
- **FILE 005 · LOW TIDE** (G minor, 96, the trumpet busy all night) and **FILE 006 · SECOND SHIFT** (B minor, 104,
  the bass out front): `play/?case=005`, `play/?case=006`.

- **FILE 007 · TEN COUNT** (C♯ minor, 112, the drums out front): `play/?case=007`.
- **FILE 008 · THE QUEEN OF HEARTS** (F minor, 68: the first night's key and tempo, the whole band): the night that
  ties the thread, in places from the earlier nights. The case file says `sealed: 7`: the page shows SEALED, and how
  many cards are found, until the seven cards from FILES 001–007 are in the notebook. Then THE THREAD links to it.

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
