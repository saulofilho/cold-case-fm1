#!/bin/sh
# SPDX-License-Identifier: GPL-3.0-only
# The site's animated scene captures: tests/scene_gifs.c in the host container (cc-host) draws each factory case in
# its scene, playing, and THE CHASE; this turns the frames into docs/img/anim/case-1.gif .. case-6.gif and chase.gif
# (the firmware's 120x120 art, one pixel a pixel; the page doubles it). Needs Docker (cc-host) and the venv's Pillow.
#   sh tools/make_scene_gifs.sh
set -e
cd "$(dirname "$0")/.."
docker exec cc-host sh -c 'mkdir -p build/gif && rm -f build/gif/gif-*.ppm &&
  clang -O1 -w -Ibuild/gen -Ifirmware/src -Ifirmware/hal -o build/host/scene_gifs tests/scene_gifs.c build/host/libplx.a -lc++ -lm &&
  ./build/host/scene_gifs build/gif'
mkdir -p docs/img/anim
.venv/bin/python - <<'EOF'
from pathlib import Path
from PIL import Image
src, out = Path("build/gif"), Path("docs/img/anim")
for k in range(1, 8):
    names = sorted(src.glob(f"gif-{k}-*.ppm"))
    if not names:
        continue
    frames = []
    for n in names:
        im = Image.open(n).convert("RGB")
        im = im.resize((120, 120), Image.NEAREST)                       # (the art is 120x120, doubled on the FM-1)
        frames.append(im.quantize(colors=8, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE))
    name = "chase.gif" if k == 7 else f"case-{k}.gif"
    frames[0].save(out / name, save_all=True, append_images=frames[1:], duration=32, loop=0, optimize=True,
                   disposal=1)
    print(out / name, len(frames), "frames", (out / name).stat().st_size // 1024, "KB")
EOF
