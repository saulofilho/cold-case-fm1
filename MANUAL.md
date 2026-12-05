# COLD CASE manual

Lo-fi noir firmware for the M-VAVE FM-1, version 0.6 beta. This manual covers what COLD CASE adds to the FM-1
and how to play it; the [README](README.md) has the overview, [BUILDING.md](BUILDING.md) the build.

New to COLD CASE? The [guide](https://saulofilho.github.io/cold-case-fm1/guide/) is the short way in: ten steps.
Try everything here without an FM-1 in the [web emulator](https://saulofilho.github.io/cold-case-fm1/emu/): it
runs the real firmware in the browser.

1. [The idea](#1-the-idea)
2. [Install and go back](#2-install-and-go-back)
3. [The first night](#3-the-first-night)
4. [Getting around](#4-getting-around)
5. [The band](#5-the-band)
6. [The scenes](#6-the-scenes)
7. [RAIN and the city](#7-rain-and-the-city)
8. [RED INK](#8-red-ink)
9. [The chord plans and GEN](#9-the-chord-plans-and-gen)
10. [The brushes and DRUM GEN](#10-the-brushes-and-drum-gen)
11. [STAKEOUT](#11-stakeout)
12. [THE CHASE](#12-the-chase)
13. [The effect pads](#13-the-effect-pads)
14. [MIDI](#14-midi)
15. [In the browser: emulator, editor, live view, installer](#15-in-the-browser)
16. [Saving](#16-saving)
17. [Troubleshooting](#17-troubleshooting)
18. [Specifications](#18-specifications)

---

## 1. The idea

A black-and-white city, at night, in the rain. A noir jazz band plays it: brushes, an upright bass, an electric
piano and a muted trumpet. Every song is **a case**; every part of it is **a scene**, drawn in 1-bit pixel art on
the FM-1's screen and moved by the music.

Three controls hold the mood together:

- **RAIN**: one knob for the sound and the picture.
- **RED INK**: one object per scene has colour, and it lights up when the track you pick plays.
- **The chord plan**: bass, piano and trumpet read the same harmony, so the band stays together whatever you change.

Leave the FM-1 alone and **STAKEOUT** plays the night by itself.

## 2. Install and go back

Installing replaces the FM-1's firmware and can erase what the current firmware keeps in its flash: save what you
need with your current firmware's tools first.

**In the browser (Chrome or Edge):** open the [installer](https://saulofilho.github.io/cold-case-fm1/webapp/installer/),
connect the FM-1 by USB, press INSTALL. Do not unplug the cable while it writes.

**From a computer, with Python 3** (`pip3 install mido python-rtmidi`):

```
python3 tools/fm1_install.py coldcase.fwsc
python3 tools/fm1_install.py --info          # what the FM-1 runs now
```

The package is on the [releases page](https://github.com/saulofilho/cold-case-fm1/releases). The installer puts the
FM-1 in update mode, writes the package and checks that it comes back as COLD CASE (identity `FM-1_1955`, USB name
`FM-1 COLD CASE`).

**Going back.** Install the official firmware, or any other, the same way: COLD CASE carries its own update loader.
Tested from the official V15 and from another firmware, and back.

**Rescue.** Hold OCT− while switching on for USB rescue. If an install fails and the FM-1 no longer starts, recovery
needs [FM-1-transporter](https://github.com/kurogedelic/FM-1-transporter).

COLD CASE runs on both flash chips the FM-1 has shipped with (Puya P25Q80 and, from late 2026, UC25HQ80).

## 3. The first night

On an FM-1 with nothing written (a fresh install, or an empty project), COLD CASE sets the band up for you:

| | |
| --- | --- |
| Tempo | 76 BPM, swung (SWING 48, about 62 %) |
| Key | C minor |
| Chord plan | NOIR: Cm(maj9) · Cm9 · Fm9 · G7(♭9♭13) |
| Tracks | 1 UPRIGHT (bass), 2 NOIR KEYS (piano), 3 MUTED HORN, DRUMS: the BRUSHES kit |
| Parts | GEN on for the three players, DRUM GEN in BRUSH mode: the parts are written for you |
| Length | 64 steps: four bars |

Press **PLAY**. Then tap **HOME** on HOME to open the scene (section 6).

**The case files.** Six more nights come with COLD CASE, one for each scene. Hold **HOME** for the MENU: it opens on
**CASE**. Turn **KNOB 1** to pick one, press **OCT+** twice to open it. The menu closes on the case's scene; press
**PLAY**.

| # | Case | Scene | Tempo, key, plan | The band | RAIN, RED INK |
| --- | --- | --- | --- | --- | --- |
| 1 | THE 3 AM CLIENT | OFFICE | 76, C minor, NOIR | UPRIGHT, NOIR KEYS, MUTED HORN | 44 %, PIANO |
| 2 | NO NAME ON THE DOOR | ALLEY | 84, D minor, CLICHE | WALKER, BRIGHT TINE, OPEN HORN | 63 %, DRUMS |
| 3 | A LONG NIGHT ON 5TH | CAR | 72, A minor, PASSING | DARK UPRIGHT, SMOKE KEYS, LATE HORN | 76 %, HORN |
| 4 | THE LAST SET | CLUB | 92, F minor, NEAPOL | WALKER, BRIGHT TINE, OPEN HORN | 19 %, PIANO |
| 5 | NOBODY TALKS | INTERROGATION | 66, E minor, NOIR | THUMB UPRIGHT, LAMP KEYS, CUP MUTE | 31 %, BASS |
| 6 | THE RAIN KEEPS IT | CEMETERY | 60, G minor, CLICHE | UPRIGHT, SMOKE KEYS, LATE HORN | 88 % (a storm), HORN |

A case is a starting point: GEN writes its parts the same way each time you open it, then everything is yours to
change. Opening one replaces the loop that is playing (save it first if you want it: section 16); the saved parts and
songs and the FM-1's settings (MIDI, sync) stay. Case 3 is the CAR: a good night for THE CHASE (section 12).

## 4. Getting around

COLD CASE keeps the FM-1's controls as the platform it is built on has them. The essentials:

| Control | Does |
| --- | --- |
| HOME | The TRACKS screen. On HOME, HOME again opens the scene. Hold HOME: the MENU |
| ALGORITHM | Choose the track: 1, 2, 3, DRUM |
| PRESETS | Browse the selected track's sounds |
| SELECT | The next / previous page of the button you tapped; on the scene, the next style |
| KNOB 1–4 | The four values on the page (their colours on the screen); on the scene, RAIN and RED INK |
| PLAY / REC | Transport and recording, as always |
| EDIT + OCT− | Undo a pattern change (also after GEN and DRUM GEN). EDIT + OCT+: redo |

**Hold a button** and the keys do its job while it is held:

| Hold | The keys |
| --- | --- |
| FX | The effect pads (section 13) |
| EDIT | Touch a key: erase that sound or note |
| ARP | Note repeat: hold a key; KNOB 1 the speed |
| SEQ | The white keys are steps 1–16 of the page, the black keys 1–4 the pages |
| SEL | Any key: the song's key |
| GLO | The mixer |
| SAVE | Song sections: keys 1–4 play A–D, 5–8 store the loop into A–D |

**Tap a button** to open its pages: SEQ (STEP, PATTERN, PLAY, GEN, GEN 2, HARMONY; on the drum track GRID, KIT,
DRUM GEN), ENV, LFO, ARP, FX, EDIT (the sound's own pages), GLO (the global settings: MIDI, SYSTEM, the texture).

## 5. The band

| Track | Sound | What it is |
| --- | --- | --- |
| 1 | NOIR · UPRIGHT | A plucked upright bass: a pluck that darkens fast, the string settling from a little sharp, the finger's thump under it |
| 2 | NOIR · KEYS | An electric piano: two-operator FM whose brightness falls as the note rings, a metallic tine at the attack, a slow tremolo |
| 3 | NOIR · MUTED HORN | A muted trumpet: a band-limited saw through the harmon mute's nasal peak, breath noise, a scoop up into each note, vibrato only on long notes |
| DRUMS | BRUSHES | A jazz drummer with brushes in a small club at 3 a.m. (section 10) |

**The NOIR engine** plays all three players. Its MODEL picks the player (KEYS, BASS, HORN); its twelve presets:

| Piano | Bass | Horn |
| --- | --- | --- |
| NOIR KEYS | UPRIGHT | MUTED HORN |
| SMOKE KEYS | DARK UPRIGHT | LATE HORN |
| BRIGHT TINE | WALKER | OPEN HORN |
| LAMP KEYS: dark, a slow tremolo | THUMB UPRIGHT: round, plucked with the thumb | CUP MUTE: darker, breathier, a softer scoop |

NOIR runs on any synth track. PRESETS also lists the platform's other engines where a track has them: ACID and JUNO
on track 1, ELEMENTS on track 2. Track 3 plays NOIR only: the Plaits engine was taken out in 0.7 to make room for
THE CHASE and 1.0; a project saved with it opens with NOIR there.

**Never robotic.** Every note gets its own small detune and brightness, and the horn its own scoop; the velocity
changes the tone, not only the level. Every brush hit draws its own small offsets; a soft hit is darker, not only
quieter.

## 6. The scenes

**Open:** on HOME (the TRACKS screen), tap HOME again. **Close:** HOME, or open any page. While a scene is open the
keys, PLAY and REC work as always; a held layer shows its screen, then the scene comes back.

**SELECT** steps through the styles (the name shows for a second, and the choice is kept with the settings):

| Style | What |
| --- | --- |
| CASE | The six scenes in turn, eight bars each, changing on the bar, each opening with its caption |
| OFFICE · ALLEY · CAR · CLUB · INTERROGATION · CEMETERY | One scene, kept |
| TAPE … OSCILLOSCOPE | The platform's meters (no RAIN / RED INK knobs on them) |

**What each scene does with the music:**

| Scene | Caption | It answers |
| --- | --- | --- |
| 1 OFFICE | SHE CAME IN WITH THE RAIN. | A piano chord opens the blinds and sends a car's headlights across the wall; a bass note lights the lamp (and the detective's outline); the smoke curls with the beat; the rain only in the window. Red: the cigarette's ember |
| 2 ALLEY | THE ALLEY KNEW MY NAME. | A walker on the beat; the kick ripples the puddle; a drum hit makes the lamp flicker. Red: the umbrella |
| 3 CAR | 3 AM. NOBODY CAME OUT. | Drops gather on the windshield, more in harder rain; the wipers sweep every two beats and clear what they cross; the car ahead in the headlights. Red: the siren in the mirror, turning on the half beat |
| 4 CLUB | THE SAX TOLD THE TRUTH. | The piano's keys go down with its notes; a bass note shakes the string; a drum hit sets the ride wobbling; the sax tilts with the horn's pitch; the candles jump on the kick. Red: the BAR sign |
| 5 INTERROGATION | THE LAMP TALKED. HE DIDN'T. | Seen from above: the lamp swings with the swing, and its light decides what you see. Red: the case file |
| 6 CEMETERY | CASE CLOSED. NOT THE RAIN. | Fog, the chapel; the bell tolls on the bar; the mourner bows with a piano note. Red: the rose |

The rules the scenes keep: only black and paper (grey is dithered); bodies are silhouettes with one line of light;
rain always at 72°, brighter inside the light; **nothing moves on its own**, every motion comes from the sound; at
the top of RAIN, lightning flips the inks for a few frames (the red stays).

## 7. RAIN and the city

On a scene, **KNOB 1 is RAIN**: 0 to 100 %. The screen says `RAIN 64%`, and `STORM` from about 82 %.

RAIN switches the texture bed to the city (GLO's texture source RAIN) and sets its level. More RAIN is:

- more rain on the screen,
- in the sound: rain, vinyl crackle, worn tape, a darker filter,
- a far rumble in heavy rain,
- in a STORM: lightning (the screen flashes) and the thunder after it, 0.3 to 2.8 s later as if it were 0.1 to 0.9 km
  away, low and rolling, never twice the same.

The city also brings, every few minutes, **a siren** that passes from one side to the other and **the chapel bell**.
Two scenes call them in themselves when RAIN is on: the CAR opens with a siren, the CEMETERY tolls on each bar.

**Leaning into the keys.** The FM-1's keys have no pressure, so COLD CASE reads how you hold them. Hold notes on a
scene and the night closes in: fog climbs from the floor of the picture, the rain on the screen gets thicker, the
city bed comes up under the band and the worn-tape filter opens. The more keys you hold, the faster it comes; let go
and it sinks back in about a second. A hard note (velocity over 96 from a MIDI keyboard) pushes it up for a moment,
and a MIDI keyboard's aftertouch (channel or poly pressure) drives it directly. The top half of the picture stays
clear, so the caption and the scene are always readable.

## 8. RED INK

On a scene, **KNOB 2 is RED INK**: which track lights the red object.

| RED INK | The red lights up with |
| --- | --- |
| SEL | the selected track (the default) |
| DRUMS | the drum hits |
| BASS | track 1 |
| PIANO | track 2 |
| HORN | track 3 |

RED INK is saved with the project.

## 9. The chord plans and GEN

**GEN** writes a track's part and keeps it alive. SEQ → turn SELECT to the GEN page:

| GEN | |
| --- | --- |
| GEN | ON / OFF, this track. Turning it on writes a part at once |
| DRIFT | 0 = locked; higher: the part varies as it comes round, and keeps its shape |
| DENS | how busy |
| RANGE | how wide the lead goes |

GEN 2: OCT (registers by octaves), ACC, SLIDE, NEW (GO: a fresh part).

**HARMONY** (after GEN 2): KEY (root), MODE, **PROG** (the chord plan), BARS (the GEN loop: 1, 2, 4 bars). Turning
any HARMONY knob rewrites every track with GEN on; the chords show on the screen.

COLD CASE's noir plans, after the platform's own:

| PROG | Chords (in C) | |
| --- | --- | --- |
| NOIR | Cm(maj9) · Cm9 · Fm9 · G7(♭9♭13) | the first night's |
| CLICHE | Cm9 · Cm(maj7) · Cm7 · Cm6 | the minor line cliché: the bass falls C B B♭ A |
| NEAPOL | Cm9 · D♭maj7(♯11) · G7(♭9♭13) · Cm(maj9) | the Neapolitan turn |
| PASSING | Cm9 · C♯dim7 · Dm7(♭5) · G7(♭9♭13) | a passing diminished chord |

**What each player writes on a noir plan:**

- **Bass:** an upright's two-feel: the chord's bass note on the one, the fifth or the octave on the "and" of two;
  more DENS walks (a chord tone on each beat, by step); the last beat before a chord change approaches it a half
  step above or below.
- **Piano:** rootless voicings, re-struck on the and of 3, rolled and a little late.
- **Horn:** a phrase over the plan, chord tones on the strong beats.

EDIT + OCT− undoes what GEN wrote. What GEN writes is your pattern and is saved; GEN itself is off after power off.

## 10. The brushes and DRUM GEN

The drum track's **BRUSHES** kit (the default) plays its 16 lanes as a brush drummer:

| Lane | Brushes | Lane | Brushes |
| --- | --- | --- | --- |
| KICK | felt beater, feathered | RIM | cross-stick |
| KICK 2 | softer, longer | SNARE 2 | **SLAP**: the brush's wide accent |
| SNARE | the brush tapped | LOW TOM · HI TOM | toms |
| CLAP | **SWISH**: the brush dragged across the head | CRASH | **SIZZLE**: a thin cymbal with rivets |
| HAT | the foot's chick | RIDE | the stick's ping over the wash |
| OPEN HAT | open | SHAKER | **STIR**: the brush in circles |
| PEDAL | a shorter, duller chick | CONGA | **FLOOR TOM**, brushed |
| | | COWBELL | **RIDE BELL** |

**DRUM GEN** (drum screen → SEQ twice): MODE **BRUSH** writes a swung brush groove, different every pass: the ride on
every beat with its skip ("ding ding-a ding"), the hat's foot on two and four, the swish on one and three, feathered
kicks; HATS sets how many skips, SNARE the ghost taps, KICK the feathered kicks, CHAOS a dropped bomb now and then, and
loops of two bars or more end with a fill. It writes KICK, KICK 2, SNARE, CLAP, HAT and RIDE; the other lanes stay
yours. MAP and EUCL are the platform's
generators; OFF keeps what is there.

The platform's other kits stay on the KIT page.

## 11. STAKEOUT

The city carries on without you:

1. Play with GEN on (at least one synth track) and don't touch the FM-1 for **eight bars**.
2. The scene comes up by itself (if it was not on the screen), its caption says `STAKEOUT · <SCENE>`.
3. DRIFT goes up to at least 48: the parts keep walking as they come round.
4. Every **sixteen bars** the night turns to the next noir plan (NOIR → CLICHE → NEAPOL → PASSING → NOIR), and every
   GEN part is written again on it.
5. A loop never plays twice the same: if chance left one as the last, one GEN part is varied (the horn's first).

**Any touch** (a button, a key, a knob) or **STOP** ends it: DRIFT and the chord plan go back to yours. Tracks
without GEN are never changed. Tested for ten minutes on its own: 48 loops, none repeated, the plan turning eleven
times.

## 12. THE CHASE

A game hidden in the CAR scene: the stakeout turns into a tail. The suspect drives ahead and **the road is your
music**: it bends on every chord change, as far and the way the harmony moves, so every song is a different chase.

**Start.** Press PLAY, open the scene and pick the CAR (SELECT), then turn **KNOB 4 right**: the caption says
`THE CHASE`, the suspect's tail lights go red. KNOB 4 left, HOME or another style ends it. In the CASE style the
chase keeps the CAR on the screen until it ends.

**The road.** The turns come from the chord plan the GEN tracks read (SEQ > HARMONY), laid over track 1's loop the
way GEN lays them: a chord up turns right, down turns left; a big move (a fifth) is a hard bend, a step a gentle one.
On a noir plan where the chord stays and the bass walks, the bass's way. The road straightens halfway through the
chord.

**Steer.** In the beat before each turn the suspect's **blinker** flashes on the eighths and shows the way. Turn on
the chord change:

| Control | Steers |
| --- | --- |
| F3 | Left |
| G5 | Right |
| KNOB 3 | The wheel: left or right |

F3 and G5 play nothing while the chase runs; the other keys play as always. Each turn is judged once, from its
blinker to a beat after it, in milliseconds, so a slow song is as fair as a fast one:

| Verdict | When | The distance |
| --- | --- | --- |
| TIGHT. | Within 100 ms of the change | Closes a lot |
| OK. | Within 200 ms | Closes a little |
| EARLY. / LATE. | Further off | Opens |
| WRONG WAY! | The other way | Opens a lot |
| MISSED IT. | No turn | Opens |

The suspect's car grows as you close in and shrinks as you fall back. Too far back: **LOST HIM.** Still on him after
**32 bars**: **GOT HIM.**, and a case is closed: the end says `CASE n CLOSED.` The count is kept with the FM-1's
settings. KNOB 4 right again: another chase.

**The night joins in.** The kicks jolt the car. RAIN hides the far road (the blinker still shows through it), so a
storm is the hard mode; lightning shows the whole road for a frame. The siren in the mirror is off during the chase.

## 13. The effect pads

Hold **FX** and press a key: the whole mix goes through that effect while the key is held, in time with the tempo;
let go and the mix comes back. The white keys and the black keys each have their own.

| White key | Effect | Black key | Effect |
| --- | --- | --- | --- |
| F3 | LOOP 4 | F♯3 | KILL LOW |
| G3 | LOOP 8 | G♯3 | KILL MID |
| A3 | LOOP 16 | A♯3 | KILL HIGH |
| B3 | LOOP 32 | C♯4 | REWIND |
| C4 | STUTTER | D♯4 | OCT UP |
| D4 | REVERSE | F♯4 | FLANGER |
| E4 | STOP (tape stop) | G♯4 | **SIREN** |
| F4 | HALF | A♯4 | FREEZE |
| G4 | LOW | C♯5 | LOOP 8T |
| A4 | HIGH | D♯5 | **THUNDER** |
| B4 | PHONE | F♯5 | FADE OUT |
| C5 | CRUSH | | |
| D5 | ALIAS | | |
| E5 | GATE | | |
| F5 | ECHO | | |
| G5 | WOBBLE | | |

COLD CASE's own pads:

- **THUNDER** (D♯5): a strike close by, once a press: the screen flashes, the rumble follows within a second.
- **SIREN** (G♯4): a siren comes up the street and stays in front for as long as the key is down; let go and it goes
  on its way.

They are the city's voices, not effects on the mix: they sound with RAIN off too, and fade out half a second after
STOP. For the noir moments: **PHONE** for a voice on the line, **STOP** for a tape that dies.

## 14. MIDI

COLD CASE is a USB-MIDI device (`FM-1 COLD CASE`; macOS may still show the port as "Felucca" from an older install)
and has TRS MIDI. In GLO > MIDI and GLO > SYSTEM:

| Setting | |
| --- | --- |
| CH1, CH2, CH3, CH4 | each track's channel, in and out (defaults 1, 2, 3; drums 10) |
| OUT | KEYS: what you play; SEQ: the sequencer's notes too |
| IN | NOTES (each channel its track), CLOCK only, or CH n (that channel plays the selected track) |
| SYNC | INT, USB or TRS: the tempo and PLAY / STOP from MIDI clock |

A DAW can play the band, follow COLD CASE's notes (OUT = SEQ) or drive its tempo (SYNC).

## 15. In the browser

All on the [website](https://saulofilho.github.io/cold-case-fm1/):

- **[Web emulator](https://saulofilho.github.io/cold-case-fm1/emu/):** the real firmware compiled to WebAssembly, with
  the FM-1's panel. The computer keyboard plays it (the Z and A rows, Q…O, the number row for the buttons). It can
  record the screen and the sound as a video and take MIDI from a keyboard.
- **[Editor](https://saulofilho.github.io/cold-case-fm1/webapp/editor/):** Chrome or Edge, over USB-MIDI: the sounds,
  the steps, the mix, user presets, samples and backups, from the computer.
- **[Live view](https://saulofilho.github.io/cold-case-fm1/emu/live.html):** the FM-1's scene drawn big (for a
  stream, a projector, a second screen). Connect the FM-1, set GLO > MIDI > OUT to SEQ and press PLAY: the firmware
  runs silently in the page, plays the FM-1's notes and draws the scene; it reads the FM-1's tempo and RAIN by
  itself. Pick the scene and the red ink on the page; Full screen for a projector.
- **[Installer](https://saulofilho.github.io/cold-case-fm1/webapp/installer/):** installs COLD CASE from the browser.

## 16. Saving

Your work is kept by itself when you stop. Songs: on HOME tap SAVE (the SONG screen), then SAVE again: SONG 1–3,
KNOB 1 the song, KNOB 4 SAVE, KNOB 3 LOAD (two clicks). The project keeps the patterns, the mix, RAIN and RED INK.
The scene style and the closed cases (THE CHASE) are kept with the FM-1's settings.

## 17. Troubleshooting

| | |
| --- | --- |
| No scene on the screen | On HOME, tap HOME again. SELECT if a meter shows |
| RAIN / RED INK knobs do nothing | They work on the scenes, not on the meters (TAPE … OSCILLOSCOPE) |
| No storm | Lightning comes from about 82 % RAIN |
| THE CHASE does not start | It is on the CAR scene only (not the meters), with KNOB 4 right; press PLAY for the road to move |
| STAKEOUT never starts | It needs PLAY, GEN on a synth track, the menu closed and eight bars without a touch |
| The live view stays still | GLO > MIDI > OUT = SEQ on the FM-1; Chrome or Edge; allow MIDI with SysEx for the page |
| The installer finds no FM-1 | Chrome or Edge; another app may hold the MIDI port (close the editor, DAWs) |

## 18. Specifications

| | |
| --- | --- |
| Identity | `FM-1_1955`, USB name `FM-1 COLD CASE`, editor SysEx `F0 7D 43 43 …` |
| Screen | 240×240, art at 120×120 doubled; inks INK `#0B0B0C`, PAPER `#ECE6D6`, BLOOD `#D3121C` |
| Audio | 44.1 kHz, integer DSP; checked on the FM-1 with the band and a scene: about 58 % CPU, no dropout |
| Tracks | 3 synth + drums, 64 steps each, song mode |
| Licence | GPL-3.0-only; every source and its licence in [LICENSING.md](LICENSING.md) |
| Radio | never enabled |
