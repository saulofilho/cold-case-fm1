/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* THE CHASE (step 1): the stakeout turns into a tail. In the CAR scene KNOB 4 is the ignition (right: on, left:
 * off); HOME leaves the scene and the chase with it. The music is the level: the road turns on every chord change
 * of the plan the GEN tracks read (SEQ > HARMONY: its chords over track 1's loop, as gen_seq.c gk_fit lays them),
 * the way the harmony moves (up: right, down: left; a chord over a moving bass: the bass's way) and as far as it
 * moves; it straightens halfway through the chord. The suspect's blinker flashes in the beat before, on the eighths,
 * so the turn can be read in time. Drawn by cc_scene.c scene_car from ca_bend, ca_blink, ca_chase; ui_vis.c calls
 * chase_frame once a drawn frame, in the main loop (never the audio's) */

static struct {
    uint8_t on;
    uint8_t chord;                                   /* the chord the road last turned for */
    int32_t target;                                  /* the bend the road eases to (px at the horizon) */
    int32_t at;                                      /* when it turned (beats, 1/256) */
} ch = {0, 0xFF, 0, 0};

/* the plan's chords: how many, and the move from chord a to chord b in semitones (as written: V back to i is down) */
static uint32_t ch_plan(uint32_t *p)
{
    *p = (uint32_t)clamp(song.g[G_GKPROG], 0, GK_NPROG + GK_NNOIR - 1);
    return *p >= GK_NPROG ? 4u : GK_PN[*p];
}
static int32_t ch_move(uint32_t p, uint32_t a, uint32_t b)
{
    int32_t d;
    if (p >= GK_NPROG) {
        const nchord_t *c = GK_NOIR[p - GK_NPROG];
        d = c[b].root - c[a].root;
        if (!d)
            d = c[b].bass - c[a].bass;               /* (CLICHE: the chord stays, the bass walks down) */
    } else {
        d = (int32_t)GK_SC[0][GK_PROG[p][b] % 7u] - (int32_t)GK_SC[0][GK_PROG[p][a] % 7u];
    }
    if (!d)
        d = (b & 1u) ? 2 : -2;                       /* (the same chord again: a bend all the same, each way in turn) */
    return d;
}
static int32_t ch_bend_of(int32_t move)              /* a move -> the bend: a step a gentle curve, a fifth a hard one */
{
    int32_t a = move < 0 ? -move : move, b = 20 + 6 * a;
    if (b > 56)
        b = 56;
    return move < 0 ? -b : b;
}

/* once a drawn frame, before the scene is drawn: the road and the blinker from the beat */
static void chase_frame(int32_t beat_q8)
{
    uint32_t p, n, len, cst, q, pos, i, nx, next, span;
    int32_t to_q, turn;
    if (!ch.on) {
        ca_chase = 0, ca_bend = 0, ca_blink = 0;
        ch.chord = 0xFF;
        return;
    }
    n = ch_plan(&p);
    if (n < 2u)                                      /* (one chord: a bend each bar, each way in turn) */
        n = 2u;
    len = trk_len(&trk[0]);
    cst = (len / n) & ~1u;                           /* (gk_fit's span: even, the last chord the rest) */
    if (!cst)
        cst = 1u;
    q = beat_q8 < 0 ? 0u : (uint32_t)beat_q8;
    pos = (q / 64u) % len;                           /* the step (a sixteenth: 64) in the loop */
    i = pos / cst;
    if (i >= n)
        i = n - 1u;
    nx = i + 1u < n ? i + 1u : 0u;
    next = i + 1u < n ? (i + 1u) * cst : len;
    span = (i + 1u < n ? cst : len - i * cst) * 64u;
    to_q = (int32_t)((next - pos) * 64u) - (int32_t)(q & 63u);
    ca_chase = 1;
    turn = ch_move(p, i, nx);
    ca_blink = (int8_t)(to_q <= 256 && ((q >> 5) & 1u) ? (turn < 0 ? -1 : 1) : 0);   /* the beat before, on the eighths */
    if (i != ch.chord) {                             /* a chord change: the road turns */
        uint32_t pv = i ? i - 1u : n - 1u;
        if (ch.chord != 0xFF)
            ch.target = ch_bend_of(ch_move(p, pv, i));
        ch.chord = (uint8_t)i;
        ch.at = (int32_t)q;
    }
    if ((int32_t)q - ch.at > (int32_t)span / 2)      /* halfway through the chord: straight again */
        ch.target = 0;
    ca_bend += (ch.target - ca_bend) / 6 + (ch.target > ca_bend) - (ch.target < ca_bend);
}

/* KNOB 4 on the CAR scene: the ignition */
static int chase_knob(int32_t s)
{
    ch.on = (uint8_t)(s > 0);
    ch.target = 0;
    return ch.on;
}
static void chase_off(void) { ch.on = 0; }
