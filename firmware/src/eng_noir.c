/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* NOIR: COLD CASE's band, three players in one engine (Phase 3a). MODEL picks the player:
 *   KEYS  an electric piano: two-operator FM (1:1) whose brightness falls as the note rings, a metallic tine at 14x
 *         struck at the attack, a slow tremolo
 *   BASS  an upright bass, plucked: a 1:1 FM pluck that darkens fast, the string's pitch settling from a little
 *         sharp, a thump of the finger under it
 *   HORN  a muted trumpet: a band-limited sawtooth through a resonant low-pass (the harmon mute's nasal peak) that
 *         opens as the note speaks, breath noise, an attack that scoops up from below, vibrato only on long notes
 * Never robotic: every note gets its own small detune, brightness and (HORN) scoop depth from a per-note random, and
 * the velocity changes the tone, not only the level. No arena: everything lives in the voice (ph[3], s[8]).
 * Per voice: ph[0] the carrier / saw, ph[1] the modulator, ph[2] the tine or the vibrato; s[0] samples since the
 * note, s[1] the per-note random, s[2] s[3] the filter, s[4] the noise, s[5] the detune (Q16, 65536 = none),
 * s[6] the brightness offset (-16..16), s[7] the tremolo phase. Integer only. */

enum { NR_KEYS, NR_BASS, NR_HORN };
static const char *const N_NR_MODEL[] = {"KEYS", "BASS", "HORN"};
static uint32_t nr_seed = 0x2545F491u;
#define NR_HZ(f) (97391u * (uint32_t)(f))                /* a phase increment: 2^32 / 44100 per Hz */

static inline uint32_t nr_rand(void)
{
    nr_seed ^= nr_seed << 13;
    nr_seed ^= nr_seed >> 17;
    nr_seed ^= nr_seed << 5;
    return nr_seed;
}
static inline uint32_t nr_scale(uint32_t inc, int32_t q16)       /* inc x q16 / 65536 */
{
    return (uint32_t)(((uint64_t)inc * (uint32_t)q16) >> 16);
}
/* a decay toward 0: amount x k / (k + t), cheap and smooth (t, k in samples) */
static inline int32_t nr_fall(int32_t amount, int32_t t, int32_t k)
{
    return (int32_t)(((int64_t)amount * k) / (k + t));
}
/* the band-pass of the trapezoidal SVF (dsp.c tsvf_lp's v1), for the horn's breath */
static inline int32_t nr_svf(const tsvf_t *c, int32_t in, int32_t *ic1, int32_t *ic2, int32_t *bp)
{
    int32_t v3 = in - *ic2;
    int32_t v1 = (c->a1 * *ic1 + c->a2 * v3) >> 13;
    int32_t v2 = *ic2 + ((c->a2 * *ic1 + c->a3 * v3) >> 13);
    *ic1 = clamp(2 * v1 - *ic1, -150000, 150000);
    *ic2 = clamp(2 * v2 - *ic2, -150000, 150000);
    *bp = v1;
    return v2;
}

static void noir_note_on(track_t *t, voice_t *v)
{
    uint32_t r = nr_rand() ^ ((uint32_t)v->note * 2654435761u) ^ v->age;
    int32_t human = clamp(t->p[P_E5], 0, 127);                     /* HUMAN: how much each note differs */
    v->s[0] = 0;
    v->s[1] = (int32_t)(r & 0x7FFFFFFFu);
    v->s[2] = v->s[3] = 0;
    v->s[4] = (int32_t)(r | 1u);
    /* up to about 3 cents either way, and +-16 steps of brightness, at HUMAN 127 */
    v->s[5] = 65536 + (((int32_t)(r % 227u) - 113) * human) / 127;
    v->s[6] = (((int32_t)((r >> 9) % 33u) - 16) * human) / 127;
    v->s[7] = (int32_t)(r >> 3);
    v->ph[0] = v->ph[1] = 0;
    v->ph[2] = r;
}

static void noir_render(track_t *t, voice_t *v, int32_t *out, uint32_t n, const vmod_t *m)
{
    const int16_t *p = t->p;
    uint32_t model = (uint32_t)clamp(p[P_E0], 0, 2), i;
    int32_t tone = clamp(p[P_E1], 0, 127) + v->s[6], body = clamp(p[P_E2], 0, 127), air = clamp(p[P_E3], 0, 127);
    int32_t vib = clamp(p[P_E4], 0, 127), trem = clamp(p[P_E6], 0, 127), scoop = clamp(p[P_E7], 0, 127);
    int32_t vel = v->vel ? v->vel : 100, t0 = v->s[0];
    uint32_t inc = nr_scale(m->inc, v->s[5]);
    if (model == NR_KEYS) {
        /* the index: brighter for harder notes and a brighter TONE, falling as the note rings */
        /* (index 81 = 1/256 radian of phase per Q15 unit: 2.6 rad at the top) */
        int32_t i0 = clamp((150 + vel * 3 + (tone - v->s[6] / 2) * 3) * 81, 0, 54000), i1 = nr_fall(i0, t0, 15000) + i0 / 6;   /* (keys: half the per-note brightness) */
        int32_t tine = nr_fall((vel * 2 + body) * 120, t0, 700);
        uint32_t tinc = inc * 14u, tr_inc = NR_HZ(44) / 10u;     /* the tine; the tremolo at 4.4 Hz */
        for (i = 0; i < n; i++) {
            /* (phase offsets in unsigned arithmetic: they wrap round the cycle, as a phase does) */
            uint32_t mod = (uint32_t)sine_i(v->ph[1]) * (uint32_t)i1 + (uint32_t)sine_i(v->ph[2]) * (uint32_t)tine;
            int32_t x, tr;
            v->ph[1] += inc;
            v->ph[2] += tinc;
            x = sine_i(v->ph[0] + mod);
            v->ph[0] += inc;
            tr = 32767 - ((trem * (sine_i((uint32_t)v->s[7]) + 32767)) >> 8);   /* down to ~ -6 dB at TREM 127 */
            v->s[7] = (int32_t)((uint32_t)v->s[7] + tr_inc);
            x = mulq15(x, tr);
            out[i] += voice_amp(x, m, i);
        }
    } else if (model == NR_BASS) {
        /* the pluck: a bright attack that darkens in ~60 ms, the string settling from ~40 cents sharp */
        int32_t i0 = (100 + vel * 2 + tone * 2) * 81;
        for (i = 0; i < n; i++) {
            int32_t ts = t0 + (int32_t)i, ix = nr_fall(i0, ts, 2600) + i0 / 10, x, thump;
            uint32_t pinc = nr_scale(inc, 65536 + nr_fall(1520, ts, 1300));    /* (1520/65536: ~40 cents) */
            uint32_t mod = (uint32_t)sine_i(v->ph[1]) * (uint32_t)ix;
            v->ph[1] += pinc;
            x = sine_i(v->ph[0] + mod);
            x = (x * 3 + sine_i(v->ph[0] * 2u) * (body >> 3) / 16) >> 2;   /* BODY: a little of the 2nd harmonic */
            v->ph[0] += pinc;
            /* the finger's thump: low noise, gone in ~8 ms */
            thump = ts < 360 ? ((int32_t)(noise32(&v->s[4]) >> 17) - 16384) * (360 - ts) / 360 : 0;
            v->s[2] += (thump - v->s[2]) >> 4;                        /* (a one-pole low-pass on it) */
            x += (v->s[2] * (40 + air)) >> 7;
            out[i] += voice_amp(x, m, i);
        }
    } else {
        /* the horn: scoop up into the note, vibrato after ~300 ms, the mute opening as it speaks */
        tsvf_t f;
        int32_t sc = (520 + scoop * 18) * (64 + (int32_t)(v->s[1] % 64u)) / 96;   /* up to ~70 cents, per note */
        int32_t open = 127 - nr_fall(127, t0, 2600);                  /* 0 .. 127 over the first ~100 ms */
        int32_t cut = (30 + tone / 2 + (vel - 64) / 4) * 256 * open / 127 + 22 * 256 + v->s[6] * 64;
        int32_t vdepth = t0 > 13230 ? vib * 3 * clamp(t0 - 13230, 0, 13230) / 13230 : 0;   /* ramps in over 0.3 s */
        uint32_t vinc = NR_HZ(53) / 10u;                              /* 5.3 Hz */
        tsvf_coef(&f, clamp(cut, 0, 127 << 8), 60 + body / 3);
        for (i = 0; i < n; i++) {
            int32_t ts = t0 + (int32_t)i, x, bp, br;
            uint32_t pinc = nr_scale(inc, 65536 - nr_fall(sc, ts, 1100) + ((sine_i(v->ph[2]) >> 7) * vdepth >> 8));
            v->ph[2] += vinc;
            x = osc_saw(v->ph[0], pinc) >> 1;
            v->ph[0] += pinc;
            br = (((int32_t)(noise32(&v->s[4]) >> 16) - 32768) * (air + 8)) >> 9;   /* AIR: the breath */
            x = nr_svf(&f, x + br, &v->s[2], &v->s[3], &bp);
            x = softclip(x + (bp >> 2));                              /* the nasal peak a little forward */
            out[i] += voice_amp(x, m, i);
        }
    }
    v->s[0] = t0 + (int32_t)n > 0x3FFFFFFF ? 0x3FFFFFFF : t0 + (int32_t)n;
}

static const preset_t NOIR_PRESETS[] = {
    /* name, {MODEL, TONE, BODY, AIR, VIB, HUMAN, TREM, SCOOP}, {A D S R}, fenv, mono */
    {"NOIR KEYS", {NR_KEYS, 50, 60, 0, 0, 70, 30, 0}, {0, 90, 45, 50}, 0, 0, FX(0, 10, 10, 34)},
    {"SMOKE KEYS", {NR_KEYS, 30, 40, 0, 0, 80, 60, 0}, {0, 100, 50, 60}, 0, 0, FX(0, 20, 18, 44)},
    {"BRIGHT TINE", {NR_KEYS, 80, 100, 0, 0, 60, 15, 0}, {0, 80, 35, 45}, 0, 0, FX(0, 6, 10, 26)},
    {"UPRIGHT", {NR_BASS, 50, 40, 40, 0, 70, 0, 0}, {0, 85, 0, 22}, 0, 1, FX(0, 0, 0, 8)},
    {"DARK UPRIGHT", {NR_BASS, 25, 20, 60, 0, 80, 0, 0}, {0, 95, 0, 30}, 0, 1, FX(0, 0, 0, 12)},
    {"WALKER", {NR_BASS, 65, 60, 30, 0, 60, 0, 0}, {0, 70, 0, 16}, 0, 1, FX(4, 0, 0, 6)},
    {"MUTED HORN", {NR_HORN, 55, 60, 40, 60, 70, 0, 60}, {14, 70, 100, 24}, 0, 1, FX(0, 0, 18, 40)},
    {"LATE HORN", {NR_HORN, 40, 40, 70, 80, 90, 0, 90}, {22, 80, 90, 34}, 0, 1, FX(0, 0, 26, 56)},
    {"OPEN HORN", {NR_HORN, 85, 90, 25, 50, 60, 0, 40}, {10, 60, 110, 20}, 0, 1, FX(6, 0, 14, 30)},
    /* (Phase 7, after the first nine so saved projects and the cases keep their sounds) */
    {"LAMP KEYS", {NR_KEYS, 22, 30, 0, 0, 85, 80, 0}, {0, 110, 55, 70}, 0, 0, FX(0, 24, 22, 50)},
    {"THUMB UPRIGHT", {NR_BASS, 15, 75, 15, 0, 75, 0, 0}, {0, 100, 0, 28}, 0, 1, FX(0, 0, 0, 10)},
    {"CUP MUTE", {NR_HORN, 30, 50, 55, 30, 80, 0, 30}, {18, 75, 95, 30}, 0, 1, FX(0, 0, 22, 48)},
};

static const engine_t ENG_NOIR = {
    .name = "NOIR",
    .page_title = {"PLAYER", "FEEL"},
    .edit = {
        {"MODEL", F_ENUM, 0, 2, 0, N_NR_MODEL, 0},
        {"TONE", F_PCT, 0, 127, 50, 0, 0},
        {"BODY", F_PCT, 0, 127, 60, 0, 0},
        {"AIR", F_PCT, 0, 127, 40, 0, 0},
        {"VIB", F_PCT, 0, 127, 60, 0, 0},
        {"HUMAN", F_PCT, 0, 127, 70, 0, 0},
        {"TREM", F_PCT, 0, 127, 30, 0, 0},
        {"SCOOP", F_PCT, 0, 127, 60, 0, 0},
    },
    .presets = NOIR_PRESETS,
    .npresets = NELEM(NOIR_PRESETS),
    .note_on = noir_note_on,
    .render = noir_render,
    .fil_page = -1,
    .color = 0xEF3A,                                   /* paper */
    .macro = {P_E1, P_E3, P_E5, P_E4},                 /* TONE, AIR, HUMAN, VIB on HOME's knobs */
    .poly = 6,
};
