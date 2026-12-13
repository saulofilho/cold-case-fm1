#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""COLD CASE's own type, from the drawings in assets/fonts/precinct.txt and marquee.txt:

  PRECINCT         the typewriter (text, labels, the editor, the site)        Latin-1, 8 x 16
  PRECINCT STRIKE  the same keys struck twice (one pixel wider), for the screen
  PRECINCT WORN    the same keys on a tired machine: each key has its own fault
  MARQUEE          the title letters (large values, cards, headlines)         32..95, 8 x 16

Writes assets/fonts/{precinct,precinct-strike,precinct-worn,marquee}.bdf (what gen_font.py and gen_webfont.py
read), docs/type/fonts/*.woff for the site, and docs/type/img/*.png proofs drawn pixel for pixel.
  tools/gen_type.py            (needs Pillow and fontTools: the project's .venv has both)
"""
import io
import re
import random
import sys
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
FONTS = ROOT / "assets" / "fonts"
TYPE = ROOT / "docs" / "type"
W, H, ASC = 8, 16, 12                       # cell, rows above the baseline
PX = 64                                     # font units per pixel (16 px = 1024 units per em)


# ---- reading the drawings ----

def parse(path, width):
    """{code: [16 rows of W chars '.'/'#']} from a drawing file; glyphs narrower than 7 sit in columns 1..6"""
    glyphs, cur = {}, None
    for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if line.startswith(":"):
            name = line[1:].strip() or " "
            code = 32 if name == "SP" else int(name[2:], 16) if name.startswith("U+") else ord(name)
            if len(name) != 1 and name != "SP" and not name.startswith("U+"):
                sys.exit(f"{path.name}:{n}: bad glyph name {name!r}")
            cur = glyphs[code] = ["." * W for _ in range(H)]
            continue
        m = cur is not None and re.fullmatch(r"(\d+)(?:-(\d+))? ([.#]+)", line)
        if not m:
            if line.strip() and line[0].isdigit():
                sys.exit(f"{path.name}:{n}: can't read {line!r}")
            continue
        a, b, px = int(m[1]), int(m[2] or m[1]), m[3]
        if len(px) not in (width, 7) or not (0 <= a <= b < H):
            sys.exit(f"{path.name}:{n}: row must be {width} or 7 wide, rows 0..15")
        px = ("." + px if len(px) == 6 else px).ljust(W, ".")
        for r in range(a, b + 1):
            cur[r] = px
    return {c: [[ch == "#" for ch in row] for row in g] for c, g in glyphs.items()}


def blank():
    return [[False] * W for _ in range(H)]


def copy(g):
    return [row[:] for row in g]


def stamp(g, mark, top):
    """OR a mark (rows of '.#', 7 wide) into g starting at row top"""
    g = copy(g)
    for i, row in enumerate(mark):
        for x, ch in enumerate(row):
            if ch == "#" and 0 <= top + i < H:
                g[top + i][x] = True
    return g


def rows_lit(g):
    return [r for r in range(H) if any(g[r])]


# ---- Latin-1 accented letters, built from the letters and these marks ----

MARKS = {
    "grave": ["..#....", "...#..."],
    "acute": ["....#..", "...#..."],
    "circ": ["...#...", "..#.#.."],
    "tilde": [".##..#.", "#..##.."],
    "diaer": [".#...#."],
    "ring": ["..###..", "..#.#..", "..###.."],
}
CEDILLA = ["...#...", "..##..."]
ACCENTED = {                                 # code: (base letter, mark)
    0xC0: ("A", "grave"), 0xC1: ("A", "acute"), 0xC2: ("A", "circ"), 0xC3: ("A", "tilde"), 0xC4: ("A", "diaer"),
    0xC5: ("A", "ring"), 0xC8: ("E", "grave"), 0xC9: ("E", "acute"), 0xCA: ("E", "circ"), 0xCB: ("E", "diaer"),
    0xCC: ("I", "grave"), 0xCD: ("I", "acute"), 0xCE: ("I", "circ"), 0xCF: ("I", "diaer"), 0xD1: ("N", "tilde"),
    0xD2: ("O", "grave"), 0xD3: ("O", "acute"), 0xD4: ("O", "circ"), 0xD5: ("O", "tilde"), 0xD6: ("O", "diaer"),
    0xD9: ("U", "grave"), 0xDA: ("U", "acute"), 0xDB: ("U", "circ"), 0xDC: ("U", "diaer"), 0xDD: ("Y", "acute"),
}
ACCENTED.update({c + 0x20: (b.lower(), m) for c, (b, m) in list(ACCENTED.items())})
ACCENTED[0xFF] = ("y", "diaer")


def latin1(g):
    """add the accented letters and the signs that are other glyphs moved or flipped"""
    dotless = copy(g[ord("i")])
    dotless[3] = [False] * W
    for code, (base, mark) in ACCENTED.items():
        src = dotless if base == "i" else g[ord(base)]
        m = MARKS[mark]
        top = rows_lit(src)[0] - len(m) - 1               # one blank row between mark and letter
        if base.isupper():
            top = max(0, top) if mark != "ring" else 0    # the ring sits on A's apex
        g[code] = stamp(src, m, top)
    g[0xC7] = stamp(g[ord("C")], CEDILLA, 12)
    g[0xE7] = stamp(g[ord("c")], CEDILLA, 12)
    for code, base in ((0xD8, "O"), (0xF8, "o")):         # O and o with a stroke through them
        o = copy(g[ord(base)])
        r = rows_lit(o)
        a, b = r[0] - (0 if base == "O" else 1), r[-1] + 1
        for y in range(a, b + 1):
            o[y][round(6 - (y - a) * 6 / (b - a))] = True
        g[code] = o
    d = copy(g[ord("D")])
    for x in range(4):
        d[7][x] = True
    g[0xD0] = d                                           # Eth
    thorn = copy(g[ord("p")])
    for y, row in ((2, "##....."), (3, ".#....."), (4, ".#....."), (5, ".#.....")):
        thorn = stamp(thorn, [row], y)
    g[0xFE] = thorn
    for code, src, shift in ((0xA1, "!", 3), (0xBF, "?", 3)):   # inverted, hanging into the descent
        s = g[ord(src)]
        f = blank()
        for y in range(3, 12):
            if 0 <= y + shift < H:
                f[y + shift] = s[14 - y][:]
        g[code] = f
    g[0xA0] = blank()
    g[0xAD] = copy(g[ord("-")])
    for code, mark, top in ((0xA8, "diaer", 2), (0xB4, "acute", 2)):
        g[code] = stamp(blank(), MARKS[mark], top)
    g[0xAF] = stamp(blank(), [".#####."], 2)
    g[0xB8] = stamp(blank(), CEDILLA, 12)
    tiny = {"1": [".#.", "##.", ".#.", ".#.", "###"], "2": ["##.", "..#", ".#.", "#..", "###"],
            "3": ["##.", "..#", ".#.", "..#", "##."], "4": ["#.#", "#.#", "###", "..#", "..#"],
            "a": ["##.", ".##", "#.#", ".##", "..."], "o": [".#.", "#.#", "#.#", ".#.", "..."]}

    def small(ch, x0, y0, f):
        for i, row in enumerate(tiny[ch]):
            for j, c in enumerate(row):
                if c == "#":
                    f[y0 + i][x0 + j] = True
    for code, ch in ((0xB9, "1"), (0xB2, "2"), (0xB3, "3"), (0xAA, "a"), (0xBA, "o")):
        f = blank()
        small(ch, 2, 2, f)
        if ch in "ao":
            for x in range(2, 5):
                f[8][x] = True
        g[code] = f
    for code, (n, d) in ((0xBC, "14"), (0xBD, "12"), (0xBE, "34")):
        f = blank()
        small(n, 0, 2, f)
        small(d, 4, 7, f)
        for y in range(3, 12):                            # the fraction bar, where it doesn't touch a figure
            x = round(6 - (y - 3) * 6 / 8)
            if not any(f[yy][xx] for yy in (y - 1, y, y + 1) if 0 <= yy < H for xx in (x - 1, x, x + 1) if 0 <= xx < W):
                f[y][x] = True
        g[code] = f
    return g


# ---- the cuts ----

def strike(g):
    """struck twice, the second blow one pixel to the right: never into column 7 (the gap between letters) and
    never closing a one-pixel gap (H's serifs, m's counters stay open)"""
    out = {}
    for c, rows in g.items():
        out[c] = [[row[x] or (0 < x < 7 and row[x - 1] and not row[x + 1]) for x in range(W)] for row in rows]
    return out


SINK = set("aeOS5rt")                        # keys whose type bar lands a pixel low
CLOG = {"e": (8, 3), "a": (9, 3), "o": (8, 3), "8": (5, 3), "B": (5, 3), "g": (8, 2)}   # ink in the counter


def worn(g):
    """a tired machine: a few keys sit low, a few are clogged, and most lose a pixel or two of ribbon. Fixed
    per key (seeded by the code point), like a real typewriter, where the same key always strikes the same."""
    out = {}
    for c, rows in g.items():
        rows = copy(rows)
        ch = chr(c)
        rnd = random.Random(c * 7919 + 1955)
        if ch in CLOG:
            y, x = CLOG[ch]
            rows[y][x] = True
        lit = [(y, x) for y in range(H) for x in range(W) if rows[y][x]]
        if len(lit) >= 12:
            for _ in range(rnd.choice((0, 1, 1, 2))):
                # drop an end of a stroke (a pixel with one neighbour) so the letter keeps its shape
                ends = [(y, x) for y, x in lit if sum(rows[y + dy][x + dx] for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0))
                                                      if 0 <= y + dy < H and 0 <= x + dx < W) == 1]
                if ends:
                    y, x = rnd.choice(ends)
                    rows[y][x] = False
                    lit.remove((y, x))
        if ch in SINK:
            rows = [[False] * W] + rows[:-1]
        out[c] = rows
    return out


# ---- writing ----

def write_bdf(path, g, family, style, weight, notice):
    codes = sorted(g)
    out = ["STARTFONT 2.1", f"FONT -coldcase-{family.lower()}-{weight.lower()}-r-normal--16-160-72-72-c-80-iso10646-1",
           "SIZE 16 72 72", f"FONTBOUNDINGBOX {W} {H} 0 {ASC - H}", "STARTPROPERTIES 12",
           f'FAMILY_NAME "{family}"', 'FOUNDRY "COLD CASE"', f'WEIGHT_NAME "{weight}"', f'ADD_STYLE_NAME "{style}"',
           'SLANT "R"', "PIXEL_SIZE 16", 'SPACING "C"', f'COPYRIGHT "{notice}"',
           'NOTICE "Licensed under the SIL Open Font License, Version 1.1"', f"FONT_ASCENT {ASC}",
           f"FONT_DESCENT {H - ASC}", "DEFAULT_CHAR 63", "ENDPROPERTIES", f"CHARS {len(codes)}"]
    for c in codes:
        out += [f"STARTCHAR U+{c:04X}", f"ENCODING {c}", "SWIDTH 500 0", f"DWIDTH {W} 0", f"BBX {W} {H} 0 {ASC - H}",
                "BITMAP"]
        out += [f"{sum(1 << (7 - x) for x in range(W) if row[x]):02X}" for row in g[c]]
        out.append("ENDCHAR")
    out.append("ENDFONT")
    path.write_text("\n".join(out) + "\n")


def write_woff(path, g, family, style, notice, alias=None):
    """a TrueType font whose outlines are the pixels (each row's runs as rectangles), saved as WOFF: crisp at
    16 px and its multiples. alias maps extra code points to an existing glyph (MARQUEE's small letters)."""
    order = [".notdef"] + [f"u{c:04X}" for c in sorted(g)]
    cmap = {c: f"u{c:04X}" for c in g}
    for c, to in (alias or {}).items():
        cmap[c] = f"u{to:04X}"
    fb = FontBuilder(H * PX, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    outlines, adv = {".notdef": TTGlyphPen(None).glyph()}, {}
    for c, rows in g.items():
        pen = TTGlyphPen(None)
        for r, row in enumerate(rows):
            top = (ASC - r) * PX
            x = 0
            while x < W:
                if row[x]:
                    x0 = x
                    while x < W and row[x]:
                        x += 1
                    a, b = x0 * PX, x * PX
                    pen.moveTo((a, top - PX)); pen.lineTo((a, top)); pen.lineTo((b, top)); pen.lineTo((b, top - PX))
                    pen.closePath()
                else:
                    x += 1
        outlines[f"u{c:04X}"] = pen.glyph()
    fb.setupGlyf(outlines)
    glyf = fb.font["glyf"]
    fb.setupHorizontalMetrics({n: (W * PX, getattr(glyf[n], "xMin", 0) if glyf[n].numberOfContours else 0)
                               for n in order})
    fb.setupHorizontalHeader(ascent=ASC * PX, descent=-(H - ASC) * PX)
    fb.setupNameTable({"familyName": family, "styleName": style, "copyright": notice,
                       "licenseDescription": "SIL Open Font License, Version 1.1",
                       "licenseInfoURL": "https://openfontlicense.org"})
    fb.setupOS2(sTypoAscender=ASC * PX, sTypoDescender=-(H - ASC) * PX, usWinAscent=ASC * PX,
                usWinDescent=(H - ASC) * PX, sTypoLineGap=0, fsType=0)
    fb.setupPost(isFixedPitch=1)
    fb.font.flavor = "woff"
    buf = io.BytesIO()
    fb.save(buf)
    path.write_bytes(buf.getvalue())
    return len(buf.getvalue())


# ---- proofs (pixel for pixel, the site shows them enlarged) ----

INK, PAPER, BLOOD = (11, 11, 12), (236, 230, 214), (211, 18, 28)


def draw(img, x, y, g, text, col, scale=1, fallback=None):
    for ch in text:
        rows = g.get(ord(ch)) or (fallback or {}).get(ord(ch)) or g[ord("?")]
        for r in range(H):
            for c in range(W):
                if rows[r][c]:
                    for dy in range(scale):
                        for dx in range(scale):
                            img.putpixel((x + c * scale + dx, y + r * scale + dy), col)
        x += W * scale
    return x


def proofs(cuts, marquee):
    out = TYPE / "img"
    out.mkdir(parents=True, exist_ok=True)
    # 1. the character sets, 16 to a line
    for name, g in list(cuts.items()) + [("marquee", marquee)]:
        codes = sorted(g)
        lines = [codes[i:i + 16] for i in range(0, len(codes), 16)]
        img = Image.new("RGB", (16 * (W + 4) + 8, len(lines) * (H + 6) + 8), PAPER)
        for i, line in enumerate(lines):
            for j, c in enumerate(line):
                draw(img, 6 + j * (W + 4), 6 + i * (H + 6), g, chr(c), INK)
        img.save(out / f"{name}-set.png")
    # 2. what the FM-1's screen would show: 240 x 240, a title in MARQUEE at 2x, labels in PRECINCT STRIKE
    big = {c: v for c, v in marquee.items()}
    for strike_name in ("precinct-strike", "precinct"):
        s = cuts[strike_name]
        img = Image.new("RGB", (240, 240), INK)
        draw(img, 8, 6, s, "CASE 03 · THE CLUB", PAPER)
        for x in range(8, 232):
            img.putpixel((x, 26), (60, 58, 52))
        draw(img, 8, 34, big, "76", PAPER, 2)
        draw(img, 8 + 2 * 2 * W + 6, 48, s, "BPM  SWING 48", (141, 136, 125))
        rows = [("BASS", "NOIR UPRIGHT", PAPER), ("PIANO", "NOIR KEYS", PAPER), ("HORN", "MUTED HORN", BLOOD),
                ("DRUMS", "BRUSHES", PAPER)]
        for i, (a, b, col) in enumerate(rows):
            y = 78 + i * 20
            draw(img, 8, y, s, f"{i + 1} {a}", (141, 136, 125))
            draw(img, 88, y, s, b, col)
        draw(img, 8, 168, s, "RAIN 62% STORM", PAPER)
        draw(img, 8, 188, s, "RED INK: HORN", BLOOD)
        draw(img, 8, 214, s, "GOT HIM.  HÜGELTON", (141, 136, 125))
        img.resize((720, 720), Image.NEAREST).save(out / f"screen-{strike_name}.png")
    # 3. MARQUEE as a title card
    img = Image.new("RGB", (8 * 20 + 16, 3 * 20 + 12), INK)
    for i, (t, col) in enumerate((("COLD CASE", PAPER), ("GOT HIM. LOST HIM?", BLOOD), ("NO. 1955 - 76 BPM", PAPER))):
        draw(img, 8, 6 + i * 20, marquee, t, col)
    img.resize((img.width * 4, img.height * 4), Image.NEAREST).save(out / "marquee-title.png")
    # 4. a page from a case file, in WORN on paper
    wn = cuts["precinct-worn"]
    lines = ["POLICE DEPARTMENT        CASE No. 1955-03",
             "",
             "Subject was seen leaving the Blue Lamp at",
             "2:14 a.m. in the rain. Trumpet case, left",
             "hand. Tail lights red, plates unreadable.",
             "",
             "Witness (piano) says he played the same",
             "four bars all night. \"He didn't miss once.\"",
             "",
             "Status: COLD.     Filed by: Det. Ortiz"]
    img = Image.new("RGB", (8 * 44 + 24, len(lines) * 20 + 24), PAPER)
    for i, t in enumerate(lines):
        draw(img, 12, 12 + i * 20, wn, t, INK if "COLD" not in t else INK)
    draw(img, 12 + 8 * len("Status: "), 12 + 9 * 20, wn, "COLD.", BLOOD)
    img.resize((img.width * 2, img.height * 2), Image.NEAREST).save(out / "case-file-worn.png")


def main():
    notice = "COLD CASE type, (C) 2026 the COLD CASE authors, SIL Open Font License 1.1"
    base = latin1(parse(FONTS / "precinct.txt", 7))
    missing = [c for c in list(range(32, 127)) + list(range(160, 256)) if c not in base]
    if missing:
        sys.exit("PRECINCT has no glyph for " + " ".join(f"U+{c:04X}" for c in missing))
    marquee = parse(FONTS / "marquee.txt", 6)
    missing = [chr(c) for c in range(32, 96) if c not in marquee]
    if missing:
        sys.exit(f"MARQUEE has no glyph for {''.join(missing)!r}")
    cuts = {"precinct": base, "precinct-strike": strike(base), "precinct-worn": worn(base)}
    (TYPE / "fonts").mkdir(parents=True, exist_ok=True)
    for name, g in cuts.items():
        style = {"precinct": "Regular", "precinct-strike": "Strike", "precinct-worn": "Worn"}[name]
        write_bdf(FONTS / f"{name}.bdf", g, "PRECINCT", style, "Bold" if style == "Strike" else "Medium", notice)
        n = write_woff(TYPE / "fonts" / f"{name}.woff", g, f"PRECINCT {style}" if style != "Regular" else "PRECINCT",
                       "Regular", notice)
        print(f"{name}: {len(g)} glyphs, woff {n} B")
    write_bdf(FONTS / "marquee.bdf", marquee, "MARQUEE", "", "Bold", notice)
    alias = {c: c - 32 for c in range(ord("a"), ord("z") + 1)}
    n = write_woff(TYPE / "fonts" / "marquee.woff", marquee, "MARQUEE", "Regular", notice, alias)
    print(f"marquee: {len(marquee)} glyphs, woff {n} B")
    proofs(cuts, marquee)
    print("proofs: docs/type/img/")


if __name__ == "__main__":
    main()
