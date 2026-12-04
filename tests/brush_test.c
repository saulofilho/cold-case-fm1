/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* BRUSHES (firmware/src/brush_dsp.c), COLD CASE's drum kit, on the host (Phase 3b):
 *   brush_test [DIR]     (default build/host: writes brushes.wav, a few bars of a brush groove)
 * Checks: every lane bounded, heard, and over in time; never robotic (the same hit eight times never renders the
 * same twice, yet stays close); a hard hit is brighter than a soft one, not only louder; the swish and the stir
 * swell (a brush dragged, not struck); the kick is low and short, the ride rings long; the cost, printed. */
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include "felucca_tables.h"
#include "../firmware/src/core.h"
#include "../firmware/src/dsp.c"
static uint32_t rng_state = 0x1234567u;
static uint32_t rng(void)
{
    rng_state ^= rng_state << 13;
    rng_state ^= rng_state >> 17;
    rng_state ^= rng_state << 5;
    return rng_state;
}
#include "../firmware/src/brush_dsp.c"

enum { L_KICK, L_KICK2, L_SNARE, L_SWISH, L_HAT, L_OPEN, L_PEDAL, L_RIM, L_SLAP, L_TOML, L_TOMH, L_SIZZLE, L_RIDE,
       L_STIR, L_FLOOR, L_BELL };
static const char *const NAME[16] = {"kick", "kick 2", "snare (tap)", "swish", "hat (foot)", "open hat", "pedal",
                                     "rim", "slap", "low tom", "hi tom", "sizzle", "ride", "stir", "floor tom", "bell"};
#define SR 44100
#define MAXN (SR * 6)
static int32_t buf[MAXN];
static int fails;
static void check(int ok, const char *what)
{
    printf("brush: %-86s %s\n", what, ok ? "ok" : "FAIL");
    if (!ok)
        fails++;
}

/* one hit of a lane into buf; returns the samples it sounded (MAXN: it never ended); *peak */
static uint32_t hit(uint32_t lane, uint32_t vel, uint32_t n, int32_t *peak)
{
    brv_t v;
    uint32_t i, j, len = n;
    int alive = 1;
    br_on(&v, BR_KIT, lane, vel);
    memset(buf, 0, sizeof buf);
    *peak = 0;
    for (i = 0; i < n; i += CTL) {
        if (alive) {
            alive = br_render(&v, buf + i, CTL);
            if (!alive)
                len = i + CTL;
        }
    }
    for (j = 0; j < n; j++)
        if (abs(buf[j]) > *peak)
            *peak = abs(buf[j]);
    return alive ? MAXN : len;
}
static double rms(uint32_t a, uint32_t b)
{
    double s = 0;
    uint32_t i;
    for (i = a; i < b; i++)
        s += (double)buf[i] * buf[i];
    return sqrt(s / (b - a));
}
static double bright(uint32_t a, uint32_t b)       /* first difference's energy over the signal's */
{
    double d = 0, s = 0;
    uint32_t i;
    for (i = a + 1; i < b; i++) {
        double x = buf[i] - buf[i - 1];
        d += x * x;
        s += (double)buf[i] * buf[i];
    }
    return s > 0 ? d / s : 0;
}
static double zc(uint32_t a, uint32_t b)
{
    uint32_t i, n = 0;
    for (i = a + 1; i < b; i++)
        n += (buf[i - 1] < 0) != (buf[i] < 0);
    return (double)n * SR / (b - a);
}
static void wav(const char *path, const int16_t *s, uint32_t n)
{
    FILE *f = fopen(path, "wb");
    uint32_t b = n * 2u, h[11] = {0x46464952, 36 + b, 0x45564157, 0x20746d66, 16, 0x00010001, SR, SR * 2, 0x00100002, 0x61746164, b};
    if (!f)
        return;
    fwrite(h, 4, 11, f);
    fwrite(s, 2, n, f);
    fclose(f);
}

int main(int argc, char **argv)
{
    const char *dir = argc > 1 ? argv[1] : "build/host";
    char nm[200];
    uint32_t l, r, len;
    int32_t pk;
    double a, b;
    /* every lane: bounded, heard, over */
    for (l = 0; l < 16u; l++) {
        len = hit(l, 110, MAXN, &pk);
        snprintf(nm, sizeof nm, "%-11s bounded and heard (peak %5d), over in %4u ms", NAME[l], pk, len * 1000u / SR);
        check(pk > 2500 && pk < 40000 && len < SR * 4u, nm);
    }
    /* never twice the same, always close */
    {
        static const uint8_t LN[5] = {L_SNARE, L_RIDE, L_KICK, L_SWISH, L_HAT};
        uint32_t k;
        for (k = 0; k < 5u; k++) {
            static int32_t prev[8192];
            double lo = 1e9, hi = 0, llo = 1e9, lhi = 0;
            int same = 0;
            for (r = 0; r < 8u; r++) {
                hit(LN[k], 100, 8192, &pk);
                if (r && !memcmp(prev, buf, sizeof prev))
                    same++;
                memcpy(prev, buf, sizeof prev);
                a = bright(0, 8192);
                b = rms(0, 8192);
                if (a < lo) lo = a;
                if (a > hi) hi = a;
                if (b < llo) llo = b;
                if (b > lhi) lhi = b;
            }
            snprintf(nm, sizeof nm, "%s: eight hits, never twice the same; brightness %.1f%%, level %.1f%% apart (< 35%%)",
                     NAME[LN[k]], (hi / lo - 1) * 100, (lhi / llo - 1) * 100);
            check(!same && hi > lo && hi / lo < 1.35 && lhi / llo < 1.35, nm);
        }
    }
    /* the velocity in the tone */
    {
        static const uint8_t LN[3] = {L_SNARE, L_RIDE, L_SLAP};
        uint32_t k;
        for (k = 0; k < 3u; k++) {
            double ra, rb;
            hit(LN[k], 40, 4096, &pk);
            a = bright(0, 4096), ra = rms(0, 4096);
            hit(LN[k], 120, 4096, &pk);
            b = bright(0, 4096), rb = rms(0, 4096);
            snprintf(nm, sizeof nm, "%s: a hard hit is brighter (%.3f > %.3f) and louder (x%.1f) than a soft one", NAME[LN[k]],
                     b, a, rb / ra);
            check(b > a * 1.1 && rb > ra * 2.0, nm);
        }
    }
    /* the brush dragged: the swish and the stir swell */
    {
        static const uint8_t LN[2] = {L_SWISH, L_STIR};
        uint32_t k;
        for (k = 0; k < 2u; k++) {
            hit(LN[k], 100, SR, &pk);
            a = rms(0, SR / 50);
            b = rms(SR * 8 / 100, SR * 12 / 100);
            snprintf(nm, sizeof nm, "%s: swells (rms %.0f in the first 20 ms, %.0f at 80-120 ms)", NAME[LN[k]], a, b);
            check(b > a * 2.0, nm);
        }
    }
    /* the kick: low and short; the ride: long */
    hit(L_KICK, 110, SR, &pk);
    a = zc(SR / 20, SR / 5);
    len = hit(L_KICK, 110, MAXN, &pk);
    snprintf(nm, sizeof nm, "kick: low (%.0f crossings/s, a %.0f Hz tone) and short (%u ms)", a, a / 2, len * 1000u / SR);
    check(a / 2 > 40 && a / 2 < 75 && len < SR, nm);
    len = hit(L_RIDE, 110, MAXN, &pk);
    snprintf(nm, sizeof nm, "ride: rings long (%u ms)", len * 1000u / SR);
    check(len > SR * 3u / 2u, nm);
    /* the cost */
    {
        struct timespec t0, t1;
        static const uint8_t LN[6] = {L_RIDE, L_SIZZLE, L_SWISH, L_KICK, L_SNARE, L_HAT};
        brv_t v[6];
        int32_t o[CTL];
        uint32_t k, i, blocks = SR * 2u / CTL;
        double ns;
        clock_gettime(CLOCK_MONOTONIC, &t0);
        for (r = 0; r < 10u; r++) {
            for (k = 0; k < 6u; k++)
                br_on(&v[k], BR_KIT, LN[k], 100);
            for (i = 0; i < blocks; i++)
                for (k = 0; k < 6u; k++)
                    br_render(&v[k], o, CTL);
        }
        clock_gettime(CLOCK_MONOTONIC, &t1);
        ns = ((t1.tv_sec - t0.tv_sec) * 1e9 + (t1.tv_nsec - t0.tv_nsec)) / (10.0 * blocks * CTL * 6.0);
        printf("brush: %.1f ns a sample, one voice (six sounding: ride, sizzle, swish, kick, snare, hat), on this host\n", ns);
    }
    /* a groove to listen to: four bars of a slow swing, the ride's ding ding-a ding, the foot on 2 and 4, the swish
     * on 1 and 3 and a tap on 2 and 4, a feathered kick, a fill on the last bar */
    {
        static int32_t mix[SR * 9];
        static int16_t out[SR * 9];
        const uint32_t beat = SR * 60u / 92u, swing = beat * 2u / 3u;   /* 92 BPM, triplet swing */
        brv_t v[16];
        int on[16] = {0};
        uint32_t bar, bt, t, i, k, T = beat * 16u + SR;
        memset(mix, 0, sizeof mix);
        for (t = 0; t < T && t < SR * 9u; t += CTL) {
            for (bar = 0; bar < 4u; bar++)
                for (bt = 0; bt < 4u; bt++) {
                    uint32_t at = (bar * 4u + bt) * beat, vel = 70 + (bar * 7u + bt * 11u) % 30u;
#define AT(when, lane, vv) if (t <= (when) && (when) < t + CTL) { br_on(&v[lane], BR_KIT, lane, vv); on[lane] = 1; }
                    AT(at, L_RIDE, vel + 15);
                    if (bt & 1u) {
                        AT(at + swing, L_RIDE, vel - 20);
                        AT(at, L_HAT, 90);
                        AT(at, L_SNARE, bar == 3u && bt == 3u ? 115 : 60 + bt * 5u);
                    } else {
                        AT(at, L_SWISH, 80);
                        AT(at, L_KICK2, 55);
                    }
                    if (bar == 3u && bt >= 2u) {
                        AT(at + swing, bt == 2u ? L_TOMH : L_FLOOR, 95);
                    }
                }
            AT(beat * 16u, L_SIZZLE, 100);
            AT(beat * 16u, L_KICK, 110);
#undef AT
            for (k = 0; k < 16u; k++) {
                int32_t o[CTL];
                if (!on[k])
                    continue;
                on[k] = br_render(&v[k], o, CTL);
                for (i = 0; i < CTL && t + i < SR * 9u; i++)
                    mix[t + i] += o[i] * 2 / 3;
            }
        }
        for (i = 0; i < SR * 9u; i++)
            out[i] = (int16_t)(mix[i] > 32767 ? 32767 : mix[i] < -32768 ? -32768 : mix[i]);
        snprintf(nm, sizeof nm, "%s/brushes.wav", dir);
        wav(nm, out, SR * 9u);
        printf("brush: a groove -> %s\n", nm);
    }
    if (fails)
        printf("BRUSH TEST FAILED\n");
    return fails != 0;
}
