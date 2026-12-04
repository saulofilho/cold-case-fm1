#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""Draws COLD CASE's cast (the band of the three synth tracks and the drummer, the detective of the FX pages) and writes firmware/src/op_sprites.h: each pose a 112 x 104
picture (the drummer's smaller), 4 bits a pixel (a colour of OP_SPAL in ui_op.c), kept in flash.
  tools/gen_sprites.py [PREVIEW.png]     (the preview: every pose, 4x)
The pictures are made here, by code (ellipses, thick lines, arcs): original drawings, no artwork copied.
Needs Pillow."""
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw

W, H = 112, 104
T, INK, DIM, WHITE, COL, LAMP, BLOOD, PAPER, BLACK, SKIN = range(10)   # 0 = see-through; COL: the track's colour
RGB = {T: (12, 12, 14), INK: (163, 156, 140), DIM: (59, 56, 50), WHITE: (236, 230, 214), COL: (255, 0, 255),
       LAMP: (206, 158, 72), BLOOD: (226, 32, 40), PAPER: (236, 230, 214), BLACK: (0, 0, 0), SKIN: (110, 104, 92)}
OUT = Path(__file__).resolve().parent.parent / "firmware/src/op_sprites.h"


class Pic:
    def __init__(self, w=W, h=H):
        self.im = Image.new("P", (w, h), T)
        self.d = ImageDraw.Draw(self.im)

    def ell(self, cx, cy, rx, ry, fill=BLACK, out=INK, w=2):
        if out is not None:
            self.d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=out)
            if fill is not None:
                self.d.ellipse((cx - rx + w, cy - ry + w, cx + rx - w, cy + ry - w), fill=fill)
        else:
            self.d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=fill)

    def blob(self, parts, fill=BLACK, out=INK, w=2):          # ellipses that melt into one outline
        for cx, cy, rx, ry in parts:
            self.d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=out)
        for cx, cy, rx, ry in parts:
            self.d.ellipse((cx - rx + w, cy - ry + w, cx + rx - w, cy + ry - w), fill=fill)

    def line(self, pts, c=INK, w=1):
        self.d.line(pts, fill=c, width=w)

    def tube(self, pts, w, fill=BLACK, out=INK, e=2):         # a limb: a thick line with an outline
        for c, ww in ((out, w + 2 * e), (fill, w)):
            self.d.line(pts, fill=c, width=ww)
            for x, y in pts:
                r = ww / 2
                self.d.ellipse((x - r, y - r, x + r, y + r), fill=c)

    def arc(self, cx, cy, rx, ry, a0, a1, c=INK, w=1):        # degrees, clockwise from 3 o'clock
        self.d.arc((cx - rx, cy - ry, cx + rx, cy + ry), a0, a1, fill=c, width=w)

    def dot(self, x, y, r, c):
        self.d.ellipse((x - r, y - r, x + r, y + r), fill=c)

    def poly(self, pts, fill=BLACK, out=INK):
        self.d.polygon(pts, fill=fill, outline=out)


def hand(p, x, y, r=5, fingers=None):
    p.ell(x, y, r, r, WHITE, INK, 1)
    for fx, fy in fingers or []:
        p.line([(x, y), (x + fx, y + fy)], INK, 2)


def fedora(p, cx, top, w=17, band=COL, tilt=0):
    """A fedora: the crown (pinched on top), the band, a wide brim; top: the crown's top, w: half the brim."""
    p.poly([(cx - w + 7, top + 12), (cx - w + 9, top + 2), (cx - 2, top + 4), (cx + 2, top), (cx + w - 9, top + 2),
            (cx + w - 7, top + 12)], DIM, INK)
    p.line([(cx - w + 8, top + 9), (cx + w - 8, top + 9)], band, 3)
    p.d.chord((cx - w, top + 9 + tilt, cx + w, top + 17 + tilt), 0, 360, fill=DIM, outline=INK)


def face(p, cx, cy, r=10, eyes=True, shade=True):
    """A face under a brim: the brim's shadow over the eyes (only their glint), a hard jaw."""
    p.ell(cx, cy, r, r + 1, WHITE)
    if shade:
        p.d.rectangle((cx - r + 1, cy - r, cx + r - 1, cy + 1), fill=BLACK)
    if eyes:
        p.dot(cx - 4, cy - 1, 1, WHITE)
        p.dot(cx + 4, cy - 1, 1, WHITE)
    p.line([(cx - 3, cy + 6), (cx + 3, cy + 6)], BLACK, 2)


def bassist(lean):
    """Track 1, the bass: a heavy man in a fedora and a wide pinstriped suit at his upright bass (at his left,
    the picture's right). lean: he leans into it and his right foot is up, tapping."""
    p = Pic()
    dx = 5 if lean else 0
    cx = 46 + dx
    # the bass, behind his left arm: two bouts, the waist, the neck, the scroll, the spike on the floor
    bx = 84 + dx // 2
    p.line([(bx, 96), (bx, 102)], INK, 2)
    p.blob([(bx, 80, 16, 17), (bx, 56, 12, 13)], SKIN, INK, 2)
    p.d.rounded_rectangle((bx - 3, 4, bx + 3, 46), 2, fill=BLACK, outline=INK)
    p.arc(bx, 4, 4, 4, 180, 360, INK, 2)
    for x in (-2, 0, 2):
        p.line([(bx + x, 8), (bx + x, 92)], WHITE, 1)
    p.arc(bx - 9, 72, 3, 8, 260, 460, BLACK, 2)                               # the f-holes
    p.arc(bx + 9, 72, 3, 8, 80, 280, BLACK, 2)
    p.d.rectangle((bx - 6, 88, bx + 6, 90), fill=BLACK)                       # the bridge's foot
    # the legs, the shoes
    if lean:
        p.tube([(cx - 9, 72), (cx - 16, 86), (cx - 22, 92)], 10, DIM)
        p.ell(cx - 27, 93, 8, 3, BLACK, INK, 1)
    else:
        p.tube([(cx - 9, 72), (cx - 11, 98)], 10, DIM)
        p.ell(cx - 15, 100, 8, 3, BLACK, INK, 1)
    p.tube([(cx + 9, 72), (cx + 11, 98)], 10, DIM)
    p.ell(cx + 14, 100, 8, 3, BLACK, INK, 1)
    # the suit: wide shoulders, the stripes, a white shirt, the tie in the track's colour
    p.poly([(cx - 24, 38), (cx - 22, 76), (cx + 22, 76), (cx + 24, 38), (cx + 12, 32), (cx - 12, 32)], DIM, INK)
    for x in range(-18, 20, 6):
        p.line([(cx + x, 40), (cx + x, 74)], BLACK, 1)
    p.poly([(cx - 6, 33), (cx, 52), (cx + 6, 33)], WHITE, INK)
    p.poly([(cx - 2, 36), (cx + 2, 36), (cx + 3, 50), (cx, 54), (cx - 3, 50)], COL, None)
    p.line([(cx - 6, 33), (cx - 2, 46)], INK, 1)
    p.line([(cx + 6, 33), (cx + 2, 46)], INK, 1)
    # the arms: the right one plucks low on the strings, the left holds the neck
    p.tube([(cx - 20, 42), (cx - 26, 60), (bx - 10, 70)], 8, DIM)
    hand(p, bx - 4, 70, 5, [(4, -3), (5, 0)])
    p.tube([(cx + 20, 40), (bx - 6, 34), (bx - 2, 26)], 8, DIM)
    hand(p, bx, 24, 5, [(4, 2), (4, -2)])
    # the head: a heavy jaw, the hat low
    p.tube([(cx, 26), (cx, 33)], 8, SKIN, INK, 1)
    face(p, cx, 18, 11)
    p.line([(cx - 4, 25), (cx + 4, 25)], BLACK, 2)                            # a moustache
    fedora(p, cx, -1, 19)
    return p.im


def pianist(up):
    """Track 2, the keys: the piano man, seen across the keyboard (the keys are the scene's, under his hands at
    the picture's (21, 76) and (91, 76)): a hat pushed back, dark glasses, a cigarette, rolled sleeves.
    up: his right hand (the picture's left) in the air, ready."""
    p = Pic()
    cx = 56
    p.poly([(cx - 26, 46), (cx - 30, 84), (cx + 30, 84), (cx + 26, 46), (cx + 12, 38), (cx - 12, 38)], DIM, INK)   # the vest
    p.poly([(cx - 8, 39), (cx, 58), (cx + 8, 39)], WHITE, INK)
    p.line([(cx - 3, 41), (cx + 3, 41)], COL, 3)                              # a bow tie
    p.poly([(cx - 7, 38), (cx - 7, 44), (cx, 41)], COL, None)
    p.poly([(cx + 7, 38), (cx + 7, 44), (cx, 41)], COL, None)
    for y in (60, 68, 76):
        p.dot(cx, y, 1, INK)                                                  # buttons
    # the arms: white sleeves rolled, to the keys
    if up:
        p.tube([(cx - 24, 50), (14, 44), (16, 26)], 9, WHITE)
        hand(p, 16, 19, 6, [(-5, -6), (-1, -8), (3, -8), (6, -5)])
    else:
        p.tube([(cx - 24, 50), (12, 62), (21, 72)], 9, WHITE)
        hand(p, 21, 76, 6, [(-3, 7), (1, 8), (5, 7)])
    p.tube([(cx + 24, 50), (100, 62), (91, 72)], 9, WHITE)
    hand(p, 91, 76, 6, [(3, 7), (-1, 8), (-5, 7)])
    p.line([(cx - 28, 54), (cx - 22, 58)], COL, 2)                            # sleeve garters
    p.line([(cx + 28, 54), (cx + 22, 58)], COL, 2)
    # the head: dark glasses, the hat pushed back, a cigarette and its smoke
    p.tube([(cx, 30), (cx, 38)], 8, SKIN, INK, 1)
    face(p, cx, 24, 11, eyes=False, shade=False)
    p.d.rounded_rectangle((cx - 10, 19, cx - 2, 25), 2, fill=BLACK, outline=INK)
    p.d.rounded_rectangle((cx + 2, 19, cx + 10, 25), 2, fill=BLACK, outline=INK)
    p.line([(cx - 2, 21), (cx + 2, 21)], INK, 1)
    p.line([(cx + 3, 31), (cx + 12, 33)], WHITE, 2)
    p.dot(cx + 13, 33, 1, BLOOD)
    for i, (x, y) in enumerate(((cx + 15, 29), (cx + 13, 24), (cx + 16, 18), (cx + 14, 12))):
        p.arc(x, y, 3, 3, 90 if i % 2 else 270, 270 if i % 2 else 450, INK, 1)
    fedora(p, cx, 0, 16, tilt=-1)
    return p.im


def horn():
    """Track 3, the muted horn (96 x 52), the bell to the right: the mouthpiece, the lead pipe, three valves, the
    loops, the bell with its mute. The lights the scene runs are HORN_LIGHTS: the valve caps and the bell's rim."""
    p = Pic(96, 52)
    p.tube([(4, 26), (34, 26)], 4, SKIN, INK, 1)                              # the lead pipe
    p.d.rounded_rectangle((0, 22, 6, 30), 2, fill=WHITE, outline=INK)         # the mouthpiece
    p.tube([(34, 36), (62, 36)], 4, SKIN, INK, 1)                             # the loops under the valves
    p.arc(34, 31, 6, 5, 90, 270, INK, 3)
    p.arc(62, 31, 6, 5, 270, 450, INK, 3)
    p.tube([(24, 26), (24, 42), (70, 42)], 3, SKIN, INK, 1)
    for x in (40, 48, 56):                                                    # the valves
        p.d.rounded_rectangle((x - 3, 14, x + 3, 40), 1, fill=SKIN, outline=INK)
        p.d.rounded_rectangle((x - 2, 8, x + 2, 14), 1, fill=DIM, outline=INK)
    p.poly([(62, 22), (88, 4), (92, 4), (92, 48), (88, 48), (62, 30)], SKIN, INK)   # the bell
    p.line([(64, 23), (88, 8)], WHITE, 1)
    p.ell(91, 26, 4, 22, DIM, INK, 2)                                         # its rim
    p.ell(91, 26, 3, 10, BLACK, COL, 2)                                       # the mute in it
    return p.im


HORN_LIGHTS = [(40, 8), (48, 8), (56, 8), (91, 6), (94, 18), (94, 34), (91, 46)]


def detective():
    """The detective of the FX pages, turned to the right: a belted trench coat, the collar up, a fedora with the
    band in the track's colour, a cigarette; his arm out with the flashlight: its lens is the picture's (110, 44)."""
    p = Pic()
    p.poly([(30, 52), (16, 100), (22, 103), (74, 103), (80, 100), (64, 52)], DIM, INK)       # the coat
    p.line([(48, 60), (44, 100)], INK, 1)
    p.line([(20, 76), (76, 76)], BLACK, 4)                                                   # the belt, its buckle
    p.d.rectangle((44, 73, 50, 79), fill=None, outline=INK)
    for y in (64, 86, 94):
        p.dot(52, y, 1, INK)
    p.ell(30, 102, 8, 2, BLACK, INK, 1)                                                      # shoes
    p.ell(64, 102, 8, 2, BLACK, INK, 1)
    p.tube([(34, 56), (26, 70), (30, 82)], 8, DIM)                                           # a hand in a pocket
    p.line([(26, 84), (34, 84)], INK, 1)
    p.tube([(60, 56), (76, 58), (88, 50)], 8, DIM)                                           # the arm with the light
    p.d.rounded_rectangle((86, 44, 106, 50), 2, fill=BLACK, outline=INK)
    p.d.rounded_rectangle((104, 40, 110, 52), 2, fill=WHITE, outline=INK)
    hand(p, 90, 49, 4)
    p.poly([(36, 50), (40, 38), (48, 46), (56, 38), (60, 50), (48, 56)], DIM, INK)          # the collar up
    face(p, 49, 40, 10)
    p.line([(56, 46), (64, 47)], WHITE, 2)                                                   # the cigarette
    p.dot(65, 47, 1, BLOOD)
    fedora(p, 48, 18, 19)
    return p.im


def drummer(mouth):
    """The drummer behind the kit (64 x 52): a fedora, a loose tie, shirt sleeves; mouth: open (on the kick). The
    arms and the brushes are the scene's, from the shoulders (14, 36) and (50, 36)."""
    p = Pic(64, 52)
    p.poly([(10, 36), (4, 52), (60, 52), (54, 36), (40, 30), (24, 30)], COL, INK)            # the vest: black, its
    p.poly([(12, 38), (7, 52), (57, 52), (52, 38), (40, 32), (24, 32)], BLACK, None)         # edge in the track's colour
    p.poly([(27, 31), (32, 42), (37, 31)], WHITE, None)
    p.poly([(31, 33), (33, 33), (35, 46), (32, 50), (29, 46)], COL, None)                    # the tie, loose
    p.tube([(32, 26), (32, 31)], 6, SKIN, INK, 1)
    face(p, 32, 19, 10, shade=False)
    if mouth:
        p.ell(32, 25, 2, 2, BLACK, INK, 1)
    p.line([(28, 15), (30, 15)], BLACK, 1)
    p.line([(34, 15), (36, 15)], BLACK, 1)
    fedora(p, 32, -2, 17, tilt=1)
    return p.im


POSES = [("DETECTIVE", detective()), ("DRUMMER", drummer(False)), ("DRUMMER_HIT", drummer(True)), ("BASS", bassist(False)),
         ("BASS_LEAN", bassist(True)), ("KEYS", pianist(False)), ("KEYS_UP", pianist(True)), ("HORN", horn())]


def small(im, box, w, h, black=0.9):
    """A small copy of a picture's box, w x h (w even): each of its pixels the colour that weighs most in its
    patch of the large one; outlines and the bright details count for more than the fills, so they survive."""
    WEIGHT = {INK: 1.6, WHITE: 3.0, COL: 2.2, BLOOD: 2.4, LAMP: 2.2, PAPER: 2.0, BLACK: black, SKIN: 1.0, DIM: 1.0}
    x0, y0, x1, y1 = box
    src = im.load()
    out = Image.new("P", (w, h), T)
    dst = out.load()
    for y in range(h):
        for x in range(w):
            ax, bx = x0 + (x1 - x0) * x / w, x0 + (x1 - x0) * (x + 1) / w
            ay, by = y0 + (y1 - y0) * y / h, y0 + (y1 - y0) * (y + 1) / h
            score, n, solid = {}, 0, 0
            for sy in range(int(ay), max(int(ay) + 1, int(math.ceil(by)))):
                for sx in range(int(ax), max(int(ax) + 1, int(math.ceil(bx)))):
                    if 0 <= sx < im.size[0] and 0 <= sy < im.size[1]:
                        v = src[sx, sy]
                        n += 1
                        if v != T:
                            solid += 1
                            score[v] = score.get(v, 0) + WEIGHT[v]
            if n and solid * 3 >= n:
                dst[x, y] = max(score, key=score.get)
    return out




def pixel(im, dither=True):
    """COLD CASE's pixel art: the picture at half its size, each pixel then doubled (chunky, as the scenes), in the
    1-bit noir inks: the fills black, the outlines paper, the mid tones (SKIN) a checkerboard of paper and black,
    red and the track's colour kept as they are."""
    w, h = im.size
    half = small(im, (0, 0, w, h), w // 2, h // 2, black=3.2)   # (the shadows count: they are the style)
    ink = {DIM: BLACK, INK: WHITE}
    src, out = half.load(), Image.new("P", (w, h), T)
    dst = out.load()
    for y in range(h // 2):
        for x in range(w // 2):
            v = ink.get(src[x, y], src[x, y])
            if v == SKIN:
                v = (WHITE if (x + y) & 1 else BLACK) if dither else WHITE
            for dy in (0, 1):
                for dx in (0, 1):
                    dst[2 * x + dx, 2 * y + dy] = v
    return out


def flat(im):
    """The small ones (MIX, HOME) in the same inks, at their own size."""
    ink = {DIM: BLACK, INK: WHITE, SKIN: WHITE}
    out = im.copy()
    out.putdata([ink.get(v, v) for v in im.getdata()])
    return out


def head_bass():
    p = Pic(18, 16)
    p.ell(9, 10, 5, 5, SKIN, INK, 1)
    p.line([(7, 13), (11, 13)], BLACK, 1)
    p.d.rectangle((5, 2, 12, 6), fill=DIM, outline=INK)
    p.line([(5, 5), (12, 5)], COL, 1)
    p.line([(1, 7), (16, 7)], INK, 2)
    return p.im


def head_keys():
    p = Pic(18, 16)
    p.ell(9, 10, 5, 5, SKIN, INK, 1)
    p.line([(5, 10), (13, 10)], BLACK, 2)
    p.line([(12, 13), (16, 12)], WHITE, 1)
    p.d.rectangle((5, 1, 12, 5), fill=DIM, outline=INK)
    p.line([(5, 4), (12, 4)], COL, 1)
    p.line([(2, 6), (15, 5)], INK, 2)
    return p.im


_P = dict(POSES)                                  # the clean drawings: the small ones are cut from them
POSES = [(n, pixel(im)) for n, im in POSES]
# for the mixer's podiums (about 36 pixels high) and HOME's lanes (16: heads, the horn whole)
SMALL = [("BASS_MX", small(_P["BASS"], (8, 0, 104, 104), 34, 36)), ("KEYS_MX", small(_P["KEYS"], (0, 0, 112, 90), 40, 32)),
         ("HORN_MX", small(_P["HORN"], (0, 0, 96, 52), 40, 22)), ("DRUMMER_MX", small(_P["DRUMMER"], (0, 0, 64, 52), 36, 29)),
         ("BASS_HM", head_bass()), ("KEYS_HM", head_keys()),
         ("HORN_HM", small(_P["HORN"], (0, 0, 96, 52), 22, 12)), ("DRUMMER_HM", small(_P["DRUMMER"], (10, 0, 54, 30), 22, 15))]
SMALL = [(n, flat(im)) for n, im in SMALL]
POSES += SMALL


def main():
    L = ["/* generated by tools/gen_sprites.py: the synth tracks' characters, 4 bits a pixel (OP_SPAL in ui_op.c),",
         " * the first pixel of a byte in its low half. Drawn by that script: COLD CASE's own cast. */", "#pragma once",
         f"#define OP_SPR_W {W}", f"#define OP_SPR_H {H}"]
    for name, im in POSES:
        px = list(im.getdata())
        if im.size != (W, H):
            L += [f"#define OP_SPR_{name}_W {im.size[0]}", f"#define OP_SPR_{name}_H {im.size[1]}"]
        by = [px[i] | (px[i + 1] << 4) for i in range(0, len(px), 2)]
        L.append(f"static const uint8_t OP_SPR_{name}[{len(by)}] = {{")
        for i in range(0, len(by), 28):
            L.append("    " + ",".join(str(b) for b in by[i:i + 28]) + ",")
        L.append("};")
    L.append("static const uint8_t OP_HORN_LIGHTS[%d][2] = {%s};" % (len(HORN_LIGHTS), ", ".join("{%d, %d}" % q for q in HORN_LIGHTS)))
    OUT.write_text("\n".join(L) + "\n")
    print(OUT, sum(im.size[0] * im.size[1] // 2 for _, im in POSES), "B")
    if len(sys.argv) > 1:
        s = 4
        s = 3
        sheet = Image.new("RGB", (5 * (W * s + 12) + 12, 2 * (H * s + 12) + 12), (30, 30, 34))
        sm = Image.new("RGB", (len(SMALL) * 180, 160), (30, 30, 34))
        for i, (name, im) in enumerate(SMALL):
            rgb = Image.new("RGB", im.size)
            col = [(236, 230, 214), (206, 158, 72), (128, 144, 160), (226, 32, 40)][i % 4]
            rgb.putdata([col if v == COL else RGB[v] for v in im.getdata()])
            sm.paste(rgb.resize((im.size[0] * 4, im.size[1] * 4), Image.NEAREST), (8 + i * 180, 8))
        sm.save(sys.argv[1].replace(".png", "-small.png"))
        for i, (name, im) in enumerate(POSES[:len(POSES) - len(SMALL)]):
            rgb = Image.new("RGB", im.size)
            col = (226, 32, 40) if i < 3 else {0: (236, 230, 214), 1: (206, 158, 72), 2: (128, 144, 160)}[(i - 3) // 2]
            if not i:
                col = (236, 230, 214)
            rgb.putdata([col if v == COL else RGB[v] for v in im.getdata()])
            k = i + 1 if i else 0                    # (the detective alone in its column)
            sheet.paste(rgb.resize((im.size[0] * s, im.size[1] * s), Image.NEAREST),
                        (12 + (k // 2) * (W * s + 12), 12 + (k % 2) * (H * s + 12)))
        sheet.save(sys.argv[1])


if __name__ == "__main__":
    main()
