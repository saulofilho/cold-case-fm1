# COLD CASE: THE FILES — the release (Phase 6)

The free web release: GitHub Pages (already live) and itch.io. It comes **after** the two playtests
([`PLAYTEST.md`](PLAYTEST.md)) and the fixes they ask for. Steam is a separate decision, made after this (see the end).

## The build

```sh
sh the-files/tools/build-itch.sh
```

It writes `build/the-files-itch/` and `build/the-files-itch.zip` (git-ignored): the game page as `index.html`, the
engine and the eight case files, about 60 KB. The paths are flat; the mood board, the prototype and the case editor
stay on the Pages site and open in a new tab. Check it before uploading by serving the folder (preview config
`the-files-itch`, port 8932) and playing one case through.

Saves stay in the browser (localStorage, keys `thefiles.*`). On itch every HTML game is served from the same
domain, so a save made on the Pages site does not carry over to itch, and the other way round.

## The itch.io page

- **Title:** COLD CASE: THE FILES
- **Short description:** Put a noir night back in order by ear. Eight cold cases, one jazz band, one red clue at a time.
- **Kind of project:** HTML. Upload `the-files-itch.zip`, tick "This file will be played in the browser".
- **Embed:** 1000 × 820, "Enable scrollbars" on, "Mobile friendly" only after it has been tried on a phone,
  "Automatically start on page load" off (the band needs a click to start anyway).
- **Classification:** Game · Puzzle. Release status: Released.
- **Pricing:** decide: "No payments" or "$0 or donate".
- **Tags:** noir, detective, mystery, puzzle, music, jazz, 1-bit, black-and-white, atmospheric, short.
- **Accessibility tags:** subtitles (the captions), color-blind friendly (the one red always comes with a voice
  and a shape), keyboard-only, gamepad, high-contrast (paper on ink).
- **Inputs:** mouse, keyboard, touchscreen (to check), Xbox / PlayStation controller.
- **Description:**

  > A city in the rain, eight nights that never closed. Each case is one night told in six panels, shuffled. A
  > small jazz band plays the strip from left to right, two bars a panel, and it only plays straight through when
  > the panels are in order: at a wrong seam the bass lands a half step off and the record skips.
  >
  > Put the night back together by ear (or by the cracks in the frame, with the sound off). Look at each panel:
  > one thing in it is red, but only while its voice plays. Take it, then accuse: who, and the one clue that
  > proves it.
  >
  > 1 bit and one red. Everything moves with the music. Captions, keyboard and gamepad. About two hours for all
  > eight cases. The eighth stays sealed until you have found what the other seven hide.
  >
  > Part of COLD CASE, a lo-fi noir firmware for the M-Vave FM-1: <https://github.com/saulofilho/cold-case-fm1>

- **Screenshots (5):** the records room; a strip mid-solve with one crack; LOOK with the red lit; the notebook and
  ACCUSE; the CLOSED stamp with the case report. Taken at 1000 px wide, from the film mode if Phase 7 has built it,
  otherwise from the browser.
- **Cover:** 630 × 500: one panel at 4×, the title in the screen font, the one red on the evidence.

## The checklist

1. The playtest fixes are in, and the two sessions are written up.
2. The kicker and the footer of `play/index.html` say the release (`1.0`), not "phase 5".
3. `node the-files/tools/seams.js` checks every case; `the-files/tools/mix-measure.js` keeps every night within
   about 1 dB.
4. CHANGELOG: a THE FILES 1.0 entry. READMEs and the mood board say it is out, with the itch link.
5. Build, serve, play one case through in the build, then upload.
6. The itch page is filled in from the section above; the user publishes it.
7. The Pages site links to the itch page (mood board, the games card on the COLD CASE site, README).

## Steam (decided after this)

Open decision. If yes: a desktop wrapper of the same build, a Coming Soon page and a demo (FILES 001–002); the
game then needs Portuguese as well as English, and the Steam Deck check (the gamepad is already there). If no:
the game stays free on the web.
