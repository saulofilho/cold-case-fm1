# COLD CASE

**Lo-fi noir firmware for the M-VAVE FM-1.** A black-and-white city at night, in the rain, drawn in 1-bit pixel art.
You play a lo-fi noir band and the screen is an animated set that moves with every note. Every song is **a case**
and every part of the song is **a scene**: the office, the alley, the stakeout car, the club, the interrogation
room, the cemetery.

> **Status: 0.1, Phase 1 (identity).** The firmware installs, runs and returns to the official firmware. The sound
> and the screen are still the platform's: the noir band and the scenes arrive in the next phases.
> Not for daily use yet.

- **Mood board** (playable, with sound): [`docs/moodboard/`](https://saulofilho.github.io/cold-case-fm1/)
- **Changes**: [`CHANGELOG.md`](CHANGELOG.md)
- **Build**: [`BUILDING.md`](BUILDING.md)
- **Licences and credits**: [`LICENSING.md`](LICENSING.md)

## The idea

- **Red ink.** The screen is black and paper. Only one object per scene has colour (the cigarette ember, the
  umbrella, the siren in the mirror, the bar sign, the case file, the rose) and it lights up when the track you
  pick plays.
- **Rain.** One control for sound and picture: more rain on screen means more crackle, more worn tape, a darker
  filter and, at the top, lightning with thunder.
- **The band.** Brushes, upright bass, electric piano and muted trumpet, all following one chord plan, played with
  a human feel: every note varies in timing, force and tone.
- **Stakeout.** Stop playing and the city carries on by itself.

## Install

COLD CASE installs like any Felucca-based firmware, over USB-MIDI, and the official firmware can always be put
back the same way.

```
tools/fm1_install.py build/coldcase.fwsc
```

`tools/fm1_install.py` needs Python 3 with `mido` and `python-rtmidi`. Hold OCT− while switching on for USB rescue.

## Identity

| | |
| --- | --- |
| Package identity | `FM-1_955` |
| USB name | `FM-1 COLD CASE` |
| Editor SysEx header | `F0 7D 43 43 …` ([`web/EDITOR_PROTOCOL.md`](web/EDITOR_PROTOCOL.md)) |
| Licence | GPL-3.0-only |

COLD CASE is built on Felucca by Leo Kuroshita (@kurogedelic), Hügelton Instruments, and on the work of many others:
every credit is in [`LICENSING.md`](LICENSING.md). "M-VAVE" and "FM-1" are trademarks of their respective owners;
COLD CASE is not affiliated with them.
