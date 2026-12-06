#!/usr/bin/env python3
"""Draw the figures of the COLD CASE paper (docs/paper/fig/*.svg).

Usage: python3 tools/paper_figures.py

Sources:
  - tests/device/stakeout-10min.log   the ten-minute STAKEOUT run on the FM-1 (tools/cc_stakeout_run.py)
  - docs/the-files/engine/check.js    THE FILES' seam check, run with node on FILE 001
  - firmware/src/chase.c              THE CHASE's verdict windows and distance gains (read from the source)
  - the image sizes per phase, as each phase's build printed them (listed below, from the project's notes)
Standard library only; needs node for the seam figure.
"""
import json
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "docs", "paper", "fig")

INK, PAPER, BLOOD = "#0b0b0c", "#ece6d6", "#d3121c"
GREY, MID = "#8a8478", "#c9c2b0"
FONT = "font-family='Helvetica Neue, Helvetica, Arial, sans-serif'"


def svg(w, h, body):
    return (f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {w} {h}' width='{w}' height='{h}' "
            f"{FONT} font-size='10' fill='{INK}'>\n{body}\n</svg>\n")


def text(x, y, s, size=10, anchor="start", weight="normal", fill=INK, extra=""):
    s = s.replace("&", "&amp;").replace("<", "&lt;")
    return (f"<text x='{x:.1f}' y='{y:.1f}' font-size='{size}' text-anchor='{anchor}' "
            f"font-weight='{weight}' fill='{fill}' {extra}>{s}</text>")


def rect(x, y, w, h, fill, stroke="none", sw=0.6, rx=0):
    return (f"<rect x='{x:.1f}' y='{y:.1f}' width='{w:.1f}' height='{h:.1f}' rx='{rx}' fill='{fill}' "
            f"stroke='{stroke}' stroke-width='{sw}'/>")


def line(x1, y1, x2, y2, stroke=INK, sw=0.7, dash=""):
    d = f" stroke-dasharray='{dash}'" if dash else ""
    return f"<line x1='{x1:.1f}' y1='{y1:.1f}' x2='{x2:.1f}' y2='{y2:.1f}' stroke='{stroke}' stroke-width='{sw}'{d}/>"


def arrow(x1, y1, x2, y2, col=INK):
    return (f"<line x1='{x1:.1f}' y1='{y1:.1f}' x2='{x2:.1f}' y2='{y2:.1f}' stroke='{col}' stroke-width='0.9' "
            f"marker-end='url(#ah)'/>")


DEFS = (f"<defs><marker id='ah' viewBox='0 0 8 8' refX='7' refY='4' markerWidth='6' markerHeight='6' orient='auto'>"
        f"<path d='M0,0 L8,4 L0,8 z' fill='{INK}'/></marker></defs>")


def write(name, content):
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, name), "w") as f:
        f.write(content)
    print("wrote docs/paper/fig/" + name)


# ------------------------------------------------------------------ flow: sound to picture
def fig_flow():
    W, H = 470, 242
    b = [DEFS]

    def box(x, y, w, h, title, sub, red=False):
        out = [rect(x, y, w, h, PAPER if not red else "#f6dcdc", INK, 0.8)]
        out.append(text(x + w / 2, y + 14, title, 9.5, "middle", "bold"))
        for i, s in enumerate(sub):
            out.append(text(x + w / 2, y + 26 + i * 10, s, 7.8, "middle", fill="#333"))
        return out

    b += box(10, 10, 120, 62, "THE BAND", ["NOIR: upright, keys, horn", "BRUSHES kit", "one chord plan (GEN)"])
    b += box(10, 92, 120, 52, "THE CITY", ["rain bed, thunder,", "siren, bell"])
    b += box(10, 166, 120, 70, "THE PLAYER", ["keys (lean), KNOB 1 RAIN,", "KNOB 2 RED INK,", "F3/G5 in THE CHASE", "or nothing (STAKEOUT)"])
    b += box(178, 30, 118, 78, "AUDIO EVENTS", ["beat phase, kick, snare,", "a note on each track,", "its pitch, a bar change,", "a lightning bolt"])
    b += box(178, 140, 118, 66, "CONTROL WORDS", ["RAIN level, lean 0–255,", "red-ink track,", "chord index"])
    b.append(text(237, 199, "(RAIN and lean: the sound too)", 7.4, "middle", fill=BLOOD))
    b += box(342, 60, 118, 120, "THE SCENE", ["120×120, three inks,", "dithered light,", "drawn in two bands", "of 60 rows,", "no picture buffer,", "no timer of its own"], red=False)
    b.append(arrow(130, 41, 176, 60))
    b.append(arrow(130, 118, 176, 88))
    b.append(arrow(130, 200, 176, 175))
    b.append(arrow(130, 190, 176, 100))
    b.append(arrow(296, 69, 340, 100))
    b.append(arrow(296, 170, 340, 140))
    # control words also go back into the sound
    write("flow.svg", svg(W, H, "\n".join(b)))


# ------------------------------------------------------------------ chord plans
PLANS = [  # firmware/src/gen_seq.c GK_NOIR, in C minor
    ("NOIR", ["Cm(maj9)", "Cm9", "Fm9", "G7(♭9♭13)"]),
    ("CLICHE", ["Cm9", "Cm(maj7)/B", "Cm7/B♭", "Cm6/A"]),
    ("NEAPOL", ["Cm9", "D♭maj7(♯11)", "G7(♭9♭13)", "Cm(maj9)"]),
    ("PASSING", ["Cm9", "C♯dim7", "Dm7(♭5)", "G7(♭9♭13)"]),
]


def fig_plans():
    W, rowh, left = 470, 22, 70
    cw = (W - left - 10) / 4
    H = 26 + len(PLANS) * rowh + 6
    b = [text(left + i * cw + cw / 2, 14, f"bar {i + 1}", 8, "middle", fill=GREY) for i in range(4)]
    for r, (name, chords) in enumerate(PLANS):
        y = 22 + r * rowh
        b.append(text(left - 8, y + 14, name, 9, "end", "bold"))
        for i, ch in enumerate(chords):
            dom = ch.startswith("G7")
            b.append(rect(left + i * cw + 1, y, cw - 2, rowh - 4, "#f6dcdc" if dom else PAPER, INK, 0.5))
            b.append(text(left + i * cw + cw / 2, y + 12.5, ch, 9, "middle", fill=BLOOD if dom else INK))
    write("plans.svg", svg(W, H, "\n".join(b)))


# ------------------------------------------------------------------ STAKEOUT, ten minutes
def fig_stakeout():
    rows = []
    for ln in open(os.path.join(ROOT, "tests", "device", "stakeout-10min.log")):
        m = re.match(r"\s*([\d.]+)s .*cpu=(\d+)%.*late=(\d+) cut=(\d+) max_us=(\d+).*turns=(\d+).*prog=(\d+)", ln)
        if m:
            rows.append(tuple(float(g) if i == 0 else int(g) for i, g in enumerate(m.groups())))
    end = re.search(r"END .*worst_cpu=(\d+)%.*late=(\d+) cut=(\d+) turns=(\d+)",
                    open(os.path.join(ROOT, "tests", "device", "stakeout-10min.log")).read())
    W, H, left, top, ph = 470, 168, 36, 14, 110
    pw = W - left - 12
    tmax = rows[-1][0]
    names = {6: "NOIR", 7: "CLICHE", 8: "NEAPOL", 9: "PASSING"}
    b = [rect(left, top, pw, ph, "#faf8f2", MID, 0.6)]
    X = lambda t: left + pw * t / tmax
    Y = lambda v: top + ph - ph * v / 100
    # plan bands
    start, prog = 0.0, rows[0][6]
    for t, cpu, late, cut, mx, turns, pg in rows + [(tmax, 0, 0, 0, 0, 0, -1)]:
        if pg != prog:
            b.append(rect(X(start), top + ph + 3, X(t) - X(start), 9, "#e7e1d1" if prog in (6, 8) else "#d7d0bf", "#fff", 0.6))
            if X(t) - X(start) > 24:
                b.append(text((X(start) + X(t)) / 2, top + ph + 10, names.get(prog, str(prog)), 6.5, "middle", fill="#444"))
            if t < tmax:
                b.append(line(X(t), top, X(t), top + ph, "#cfc8b6", 0.6, "2 2"))
            start, prog = t, pg
    for v in (0, 25, 50, 75, 100):
        b.append(text(left - 4, Y(v) + 3, f"{v}%", 7, "end", fill=GREY))
        if v:
            b.append(line(left, Y(v), left + pw, Y(v), "#eee8da", 0.5))
    pts = " ".join(f"{X(r[0]):.1f},{Y(r[1]):.1f}" for r in rows)
    b.append(f"<polyline points='{pts}' fill='none' stroke='{INK}' stroke-width='0.9'/>")
    # deadline use: max_us of the 5.8 ms half buffer
    pts2 = " ".join(f"{X(r[0]):.1f},{Y(r[4] / 5805 * 100):.1f}" for r in rows)
    b.append(f"<polyline points='{pts2}' fill='none' stroke='{BLOOD}' stroke-width='1.1'/>")
    for s in range(0, int(tmax) + 1, 60):
        b.append(text(X(s), top + ph + 22, f"{s // 60} min" if s == 600 else f"{s // 60}′", 7, "middle", fill=GREY))
    b.append(text(left + 6, top + 11, "CPU load, per second (black); worst audio block so far, % of its 5.8 ms (red)", 7.5, fill="#333"))
    write("stakeout.svg", svg(W, H, "\n".join(b)))
    cpus = [r[1] for r in rows]
    return {"seconds": tmax, "avg_cpu": round(sum(cpus) / len(cpus), 1), "worst_cpu": int(end.group(1)),
            "late": int(end.group(2)), "cut": int(end.group(3)), "turns": int(end.group(4)),
            "max_us": max(r[4] for r in rows)}


def stakeout_derived(st):
    """Values the text quotes in other units: the worst block in ms, the run in minutes, one turn of the night."""
    bpm = int(re.search(r"bpm=(\d+)", open(os.path.join(ROOT, "tests", "device", "stakeout-10min.log")).read()).group(1))
    return {"bpm": bpm, "max_ms": st["max_us"] / 1000, "minutes": round(st["seconds"] / 60, 3),
            "turn_s": round(16 * 4 * 60 / bpm, 3),  # the night turns every 16 bars of 4 beats
            "seconds_r": round(st["seconds"]), "turn_s_r": round(16 * 4 * 60 / bpm, 1)}


def audio_clock():
    """The audio rate and the half-buffer deadline, from firmware/src/core.h."""
    h = open(os.path.join(ROOT, "firmware", "src", "core.h")).read()
    fs = int(re.search(r"#define FS (\d+)", h).group(1))
    half = int(re.search(r"#define HALF_FRAMES (\d+)", h).group(1))
    return {"khz": fs / 1000, "half_frames": half, "half_ms": round(half / fs * 1000, 1)}


# ------------------------------------------------------------------ THE CHASE: verdicts
def fig_chase():
    src = open(os.path.join(ROOT, "firmware", "src", "chase.c")).read()
    gains = [int(x) for x in re.search(r"CH_GAIN\[6\] = \{([^}]*)\}", src).group(1).split(",")]
    W, H, left = 470, 108, 30
    pw = W - 2 * left
    beat = 60000 / 76            # ms at the first night's tempo
    X = lambda ms: left + pw / 2 + ms / beat * (pw / 2)
    b = [DEFS]
    zones = [(-beat, -200, "EARLY", "#e7e1d1", gains[2]), (-200, -100, "OK", "#cfc8b6", gains[1]),
             (-100, 100, "TIGHT", INK, gains[0]), (100, 200, "OK", "#cfc8b6", gains[1]),
             (200, beat, "LATE", "#e7e1d1", gains[3])]
    for a, z, name, col, g in zones:
        b.append(rect(X(a), 30, X(z) - X(a), 22, col, "#fff", 0.8))
        b.append(text((X(a) + X(z)) / 2, 44.5, name, 8, "middle", "bold", PAPER if col == INK else INK))
        b.append(text((X(a) + X(z)) / 2, 64, f"{g:+d}", 8, "middle", fill=BLOOD if g > 0 else INK))
    b.append(line(X(0), 21, X(0), 30, BLOOD, 1.4))
    b.append(line(X(0), 52, X(0), 57, BLOOD, 1.4))
    b.append(text(X(0), 17, "the chord change", 8, "middle", fill=BLOOD))
    b.append(text(X(-beat) + 2, 17, "blinker: one beat before", 7.5, fill="#444"))
    for ms in (-600, -400, -200, 0, 200, 400, 600):
        b.append(line(X(ms), 52, X(ms), 55, GREY, 0.6))
        b.append(text(X(ms), 80, f"{ms:+d}" if ms else "0 ms", 7, "middle", fill=GREY))
    b.append(text(left, 98, f"Distance change per verdict (start 110, LOST HIM at 255). WRONG WAY {gains[4]:+d}, "
                  f"MISSED IT {gains[5]:+d}. Window shown at 76 BPM.", 7.5, fill="#333"))
    write("chase.svg", svg(W, H, "\n".join(b)))
    return gains


# ------------------------------------------------------------------ image size per phase
SIZES = [  # (label, bytes) as each phase's build printed the image
    ("base", 542980), ("3b", 552012), ("3c", 554380), ("4a", 556172), ("4b", 558684), ("4c", 559132),
    ("5a", 561724), ("5b", 565260), ("5c", 568444), ("5d", 568748), ("6a", 570096), ("6b", 568880),
    ("cut", 423912), ("1.0", 428768),
]
SLOT = 581564


def fig_flash():
    W, H, left, top, ph = 470, 150, 44, 12, 100
    pw = W - left - 10
    lo, hi = 400000, 600000
    Y = lambda v: top + ph - ph * (v - lo) / (hi - lo)
    bw = pw / len(SIZES)
    b = []
    for v in range(400000, 600001, 50000):
        b.append(line(left, Y(v), left + pw, Y(v), "#eee8da", 0.5))
        b.append(text(left - 4, Y(v) + 3, f"{v // 1000} KB", 7, "end", fill=GREY))
    for i, (lab, v) in enumerate(SIZES):
        x = left + i * bw + 3
        col = BLOOD if lab == "cut" else (INK if lab == "1.0" else "#6d675c")
        b.append(rect(x, Y(v), bw - 6, Y(lo) - Y(v), col))
        b.append(text(x + (bw - 6) / 2, top + ph + 11, lab, 7, "middle", fill="#333"))
    b.append(line(left, Y(SLOT), left + pw, Y(SLOT), BLOOD, 1.1, "4 2"))
    b.append(text(left + pw, Y(SLOT) - 3, f"app slot {SLOT:,} B".replace(",", " "), 7.5, "end", fill=BLOOD))
    b.append(text(left + pw / 2, top + ph + 24, "phase (cut: the Plaits engine removed before THE CHASE)", 7.5, "middle", fill="#333"))
    write("flash.svg", svg(W, H + 12, "\n".join(b)))


# ------------------------------------------------------------------ THE FILES: a seam matrix
NODE = r"""
const fs=require('fs'),vm=require('vm'),path=require('path');
const D=process.argv[1];
const run=(f)=>{const c={};c.self=c;vm.createContext(c);vm.runInContext(fs.readFileSync(f,'utf8'),c);return c;};
const {CHECK}=run(path.join(D,'engine/check.js'));
const out={};
for(const f of fs.readdirSync(path.join(D,'cases')).filter(f=>f.endsWith('.js')).sort())
  for(const [id,c] of Object.entries(run(path.join(D,'cases',f)).CASES)){
    const r=CHECK.checkCase(c);
    out[id]={title:c.title,file:c.file,n:c.panels.length,
      chords:c.panels.map(p=>p.part.bars[0].n),end:c.end.n,
      rows:r.rows.map(x=>({a:x.a,b:x.b,right:x.right,ok:x.ok,rc:x.rc.length,lc:x.lc.length})),fail:r.fail};}
console.log(JSON.stringify(out));
"""


def fig_seams():
    try:
        res = subprocess.run(["node", "-e", NODE, os.path.join(ROOT, "docs", "the-files")],
                             capture_output=True, text=True, check=True)
    except (OSError, subprocess.CalledProcessError) as e:
        print("skip seams.svg:", e)
        return None
    data = json.loads(res.stdout)
    c = data["001"]
    n = c["n"]
    cell, left, top = 34, 92, 42
    W = left + (n + 1) * cell + 18
    H = top + n * cell + 34
    b = [text(left + (n + 1) * cell / 2, 12, "next panel's first chord", 8.5, "middle", fill="#333")]
    heads = c["chords"] + [c["end"]]
    for j, h in enumerate(heads):
        x = left + j * cell + cell / 2
        b.append(text(x, top - 18, "END" if j == n else str(j + 1), 8, "middle", "bold"))
        b.append(text(x, top - 7, h, 6.2, "middle", fill="#555"))
    for i in range(n):
        y = top + i * cell
        b.append(text(left - 8, y + cell / 2 + 3, f"after {i + 1}", 8, "end", "bold"))
        for j in range(n + 1):
            x = left + j * cell
            if j == i:
                b.append(rect(x + 1, y + 1, cell - 2, cell - 2, "#f2efe6"))
                continue
            key = "END" if j == n else j
            row = next(r for r in c["rows"] if r["a"] == i and r["b"] == key)
            if row["right"]:
                b.append(rect(x + 1, y + 1, cell - 2, cell - 2, INK))
                b.append(text(x + cell / 2, y + cell / 2 + 3, "resolves", 6.5, "middle", fill=PAPER))
            else:
                b.append(rect(x + 1, y + 1, cell - 2, cell - 2, "#f6dcdc", BLOOD, 0.5))
                b.append(text(x + cell / 2, y + cell / 2 - 1, f"bass {row['rc']}", 6.3, "middle", fill=BLOOD))
                b.append(text(x + cell / 2, y + cell / 2 + 8, f"horn {row['lc']}", 6.3, "middle", fill=BLOOD))
    b.append(text(10, H - 14, f"{c['file']} · {c['title']}. Numbers: how many tones of the chord that follows clash", 7.5, fill="#333"))
    b.append(text(10, H - 4, "with the bass's promised root and with the trumpet's landing note.", 7.5, fill="#333"))
    write("seams.svg", svg(W, H, "\n".join(b)))
    total = sum(len(v["rows"]) for v in data.values())
    right = sum(1 for v in data.values() for r in v["rows"] if r["right"])
    fails = sum(v["fail"] for v in data.values())
    return {"cases": len(data), "pairs": total, "right": right, "wrong": total - right, "fail": fails}


def main():
    fig_flow()
    fig_plans()
    st = fig_stakeout()
    gains = fig_chase()
    fig_flash()
    seams = fig_seams()
    st.update(stakeout_derived(st))
    # flash left in the slot after STAKEOUT (6a), before the Plaits cut: the "11 468 bytes" of section 9
    headroom = SLOT - dict(SIZES)["6a"]
    nums = {"stakeout": st, "chase_gains": gains, "sizes": SIZES, "slot": SLOT,
            "headroom_6a": {"bytes": headroom, "kb": headroom / 1000,
                            "bytes_th": f"{headroom:,}".replace(",", "\u2009")},  # 11 468, thin space
            "seams": seams, "audio": audio_clock()}
    with open(os.path.join(OUT, "numbers.json"), "w") as f:
        json.dump(nums, f, indent=1)
    print(json.dumps({"stakeout": st, "seams": seams}))


if __name__ == "__main__":
    main()
