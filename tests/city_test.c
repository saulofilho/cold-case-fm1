/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* THE CITY (firmware/src/city.c), the events in COLD CASE's rain bed, on the host (Phase 3c):
 *   city_test [DIR]     (default build/host: writes city.wav, a storm with a siren and a bell, at the bed's scale)
 * Checks: lightning only in a storm, every 8 .. 20 s; the thunder follows each flash after 0.3 .. 2.8 s, low and
 * rolling, never twice the same; no flash in lighter rain (far rumbles only in heavy rain); the siren wails up and down,
 * comes and goes from one side to the other; the bell tolls, rings and dies; everything bounded; the schedule brings a
 * siren and a bell within a few minutes; the cost. */
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include "felucca_tables.h"
#include "../firmware/src/core.h"
#include "../firmware/src/dsp.c"
#include "../firmware/src/city.c"

#define SR 44100
static int fails;
static void check(int ok, const char *what)
{
    printf("city: %-90s %s\n", what, ok ? "ok" : "FAIL");
    if (!ok)
        fails++;
}
#define MAXS (SR * 60)
static int32_t L[MAXS], R[MAXS];
/* sec seconds of the city at level lvl into L, R (from 0); returns the peak; bolt_at[]: the samples of the flashes */
static int32_t run(uint32_t sec, int32_t lvl, uint32_t *bolt_at, uint32_t *nb)
{
    uint32_t t, b0 = city.bolts, i;
    int32_t pk = 0;
    memset(L, 0, sizeof L);
    memset(R, 0, sizeof R);
    *nb = 0;
    for (t = 0; t + CTL <= sec * SR && t + CTL <= MAXS; t += CTL) {
        city_gen(L + t, R + t, CTL, lvl);
        if (city.bolts != b0) {
            b0 = city.bolts;
            if (*nb < 16u)
                bolt_at[(*nb)++] = t;
        }
    }
    for (i = 0; i < sec * SR && i < MAXS; i++) {
        if (abs(L[i]) > pk) pk = abs(L[i]);
        if (abs(R[i]) > pk) pk = abs(R[i]);
    }
    return pk;
}
static double rms(const int32_t *x, uint32_t a, uint32_t b)
{
    double s = 0;
    uint32_t i;
    for (i = a; i < b; i++)
        s += (double)x[i] * x[i];
    return sqrt(s / (b - a));
}
static double zc(const int32_t *x, uint32_t a, uint32_t b)
{
    uint32_t i, n = 0;
    for (i = a + 1; i < b; i++)
        n += (x[i - 1] < 0) != (x[i] < 0);
    return (double)n * SR / (b - a);
}
static void quiet(void)                       /* nothing scheduled for a while, nothing sounding */
{
    city.next_siren = city.next_bell = city.next_far = SR * 1000;
    city.next_bolt = SR * 3;
    city.si_len = 0;
    city.be_tolls = 0;
    memset(city.be_env, 0, sizeof city.be_env);
    city.th_in = -1;
    city.th_env = 0;
}
static void wav(const char *path, uint32_t n)
{
    FILE *f = fopen(path, "wb");
    uint32_t b = n * 4u, h[11] = {0x46464952, 36 + b, 0x45564157, 0x20746d66, 16, 0x00020001, SR, SR * 4, 0x00100004, 0x61746164, b}, i;
    if (!f)
        return;
    fwrite(h, 4, 11, f);
    for (i = 0; i < n; i++) {
        int16_t s[2];
        /* the bed's scale: as texture_mix does at LEVEL 127 (TX_SCALE 693 / 256, then about x 0.5) */
        int32_t a = L[i] * 693 / 512, c = R[i] * 693 / 512;
        s[0] = (int16_t)(a > 32767 ? 32767 : a < -32768 ? -32768 : a);
        s[1] = (int16_t)(c > 32767 ? 32767 : c < -32768 ? -32768 : c);
        fwrite(s, 2, 2, f);
    }
    fclose(f);
}

int main(int argc, char **argv)
{
    const char *dir = argc > 1 ? argv[1] : "build/host";
    char nm[220];
    uint32_t at[16], nb, k;
    int32_t pk;
    /* a storm: lightning, then its thunder */
    quiet();
    pk = run(60, 120, at, &nb);
    snprintf(nm, sizeof nm, "storm (LEVEL 120): %u bolts in 60 s (3 .. 8), bounded (peak %d)", nb, pk);
    check(nb >= 3u && nb <= 8u && pk < 32767, nm);
    {
        int follows = 1, low = 1;
        double gaps_lo = 1e9, gaps_hi = 0;
        for (k = 0; k + 1u < nb; k++) {
            double g = (double)(at[k + 1] - at[k]) / SR;
            if (g < gaps_lo) gaps_lo = g;
            if (g > gaps_hi) gaps_hi = g;
        }
        for (k = 0; k < nb && at[k] + 4u * SR < MAXS; k++) {
            /* before the flash's sound can arrive: quieter than once it has (somewhere in 0.3 .. 3.3 s) */
            double before = rms(L, at[k], at[k] + SR / 4), after = 0, z;
            uint32_t w, best = 0;
            for (w = SR * 3 / 10; w < SR * 33 / 10; w += SR / 10) {
                double e = rms(L, at[k] + w, at[k] + w + SR / 10);
                if (e > after) after = e, best = w;
            }
            z = zc(L, at[k] + best, at[k] + best + SR / 10);
            if (!(after > before * 4 + 200))
                follows = 0;
            if (!(z < 900))
                low = 0;
            printf("city:   bolt at %5.1f s: thunder loudest %.1f s later (rms %.0f, %.0f before), %.0f crossings/s\n",
                   (double)at[k] / SR, (double)best / SR, after, before, z);
        }
        snprintf(nm, sizeof nm, "the bolts %.1f .. %.1f s apart (8 .. 20)", gaps_lo, gaps_hi);
        check(nb < 2u || (gaps_lo >= 7.9 && gaps_hi <= 20.1), nm);
        check(follows, "each flash's thunder arrives after it (0.3 .. 3.3 s), much louder than the silence before");
        check(low, "the thunder is low (a rumble: few crossings a second)");
    }
    /* never twice the same */
    {
        static int32_t a[SR * 2];
        quiet();
        city_thunder(100, 0);
        run(4, 0, at, &nb);
        memcpy(a, L + SR, sizeof a);
        quiet();
        city_thunder(100, 0);
        run(4, 0, at, &nb);
        check(memcmp(a, L + SR, sizeof a) != 0, "two thunders at the same distance are not the same");
    }
    /* near and far */
    {
        double near, far, zn, zf;
        quiet();
        city_thunder(10, 0);
        run(8, 0, at, &nb);
        near = rms(L, 0, SR * 8), zn = zc(L, SR / 2, SR * 2);
        quiet();
        city_thunder(250, 0);
        run(8, 0, at, &nb);
        far = rms(L, 0, SR * 8), zf = zc(L, SR * 3, SR * 4);
        snprintf(nm, sizeof nm, "a near thunder is louder (rms %.0f > %.0f) and brighter (%.0f > %.0f crossings/s) than a far one",
                 near, far, zn, zf);
        check(near > far * 1.5 && zn > zf, nm);
    }
    /* lighter rain: no flash; heavy rain: far rumbles only */
    quiet();
    run(60, 90, at, &nb);
    snprintf(nm, sizeof nm, "heavy rain (LEVEL 90): no lightning in 60 s (%u)", nb);
    check(nb == 0u, nm);
    quiet();
    city.next_far = SR * 2;
    run(10, 90, at, &nb);
    snprintf(nm, sizeof nm, "heavy rain: a far rumble now and then, no flash (rms %.0f, %u flashes)", rms(L, 0, SR * 10), nb);
    check(nb == 0u && rms(L, 0, SR * 10) > 100, nm);
    quiet();
    city.next_far = SR * 2;
    run(30, 40, at, &nb);
    snprintf(nm, sizeof nm, "light rain (LEVEL 40): no thunder at all (rms %.1f)", rms(L, 0, SR * 30));
    check(nb == 0u && rms(L, 0, SR * 30) < 1, nm);
    /* the siren */
    {
        double lo = 1e9, hi = 0, l0, r0, l1, r1, mid;
        uint32_t s;
        quiet();
        city_siren();
        city.si_len = SR * 18;
        pk = run(20, 60, at, &nb);
        for (s = SR * 5; s < SR * 13; s += SR / 4) {
            double z = zc(L, s, s + SR / 4) / 2;
            if (z < lo) lo = z;
            if (z > hi) hi = z;
        }
        snprintf(nm, sizeof nm, "the siren wails up and down (%.0f .. %.0f Hz), bounded (peak %d)", lo, hi, pk);
        check(lo > 500 && lo < 800 && hi > 1150 && hi < 1700 && pk < 8000, nm);
        l0 = rms(L, 0, SR), r0 = rms(R, 0, SR), mid = rms(L, SR * 8, SR * 10);
        l1 = rms(L, SR * 16, SR * 17), r1 = rms(R, SR * 16, SR * 17);
        snprintf(nm, sizeof nm, "it comes nearer and goes (rms %.0f, %.0f at the middle, %.0f) and crosses sides", l0 + r0, mid,
                 l1 + r1);
        check(mid > (l0 + r0) * 2 && mid > (l1 + r1) * 2 && ((l0 > r0) != (l1 > r1)) && rms(L, SR * 18 + 64, SR * 20) < 1, nm);
    }
    /* the bell */
    {
        double a, b;
        quiet();
        city_bell(1);
        pk = run(12, 60, at, &nb);
        a = rms(L, SR / 10, SR / 2), b = rms(L, SR * 3, SR * 7 / 2);
        snprintf(nm, sizeof nm, "one toll of the bell rings and dies (rms %.0f, %.0f three seconds on), bounded (peak %d)", a, b, pk);
        check(a > 300 && b < a / 2 && b > a / 40 && rms(L, SR * 11, SR * 12) < a / 30 && pk < 12000, nm);
        quiet();
        city_bell(3);
        run(10, 60, at, &nb);
        snprintf(nm, sizeof nm, "three tolls, about two seconds apart");
        check(rms(L, SR * 2 + SR / 2, SR * 3) > rms(L, SR * 2 - SR / 4, SR * 2) &&
              rms(L, SR * 4 + SR / 2 + SR / 2, SR * 5 + SR / 2) > 300, nm);
    }
    /* the schedule: a siren and a bell come within a few minutes, at any rain */
    {
        uint32_t sirens = 0, bells = 0, t;
        int32_t blk[2][CTL];
        quiet();
        city.next_siren = city_between(45, 120);
        city.next_bell = city_between(90, 200);
        sirens = city.sirens, bells = city.bells;
        for (t = 0; t < SR * 420u; t += CTL)
            city_gen(blk[0], blk[1], CTL, 50);
        sirens = city.sirens - sirens, bells = city.bells - bells;
        snprintf(nm, sizeof nm, "seven minutes of rain: %u sirens (3 .. 9), %u bells (2 .. 5)", sirens, bells);
        check(sirens >= 3u && sirens <= 9u && bells >= 2u && bells <= 5u, nm);
    }
    /* the cost: all three at once */
    {
        struct timespec t0, t1;
        int32_t blk[2][CTL];
        uint32_t t;
        quiet();
        city_thunder(20, 0);
        city.th_in = 0;
        city_siren();
        city_bell(4);
        clock_gettime(CLOCK_MONOTONIC, &t0);
        for (t = 0; t < SR * 4u; t += CTL)
            city_gen(blk[0], blk[1], CTL, 120);
        clock_gettime(CLOCK_MONOTONIC, &t1);
        printf("city: %.1f ns a sample, thunder + siren + bell at once, on this host\n",
               ((t1.tv_sec - t0.tv_sec) * 1e9 + (t1.tv_nsec - t0.tv_nsec)) / (SR * 4.0));
    }
    /* the scenes ask: a toll now (the cemetery's bar), a siren now (the car opens), and only one siren at a time */
    {
        uint32_t b0, s0, i;
        int32_t blk[2][CTL];
        quiet();
        b0 = city.bells, s0 = city.sirens;
        city.req_bell = 1;
        city.req_siren = 1;
        city_gen(blk[0], blk[1], CTL, 60);
        city.req_siren = 1;                             /* (asked again while it sounds: ignored) */
        for (i = 0; i < 100u; i++)
            city_gen(blk[0], blk[1], CTL, 60);
        check(city.bells == b0 + 1u && city.sirens == s0 + 1u && !city.req_bell && !city.req_siren && city.be_tolls == 0,
              "a scene asks: one toll, one siren at once (a second siren while one sounds: none)");
    }
    /* (6b) THE PADS: FX + THUNDER strikes once a press, close by; FX + SIREN brings one in front, held there */
    {
        uint32_t b0, s0, i, t;
        int32_t blk[2][CTL];
        double a, b;
        quiet();
        b0 = city.bolts, s0 = city.sirens;
        for (i = 0; i < 200u; i++) {                    /* held for 200 blocks: one strike */
            city_pads(1, 0);
            city_gen(blk[0], blk[1], CTL, 0);
        }
        city_pads(0, 0);
        city_pads(1, 0);                                /* pressed again: a second */
        check(city.bolts == b0 + 2u && city.th_in >= 0 && city.th_in < SR, "THUNDER: one strike a press, the rumble within a second");
        quiet();
        city.pad_was = 0;
        memset(L, 0, sizeof L), memset(R, 0, sizeof R);
        for (t = 0; t + CTL <= SR * 50u; t += CTL) {    /* SIREN held 20 s, then let go: it goes on its way */
            city_pads(0, t < SR * 20u);
            city_gen(L + t, R + t, CTL, 0);
        }
        a = rms(L, SR * 17, SR * 19) + rms(R, SR * 17, SR * 19);
        b = rms(L, SR * 48, SR * 50) + rms(R, SR * 48, SR * 50);
        snprintf(nm, sizeof nm, "SIREN: one siren (%u), in front while held (rms %.0f at 18 s), gone after (%.0f at 49 s)", city.sirens - s0, a, b);
        check(city.sirens == s0 + 1u && a > 1500 && b < 1 && !city.si_hold, nm);
        /* city_alone: the pads sound with the rain bed off (city_gen not run), and add nothing when it ran */
        quiet();
        city.pad_was = 0;
        city_pads(0, 1);
        memset(L, 0, sizeof L), memset(R, 0, sizeof R);
        for (t = 0; t + CTL <= SR * 4u; t += CTL)
            city_alone(L + t, R + t, CTL, 1);
        a = rms(L, SR * 2, SR * 4);
        memset(blk, 0, sizeof blk);
        city_gen(blk[0], blk[1], CTL, 0);
        memset(blk, 0, sizeof blk);
        city_alone(blk[0], blk[1], CTL, 1);
        for (b = 0, i = 0; i < CTL; i++) b += abs(blk[0][i]) + abs(blk[1][i]);
        snprintf(nm, sizeof nm, "with the bed off the pads sound alone (rms %.0f); after city_gen nothing twice (%.0f)", a, b);
        check(a > 500 && b == 0, nm);
        city_pads(0, 0);
        memset(L, 0, sizeof L), memset(R, 0, sizeof R);
        for (t = 0; t + CTL <= SR; t += CTL)             /* the transport stops: gone in half a second */
            city_alone(L + t, R + t, CTL, 0);
        snprintf(nm, sizeof nm, "stopped: the pads fade (rms %.0f, then %.0f) and let go", rms(L, 0, SR / 8), rms(L, SR * 3 / 5, SR));
        check(rms(L, 0, SR / 8) > 100 && rms(L, SR * 3 / 5, SR) < 1 && !city.si_len, nm);
    }
    /* to listen to: a storm, a siren crossing, a bell (the rain bed itself is fx.c's) */
    quiet();
    city.next_bolt = SR * 2;
    city.next_siren = SR * 6;
    city.next_bell = SR * 24;
    run(40, 120, at, &nb);
    snprintf(nm, sizeof nm, "%s/city.wav", dir);
    wav(nm, SR * 40u);
    printf("city: a storm, a siren, a bell -> %s\n", nm);
    if (fails)
        printf("CITY TEST FAILED\n");
    return fails != 0;
}
