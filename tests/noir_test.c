/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* NOIR (firmware/src/eng_noir.c), COLD CASE's band, on the host (Phase 3a):
 *   noir_test [DIR]     (default build/host: writes noir-keys.wav, noir-bass.wav, noir-horn.wav, a phrase each)
 * Checks, for KEYS, BASS and HORN: bounded and finite, not silent; never robotic (the same note played eight times
 * never renders the same twice, yet stays within a few percent of itself); the velocity changes the tone, not only the
 * level (KEYS, BASS); the bass and the keys get darker as they ring; the horn scoops up into its note; and the cost,
 * in nanoseconds a sample, printed. */
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include "felucca_tables.h"
#include "../firmware/src/core.h"
#include "../firmware/src/dsp.c"
static inline int32_t voice_amp(int32_t s, const vmod_t *m, uint32_t i) { return mulq15(mulq15(s, amp_at(m, i)), VOICE_FS); }
static track_t trk[NTRK];
#include "../firmware/src/eng_noir.c"

static int fails;
static void check(int ok, const char *what)
{
    printf("noir: %-84s %s\n", what, ok ? "ok" : "FAIL");
    if (!ok)
        fails++;
}

#define SR 44100
static int32_t buf[SR * 2];

/* one note of preset pi: n samples into buf, velocity vel; returns the peak */
static int32_t play(uint32_t pi, uint32_t note, uint32_t vel, uint32_t n, uint32_t age)
{
    track_t *t = &trk[0];
    voice_t v;
    vmod_t m;
    uint32_t i, k;
    int32_t peak = 0;
    const preset_t *P = &NOIR_PRESETS[pi];
    for (k = 0; k < 8u; k++)
        t->p[P_E0 + k] = P->e[k];
    memset(&v, 0, sizeof v);
    v.note = (uint8_t)note;
    v.vel = (uint8_t)vel;
    v.age = age;
    memset(&m, 0, sizeof m);
    m.inc = (uint32_t)(440.0 * pow(2.0, ((double)note - 69.0) / 12.0) / SR * 4294967296.0);
    m.pitch16 = (int32_t)note * 16;
    m.amp0 = m.amp1 = 32767;
    noir_note_on(t, &v);
    memset(buf, 0, n * sizeof buf[0]);
    for (i = 0; i < n; i += CTL)
        noir_render(t, &v, buf + i, CTL, &m);
    for (i = 0; i < n; i++)
        if (abs(buf[i]) > peak)
            peak = abs(buf[i]);
    return peak;
}
static double rms(uint32_t a, uint32_t b)
{
    double s = 0;
    uint32_t i;
    for (i = a; i < b; i++)
        s += (double)buf[i] * buf[i];
    return sqrt(s / (b - a));
}
/* brightness: the first difference's energy against the signal's (higher = more top end) */
static double bright(uint32_t a, uint32_t b)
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
/* zero crossings a second, between a and b: a pitch for a plain tone */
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
    static const struct { uint32_t pi, note; const char *name; } P[3] = {{0, 60, "keys"}, {3, 36, "bass"}, {6, 67, "horn"}};
    uint32_t k, r, i;
    char nm[160];
    for (k = 0; k < 3u; k++) {
        uint32_t pi = P[k].pi, note = P[k].note;
        int32_t peak = play(pi, note, 100, SR, 1);
        double first[8], lv[8], lo, hi, a, b;
        int same = 0;
        snprintf(nm, sizeof nm, "%s (%s): bounded (peak %d of %d) and not silent (rms %.0f)", NOIR_PRESETS[pi].name, P[k].name,
                 peak, VOICE_FS, rms(0, SR / 2));
        check(peak > VOICE_FS / 8 && peak <= VOICE_FS * 5 / 4 && rms(0, SR / 2) > 300.0, nm);
        /* the same note eight times: never twice the same, always close */
        for (r = 0; r < 8u; r++) {
            static int32_t prev[4096];
            play(pi, note, 100, 4096, r + 7u);
            if (r && !memcmp(prev, buf, sizeof prev))
                same++;
            memcpy(prev, buf, sizeof prev);
            first[r] = bright(0, 4096);
            lv[r] = rms(0, 4096);
        }
        lo = hi = first[0];
        for (r = 1; r < 8u; r++) {
            if (first[r] < lo) lo = first[r];
            if (first[r] > hi) hi = first[r];
        }
        snprintf(nm, sizeof nm, "%s: the same note eight times, never twice the same; brightness %.1f%% apart (< 30%%)",
                 P[k].name, (hi / lo - 1) * 100);
        check(!same && hi > lo && hi / lo < 1.30, nm);
        (void)lv;
        if (k < 2u) {
            /* the velocity: a harder note is brighter, not only louder */
            play(pi, note, 40, 4096, 3);
            a = bright(0, 4096);
            play(pi, note, 120, 4096, 3);
            b = bright(0, 4096);
            snprintf(nm, sizeof nm, "%s: a hard note is brighter than a soft one (%.4f > %.4f)", P[k].name, b, a);
            check(b > a * 1.15, nm);
            /* it darkens as it rings */
            play(pi, note, 100, SR, 5);
            a = bright(0, 2048);
            b = bright(SR / 2, SR / 2 + 2048);
            snprintf(nm, sizeof nm, "%s: darker as it rings (%.4f at the attack, %.4f half a second on)", P[k].name, a, b);
            check(a > b * 1.3, nm);
        } else {
            /* the horn scoops up into its note: lower at the start than once it speaks */
            play(pi, note, 100, SR, 5);
            a = zc(0, 1323);
            b = zc(SR / 4, SR / 4 + 4410);
            snprintf(nm, sizeof nm, "horn: scoops up into the note (%.0f crossings/s in the first 30 ms, %.0f later)", a, b);
            check(a < b * 0.985, nm);
        }
        /* the cost */
        {
            struct timespec t0, t1;
            double ns;
            clock_gettime(CLOCK_MONOTONIC, &t0);
            for (r = 0; r < 20u; r++)
                play(pi, note, 100, SR, r);
            clock_gettime(CLOCK_MONOTONIC, &t1);
            ns = ((t1.tv_sec - t0.tv_sec) * 1e9 + (t1.tv_nsec - t0.tv_nsec)) / (20.0 * SR);
            printf("noir: %s: %.1f ns a sample, one voice, on this host\n", P[k].name, ns);
        }
    }
    /* a phrase each, to listen to */
    for (k = 0; k < 3u; k++) {
        static const uint8_t KEYS[8][4] = {{51, 55, 59, 62}, {51, 55, 58, 62}, {51, 55, 56, 60}, {53, 56, 59, 63}};
        static const uint8_t BASS[8] = {36, 43, 35, 36, 41, 48, 42, 43};
        static const uint8_t HORN[8] = {67, 68, 67, 63, 62, 60, 65, 67};
        static int16_t out[SR * 8];
        static int32_t mix[SR * 8];
        uint32_t s;
        memset(mix, 0, sizeof mix);
        for (s = 0; s < 8u; s++) {
            uint32_t at = s * SR, len = SR;
            if (k == 0u) {
                for (i = 0; i < 4u; i++) {
                    play(P[k].pi, KEYS[s % 4u][i], 70 + (s * 13u + i * 7u) % 40u, len, s * 4u + i);
                    for (r = 0; r < len && at + r < SR * 8u; r++)
                        mix[at + r] += buf[r] / 3;
                }
            } else {
                play(P[k].pi, k == 1u ? BASS[s] : HORN[s], 80 + (s * 17u) % 40u, len * 3u / 4u, s);
                for (r = 0; r < len * 3u / 4u; r++)
                    mix[at + r] += buf[r];
            }
        }
        for (i = 0; i < SR * 8u; i++)
            out[i] = (int16_t)(mix[i] > 32767 ? 32767 : mix[i] < -32768 ? -32768 : mix[i]);
        snprintf(nm, sizeof nm, "%s/noir-%s.wav", dir, P[k].name);
        wav(nm, out, SR * 8u);
        printf("noir: a phrase -> %s\n", nm);
    }
    if (fails)
        printf("NOIR TEST FAILED\n");
    return fails != 0;
}
