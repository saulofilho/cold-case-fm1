<p align="center">
  <img src="docs/img/readme/teaser.png" alt="COLD CASE: the name in pixel letters over a black city in the rain, a moon, a street lamp, one red full stop" width="100%">
</p>

<h1 align="center">COLD CASE</h1>

<p align="center"><b>Lo-fi noir firmware for the M-VAVE FM-1.</b><br>
A black-and-white city, at night, in the rain. A noir jazz band plays the case.</p>

<p align="center">
  <a href="https://saulofilho.github.io/cold-case-fm1/emu/"><b>Web emulator</b></a> ·
  <a href="https://saulofilho.github.io/cold-case-fm1/webapp/editor/">Editor</a> ·
  <a href="https://saulofilho.github.io/cold-case-fm1/emu/live.html">Live view</a> ·
  <a href="MANUAL.md">Manual</a> ·
  <a href="https://saulofilho.github.io/cold-case-fm1/paper/">Paper</a> ·
  <a href="https://saulofilho.github.io/cold-case-fm1/">Website</a> ·
  <a href="#the-case">The case</a> ·
  <a href="#playing-it">Playing it</a> ·
  <a href="#install">Install</a> ·
  <a href="#build">Build</a> ·
  <a href="LICENSING.md">Credits</a>
</p>

---

> **Status: 1.0.** The band, the six scenes and their case files, RAIN, RED INK, STAKEOUT, leaning into the keys, the
> effect pads and THE CHASE all run on the FM-1 (see [the road](#the-road)). New here? The
> [guide](https://saulofilho.github.io/cold-case-fm1/guide/). It installs from the official firmware and goes back to it.

## What it is

COLD CASE turns the FM-1 into a lo-fi noir groovebox. You play a small band (brushes, upright bass, electric piano
and a muted trumpet) and the screen is an animated set, drawn in 1-bit pixel art, that moves with every note.

Every song is **a case**, and every part of the song is **a scene**: the office, the alley, the stakeout car, the
club, the interrogation room, the cemetery. Each scene has its own set, its own arrangement and a caption, like a
panel of a noir comic.

## The case

<table>
  <tr>
    <td width="33%"><img src="docs/img/readme/scene-1-office.png" alt="Office: a detective behind a desk, light through the blinds in stripes, smoke"></td>
    <td width="33%"><img src="docs/img/readme/scene-2-alley.png" alt="Alley: a street lamp, wet brick, a figure with an umbrella in the rain"></td>
    <td width="33%"><img src="docs/img/readme/scene-3-car.png" alt="Car: the windshield from inside, rain, wipers, the car ahead"></td>
  </tr>
  <tr>
    <td><b>1 · Office.</b> Blinds, street light in stripes, smoke. Piano and bass, no drums. A chord opens the blinds; the red ink is the cigarette's ember.</td>
    <td><b>2 · Alley.</b> One lamp, wet brick, a walker on the beat. The drums come in; the kick ripples the puddle, the snare makes the lamp flicker.</td>
    <td><b>3 · Car.</b> A stakeout. The wipers sweep the glass every two beats and clear the drops; the police lights show in the mirror.</td>
  </tr>
  <tr>
    <td><img src="docs/img/readme/scene-4-club.png" alt="Club: a spotlight through smoke, a sax player, a piano, an upright bass"></td>
    <td><img src="docs/img/readme/scene-5-interrogation.png" alt="Interrogation: a table seen from above under a swinging lamp"></td>
    <td><img src="docs/img/readme/scene-6-cemetery.png" alt="Cemetery: a chapel, graves, fog and a mourner with an umbrella"></td>
  </tr>
  <tr>
    <td><b>4 · Club.</b> A spotlight in the smoke, the whole band, the trumpet solos. Piano keys go down with the notes; the bass string shakes.</td>
    <td><b>5 · Interrogation.</b> Seen from above. The lamp swings with the swing, and the light decides what you see.</td>
    <td><b>6 · Cemetery.</b> The epilogue: fog, the chapel bell on the bar, a rose on a grave. Piano and trumpet.</td>
  </tr>
</table>

Case mode plays the six scenes in order and changes on the bar, never in the middle of one.

## On the FM-1

The scenes as the firmware draws them (240×240, the art at 120×120 doubled), straight from the host renders:

<table>
  <tr>
    <td><img src="docs/img/screens/office.png" alt="OFFICE on the FM-1 screen" width="200"></td>
    <td><img src="docs/img/screens/alley.png" alt="ALLEY on the FM-1 screen" width="200"></td>
    <td><img src="docs/img/screens/car.png" alt="CAR on the FM-1 screen" width="200"></td>
  </tr>
  <tr>
    <td><img src="docs/img/screens/club.png" alt="CLUB on the FM-1 screen" width="200"></td>
    <td><img src="docs/img/screens/interrogation.png" alt="INTERROGATION on the FM-1 screen" width="200"></td>
    <td><img src="docs/img/screens/cemetery.png" alt="CEMETERY on the FM-1 screen" width="200"></td>
  </tr>
</table>

**THE CHASE.** In the CAR scene the stakeout can turn into a tail: a small game on the FM-1 where the suspect's
red tail lights turn at every chord change and you steer on the beat with two keys. The road is your pattern: its
tempo, its chords, its kicks, its rain. How to play it: [the manual](MANUAL.md#12-the-chase); the first sketch is on
its [mood board](https://saulofilho.github.io/cold-case-fm1/the-chase/).

**THE FILES.** A browser game in the same city, under way since 1.0: cold cases told in scenes out of order. You
put the night back together by ear (the band only flows in the right order), find the red evidence and accuse.
**[Open the records room](https://saulofilho.github.io/cold-case-fm1/the-files/play/)**: eight case files, each one
night in six panels (the eighth sealed until you find the red card hidden in every other night), played from one case file by the game's engine, and saved in your browser after every move. Drag the panels
into order and listen to the seams (the cracks and the captions show them too), LOOK for the red evidence and ACCUSE. New cases
are made in its [case editor](https://saulofilho.github.io/cold-case-fm1/the-files/editor/). The first sketch, four panels, is the
[prototype](https://saulofilho.github.io/cold-case-fm1/the-files/proto/). The whole game is sketched on its
[mood board](https://saulofilho.github.io/cold-case-fm1/the-files/); the engine's notes and the seam check are in
[`the-files/`](the-files/).

**COLD DECK.** Klondike solitaire in the same city, with a 52-card pixel-art deck printed by Otto Lisk: the court
is the people of the case files, the ace of spades a window on the cemetery, the queen of hearts Mina Corso's, with
its corner torn. Every deal is a case number. **[Play a case](https://saulofilho.github.io/cold-case-fm1/cold-deck/play/)**,
or see the [deck sheet](https://saulofilho.github.io/cold-case-fm1/cold-deck/sheet/); the notes, tools and tests are
in [`cold-deck/`](cold-deck/).

![COLD DECK on paper: the ace of spades (LISK & SONS), the detective, Mina Corso's torn queen of hearts, the seven of hearts, Benny Kraus, Nina Shaw and the back](docs/cold-deck/img/cards-paper.png)

![The black deck: the same cards turned to the dark, a scene behind the pips, and the car at 3 AM on the back](docs/cold-deck/img/cards-ink.png)

**TILT.** Noir pinball in the same city: six scenes, then he runs. Whatever is red, hit it. The band plays the night and
the ball plays along. **[Start the night](https://saulofilho.github.io/cold-case-fm1/tilt/)**; the rules, notes and tests
are in [`tilt/`](tilt/).

![TILT: three balls in the chase, the man hiding under the lamps](docs/tilt/img/play.gif)

**The film.** A promo video for all of COLD CASE (the firmware, the site and THE FILES): a 30-second teaser and a
film of about 3½ minutes, no narration, captioned, every sound the firmware's or the game's own. The first cut is
made (in the browser, from the emulator, the site and the game's film mode; the scene of the FM-1 in hand is still to
be filmed) and goes online when it is uploaded. Until then its game shots play live in the browser, in the game's film mode (open one, click
**Roll**, sound on): [the title](https://saulofilho.github.io/cold-case-fm1/the-files/play/?film=1&case=005&shot=title) · [a night out of order](https://saulofilho.github.io/cold-case-fm1/the-files/play/?film=1&case=001&shot=wrong) ·
[a night in order, closed](https://saulofilho.github.io/cold-case-fm1/the-files/play/?film=1&case=003&shot=right) · [LOOK](https://saulofilho.github.io/cold-case-fm1/the-files/play/?film=1&case=003&shot=look) ·
[the queen of hearts](https://saulofilho.github.io/cold-case-fm1/the-files/play/?film=1&case=005&shot=queen) · [the end card](https://saulofilho.github.io/cold-case-fm1/the-files/play/?film=1&case=001&shot=end). The shot list and the
captions: [`the-files/film/`](the-files/film/SHOTS.md).

**The paper.** How COLD CASE works, written up in the format of a 1990s SIGGRAPH paper (after Karl Sims's
*Evolving Virtual Creatures*): the band, the scene engine with no frame buffer, RAIN as one control for sound and
picture, STAKEOUT, THE CHASE, THE FILES' seam rule and the measurements on the FM-1.
**[Read it](https://saulofilho.github.io/cold-case-fm1/paper/)** or get the [PDF](docs/paper/cold-case-paper.pdf).
The figures are drawn from the device log, the firmware source and the seam check by `tools/paper_figures.py`.
The page is built from `docs/paper/paper.src.html` with [paper-kit](https://github.com/saulofilho/paper-kit)
(cloned beside this repo, or `KIT=/path/to/paper-kit`), which numbers the sections and figures, formats the
references, prints the PDF and checks that every decimal has a source and no column is left half empty:

```
make -C docs/paper
```

## The ideas

- **Red ink.** The screen is black and paper. Only one object per scene has colour (the ember, the umbrella, the
  siren in the mirror, the bar sign, the case file, the rose) and it lights up when the track you pick plays.
- **Rain.** One control for sound and picture: more rain on the screen is more crackle, more worn tape, a darker
  filter and, at the top, lightning (the screen flips its inks) with thunder.
- **One chord plan.** Bass, piano and trumpet all read the same harmony, so whatever you change, the band stays
  together. The default is C minor, 76 BPM, swung: Cm(maj9), Cm9, Fm9, G7(♭9♭13).
- **Never robotic.** Every note varies in timing, force and tone: the snare drags behind the beat, the piano rolls
  its chords, the trumpet scoops up into a note and only long notes get vibrato.
- **Stakeout.** Stop touching the FM-1 and the city carries on by itself: the band drifts, the night turns to the
  next chord plan, and no loop ever plays twice the same.

## The band

| Track | Voice | Made of |
| --- | --- | --- |
| DRUMS | BRUSHES kit | a jazz drummer with brushes: a felt kick, a snare swept rather than struck, the ride's ping and wash, a swish. Every hit draws its own small offsets; a soft hit is darker, not only quieter |
| 1 | NOIR · UPRIGHT | a plucked upright bass: a pluck that darkens fast, the string settling from a little sharp, the finger's thump under it |
| 2 | NOIR · KEYS | an electric piano: two-operator FM whose brightness falls as the note rings, a metallic tine at the attack, a slow tremolo |
| 3 | NOIR · MUTED HORN | a muted trumpet: a band-limited saw through the harmon mute's nasal peak, breath noise, a scoop into each note, vibrato only on long notes |
| CITY | the RAIN bed | rain, vinyl crackle, worn tape, a far rumble, thunder after lightning, a siren that passes, the chapel bell |

The NOIR engine has twelve presets, four per player: NOIR KEYS, SMOKE KEYS, BRIGHT TINE, LAMP KEYS; UPRIGHT,
DARK UPRIGHT, WALKER, THUMB UPRIGHT; MUTED HORN, LATE HORN, OPEN HORN, CUP MUTE. It runs on any synth track, next to the platform's other engines (ACID and
JUNO on track 1, ELEMENTS on track 2). The Plaits engine was taken out in 0.7: about 146 KB for THE CHASE and 1.0.

## Playing it

**The first night.** On an empty FM-1, COLD CASE sets the band up for you: 76 BPM, swung, the NOIR chord plan,
the three players on GEN (their parts written for you), four bars of 16 steps. Press **PLAY**.

**The case files.** Six more nights, one per scene: hold **HOME** for the MENU, it opens on CASE; **KNOB 1** picks,
**OCT+** twice opens. THE 3 AM CLIENT (the office), NO NAME ON THE DOOR (the alley), A LONG NIGHT ON 5TH (the car),
THE LAST SET (the club), NOBODY TALKS (the interrogation room), THE RAIN KEEPS IT (the cemetery, in a storm). Each
has its tempo, key, chord plan, sounds, RAIN and RED INK, and plays the same every time it is opened.

**The scenes.** On HOME (the TRACKS screen), tap **HOME** again to open the scene. **SELECT** steps through the
styles: CASE (the six scenes in turn, eight bars each, changing on the bar), each scene on its own (OFFICE, ALLEY,
CAR, CLUB, INTERROGATION, CEMETERY), then the platform's meters (TAPE, SPECTRUM, … OSCILLOSCOPE). HOME, or any page,
closes it. Keys, PLAY and REC work as always while it is open.

| On a scene | Does |
| --- | --- |
| KNOB 1 | **RAIN**: 0 to 100 %. Rain on the screen and in the sound; from about 80 % a storm: lightning and thunder |
| KNOB 2 | **RED INK**: which track lights the red object: SEL (the track you are on), DRUMS, BASS, PIANO, HORN |

The scenes listen to the band: in the OFFICE a chord opens the blinds and a bass note lights the lamp; in the
ALLEY the kick ripples the puddle; in the CAR the wipers keep time; in the CLUB the piano keys go down with its
notes and the sax tilts with the horn's pitch; in the INTERROGATION the lamp swings with the swing; in the CEMETERY
the bell tolls on the bar. With RAIN on, the CAR brings a siren and the CEMETERY the bell into the sound too.

**Leaning into the keys.** Hold notes on a scene and the night closes in: fog climbs from the floor, the rain
thickens, the city bed comes up and the tape filter opens. More keys, faster; let go and it sinks back. A MIDI
keyboard's aftertouch and hard notes drive it too.

**The chord plans.** On the GEN page, PROG picks the harmony every GEN track reads: NOIR (Cm(maj9) Cm9 Fm9
G7(♭9♭13)), CLICHE (Cm with the bass falling C B B♭ A), NEAPOL (Cm9 D♭maj7(♯11) G7 Cm(maj9)), PASSING (Cm9 C♯dim7
Dm7(♭5) G7), besides the platform's plans. DRIFT is how
much the parts change as they come round.

**STAKEOUT.** Play with GEN on and leave the FM-1 alone for eight bars. The scene comes up with STAKEOUT in its
caption, DRIFT goes up so the parts keep walking, and every sixteen bars the night turns to the next noir plan. A
loop is never played twice the same. Touch anything (a button, a key, a knob) or press STOP and DRIFT and the plan
go back to yours. Tracks without GEN are never changed.

**THE CHASE.** Press PLAY, pick the CAR scene and turn KNOB 4 right. The road bends on every chord change (up right,
down left, the bigger the move the harder the bend); the suspect's blinker flashes in the beat before. Steer with
**F3** (left) and **G5** (right) or KNOB 3, on the change: TIGHT within 100 ms, OK within 200, then EARLY, LATE,
WRONG WAY or MISSED IT. Good turns close the distance, bad ones lose it: too far back is LOST HIM, still on him after
32 bars is GOT HIM, and a case closed (the count is kept). RAIN hides the far road; the kicks jolt the car.

**The effect pads.** Hold **FX** and press a key: the whole mix goes through that effect while the key is held,
synced to the tempo; let go and the mix comes back.

| White key | Effect | | Black key | Effect |
| --- | --- | --- | --- | --- |
| F3 | LOOP 4 | | F#3 | KILL LOW |
| G3 | LOOP 8 | | G#3 | KILL MID |
| A3 | LOOP 16 | | A#3 | KILL HIGH |
| B3 | LOOP 32 | | C#4 | REWIND |
| C4 | STUTTER | | D#4 | OCT UP |
| D4 | REVERSE | | F#4 | FLANGER |
| E4 | STOP (tape stop) | | G#4 | **SIREN**: a siren up the street, held in front while the key is down |
| F4 | HALF | | A#4 | FREEZE |
| G4 | LOW | | C#5 | LOOP 8T |
| A4 | HIGH | | D#5 | **THUNDER**: a strike close by, the flash on the screen, the rumble within a second |
| B4 | PHONE | | F#5 | FADE OUT |
| C5 | CRUSH | | | |
| D5 | ALIAS | | | |
| E5 | GATE | | | |
| F5 | ECHO | | | |
| G5 | WOBBLE | | | |

SIREN and THUNDER are the city's own voices: they sound with RAIN off too, and fade out half a second after STOP.

**Everything else** is the platform COLD CASE is built on and works as before: step and live recording, four
pattern layers, song mode, the sampler and its user slots (a free hip-hop pack is in `assets/hiphop-pack/`), the
mixer, the send effects, MIDI in and out. Every control is in the [manual](MANUAL.md).

## In the browser

| | |
| --- | --- |
| [Web emulator](https://saulofilho.github.io/cold-case-fm1/emu/) | The real firmware compiled to WebAssembly, with the FM-1's panel: the first night plays, the scenes run, the computer keyboard plays the keys, and it records video. No FM-1 needed |
| [Editor](https://saulofilho.github.io/cold-case-fm1/webapp/editor/) | Chrome or Edge over USB-MIDI: sounds, steps, the mix, user presets, samples and backups |
| [Live view](https://saulofilho.github.io/cold-case-fm1/emu/live.html) | The FM-1's scene drawn big as it plays (a stream, a projector): the firmware runs silently in the page from the FM-1's notes (GLO > MIDI > OUT = SEQ), tempo and RAIN |
| [Installer](https://saulofilho.github.io/cold-case-fm1/webapp/installer/) | Installs COLD CASE from the browser |
| [The guide](https://saulofilho.github.io/cold-case-fm1/guide/) | Your first night in ten steps, from installing to THE CHASE |
| [Cheat sheet](https://saulofilho.github.io/cold-case-fm1/emu/cheatsheet.html) | One page of controls |

## The screen

The FM-1's 240×240 screen shows art drawn at **120×120** and doubled, so every pixel is a real 2×2 pixel.

| | |
| --- | --- |
| Inks | INK `#0B0B0C`, PAPER `#ECE6D6`, BLOOD `#D3121C`, nothing else |
| Grey | does not exist: light, fog and smoke are dithered (4×4 Bayer) |
| Bodies | black silhouettes with one line of light on the side the light comes from |
| Rain | always at 72°, brighter inside the light |
| Motion | always from the sound: no animation runs on its own |
| Letters | a 3×5 pixel font, captions in paper boxes |

<p align="center"><img src="docs/img/splash.png" alt="The boot screen: COLD CASE in pixel letters, rain behind, a red full stop" width="360"></p>

## The road

| Phase | What | State |
| --- | --- | --- |
| 0 | Pick the platform, build it on a Mac, measure it on the FM-1 | done |
| 1 | Identity: name, package, USB name, SysEx, boot screen, docs, website | done |
| 2 | The screen engine and the first scene (ALLEY) | done |
| 3 | The band's voices (NOIR, BRUSHES) and the city | done |
| 4 | The chord plans and the generators (brush groove, bass line, comping, trumpet phrases) | done |
| 5 | The other five scenes, case mode, RED INK, RAIN | done |
| 6 | STAKEOUT, the effect pads, leaning into the keys, a ten-minute run on the FM-1 | done |
| – | **THE CHASE**: a game in the CAR scene, the road bends on the music ([manual](MANUAL.md#12-the-chase)) | done |
| 7 | The case files, three more sounds, the guide, the scenes moving on the site, 1.0 | done |

Every phase is checked on a real FM-1: the CPU load is logged over USB (`tools/cc_stat.py`) while the band plays
with a scene on the screen, with no dropout allowed.

The STAKEOUT run (`tools/cc_stakeout_run.py`, 2026-12-04, [the log](tests/device/stakeout-10min.log)): 10.5 minutes
untouched at 76 BPM, the three GEN tracks and the brushes. The night turned 12 times (NOIR, CLICHE, NEAPOL,
PASSING, three times round), CPU 40 % on average and 48 % at worst, no late audio, no notes cut.

## Install

Installing replaces the FM-1's firmware and can erase what the current firmware keeps in its flash. The official
firmware can always be put back the same way. COLD CASE works on both flash chips the FM-1 has shipped with (Puya
P25Q80 and, from late 2026, UC25HQ80).

**From the browser.** Open the [installer](https://saulofilho.github.io/cold-case-fm1/webapp/installer/) in Chrome or
Edge, connect the FM-1 by USB and press INSTALL.

**From the release.** Download `coldcase.fwsc` from the newest [release](https://github.com/saulofilho/cold-case-fm1/releases),
connect the FM-1 over USB and run:

```
python3 tools/fm1_install.py coldcase.fwsc
python3 tools/fm1_install.py --info          # what the connected FM-1 runs
```

`tools/fm1_install.py` needs Python 3 with `mido` and `python-rtmidi` (`pip3 install mido python-rtmidi`). It finds
the FM-1, puts it in update mode, writes the package and checks that the FM-1 comes back as COLD CASE.

**Going back.** Install the official firmware (or any other) the same way: COLD CASE carries its own update loader.

**If something goes wrong.** Hold OCT− while switching on for USB rescue. If an install fails and the FM-1 no longer
starts, recovery needs [FM-1-transporter](https://github.com/kurogedelic/FM-1-transporter).

## Build

On a Mac with Docker Desktop, the JieLi toolchain (`tools/get_toolchain.sh`) and the JieLi AC79 SDK:

```
PATH=$PWD/.venv/bin:$PATH PYTHON=$PWD/.venv/bin/python AC79_SDK=/path/to/fw-AC79_AIoT_SDK ./build.sh
./build.sh --release 1.0                       # a release build: the version string "1.0"
```

The package is `build/coldcase.fwsc`. The host tests (over 50 groups: every voice and scene rendered and measured,
the generators, STAKEOUT over ten minutes, storage, MIDI, the update path, golden renders, the CPU budget against
the firmware build, the web pages) run in a Linux container. Everything is in [BUILDING.md](BUILDING.md).

## Identity

| | |
| --- | --- |
| Package identity | `FM-1_1955` |
| USB name | `FM-1 COLD CASE` |
| Editor SysEx header | `F0 7D 43 43 …` ([web/EDITOR_PROTOCOL.md](web/EDITOR_PROTOCOL.md)) |
| Load and CPU over USB | `tools/cc_stat.py` |
| Radio | never enabled |

## Credits and licence

COLD CASE is free software under the GNU General Public License, version 3 only. It is built on **Felucca** by Leo
Kuroshita (@kurogedelic), Hügelton Instruments, and continues the FM-1 firmware work of Ariel Muchnik and isod89;
it also carries code by Emilie Gillet, Charles Vestal, Juan Jiant, Kerem Kilic, PatttF, Erica Synths and others.
Every source and its licence is in [LICENSING.md](LICENSING.md). The art, the scenes and the words are original.
The effect-pad table on the site is drawn in text cells with [Cellframe](https://github.com/saulofilho/cellframe),
the same author's TUI kit, copied into `docs/vendor/cellframe/`.

"M-VAVE" and "FM-1" are trademarks of their respective owners; COLD CASE is not affiliated with them. Changes are in
[CHANGELOG.md](CHANGELOG.md).
