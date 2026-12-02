<p align="center">
  <img src="docs/img/readme/teaser.png" alt="COLD CASE: the name in pixel letters over a black city in the rain, a moon, a street lamp, one red full stop" width="100%">
</p>

<h1 align="center">COLD CASE</h1>

<p align="center"><b>Lo-fi noir firmware for the M-VAVE FM-1.</b><br>
A black-and-white city, at night, in the rain. A noir jazz band plays the case.</p>

<p align="center">
  <a href="https://saulofilho.github.io/cold-case-fm1/"><b>Try it in the browser</b></a> ·
  <a href="#the-case">The case</a> ·
  <a href="#install">Install</a> ·
  <a href="#build">Build</a> ·
  <a href="LICENSING.md">Credits</a>
</p>

---

> **Status: 0.1, identity.** COLD CASE installs, runs and goes back to the official firmware. Its sound and screens
> are still the platform's: the band and the scenes below run on the [website](https://saulofilho.github.io/cold-case-fm1/)
> today and come to the FM-1 phase by phase (see [the road](#the-road)). Not for daily use yet.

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

**THE CHASE.** In the CAR scene the stakeout can turn into a tail: a small game on the FM-1 where the suspect's
red tail lights turn at every chord change and you steer on the beat with two keys. The road is your pattern: its
tempo, its chords, its kicks, its rain. Try the sketch on its [mood board](https://saulofilho.github.io/cold-case-fm1/the-chase/).

**THE FILES.** After the firmware, a browser game in the same city: cold cases told in six scenes out of order.
You put the night back together by ear (the band only flows in the right order), find the red evidence and
accuse. Its [mood board](https://saulofilho.github.io/cold-case-fm1/the-files/) has a playable strip.

## The ideas

- **Red ink.** The screen is black and paper. Only one object per scene has colour (the ember, the umbrella, the
  siren in the mirror, the bar sign, the case file, the rose) and it lights up when the track you pick plays.
- **Rain.** One control for sound and picture: more rain on the screen is more crackle, more worn tape, a darker
  filter and, at the top, lightning (the screen flips its inks) with thunder.
- **One chord plan.** Bass, piano and trumpet all read the same harmony, so whatever you change, the band stays
  together. The default is C minor, 76 BPM, swung: Cm(maj9), Cm9, Fm9, G7(♭9♭13).
- **Never robotic.** Every note varies in timing, force and tone: the snare drags behind the beat, the piano rolls
  its chords, the trumpet scoops up into a note and only long notes get vibrato.
- **Stakeout.** Stop playing and the city carries on by itself, the band in loops that drift apart.

## The band

| Track | Voice | Made of |
| --- | --- | --- |
| DRUMS | lo-fi brushes | a sine kick with a pitch drop, a brushed snare dragged behind the beat, metallic hi-hat and ride, a constant swish |
| BASS | upright bass | a plucked string (Karplus-Strong) with a sine underneath; the filter follows how hard you play |
| PIANO | electric piano | two-operator FM with a metallic tine at the attack and a slow tremolo |
| HORN | muted trumpet | a sawtooth through a nasal formant (the harmon mute), breath noise, a scoop into each note |
| CITY | the bed | rain, vinyl crackle, tape hiss, a distant siren, thunder, a bell |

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
| 1 | Identity: name, package `FM-1_955`, USB name, SysEx, boot screen, docs, website | done (0.1) |
| 2 | The screen engine and the first scene (ALLEY) on the FM-1 | next |
| 3 | The band's four voices and the city, with tests for natural playing | |
| 4 | The chord plan and the generators (groove, bass line, comping, trumpet phrases) | |
| 5 | The other five scenes, case mode, red ink, rain | |
| 6 | Stakeout, effect pads (siren, thunder, phone, tape stop), key pressure into the scene | |
| 6b | **THE CHASE**: a game in the CAR scene, the road bends on the music ([mood board](https://saulofilho.github.io/cold-case-fm1/the-chase/)) | |
| 7 | Factory cases and sounds, the guide, device tests, 1.0 on the Firmware Hub | |

## Install

Installing replaces the FM-1's firmware and can erase what the current firmware keeps in its flash. The official
firmware can always be put back the same way.

```
python3 tools/fm1_install.py build/coldcase.fwsc
python3 tools/fm1_install.py --info          # what the connected FM-1 runs
```

`tools/fm1_install.py` needs Python 3 with `mido` and `python-rtmidi` (`pip3 install mido python-rtmidi`). Hold
OCT− while switching on for USB rescue. If an install fails and the FM-1 no longer starts, recovery needs
[FM-1-transporter](https://github.com/kurogedelic/FM-1-transporter).

## Build

On a Mac with Docker Desktop, the JieLi toolchain (`tools/get_toolchain.sh`) and the JieLi AC79 SDK:

```
PATH=$PWD/.venv/bin:$PATH PYTHON=$PWD/.venv/bin/python AC79_SDK=/path/to/fw-AC79_AIoT_SDK ./build.sh
```

The package is `build/coldcase.fwsc`. The host tests (49 groups: storage, MIDI, the update path, golden renders,
CPU budget, the web pages) run in a Linux container. Everything is in [BUILDING.md](BUILDING.md).

## Identity

| | |
| --- | --- |
| Package identity | `FM-1_955` |
| USB name | `FM-1 COLD CASE` |
| Editor SysEx header | `F0 7D 43 43 …` ([web/EDITOR_PROTOCOL.md](web/EDITOR_PROTOCOL.md)) |
| Load and CPU over USB | `tools/cc_stat.py` |
| Radio | never enabled |

## Credits and licence

COLD CASE is free software under the GNU General Public License, version 3 only. It is built on **Felucca** by Leo
Kuroshita (@kurogedelic), Hügelton Instruments, and continues the FM-1 firmware work of Ariel Muchnik and isod89;
it also carries code by Emilie Gillet, Charles Vestal, Juan Jiant, Kerem Kilic, PatttF, Erica Synths and others.
Every source and its licence is in [LICENSING.md](LICENSING.md). The art, the scenes and the words are original.

"M-VAVE" and "FM-1" are trademarks of their respective owners; COLD CASE is not affiliated with them. Changes are in
[CHANGELOG.md](CHANGELOG.md).
