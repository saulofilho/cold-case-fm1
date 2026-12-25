# Changelog

## After 1.0: the site (no firmware change)

- THE FILES, the browser game, moves into this repo (`the-files/`: README, `tools/seams.js`) and its Phase 0
  prototype is playable on the site (`docs/the-files/proto/`): FILE 000, one night in four panels, ordered by ear.
  The site's games section, the mood board and the README link to it.
- The site's WHAT IT LEARNED section is gone.
- THE FILES Phase 1, the engine (`docs/the-files/play/`): a case is one data file (`docs/the-files/cases/`), its
  panels drawn from data (set, time, weather, props, the red evidence), its song split into two bars per panel; the
  strip, the seam check and the band work for any number of panels, and the case is saved in the browser after
  every move. FILE 001 · TICKET 41: six panels in F minor at 68. `the-files/tools/seams.js` checks every case.
- THE FILES Phase 2: LOOK opens a panel full size, its two bars looping, and its red clue can be taken while it is
  red; the notebook keeps the clues; once the night holds, ACCUSE a suspect with the clue that proves it, and the case
  is CLOSED (with the case report and the verdict) or stays COLD. FILE 001 has four suspects and six clues.
- THE FILES Phase 3, the case editor (`docs/the-files/editor/`): panels drawn live from the draft, props placed by
  clicking the picture, chords from a root and a quality, a button that makes bar 2 promise the next panel, the
  landing notes that would work, the seam table, the evidence, test in the game (`play/?draft=1`), export the case
  file. The seam check is shared with `seams.js` (`engine/check.js`).
- THE FILES Phase 4 begins: six more sets drawn in code (diner, train platform, pier, hotel corridor, rooftop,
  records room), and FILE 002 · ROOM 404 (A minor, 88 BPM) in them. The game page lists the case files.
- FILE 003 · BLOWN (E minor, 120) and FILE 004 · DEAD LETTER (D minor, 62).
- The thread: a red playing card, the queen of hearts, hidden in one panel of every night. It is red on one beat
  only; take it in LOOK and it goes into the notebook under THE THREAD, kept across all the cases. The editor can
  place it. FILE 005 · LOW TIDE (G minor, 96, the trumpet out front) and FILE 006 · SECOND SHIFT (B minor, 104, the
  bass out front).
- FILE 007 · TEN COUNT (C♯ minor, 112, the drums out front) and FILE 008 · THE QUEEN OF HEARTS (F minor, 68, the
  first night's key and tempo), the night that ties the thread. FILE 008 stays sealed until the seven cards from
  FILES 001–007 are in the notebook. Phase 4 is done: eight cases.
- THE FILES Phase 5 begins: the game opens on a title card (the records room at 2 AM, still), then the records
  room, a shelf of the eight case files, each stamped COLD, CLOSED or SEALED, with its clues and the queen of hearts
  if taken. Every case page links back to it.
- Captions: what the band does, written under the strip and in LOOK as it plays: who is playing, and at each seam
  whether the bass and the trumpet land home or a half step off (and the record skips). On by default.
- The mix, measured offline over all eight nights: the trumpet, which plays the landing note at every seam, was
  12 dB under the bass; now about 7 (bass −3.5 dB, piano +1.5, trumpet +3). FILES 004–007 put their featured voice
  3 dB up (piano, trumpet, bass, drums), and every night is within 0.6 dB of the others, peaks under −1.5 dBFS.
- Keyboard and gamepad for every verb: P plays the night, S a seam, L looks, T takes; on a pad the D-pad moves,
  A picks, opens or takes, B backs out, X looks, Y plays, LB plays the seam. The records room works on both.
- Accessibility: the main buttons are paper (red is only ever evidence) and the CLOSED stamp's word is paper on a
  red border, for contrast; with reduced motion the rain stands still while the music plays; a screen reader hears
  each panel (place, what it shows, picked, and the seam after it when the cracks show) and each seam as it is
  heard; LOOK names the voice that lights the red, so it can be taken by ear. A playtest script:
  `the-files/PLAYTEST.md`.
- Ready for the release: `the-files/tools/build-itch.sh` makes the itch.io web build (a 60 KB zip), and
  `the-files/RELEASE.md` holds the itch page text and the release checklist. The release waits for the playtest.
- Ready for the promo video: a film mode in the game (`play/?case=NNN&film=1&shot=NAME&rec=1`) plays six scripted
  shots on one 1920×1080 canvas (the title, a strip breaking, a strip closing, LOOK, the queen of hearts, the end
  card) and records each with the band into a webm. The shot list and the captions are in `the-files/film/`.
- The promo video, first cut: the game's six shots recorded in film mode; the firmware recorded in the web emulator
  (the scene opening, RAIN up to the storm, RED INK, the six scenes, THE CHASE); the site captured at full width.
  `the-files/film/cut.html` cuts them in the browser (each take levelled, recorded in real time) into a film of
  about 3:40 and a 30-second teaser, with captions timed from the cut; `the-files/film/takes.py` keeps the takes in
  `build/film/`. The FM-1 in hand is still to be filmed: the emulator stands in for it.
- TILT, noir pinball (`docs/tilt/`, tests in `tilt/`): six scenes and a chase on one table, with THE FILES' scenes and
  band. Linked from the site, now FOUR GAMES, and the README.

## 1.0 (2026-12-05)

- **The case files**: six factory cases, one per scene, in a new CASE section of the MENU (hold HOME; KNOB 1 picks,
  OCT+ twice opens): THE 3 AM CLIENT, NO NAME ON THE DOOR, A LONG NIGHT ON 5TH, THE LAST SET, NOBODY TALKS, THE RAIN
  KEEPS IT. Each sets the band's sounds, tempo, swing, key, noir plan, RAIN, RED INK and scene; GEN writes the parts
  from a fixed seed, so a case plays the same every time. The saved parts, songs and the FM-1's settings stay.
  `tests/cases_test.c`; `tests/case_audio.c` renders each case to WAV.
- Three more NOIR sounds, four per player: LAMP KEYS, THUMB UPRIGHT, CUP MUTE (case 5 plays them).
- The guide (`docs/guide/`): the first night in ten steps. The site's scenes move: each case playing in its scene,
  and THE CHASE, captured from the firmware's renderer (`tools/make_scene_gifs.sh`).
- Release builds from 1.0 say the number alone (no BETA); the installer's notice no longer calls it a beta.
- Leaning into the keys (6c) and the ten-minute STAKEOUT run on the FM-1 (6d) are in this release too.

- THE CHASE, a game in the CAR scene: KNOB 4 right is the ignition. The road bends on every chord change of the plan
  GEN reads (up right, down left, the bigger the move the harder the bend); the suspect's blinker flashes in the beat
  before. F3 / G5 (or KNOB 3) steer; each turn is judged in milliseconds (TIGHT, OK, EARLY, LATE, WRONG WAY, MISSED
  IT) and moves the distance. LOST HIM when too far back, GOT HIM after 32 bars, and a case closed: the count is kept
  with the settings and shown as `closed` in `tools/cc_stat.py`. The kicks jolt the car, RAIN hides the far road,
  lightning shows it. +3.8 KB flash, +64 B RAM; on the FM-1 47 % CPU at worst, no late audio.
- The Plaits engine is no longer built (`CC_PRISM=0`): about 146 KB of flash back; track 3 defaults to NOIR, a
  project saved with Plaits opens with NOIR.
- `tests/chase_test.c`: the road over two loops, whole chases with a simulated driver at 60, 76 and 120 BPM, closed
  cases, the rain picture.
- Docs: THE CHASE in the MANUAL (section 12), the README, the cheat sheet, the site and its mood board.

## 0.6 beta (Firmware Hub)

- A new identity: **FM-1_1955** (FM-1_955 belongs to another firmware on the Firmware Hub). The update loader answers
  `ota-FM-1_1955`; the installer, the web installer and the site's package check accept it (and still Felucca's
  `ota-FM-1_9XX` loaders). An FM-1 running an older COLD CASE build installs this one as usual.
- The version string is "COLD CASE 0.6"; release builds say "0.6 BETA".
- Tested on a real FM-1 (2026-12-04), the release package `coldcase.fwsc`: an older COLD CASE build → official V15
  → COLD CASE 0.6 (from V15) → glitch 3.2 (leaving COLD CASE through its own loader) → COLD CASE 0.6 (from another
  firmware). Each install with `tools/fm1_install.py`; the FM-1 came back with the expected identity every time.
- `fmhub.json` complete for the Firmware Hub: the card text, the picture (`docs/card.png`, the CLUB as the firmware
  draws it), the colour, the link to the site and the `sounds` line (CC0 VSCO-2, VCSL and Sonic Pi; Greg Sullivan's
  Wurlitzer, CC BY 3.0; the LXR-02 transients, GPL-3.0). LICENSING.md now lists the hip-hop pack.
- README: how to play it (the first night, the scenes and their knobs, the chord plans, STAKEOUT, all 27 effect
  pads key by key), the FM-1's own screens, install and going back, the road as it stands.
- The website's tools, as on the FM-1 Firmware Hub's other open firmwares: the **web emulator** (`/emu/`: the real
  firmware in WebAssembly, starting on the first night), the **editor** and the **web installer** (`/webapp/`), the
  **live view** (`/emu/live.html`: the FM-1's scene drawn big from its notes, tempo and RAIN, the firmware running
  silently in the page) and the **manual** (`MANUAL.md`); the emulator's cheat sheet is COLD CASE's own now.
  `tools/make_pages.sh X.Y` refreshes them in `docs/` after a release build. The editor's logo and the installer's
  words are COLD CASE's.
- Website: a section ON THE FM-1 (the six scenes from the firmware's renderer, the controls, the effect pads), an
  INSTALL section, the status at 0.6 beta.

## Unreleased (Phase 6: the night on its own)

- 6a. STAKEOUT: when the band plays under GEN and nobody touches the FM-1 for eight bars, the city carries on by
  itself. The scene comes up (its caption says STAKEOUT), DRIFT goes up to at least 48 so the parts keep walking, and
  every sixteen bars the night turns to the next noir plan (NOIR, CLICHE, NEAPOL, PASSING), the parts written again
  on it. A loop never plays just as the last one did: if chance left it the same, one GEN part is varied. A button, a
  key, a knob or STOP ends it and puts DRIFT and PROG back as they were. Tracks without GEN are never changed.
- `tests/stakeout_test.c`: nothing before eight bars; the scene, the caption, DRIFT; ten minutes on its own with no
  loop played twice and the night turning through the noir plans; a touch and STOP put things back; no GEN, no
  STAKEOUT.
- 6b. Effect pads: hold FX and press a black key. THUNDER (in place of MONO) strikes close by, once a press: the
  flash, then the rumble within a second. SIREN (in place of AUTO-PAN) brings a siren up the street and holds it in
  front for as long as the key is down; let go, it goes on its way. They are the city's own voices, so they sound
  with RAIN off too, and fade out half a second after STOP. PHONE and TAPE STOP stay where they were.
- `tests/city_test.c`: one strike a press; one siren held in front, then gone; the pads without the rain bed, never
  twice with it; the fade after STOP. `tests/punch_test.c`: SIREN and THUNDER leave the mix as it is.

## Unreleased (Phase 5: the case)

- 5a. The visualiser's CASE runs the case: the six scenes in order, eight bars each, changing on the bar, each opening
  with its narration caption. Each scene can also be kept on its own: SELECT now steps through CASE, OFFICE, ALLEY,
  CAR, CLUB, INTERROGATION, CEMETERY, then the meters (18 styles, the fifth bit kept in the settings word; an older
  word reads as before). Scenes not drawn yet show the ALLEY.
- 5a. SCENE 1, THE OFFICE: blinds, the street light through them in stripes down the wall, the detective behind the
  desk, the desk lamp, the cigarette's smoke. A piano chord opens the blinds and sends a car's headlights across the
  wall; a bass note lights the lamp up (and the detective's outline); the smoke curls with the beat; the rain falls
  only in the window; the ember is the red ink.
- 5b. SCENE 3, THE CAR: the stakeout from inside: the windshield, the road into the dark, the car ahead in the
  headlights, the wheel and the hands. Drops gather on the glass, more in harder rain; the wipers go across and back
  every two beats and clear the drops they cross. The siren in the rear-view mirror is the red ink, turning from side
  to side on the half beat.
- 5b. SCENE 4, THE CLUB: a spotlight in the smoke on the sax player, the upright bass, the ride, the piano, tables with
  candles. The piano's keys go down with its notes; a bass note shakes the string; a drum hit sets the ride wobbling;
  the sax tilts with the horn's pitch; the candles jump on the kick; the smoke turns with the beat. The BAR sign is the
  red ink.
- 5c. SCENE 5, THE INTERROGATION: from above: a tile floor set at a slant, the table, the case file, the suspect
  across it, the detective's hat this side, the lamp hanging over them. The lamp swings across and back every two
  beats and its light decides what shows; away from it the room is black. The case file is the red ink.
- 5c. SCENE 6, THE CEMETERY: the chapel on its hill, pines, clouds drawn as outlines carried along with the bars, fog
  rolling with the beat, the fence, the graves, a mourner under an umbrella. The chapel's bell swings on every bar; the
  mourner's head bows on each chord. The rose laid at the headstone is the red ink. With it, all six scenes are drawn.
- 5d. The scenes' knobs: KNOB 1 is RAIN, one control for the sound and the picture: it sets the rain bed (GLO >
  TEXTURE, its source to RAIN, its level); the drops on screen follow, and from 82 % it storms (lightning on screen,
  thunder after it). KNOB 2 is RED INK, the track that lights each scene's red object: SEL (the selected track),
  DRUMS, BASS, PIANO or HORN, kept in the project. A message names what was set.
- 5d. The scenes ask the city for their sounds, heard in the rain bed: the cemetery tolls the chapel's bell on each
  bar; the car calls a siren behind as it opens.
- Fixed: SPECTRUM, SPECTROGRAM, LISSAJOUS and VU METERS were fed each other's data since CASE took style 1's place
  (the styles now have names in `ui_vis.c`).
- Tests: the knobs on a scene (`tests/ui_pages_test.c`), RED INK in a project (`tests/project_test.c`), the scenes'
  requests to the city (`tests/city_test.c`, `tests/scene_test.c`).
- `tests/scene_test.c`: the INTERROGATION (the file's red, the light's swing, the same picture two beats later, the
  dark away from the lamp) and the CEMETERY (the rose, the bell on the bar, the bow on a chord); the CAR (the mirror's red, the wipers' timing, a sweep clearing the drops) and the CLUB (the
  sign, the key, the string, the ride, the sax's tilt); the OFFICE (its inks, its red, the smoke on the beat only, the chord, the headlights' sweep, the
  lamp; `build/host/scene-office.ppm`) and CASE's order and captions.

## Unreleased (Phase 4: the band's brain)

- The noir chord plans in SEQ > HARMONY's PROG, after the six diatonic ones, NOIR the default: NOIR (i(maj9) i9 iv9
  V7(b9b13)), CLICHE (one minor chord over the line cliche's bass C B Bb A), NEAPOL (i9 bIImaj7(#11) V7 i(maj9)),
  PASSING (i9 #i dim7 ii(b5) V7). Their chords have their own roots and qualities, not the mode's triads; the
  HARMONY message names them.
- GEN on track 1 over a noir plan writes an upright's line: the bass note on each chord's one, the fifth or the octave
  on the "and" of two, a half-step approach on the last beat into the next chord, the notes ringing between; DENS
  makes it walk; DRIFT walks a chord's bar again as it comes round. G1 to C3.
- GEN on track 2 over a noir plan comps like a pianist: rootless four-note voicings of each chord (third, fifth,
  seventh, the tension; the altered dominant's b9 and b13), close, each the inversion that moves least, G3 to D5; on
  the one or pushed to the "and" of four before it, again on the "and" of three, DENS on the "and" of two too; each hit
  rings a few steps, a little late (about 22 ms at 76 BPM), softer after the first, rolled (STRUM set to 9 ms when it
  was 0). DRIFT comps a chord's bar again.
- GEN on track 3 over a noir plan: the lead's motif and form fitted to the chords (a chord tone on every beat, the
  chord's own notes between: B over the V, Db over the bII), held like a muted trumpet, a breath at the end of every
  second bar, the phrase ending on the tonic or the ninth.
- SEQ > DRUM GEN's new MODE BRUSH, for the BRUSHES kit: the ride on every beat (louder on two and four) with its skip,
  the hat's foot and a tap on two and four, the swish on one and three, feathered kicks, ghost taps, now and then a
  bomb, a fill of taps on a loop's last beat; a little different every pass. HATS, SNARE, KICK and CHAOS set how much.
- The default sounds are the band: NOIR UPRIGHT on track 1, NOIR KEYS on track 2, MUTED HORN on track 3.
- The first night: when the FM-1 starts with nothing written, the band is ready at 76 BPM with swing, four bars over
  the NOIR plan (GEN on the three tracks, DRUM GEN BRUSH). Press PLAY.
- `tests/noirgen_test.c`: the plans, the bass, the piano's voicings and rhythm, the horn's notes and breaths; the brush groove; the first night.

## Unreleased (Phase 3: the band)

- NOIR, the band's engine (`firmware/src/eng_noir.c`), on any synth track: KEYS (two-operator FM electric piano with
  a tine and tremolo), BASS (a plucked upright that darkens as it rings), HORN (a muted trumpet: scoop, breath,
  late vibrato). Every note differs a little (HUMAN), and velocity changes the tone. Nine presets, first in PRESETS.
- `tests/noir_test.c`: bounded, never the same twice, velocity in the tone, darker as it rings, the horn's scoop.
- BRUSHES, the drum track's new kit and its power-on default (`firmware/src/brush_dsp.c`): a felt kick, the brush
  tapped and slapped on the snare, the SWISH (the brush dragged: it swells) and the STIR (in circles) on the clap and
  shaker lanes, the hat's foot chick, a ride with the stick's ping over its wash, a sizzle cymbal, a ride bell, a
  cross-stick, brushed toms. Every hit differs a little (pitch, decays, band, level, the bristles' path); a soft hit is
  darker, with less click. The web editor's KIT list has it after JAZZ.
- `tests/brush_test.c`: every lane bounded and over in time, never twice the same, velocity in the tone, the swish and
  the stir swell, a low short kick and a long ride; writes a four-bar brush groove to listen to.
- THE CITY in the RAIN bed (`firmware/src/city.c`, GLO > TEXTURE, source RAIN): in a storm (LEVEL 104 and up)
  lightning every 8 to 20 seconds, and its thunder arrives 0.3 to 2.8 seconds later, the farther the darker, softer and
  longer (a near one cracks first); in heavy rain (72 and up) a far rumble now and then. A police siren somewhere across
  town every minute or two, wailing, coming and going from one side to the other; a church bell far off every two or
  three minutes, one to four tolls. Every event draws its own distance, length, pitch and side.
- The screen's lightning now comes from the city: the alley flashes when the bolt strikes and the thunder follows.
- `tests/city_test.c`: lightning only in a storm, thunder after each flash and low, near vs far, the siren's wail and
  pass, the bell's tolls, the schedule; writes a storm with a siren and a bell. The test runner names a failing group.
- BRUSHES' render stays out of the drum mix's loop (the drum mix's measured cost back within its budget).

## Unreleased (Phase 2: the screen)

- The scene engine (`firmware/src/cc_scene.c`): a 120×120 picture in three inks, doubled on the screen, 4×4 Bayer
  dither, silhouettes with one edge of rim light, the 3×5 letters, comic captions, rain at 72°. It draws straight into
  the screen's canvas a band at a time and borrows the spectrogram's buffer for its mask: no extra pool memory.
- HOME on HOME now opens on **CASE**, the first of twelve visualiser styles: the ALLEY scene.
- The alley moves with the music: the walker steps on the beat (the transport's, or a free count at the song's tempo
  when stopped), a kick drops a ripple in a puddle, the other drum hits make the street lamp flicker, and the
  umbrella turns red only while the selected track sounds (the red ink).
- RAIN: the rain on screen follows GLO > TEXTURE's level when its source is RAIN, so the rain you hear and the rain you
  see are one control (a drizzle otherwise). In a storm (level ~104 and up) lightning now and then flips the inks for
  a moment; the red stays red.
- The narration caption ("THE ALLEY KNEW MY NAME.") shows for the scene's first seven seconds, and again each time
  the scene is opened.
- `tests/scene_test.c` draws the alley on the host, checks it and writes it as a picture.

## 0.1 (Phase 1: identity)

- COLD CASE's own identity: package `FM-1_955`, USB name `FM-1 COLD CASE`, editor SysEx header `7D 43 43`,
  version `COLD CASE 0.1`.
- New boot splash: the wordmark in the screen's 3×5 letters, rain at 72°, one red full stop.
- About screen, READMEs, licences and credits rewritten for COLD CASE.
- No analytics in the web pages.
- The sound and the screens are still the platform's; the noir band and the scenes come in the next phases.
