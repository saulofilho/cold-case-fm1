# COLD CASE — the promo video: the shot list

One video for the whole project (the FM-1 firmware, its site, THE FILES), made when the game is released and
nothing is left to change (Phase 7 of the game's plan). Two cuts from the same takes:

- **The film**, about 3½ minutes, 1920×1080, 30 fps. No narration. English captions name what is on screen
  ([`film.srt`](film.srt), uploaded as the video's subtitles, not burned in). Every sound is the firmware's or the
  game's own, with no overdubs and nothing done to it beyond levelling.
- **The teaser**, 30 seconds, from the film's takes ([`teaser.srt`](teaser.srt)).

Same rules as everything else: 1 bit and one red, nothing moves except with the music.

## Where the takes come from

| Source | How |
| --- | --- |
| The FM-1 in hand | Filmed by you: a phone or camera on a tripod (see section 1) |
| The firmware | The [web emulator](https://saulofilho.github.io/cold-case-fm1/emu/), which records video: the real firmware's screen and sound |
| The site | A screen recording of the Pages site at 1920×1080, the cursor hidden or still |
| THE FILES | The game's film mode: `the-files/play/?case=NNN&film=1&shot=NAME&rec=1`, click Roll, save the take (webm, 1920×1080, the band's sound in it) |

Film mode shots: `title`, `wrong`, `right`, `look`, `queen`, `end` (what each one does: `docs/the-files/engine/film.js`).
A take never touches the saves. Record each one with the browser window in front (a hidden tab slows the picture).

## The film, in order

| # | Time | Shot | Source | Notes |
| --- | --- | --- | --- | --- |
| 1 | 0:00–0:08 | The FM-1 on the desk, dark, one lamp; the hand turns it on | You | No music yet: the room, the rain on the window if there is any |
| 2 | 0:08–0:20 | HOME, HOME: the scene opens; PLAY: the band starts | You | Close on the screen: the rain at 72°, the first night (C minor, 76) |
| 3 | 0:20–0:32 | KNOB 1 turns the RAIN up (STORM from about 82 %), KNOB 2 the RED INK | You | The rain thickens; KNOB 2 moves the red to another voice |
| 4 | 0:32–0:40 | Hands off; the screen holds the scene for two bars | You | Cut on a downbeat |
| 5 | 0:40–1:10 | The six scenes in turn (style CASE) | Emulator | OFFICE, ALLEY, CAR, CLUB, INTERROGATION, CEMETERY: four bars each is plenty |
| 6 | 1:10–1:25 | THE CHASE | Emulator | On case 3, the CAR |
| 7 | 1:25–1:40 | The site: the case files, then the guide | Screen recording | Slow scroll, no cursor |
| 8 | 1:40–1:55 | THE FILES: the title | `?case=005&film=1&shot=title` | The night plays under the records room |
| 9 | 1:55–2:20 | A strip out of order: the skips, the cracks | `?case=001&film=1&shot=wrong` | Use from the first crack to the third |
| 10 | 2:20–2:50 | The same night in order, straight through; CLOSED | `?case=003&film=1&shot=right` | BLOWN at 120 is the fastest night |
| 11 | 2:50–3:05 | LOOK: the red on its voice | `?case=003&film=1&shot=look` | Two times round the loop |
| 12 | 3:05–3:18 | The queen of hearts, red on one beat | `?case=005&film=1&shot=queen` | Hold on the beat the card lights |
| 13 | 3:18–3:35 | The end card: the three links | `?case=001&film=1&shot=end` | The last panel plays into the last chord; cut after its tail |

## 1. The FM-1 in hand (you film this)

- **Room:** dark. One lamp, low and to the side (a desk lamp turned to the wall works), so the screen is the
  brightest thing in the frame. No ceiling light.
- **Camera:** on a tripod, locked off, never handheld. Two set-ups: a wide (the FM-1 and the hands on a desk,
  from above at about 45°) and a close (the screen filling half the frame). Manual exposure, set on the screen so
  it does not blow out; manual focus on the screen; 30 fps; the phone's stabilisation off.
- **Sound:** the FM-1's own output, recorded through its audio out (or USB) into the computer, not the camera's
  microphone. Clap once in front of the camera at the start of each take to line the sound up.
- **The keys, in order:** power on → HOME, HOME (the scene) → PLAY → KNOB 1 slowly up (RAIN) → KNOB 2 (RED INK)
  → hands off for two bars. Then a second take of the same on the close set-up.
- **Hands:** slow and few. Nothing pressed off the beat.

## The teaser (30 seconds)

| Time | Shot |
| --- | --- |
| 0:00–0:06 | The FM-1 close: the rain on the screen (shot 3) |
| 0:06–0:12 | Two of the firmware's scenes (shot 5) |
| 0:12–0:20 | THE FILES: a crack, then the CLOSED stamp (shots 9 and 10) |
| 0:20–0:24 | The queen of hearts lighting (shot 12) |
| 0:24–0:30 | The end card (shot 13) |

## Cutting it (the first cut, 2026-12-06)

No editing program needed: the takes are recorded and cut in the browser, and land in `build/film/` (git-ignored).

1. `python3 the-files/film/takes.py` (from the repo root): a small local server on port 8939 that saves the takes
   into `build/film/` and serves them back.
2. The game's six shots: film mode with `&rec=1`, Roll, and the take is sent to the server
   (`thefiles-NNN-SHOT.webm`).
3. The firmware: the [emulator](../../docs/emu/) recording its screen and sound (● Record), the keys pressed on the
   beat: `emu-open.mp4` (the scene opens, PLAY, RAIN up to the storm, RED INK moves), `emu-scenes.mp4` (SELECT
   through the six scenes, two bars each), `emu-chase.mp4` (the CAR, KNOB 4 right: THE CHASE, which gets away).
4. The site: two full-page captures at 1920 px (`site.png`, `guide.png`, Chrome headless), panned slowly by the cutter.
5. The cut: [`cut.html`](cut.html), opened at `http://localhost:8939/the-files/film/cut.html`. It plays the takes
   in the order above onto one 1920×1080 canvas (the emulator's square screen centred), levels each take's sound to
   the same loudness under a limiter, fades in from black and out to black, and records it in real time:
   `cold-case-film.webm` (about 3:40) and `cold-case-teaser.webm` (30 s), each with its `.srt` timed from the cut
   itself. The captions in this folder are those.

In the first cut the emulator stands in for the FM-1 in hand (shots 1–4): film that scene (section 1), and it goes
in at the start, over the same sound, for the final cut.

## Checklist

1. The game is released (Phase 6) and nothing on screen will change.
2. Takes: the FM-1 (two set-ups), the emulator (six scenes, THE CHASE), the site, the six film mode shots.
3. Edit on the downbeats; the band's sound comes from the takes themselves; level the whole film to about −14 LUFS.
4. The captions: `film.srt` and `teaser.srt`, timed again against the final cut.
5. Upload (the user publishes); link the video from the READMEs, the site and the itch page.
