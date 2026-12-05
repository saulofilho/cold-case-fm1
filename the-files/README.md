# COLD CASE: THE FILES

A noir puzzle game in the world of COLD CASE. Each cold case is one night told in scene panels that came back out
of order. Put the night together by ear: in the right order the band plays as one song; at a wrong seam the
harmony breaks and the frame line cracks. The game lives in the COLD CASE repo: its notes and tools here (the plan,
`PLAN.md`, stays local, like the firmware's), its pages in
[`docs/the-files/`](../docs/the-files/) (the mood board, and the prototype in `proto/`).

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
