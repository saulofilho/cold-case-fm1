/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* THE CHASE (step 1): the stakeout turns into a tail. In the CAR scene KNOB 4 is the ignition (right: on, left:
 * off); HOME leaves the scene and the chase with it. The music is the level: the road turns on every chord change
 * of the plan the GEN tracks read (SEQ > HARMONY: its chords over track 1's loop, as gen_seq.c gk_fit lays them),
 * the way the harmony moves (up: right, down: left; a chord over a moving bass: the bass's way) and as far as it
 * moves; it straightens halfway through the chord. The suspect's blinker flashes in the beat before, on the eighths,
 * so the turn can be read in time.
 * Step 2, the tail: F3 steers left, G5 right (they play nothing while the chase runs: cc_kbmask), or KNOB 3 as the
 * wheel. Each turn is judged once, from the blinker (a beat before the change) to a beat after it, in milliseconds so
 * that 60 and 120 BPM are as fair: TIGHT within 100 ms, OK within 200, EARLY or LATE past that, WRONG WAY, or MISSED
 * IT if no turn came. Good turns close the distance, bad ones lose it; too far back is LOST HIM, still there after 32
 * bars GOT HIM. KNOB 4 right again: another chase.
 * Step 3: the kicks jolt the car, the RAIN hides the far road (the blinker still shows), lightning shows all of it;
 * each GOT HIM closes a case: the count is kept with the settings (cc_closed) and the end says CASE n CLOSED.
 * Drawn by cc_scene.c scene_car from ca_bend, ca_blink, ca_chase, ca_dist, ca_wheel, ca_say, ca_end; ui_vis.c calls
 * chase_frame once a drawn frame, in the main loop (never the audio's) */
#define CH_BARS 32u
#define CH_KEYS (1u | 1u << 26)                      /* F3, G5 */
enum { CH_TIGHT, CH_OK, CH_EARLY, CH_LATE, CH_WRONG, CH_MISS };
static const char *const CH_SAY[6] = {"TIGHT.", "OK.", "EARLY.", "LATE.", "WRONG WAY!", "MISSED IT."};
static const int8_t CH_GAIN[6] = {-22, -8, 14, 18, 52, 34};   /* distance a verdict wins (-) or loses */

static struct {
    uint8_t on;
    uint8_t chord;                                   /* the chord the road last turned for */
    int32_t target;                                  /* the bend the road eases to (px at the horizon) */
    int32_t at;                                      /* when it turned (beats, 1/256) */
    uint8_t res;                                     /* 0 on the road, 1 GOT HIM, 2 LOST HIM */
    int16_t dist;                                    /* 0 on his bumper .. 255 gone */
    int8_t want;                                     /* the turn coming (-1 left, 1 right), 0 none */
    uint8_t judged;                                  /* (that turn has its verdict) */
    int32_t due, q0;                                 /* the turn's beat; the chase's start (beats, 1/256) */
    uint32_t keys;                                   /* the steering keys a frame ago */
    uint8_t say, say_t, wheel_t;                     /* the last verdict and its frames left; the wheel's */
    int8_t wheel;
    uint16_t stats[6];                               /* (the verdicts so far: the tests) */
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

static char ch_case[20];                             /* "CASE 12 CLOSED." */
static void ch_case_txt(void)
{
    char n[8];
    str_cpy(ch_case, "CASE ", sizeof ch_case);
    fmt_int(n, (int32_t)cc_closed);
    str_cpy(ch_case + str_len(ch_case), n, sizeof ch_case - str_len(ch_case));
    str_cpy(ch_case + str_len(ch_case), " CLOSED.", sizeof ch_case - str_len(ch_case));
}
/* a verdict: the distance, the word on the screen */
static void ch_verdict(uint32_t v)
{
    ch.judged = 1;
    ch.say = (uint8_t)v, ch.say_t = 24;
    ch.stats[v]++;
    ch.dist = (int16_t)clamp(ch.dist + CH_GAIN[v], 16, 255);
}
/* a turn of the wheel (-1 left, 1 right) at beat q: judged against the turn coming, if its window is open */
static void ch_steer(int32_t way, int32_t q)
{
    int32_t e, ms, bpm = clamp(song.g[G_BPM], 20, 300);
    ch.wheel = (int8_t)way, ch.wheel_t = 8;
    if (ch.res || !ch.want || ch.judged || q < ch.due - 256 || q > ch.due + 256)
        return;                                      /* (no turn to make: the wheel only) */
    if (way != ch.want) {
        ch_verdict(CH_WRONG);
        return;
    }
    e = q - ch.due;
    ms = (e < 0 ? -e : e) * 60000 / (bpm * 256);
    ch_verdict(ms <= 100 ? CH_TIGHT : ms <= 200 ? CH_OK : e < 0 ? CH_EARLY : CH_LATE);
}

/* once a drawn frame, before the scene is drawn: the road, the blinker, the steering, the distance from the beat */
static void chase_frame(int32_t beat_q8)
{
    uint32_t p, n, len, cst, q, pos, i, nx, next, span, keys, down;
    int32_t to_q, turn;
    if (!ch.on) {
        ca_chase = 0, ca_bend = 0, ca_blink = 0, ca_wheel = 0;
        ca_say = ca_end = ca_case = 0;
        cc_kbmask = 0;
        ch.chord = 0xFF;
        return;
    }
    cc_kbmask = CH_KEYS;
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
    ca_blink = (int8_t)(!ch.res && to_q <= 256 && ((q >> 5) & 1u) ? (turn < 0 ? -1 : 1) : 0);   /* the beat before, on the eighths */
    if (ch.q0 < 0)
        ch.q0 = (int32_t)q;
    if (to_q <= 256 && (int32_t)q + to_q != ch.due) {   /* the next turn's window opens (its blinker) */
        if (ch.want && !ch.judged && !ch.res)
            ch_verdict(CH_MISS);                     /* (the last one never came) */
        ch.want = (int8_t)(turn < 0 ? -1 : 1);
        ch.due = (int32_t)q + to_q;
        ch.judged = 0;
    }
    keys = fm1_in.notes & CH_KEYS;
    down = keys & ~ch.keys;
    ch.keys = keys;
    if (down & 1u)
        ch_steer(-1, (int32_t)q);
    if (down >> 26)
        ch_steer(1, (int32_t)q);
    if (ch.want && !ch.judged && !ch.res && (int32_t)q > ch.due + 256)
        ch_verdict(CH_MISS);
    if (!ch.res && ch.dist >= 255)
        ch.res = 2;                                  /* LOST HIM */
    else if (!ch.res && (int32_t)q - ch.q0 >= (int32_t)(CH_BARS * 4u * 256u)) {
        ch.res = 1;                                  /* GOT HIM: a case closed, kept with the settings */
        if (cc_closed < 9999u)
            cc_closed++;
        ch_case_txt();
        settings_later = 1;
    }
    if (ch.res == 1 && ch.dist > 24)
        ch.dist -= 4;                                /* (he pulls over) */
    if (ch.say_t)
        ch.say_t--;
    if (ch.wheel_t && !--ch.wheel_t)
        ch.wheel = 0;
    ca_dist = (uint8_t)(ca_dist + (ch.dist - (int32_t)ca_dist) / 4 + (ch.dist > ca_dist) - (ch.dist < ca_dist));
    ca_wheel = ch.wheel;
    ca_say = ch.say_t && !ch.res ? CH_SAY[ch.say] : 0;
    ca_end = ch.res == 1 ? "GOT HIM." : ch.res == 2 ? "LOST HIM." : 0;
    ca_case = ch.res == 1 ? ch_case : 0;
    if (i != ch.chord) {                             /* a chord change: the road turns */
        uint32_t pv = i ? i - 1u : n - 1u;
        if (ch.chord != 0xFF)
            ch.target = ch_bend_of(ch_move(p, pv, i));
        ch.chord = (uint8_t)i;
        ch.at = (int32_t)q;
    }
    if ((int32_t)q - ch.at > (int32_t)span / 2 || ch.res)   /* halfway through the chord: straight again */
        ch.target = 0;
    ca_bend += (ch.target - ca_bend) / 6 + (ch.target > ca_bend) - (ch.target < ca_bend);
}

/* KNOB 4 on the CAR scene: the ignition (right: a new chase) */
static int chase_knob(int32_t s)
{
    uint32_t k;
    ch.on = (uint8_t)(s > 0);
    ch.target = 0;
    ch.res = 0, ch.dist = 110, ch.want = 0, ch.judged = 0, ch.q0 = -1, ch.say_t = 0, ch.due = -9999;
    ch.keys = fm1_in.notes & CH_KEYS;                /* (a key already down is not a turn) */
    for (k = 0; k < 6u; k++)
        ch.stats[k] = 0;
    ca_dist = 110;
    return ch.on;
}
/* KNOB 3 on the chase: the wheel (judged at the beat now) */
static void chase_wheel(int32_t s, int32_t beat_q8)
{
    if (ch.on)
        ch_steer(s < 0 ? -1 : 1, beat_q8);
}
static void chase_off(void) { ch.on = 0; }
