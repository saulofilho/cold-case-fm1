/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* BRUSHES: COLD CASE's drum kit (drums.c kit DRUM_BRUSH), a jazz drummer with brushes in a small club at 3 a.m.
 * A sound is up to four layers:
 *   tone    a sine with a pitch drop (BEND: the hit starts 1 + BEND/32 times higher and falls in BTIME ms):
 *           the felt kick, the toms' heads, the snare's body, the rim's knock, the ride's ping
 *   noise   white noise with its own swell (NATK ms: a brush dragged, not struck) and fall, through a
 *           band-pass whose centre moves over the sound (SWEEP, % of it: the stroke across the head); the
 *           bristles (WOB): the noise's level wanders, a little, at random, block by block
 *   metal   six square waves at the old analogue cymbals' ratios: the hat's chick, the ride's wash, the bell
 *   click   a millisecond of bright noise: a stick, a beater, the brush's wire landing
 * Noise and metal share the band-pass (a Chamberlin state-variable filter); the tone goes around it.
 * Never twice the same: every hit draws its own small offsets (pitch, decays, band, level, the bristles'
 * path). The velocity is in the tone, not only the level: a soft hit is darker and has less click.
 * Integer only. The envelopes run per CTL block and are ramped per sample, as drum_synth.c does. */

typedef struct {
    uint16_t hz;                 /* tone Hz (0 = none) */
    uint8_t bend, btime;         /* pitch at the hit: x (1 + bend / 32), falling in btime ms */
    uint16_t tdec;               /* tone: ms to 1/e */
    uint8_t tlev;                /* 0..127 */
    uint8_t nlev, natk;          /* noise: level 0..127, swell ms (0: at once) */
    uint16_t ndec;               /* ms to 1/e after the swell */
    uint16_t bp;                 /* band centre Hz (noise and metal) */
    int8_t sweep;                /* the centre moves by this % over the sound */
    uint8_t q;                   /* damping, x/32 (32: 1.0; smaller rings more) */
    uint8_t mlev;                /* metal level 0..127 */
    uint16_t mhz;                /* metal: the first square's Hz */
    uint16_t mdec;               /* ms to 1/e */
    uint8_t wob;                 /* bristles 0..127 */
    uint8_t click;               /* 0..127 */
    uint8_t level;               /* 0..127 */
} br_snd_t;

/* the drum track's 16 lanes (drums.c LANE_NAME), as a brush kit plays them */
static const br_snd_t BR_KIT[16] = {
    /*            hz  bnd bt  tdec tlv  nlv nat ndec   bp  swp  q  mlv  mhz mdec wob clk lvl */
    /* KICK  felt beater, feathered */
    {55, 40, 18, 140, 120, 14, 0, 18, 900, 0, 32, 0, 0, 0, 0, 34, 118},
    /* KICK 2 softer, longer */
    {47, 26, 26, 220, 110, 8, 0, 14, 700, 0, 32, 0, 0, 0, 0, 16, 112},
    /* SNARE  the brush tapped: wires and a little head */
    {182, 6, 10, 45, 36, 112, 2, 150, 3300, -18, 40, 0, 0, 0, 22, 24, 104},
    /* CLAP -> SWISH  the brush dragged across the head */
    {0, 0, 0, 0, 0, 104, 95, 150, 2300, 40, 36, 0, 0, 0, 60, 0, 108},
    /* HAT  the foot's chick */
    {0, 0, 0, 0, 0, 40, 0, 28, 7000, 0, 24, 92, 340, 34, 0, 12, 92},
    /* OPEN HAT */
    {0, 0, 0, 0, 0, 52, 0, 280, 6800, -6, 26, 92, 340, 380, 10, 12, 84},
    /* PEDAL  a shorter, duller chick */
    {0, 0, 0, 0, 0, 26, 0, 18, 5000, 0, 28, 74, 330, 22, 0, 6, 88},
    /* RIM  cross-stick */
    {1650, 4, 5, 16, 88, 52, 0, 20, 2000, 0, 22, 0, 0, 0, 0, 60, 92},
    /* SNARE 2 -> SLAP  the brush's accent, wide */
    {190, 8, 10, 60, 58, 127, 1, 230, 3800, -24, 32, 0, 0, 0, 30, 40, 108},
    /* LOW TOM */
    {98, 10, 30, 280, 108, 30, 0, 80, 1500, 0, 36, 0, 0, 0, 16, 18, 106},
    /* HI TOM */
    {147, 10, 26, 220, 104, 30, 0, 70, 1900, 0, 36, 0, 0, 0, 16, 18, 104},
    /* CRASH -> SIZZLE  a thin cymbal with rivets */
    {0, 0, 0, 0, 0, 70, 3, 800, 6500, -10, 28, 88, 420, 950, 16, 20, 78},
    /* RIDE  the stick's ping over the wash */
    {2950, 2, 4, 260, 30, 26, 0, 450, 5200, 0, 20, 80, 470, 1150, 8, 44, 86},
    /* SHAKER -> STIR  the brush in circles */
    {0, 0, 0, 0, 0, 120, 140, 260, 2000, 28, 34, 0, 0, 0, 110, 0, 112},
    /* CONGA -> FLOOR TOM  brushed */
    {73, 12, 35, 380, 100, 40, 2, 150, 1200, -12, 36, 0, 0, 0, 30, 10, 106},
    /* COWBELL -> RIDE BELL */
    {1520, 2, 4, 500, 50, 10, 0, 120, 4200, 0, 16, 100, 760, 900, 0, 30, 80},
};
/* (drums.c names it: "BRUSHES", "NOIR JAZZ") */

/* the old cymbal's six squares, as ratios to the first (Q12) */
static const uint16_t BR_METAL[6] = {4096, 6073, 7373, 10428, 10773, 15961};

typedef struct {
    const br_snd_t *d;
    uint32_t ph, inc, inc_to, base;  /* tone phase, increment now / at the block's end, without the drop */
    uint32_t mph[6], minc[6];        /* the metal squares */
    int32_t pe;                      /* pitch drop Q15 */
    int32_t ta, ta_to, na, na_to, ma, ma_to, ck, ck_to;   /* envelopes Q15: tone, noise, metal, click */
    uint32_t kt, kn, km, kp;         /* their falls per block, Q16 */
    int32_t npeak;                   /* the noise's level at the top of its swell, Q15 */
    uint16_t atk, atk_n;             /* swell: blocks, blocks done */
    uint16_t blocks, len;            /* blocks played; the sound's length for the sweep (blocks) */
    int32_t f, f0, fq;               /* band-pass: f now (Q14), at the start, damping (Q14) */
    int32_t sweep;                   /* the centre's move over len, in f units (Q14) */
    int32_t lo, bd;                  /* its states */
    int32_t wob, wob_to, wdepth;     /* bristles: the level's wander (Q15), its target, depth (Q15) */
    int32_t rnd, cprev;              /* noise state, the click's last noise */
    int32_t gain;                    /* velocity and level, Q15 */
} brv_t;

/* ms to 1/e -> the fall per CTL block, Q16 (exp(-x) as 1 - x + x^2 / 2, x = CTL / (FS ms / 1000)) */
static uint32_t br_k(uint32_t ms)
{
    uint32_t d;
    if (ms < 2u)
        ms = 2u;
    d = 47554u / ms;                          /* (x in Q16: 32 x 1000 / 44100 x 65536 / ms) */
    return 65536u - d + ((d * d) >> 17);
}
/* Hz -> the band-pass's f (2 sin(pi fc / FS)), Q14; up to 7 kHz (it stays stable) */
static int32_t br_f(int32_t hz)
{
    int32_t x;
    hz = clamp(hz, 60, 7000);
    x = (hz * 2334) >> 10;                    /* 2 pi fc / FS in Q14 (16384 x 2 pi / 44100 = 2.3343) */
    return x - ((((x * x) >> 14) * x) >> 14) / 24;
}
/* a factor of +- pm per mille around 1, Q12, from the next random draw */
static int32_t br_var(int32_t *st, int32_t pm)
{
    int32_t r = (int32_t)(noise32(st) >> 16) - 32768;          /* -32768..32767 */
    return 4096 + ((r * pm) >> 15) * 4096 / 1000;
}

static void br_on(brv_t *s, const br_snd_t *kit, uint32_t lane, uint32_t vel)
{
    const br_snd_t *d = &kit[lane & 15u];
    int32_t st, v = (int32_t)(vel ? vel : 1u), bright, hz, i;
    memset(s, 0, sizeof *s);
    s->d = d;
    s->rnd = st = (int32_t)(0x2545F491u ^ (lane * 2654435761u) ^ rng());
    if (!s->rnd)
        s->rnd = st = 1;
    /* the tone: its pitch a touch off each time (+-1.2 %), its fall too (+-10 %) */
    hz = d->hz ? (int32_t)(((uint32_t)d->hz * (uint32_t)br_var(&st, 12)) >> 12) : 0;
    s->base = (uint32_t)hz * 97391u;
    s->pe = d->bend ? 32767 : 0;
    s->kp = br_k(d->btime);
    s->inc = s->inc_to = s->base + (s->base >> 15) * (uint32_t)((d->bend * s->pe) >> 5);
    s->ta = s->ta_to = d->hz ? (int32_t)d->tlev * 258 : 0;
    s->kt = br_k((uint32_t)(d->tdec * br_var(&st, 100)) >> 12);
    /* the noise: a swell then a fall; the bristles */
    s->npeak = (int32_t)(((uint32_t)d->nlev * 258u * (uint32_t)br_var(&st, 120)) >> 12);
    s->atk = (uint16_t)(d->natk * (FS / 1000u) / CTL);
    s->na = s->na_to = s->atk ? 0 : s->npeak;
    s->kn = br_k((uint32_t)(d->ndec * br_var(&st, 100)) >> 12);
    s->wdepth = d->wob * 180;                                   /* (127: about 70 % of the level) */
    /* the metal */
    s->ma = s->ma_to = (int32_t)d->mlev * 258;
    s->km = br_k((uint32_t)(d->mdec * br_var(&st, 80)) >> 12);
    if (d->mlev) {
        uint32_t mb = (uint32_t)(((uint32_t)d->mhz * (uint32_t)br_var(&st, 15)) >> 12) * 97391u;
        for (i = 0; i < 6; i++) {
            s->minc[i] = (mb >> 12) * BR_METAL[i];
            s->mph[i] = noise32(&st);                           /* (free-running squares: a new phase each hit) */
        }
    }
    /* the click: harder hits click more (the square of the velocity) */
    s->ck = s->ck_to = (int32_t)d->click * v * v / 63;
    /* the band: a soft hit an octave darker than the hardest; the sweep's amount varies (+-30 %) */
    bright = 2400 + v * 13;                                     /* Q12: 0.6 .. 1.0 */
    s->f = s->f0 = br_f((int32_t)(((uint32_t)d->bp * (uint32_t)br_var(&st, 60) >> 12) * (uint32_t)bright >> 12));
    s->fq = d->q * 512;
    s->len = (uint16_t)((d->natk + d->ndec) * (FS / 1000u) / CTL + 1u);
    s->sweep = (s->f0 * d->sweep / 100) * br_var(&st, 300) >> 12;
    /* the level: the velocity (a little curve: ghost notes stay quiet), +-1 dB each time */
    s->gain = (int32_t)(((uint32_t)(v * v + v * 127) * (uint32_t)d->level / 127u * (uint32_t)br_var(&st, 110)) >> 12);
    s->rnd = st;
}

/* one block of control: the envelopes' targets at the end of the next block */
static void br_control(brv_t *s)
{
    const br_snd_t *d = s->d;
    s->ta = s->ta_to;
    s->na = s->na_to;
    s->ma = s->ma_to;
    s->ck = s->ck_to;
    s->inc = s->inc_to;
    s->ta_to = (int32_t)(((uint32_t)s->ta * s->kt) >> 16);
    s->ma_to = (int32_t)(((uint32_t)s->ma * s->km) >> 16);
    if (s->atk_n < s->atk) {
        s->atk_n++;
        s->na_to = s->npeak * s->atk_n / s->atk;                /* the swell: a straight rise */
    } else {
        s->na_to = (int32_t)(((uint32_t)s->na * s->kn) >> 16);
    }
    s->ck_to = (s->ck * 3) >> 3;
    s->pe = (int32_t)(((uint32_t)s->pe * s->kp) >> 16);
    s->inc_to = s->base + (s->base >> 15) * (uint32_t)((d->bend * s->pe) >> 5);
    if (s->blocks < s->len)
        s->blocks++;
    if (d->sweep)
        s->f = clamp(s->f0 + s->sweep * s->blocks / s->len, 300, 16000);
    if (s->wdepth) {                                            /* the bristles: a wander towards a new target */
        if (!(s->blocks & 3u))
            s->wob_to = (int32_t)((noise32(&s->rnd) >> 17) * (uint32_t)s->wdepth >> 15);
        s->wob += (s->wob_to - s->wob) >> 2;
    }
}

static int br_alive(const brv_t *s)              /* (over at -60 dB: the six drum voices are few) */
{
    return s->atk_n < s->atk || s->ta > 32 || s->ta_to > 32 || s->na > 32 || s->na_to > 32 || s->ma > 32 || s->ma_to > 32 ||
           s->ck > 32;
}

/* n (<= CTL) samples into out[] (the drums' scale, +-32767 at full); 0 when it has rung out */
static int __attribute__((noinline)) br_render(brv_t *s, int32_t *out, uint32_t n)   /* (its own function: drums_mix stays in its budget) */
{
    const br_snd_t *d = s->d;
    uint32_t i;
    int32_t ta0 = s->ta, rt = s->ta_to - s->ta, na0 = s->na, rn = s->na_to - s->na, ma0 = s->ma, rm = s->ma_to - s->ma;
    int32_t ck0 = s->ck, rc = s->ck_to - s->ck, di = (int32_t)(s->inc_to - s->inc) >> CTL_LOG2;
    int32_t ta = ta0, na = mulq15(na0, 32767 - s->wob), ma = ma0, ck = ck0, inc = (int32_t)s->inc;
    int32_t f = s->f, fq = s->fq, lo = s->lo, bd = s->bd, wg = 32767 - s->wob;
    int metal = d->mlev != 0, tone = d->hz != 0;
    for (i = 0; i < n; i++) {
        int32_t x = 0, y = 0, hi;
        if (na)
            x = mulq15((int32_t)noise32(&s->rnd) >> 18, na);   /* +-8192 */
        if (metal && ma) {
            uint32_t k, sum = 0;
            for (k = 0; k < 6u; k++) {
                s->mph[k] += s->minc[k];
                sum += s->mph[k] >> 31;
            }
            x += mulq15((int32_t)(sum * 2730u) - 8190, ma);
        }
        if (ck) {                                               /* the click: differentiated noise */
            int32_t w = (int32_t)noise32(&s->rnd) >> 18;
            x += mulq15(w - s->cprev, ck);
            s->cprev = w;
        }
        /* the band-pass (Chamberlin): lo += f bd; hi = x - lo - q bd; bd += f hi */
        lo += (f * bd) >> 14;
        hi = x - lo - ((fq * bd) >> 14);
        bd += (f * hi) >> 14;
        bd = clamp(bd, -60000, 60000);
        lo = clamp(lo, -60000, 60000);
        y = bd << 1;
        if (tone && ta) {
            y += mulq15(sine_i(s->ph), ta);
            s->ph += (uint32_t)inc;
            inc += di;
        }
        out[i] = ((y >> 2) * (s->gain >> 2)) >> 11;            /* (y x gain / 32768, no overflow) */
        ta = ta0 + ((rt * (int32_t)(i + 1u)) >> CTL_LOG2);
        na = mulq15(na0 + ((rn * (int32_t)(i + 1u)) >> CTL_LOG2), wg);
        ma = ma0 + ((rm * (int32_t)(i + 1u)) >> CTL_LOG2);
        ck = ck0 + ((rc * (int32_t)(i + 1u)) >> CTL_LOG2);
    }
    s->lo = lo;
    s->bd = bd;
    br_control(s);
    return br_alive(s);
}
