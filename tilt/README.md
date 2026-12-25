# TILT

Noir pinball in the COLD CASE city, in the browser. One bit and one red, like the firmware's scenes, and the same rule:
red is only ever evidence. On this table it means one thing: **whatever is red, hit it.**

**[Play](https://saulofilho.github.io/cold-case-fm1/tilt/)**, or locally <http://localhost:8881/tilt/> (launch config
`cold-case-site`, or any static server in `docs/`). Vanilla JS, no build step. The page is in
[`docs/tilt/`](../docs/tilt/); the tests and tools are here.

![Three balls in the chase: the man hides under the lamps, then in the chair, then in the records office](../docs/tilt/img/play.gif)

## The night

Six scenes, then the chase. Each scene asks for one thing:

| scene | on the table |
|---|---|
| Office | knock down the four files, C A S E |
| Alley | shake the street lamps |
| Car | shoot up either side street |
| Club | three drinks, B A R |
| Interrogation | hit the man in the chair; he sends the ball back at you |
| Cemetery | drop the ball in the grave |
| **The chase** | he runs: three balls, and he hides in a new place every 11 seconds or whenever you find him |

Catch him and the case is closed. The next one asks for more and pays more; the first is worth an extra ball.

- **The phone** rings now and then. Answer it for a tip (one step of the scene), cover, a bigger bonus or an envelope.
- **3 A M**: light the three lanes on top for a bigger bonus and for steam in the gutters, which throws one ball back.
  The flippers move the lit letters along. The lane with the blinking arrow is the clean shot of each ball.
- **Covered**: for the first seconds a lost ball comes back.
- **Tilt**: four quick shoves and the flippers die.

| | keyboard | touch | gamepad |
|---|---|---|---|
| Flippers | ← →, Z and /, A and D, or the Shifts | left half, right half | shoulders |
| Launch | hold Space or ↓, let go | hold anywhere, let go | A |
| Shove | ↑, or X and full stop | swipe up | Y |
| Pause, sound | P, M | the button | Start |

## How it is made

![The alley: the lamps are red, the city shows only where there is light](../docs/tilt/img/table.png)

- **The city is dark.** The walls are always there; the bricks, the windows and the cobbles each need some light before
  they show, and then they show as whole strokes. The ball carries the light, the lamps flash when hit.
- **The scene beside the table** is the real one: [THE FILES](../the-files/)' engine draws it, as it is. In the chase it
  shows where he is hiding.
- **The band** is THE FILES' too, on a new set of noir changes, one for each scene. Lamps, files and glasses sound a note
  of the chord the band is on, so whatever the ball does fits. The scenes move only on the band's events.
- **The flippers are cigarettes.** They burn when you draw on them.
- With reduced motion the rain stands still, and there is no lightning and no shaking.

| file | what |
|---|---|
| `docs/tilt/js/table.js` | the shape of the table; the ball and the painter read the same walls |
| `docs/tilt/js/sim.js` | the ball, the flippers and the rules, 600 steps a second; no picture, no sound |
| `docs/tilt/js/paint.js` | the table and the city, painted once |
| `docs/tilt/js/view.js` | the light, the rain, everything that moves, the score |
| `docs/tilt/js/music.js` | the band's conductor and the table's noises |
| `docs/tilt/js/main.js` | menus, keys, touch, gamepads |
| `docs/tilt/js/record.js` | makes these pictures, with `tools/catch.mjs` |

It also uses `docs/the-files/engine/` (`draw.js`, `sets.js`, `band.js`) and `docs/cold-deck/js/` (`pix.js`,
`glyphs.js`): a change there shows here.

```bash
node --test tilt/tests/
```

tests each scene, the chase, the phone, the steam and the tilt, fires 1,200 hard shots at the walls, and plays forty
whole games. `node tilt/tools/aim.mjs` prints what each flipper can hit by the moment you press, and
`node tilt/tools/drains.mjs` where the balls are lost.
