/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* THE CITY: what the rain bed (GLO > TEXTURE, source RAIN: fx.c texture_gen) carries now and then, at the bed's level:
 *   THUNDER  in a storm (LEVEL 104 and up) lightning every 8 .. 20 s: the screen flashes (city.bolts, cc_scene.c) and the
 *            thunder follows when the sound has come that far: 0.3 .. 2.8 s later, the farther the darker, longer and
 *            softer; a near one cracks first. In heavy rain (72 and up) a far rumble now and then, with no flash
 *   SIREN    a police siren somewhere across town, every 45 .. 120 s: it wails up and down, comes nearer and goes
 *            away, from one side to the other, through the buildings (a low-pass)
 *   BELL     a church bell far off, every 90 .. 200 s: one to four tolls, its partials (hum, prime, minor third, fifth,
 *            octave) dying at their own speeds
 * Never twice the same: each event draws its distance, its length, its pitch, its side. city_thunder / city_siren /
 * city_bell start one at once (the effect pads, later); the scenes ask through req_bell / req_siren (cc_scene.c sc_ev). The sounds come out at the bed's scale
 * (texture_mix scales them with the rain). Integer only; nothing runs between events but three timers.
 * THE PADS (punch.c, FX held + a black key: SIREN, THUNDER; city_pads): a strike close by (the screen flashes), a siren
 * that comes close and stays in front while the key is held, then goes. Heard with the rain bed or without it (fx.c
 * city_alone: the city's voices alone, at the bed's level ~80, when the bed is not playing them). */
typedef struct {
    int32_t rnd;
    int32_t next_bolt, next_far, next_siren, next_bell;   /* samples to the next event (<= 0: armed on the next block) */
    volatile uint32_t bolts;                             /* lightning flashes so far (the screen flashes on a change) */
    volatile uint32_t sirens, bells;                     /* sirens and bells so far (for the scenes) */
    volatile uint8_t req_bell, req_siren;                /* asked for by the scenes (main loop), started here */
    uint8_t pad_was, si_near, si_hold, ran;              /* the pads last block; the siren close by, held; city_gen ran */
    /* thunder */
    int32_t th_in;                                       /* samples to the rumble (the sound on its way), -1 none */
    int32_t th_env, th_peak, th_atk, th_n, th_k;          /* envelope Q15, its top, swell blocks, blocks done, fall Q16 */
    int32_t th_lp[2][2], th_a;                           /* two one-poles a side, their coefficient Q15 */
    int32_t th_roll, th_roll_to;                         /* the rolling: the level wandering, Q15 */
    int32_t th_crack;                                    /* the near crack's level, Q15 */
    /* siren */
    int32_t si_t, si_len;                                /* samples done, the whole pass */
    uint32_t si_ph, si_lfo, si_lfo_inc;                  /* the tone, the wail (up and down) */
    int32_t si_lp[2], si_dir, si_mid, si_dev;             /* the buildings' low-pass; the side it goes to; centre, swing Hz */
    /* bell */
    int32_t be_tolls, be_gap, be_until;                  /* tolls left, samples between, samples to the next */
    uint32_t be_ph[5], be_inc[5];
    int32_t be_env[5], be_k[5], be_pan;
} city_t;
static city_t city = {.rnd = 0x6A09E667, .th_in = -1, .next_siren = FS * 20, .next_bell = FS * 75, .next_bolt = FS * 3,
                      .next_far = FS * 15};

#define CITY_STORM 104                                   /* LEVEL from which lightning strikes */
#define CITY_HEAVY 72                                    /* .. and far rumbles roll */
static inline uint32_t city_r(void) { return noise32(&city.rnd); }
static int32_t city_between(int32_t lo_s, int32_t hi_s)  /* seconds -> samples, at random between */
{
    return lo_s * FS + (int32_t)(city_r() % (uint32_t)((hi_s - lo_s) * FS + 1));
}
/* ms to 1/e -> the fall per CTL block, Q16 (as brush_dsp.c br_k) */
static int32_t city_k(uint32_t ms)
{
    uint32_t d = 47554u / (ms < 2u ? 2u : ms);
    return (int32_t)(65536u - d + ((d * d) >> 17));
}

/* thunder: dist 0 (overhead) .. 255 (far away); flash: the lightning seen first */
static void city_thunder(uint32_t dist, int flash)
{
    if (dist > 255u)
        dist = 255u;
    if (flash)
        city.bolts++;
    city.th_in = (int32_t)(FS * 3 / 10 + (int32_t)dist * (FS * 5 / 2) / 255);   /* 340 m a second: 0.1 .. 0.9 km */
    city.th_peak = 30000 - (int32_t)dist * 70;                                    /* far: softer */
    city.th_atk = (int32_t)((50u + dist * 2u) * (FS / 1000u) / CTL);              /* .. a slower swell */
    city.th_k = city_k(1300u + dist * 12u + city_r() % 900u);                     /* .. a longer roll */
    city.th_a = 1800 - (int32_t)dist * 5;                                         /* .. darker (~400 .. 120 Hz) */
    city.th_crack = dist < 70u ? 26000 - (int32_t)dist * 300 : 0;
}
static void city_siren(void)
{
    city.sirens++;
    city.si_len = city_between(14, 24);
    city.si_t = 0;
    city.si_lfo = city_r();
    city.si_lfo_inc = (uint32_t)(97391u * (18u + city_r() % 10u) / 100u);        /* a wail of 3.6 .. 5.6 s */
    city.si_mid = 960 + (int32_t)(city_r() % 160u);
    city.si_dev = 330 + (int32_t)(city_r() % 120u);
    city.si_dir = (city_r() & 1u) ? 1 : -1;
}
static void city_bell(uint32_t tolls)
{
    city.bells++;
    city.be_tolls = (int32_t)(tolls ? tolls : 1u + city_r() % 4u);
    city.be_gap = FS * 2 + (int32_t)(city_r() % (uint32_t)(FS / 2));
    city.be_until = 0;
    city.be_pan = (int32_t)(city_r() % 20000u) - 10000;
    {
        /* a low bell somewhere around G2 .. B2 (prime), its partials as an old bell's */
        static const uint16_t RATIO[5] = {2048, 4096, 4870, 6144, 8192};   /* hum, prime, minor third, fifth, octave (Q12) */
        uint32_t prime = 98u + city_r() % 26u, k;
        for (k = 0; k < 5u; k++)
            city.be_inc[k] = ((prime * 97391u) >> 12) * RATIO[k] + (city_r() & 0x3FFFu);   /* (a hair out of tune) */
    }
}

static void city_voices(int32_t *l, int32_t *r, uint32_t n);
/* one block of the city into l, r (added), n <= CTL; lvl: the bed's LEVEL */
static void city_gen(int32_t *l, int32_t *r, uint32_t n, int32_t lvl)
{
    /* the events: the scenes' first (a toll on the cemetery's bar, a siren when the car scene opens) */
    if (city.req_bell) {
        city.req_bell = 0;
        city_bell(1);
        if (city.next_bell < FS * 30)
            city.next_bell = FS * 30;                    /* (no chance toll on top of it) */
    }
    if (city.req_siren) {
        city.req_siren = 0;
        if (!city.si_len)
            city_siren();
    }
    if (lvl >= CITY_STORM) {
        if ((city.next_bolt -= (int32_t)n) <= 0) {
            city_thunder(city_r() % 256u, 1);
            city.next_bolt = city_between(8, 20);
        }
    } else if (city.next_bolt < FS * 3) {
        city.next_bolt = FS * 3;                         /* (a storm begins: its first bolt a few seconds in) */
    }
    if (lvl >= CITY_HEAVY && (city.next_far -= (int32_t)n) <= 0) {
        if (lvl < CITY_STORM && city.th_in < 0 && city.th_env < 64)
            city_thunder(200u + city_r() % 56u, 0);
        city.next_far = city_between(25, 50);
    }
    if ((city.next_siren -= (int32_t)n) <= 0) {
        city_siren();
        city.next_siren = city_between(45, 120);
    }
    if ((city.next_bell -= (int32_t)n) <= 0) {
        city_bell(0);
        city.next_bell = city_between(90, 200);
    }
    city.ran = 1;
    city_voices(l, r, n);
}
/* the voices sounding (thunder, siren, bell) into l, r (added) */
static void city_voices(int32_t *l, int32_t *r, uint32_t n)
{
    uint32_t i;
    /* thunder */
    if (city.th_in >= 0 && (city.th_in -= (int32_t)n) < 0) {
        city.th_n = 0;                                   /* it arrives */
        city.th_env = 1;
        city.th_roll = city.th_roll_to = 16384;
    }
    if (city.th_env > 0) {
        int32_t e0 = city.th_env, e1, a = city.th_a, ck = city.th_crack;
        if (city.th_n < city.th_atk)
            e1 = city.th_peak * (city.th_n + 1) / city.th_atk;
        else
            e1 = (int32_t)(((uint32_t)e0 * (uint32_t)city.th_k) >> 16);
        if (!(city.th_n++ & 7))                          /* the roll: a new level every ~6 ms, glided */
            city.th_roll_to = 6000 + (int32_t)(city_r() % 26767u);
        city.th_roll += (city.th_roll_to - city.th_roll) >> 3;
        for (i = 0; i < n; i++) {
            int32_t e = mulq15(e0 + (((e1 - e0) * (int32_t)(i + 1u)) >> CTL_LOG2), city.th_roll), k;
            for (k = 0; k < 2; k++) {
                int32_t w = (int32_t)(city_r() >> 16) - 32768, y;
                city.th_lp[k][0] += mulq15(w - city.th_lp[k][0], a);
                city.th_lp[k][1] += mulq15(city.th_lp[k][0] - city.th_lp[k][1], a);
                y = mulq15(city.th_lp[k][1], e) * 4;
                if (ck)
                    y += mulq15(w, ck) >> 2;              /* the crack: bright, the first moments */
                (k ? r : l)[i] += y;
            }
        }
        city.th_crack = (ck * 7) >> 3;
        city.th_env = city.th_n <= city.th_atk ? (e1 > 1 ? e1 : 1) : e1 > 16 ? e1 : 0;   /* (alive through the swell) */
    }
    /* the siren */
    if (city.si_len) {
        int32_t t = city.si_t, len = city.si_len, e, hz, pan;
        uint32_t inc;
        /* nearer, then away: a third coming, a third passing, a third going (a sine bump, ~0.35 of the bed at the top) */
        int32_t q = t / ((len >> 15) | 1);              /* how far through, Q15 (32-bit only) */
        e = sine_i((uint32_t)clamp(q, 0, 32767) << 16) * 3 / 8;
        e = e < 0 ? 0 : e;
        e = mulq15(e, e);                                /* (the distance: the level falls faster than linear) */
        if (city.si_near)
            e = e * 5 / 2;                               /* (a pad's: close by) */
        hz = city.si_mid + mulq15(city.si_dev, sine_i(city.si_lfo));
        inc = (uint32_t)hz * 97391u;
        city.si_lfo += city.si_lfo_inc * n;
        pan = city.si_dir * ((clamp(q, 0, 32767) * 40000 >> 15) - 20000);        /* from one side to the other */
        pan = clamp(pan, -16000, 16000);
        for (i = 0; i < n; i++) {
            int32_t s = sine_i(city.si_ph), y;
            s += mulq15(sine_i(city.si_ph * 2u), 9000);  /* (a little of the octave: a horn's siren) */
            city.si_ph += inc;
            city.si_lp[0] += (s - city.si_lp[0]) >> 2;   /* the buildings: ~1.8 kHz, twice */
            city.si_lp[1] += (city.si_lp[0] - city.si_lp[1]) >> 2;
            y = mulq15(city.si_lp[1], e);
            l[i] += mulq15(y, 16384 - pan / 2);
            r[i] += mulq15(y, 16384 + pan / 2);
        }
        if (!(city.si_hold && t >= len / 2) && (city.si_t += (int32_t)n) >= len)   /* (held: it stays in front) */
            city.si_len = 0, city.si_near = 0;
    }
    /* the bell */
    if (city.be_tolls || city.be_env[0] > 16) {
        uint32_t k;
        if (city.be_tolls && (city.be_until -= (int32_t)n) <= 0) {
            static const uint16_t LV[5] = {9000, 12000, 7000, 4000, 5000};
            static const uint16_t MS[5] = {4200, 2600, 1800, 1300, 900};
            for (k = 0; k < 5u; k++) {
                city.be_env[k] = LV[k] - (int32_t)(city_r() % 1500u);
                city.be_k[k] = city_k(MS[k]);
            }
            city.be_tolls--;
            city.be_until = city.be_gap;
        }
        for (i = 0; i < n; i++) {
            int32_t y = 0;
            for (k = 0; k < 5u; k++) {
                city.be_ph[k] += city.be_inc[k];
                y += mulq15(sine_i(city.be_ph[k]), city.be_env[k]);
            }
            y >>= 2;                                     /* (far off) */
            l[i] += mulq15(y, 16384 - city.be_pan / 2);
            r[i] += mulq15(y, 16384 + city.be_pan / 2);
        }
        for (k = 0; k < 5u; k++)
            city.be_env[k] = (int32_t)(((uint32_t)city.be_env[k] * (uint32_t)city.be_k[k]) >> 16);
    }
}

/* the pads, a block: thunder (1 while its key is held), siren (likewise); fx.c, before the texture (punch.req) */
static void city_pads(int thunder, int siren)
{
    uint32_t now = (uint32_t)(thunder != 0) | (uint32_t)(siren != 0) << 1;
    if ((now & 1u) && !(city.pad_was & 1u))
        city_thunder(city_r() % 50u, 1);                 /* a strike close by */
    if ((now & 2u) && !(city.pad_was & 2u)) {
        if (!city.si_len)
            city_siren();
        city.si_near = 1;
        city.si_t = city.si_len / 4;                     /* (already coming: close in a few seconds) */
    }
    city.si_hold = (uint8_t)((now & 2u) != 0u);
    city.pad_was = (uint8_t)now;
}
/* the city's voices alone into l, r (added), when the rain bed did not play them this block (fx.c, after it); once the
 * transport stops (and no bed), they fade in half a second and let go */
static void city_alone(int32_t *l, int32_t *r, uint32_t n, int playing)
{
    static int32_t al[CTL], ar[CTL], g = 32767;          /* g: Q15, falls to 0 in half a second once stopped */
    uint32_t i;
    if (city.ran) {
        city.ran = 0;
        g = 32767;
        return;
    }
    if (playing)
        g = 32767;
    else if ((g -= (int32_t)(32767u * n / (FS / 2u))) <= 0) {   /* stopped, no bed: the pads' sounds let go */
        g = 0;
        city.si_len = 0, city.si_near = 0, city.si_hold = 0;
        city.th_in = -1, city.th_env = 0;
        city.be_tolls = 0;
        for (i = 0; i < 5u; i++)
            city.be_env[i] = 0;
        return;
    }
    if (n > CTL || (city.th_in < 0 && city.th_env <= 0 && !city.si_len && !city.be_tolls && city.be_env[0] <= 16))
        return;
    for (i = 0; i < n; i++)
        al[i] = ar[i] = 0;
    city_voices(al, ar, n);
    for (i = 0; i < n; i++) {                            /* (as the bed at LEVEL ~80: about as it is) */
        l[i] += (int32_t)(((int64_t)al[i] * g) >> 15);
        r[i] += (int32_t)(((int64_t)ar[i] * g) >> 15);
    }
}
