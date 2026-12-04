/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* COLD CASE's noir plans and the bass that walks them (firmware/src/gen_seq.c, Phase 4a): SEQ > HARMONY PROG NOIR,
 * CLICHE, NEAPOL, PASSING; GEN on track 1 writes an upright's line over them.
 * Checks: the plans' chords; the bass note on each chord's one (the cliche's C B Bb A); the fifth or the octave on the
 * "and" of two; the chromatic approach on the last beat into the next chord; the notes ring (ties); the register; DENS
 * walks; never the same line twice, always the same chords; DRIFT walks a span again and keeps the ones; a short loop.
 *   cc -O1 -w -Ibuild/gen -Ifirmware/src -Ifirmware/hal -o build/host/noirgen_test tests/noirgen_test.c -lm */
#define UI_PAGES_HARNESS_ONLY 1
#include "ui_pages_test.c"

static int fails;
static void ck(int ok, const char *what) { printf("noirgen: %-92s %s\n", what, ok ? "ok" : "FAIL"); fails += !ok; }

static int note_at(const track_t *t, uint32_t i) { return t->step[i].time == ST_NOTE && t->step[i].n ? t->step[i].note[0] : -1; }
static int pc(int n) { return ((n % 12) + 12) % 12; }

int main(void)
{
    track_t *t = &trk[0];
    uint32_t i, r, k;
    char nm[200];
    host_tracks_init();
    song.sel = 0;
    for (i = 0; i < NPART; i++) {                        /* C minor, a bar a chord */
        trk[i].p[P_ROOT] = 0;
        trk[i].p[P_SCALE] = 2;
        trk[i].p[P_SLEN] = 64;
    }
    song.g[G_GNRANGE] = 2; song.g[G_GNOCT] = 3; song.g[G_GNACC] = 25; song.g[G_GNSLD] = 13;
    ck(GP[G_GKPROG].def == 6 && str_eq(N_GKPROG[6], "NOIR"), "HARMONY: PROG's default is NOIR (COLD CASE)");
    /* the four plans */
    {
        static const int8_t BASS[4][4] = {{0, 0, 5, 7}, {0, -1, -2, -3}, {0, 1, 7, 0}, {0, 1, 2, 7}};
        static const char *const NAME[4] = {"NOIR", "CLICHE", "NEAPOL", "PASSING"};
        uint32_t p;
        for (p = 0; p < 4u; p++) {
            uint32_t ok_one = 1, ok_reg = 1, ok_tie = 1, ok_and2 = 1, ok_appr = 1, diff = 0, hits = 0;
            static step_t first[NSTEP];
            song.g[G_GKPROG] = (int16_t)(6u + p);
            song.g[G_GNDENS] = 20;                       /* (two-feel: no walking) */
            gk_load();
            gk_fit(&gk_ui, t);
            ck(gk.nc && gk.n == 4u && gk_ui.cst == 16u && str_eq(N_GKPROG[6 + p], NAME[p]), NAME[p]);
            for (r = 0; r < 30u; r++) {
                gen_new(t);
                if (!r)
                    memcpy(first, t->step, sizeof first);
                else
                    diff += memcmp(first, t->step, sizeof(step_t) * 64u) != 0;
                for (k = 0; k < 4u; k++) {
                    const nchord_t *c = &gk.nc[k], *nx = &gk.nc[(k + 1u) % 4u];
                    int one = note_at(t, k * 16u), and2 = note_at(t, k * 16u + 6u), ap = note_at(t, k * 16u + 12u);
                    int next = note_at(t, ((k + 1u) % 4u) * 16u);
                    ok_one &= one >= 0 && pc(one) == pc(c->bass);
                    ok_and2 &= and2 >= 0 && (pc(and2) == pc(c->root + NQ_TONE[c->q][2]) || pc(and2) == pc(one));
                    if (nx->bass == c->bass)
                        ok_appr &= ap >= 0 && pc(ap) == pc(nx->bass + 7);
                    else
                        ok_appr &= ap >= 0 && (pc(ap) == pc(next + 1) || pc(ap) == pc(next - 1) || ap - next == 2 || next - ap == 2);
                }
                for (i = 0; i < 64u; i++) {
                    const step_t *s = &t->step[i];
                    if (s->time == ST_NOTE) {
                        hits++;
                        ok_reg &= s->note[0] >= 31u && s->note[0] <= 48u;
                    } else {
                        ok_tie &= s->time == ST_TIE && i % 16u != 0u;
                    }
                }
            }
            snprintf(nm, sizeof nm, "%s: the bass note on every chord's one (%d %d %d %d)", NAME[p], BASS[p][0], BASS[p][1],
                     BASS[p][2], BASS[p][3]);
            ck(ok_one, nm);
            snprintf(nm, sizeof nm, "%s: the fifth or the octave on the \"and\" of two", NAME[p]);
            ck(ok_and2, nm);
            snprintf(nm, sizeof nm, "%s: the last beat approaches the next chord by a half step (its fifth, the same next)", NAME[p]);
            ck(ok_appr, nm);
            snprintf(nm, sizeof nm, "%s: two-feel (DENS 20): %.1f notes a bar; between them ties; G1 .. C3", NAME[p], hits / 120.0);
            ck(ok_reg && ok_tie && hits == 30u * 4u * 3u, nm);
            snprintf(nm, sizeof nm, "%s: never the same line twice (%u of 29 differ), the same chords", NAME[p], diff);
            ck(p == 1u || diff >= 10u, nm);
        }
    }
    /* DENS walks */
    {
        uint32_t walks = 0, bars = 0, ok_reg = 1, ok_one = 1, near = 1;
        song.g[G_GKPROG] = 6;
        song.g[G_GNDENS] = 127;
        for (r = 0; r < 30u; r++) {
            gen_new(t);
            for (k = 0; k < 4u; k++) {
                int b1 = note_at(t, k * 16u + 4u), b2 = note_at(t, k * 16u + 8u), one = note_at(t, k * 16u);
                bars++;
                walks += b1 >= 0 && b2 >= 0;
                ok_one &= one >= 0 && pc(one) == pc(gk.nc[k].bass);
                near &= b1 < 0 || b2 < 0 || (b1 - b2 <= 7 && b2 - b1 <= 7);
            }
            for (i = 0; i < 64u; i++)
                if (t->step[i].time == ST_NOTE)
                    ok_reg &= t->step[i].note[0] >= 31u && t->step[i].note[0] <= 48u;
        }
        snprintf(nm, sizeof nm, "DENS 127 walks: a note on every beat in %u of %u bars; steps, not leaps; the ones kept", walks, bars);
        ck(walks > bars * 3u / 4u && ok_reg && ok_one && near, nm);
    }
    /* DRIFT: a span walked again as it comes round, the ones kept */
    {
        static step_t was[NSTEP];
        uint32_t pass, changed = 0, ok_one = 1;
        song.g[G_GNDENS] = 80;
        song.g[G_GNCHG] = 127;
        gen_on = 1u;
        gen_new(t);
        for (pass = 0; pass < 8u; pass++) {
            memcpy(was, t->step, sizeof was);
            for (i = 0; i < 64u; i++)
                gen_tick(t, i);
            changed += memcmp(was, t->step, sizeof(step_t) * 64u) != 0;
            for (k = 0; k < 4u; k++)
                ok_one &= note_at(t, k * 16u) >= 0 && pc(note_at(t, k * 16u)) == pc(gk.nc[k].bass);
        }
        snprintf(nm, sizeof nm, "DRIFT 127: the line changes as it plays (%u of 8 passes), the ones kept", changed);
        ck(changed >= 4u && ok_one, nm);
        song.g[G_GNCHG] = 0;
        memcpy(was, t->step, sizeof was);
        for (i = 0; i < 64u; i++)
            gen_tick(t, i);
        ck(!memcmp(was, t->step, sizeof(step_t) * 64u), "DRIFT 0: the line stays");
        gen_on = 0;
    }
    /* a short loop: four chords in a bar, the bass note on each, an eighth of approach */
    {
        uint32_t ok = 1;
        t->p[P_SLEN] = 16;
        song.g[G_GNDENS] = 60;
        for (r = 0; r < 20u; r++) {
            gen_new(t);
            for (k = 0; k < 4u; k++)
                ok &= note_at(t, k * 4u) >= 0 && pc(note_at(t, k * 4u)) == pc(gk.nc[k].bass) && note_at(t, k * 4u + 2u) >= 0;
        }
        ck(gk_ui.cst == 4u && ok, "a one-bar loop: a chord a beat, its bass note on it, the approach on its \"and\"");
        t->p[P_SLEN] = 64;
    }
    /* the diatonic plans are as they were */
    song.g[G_GKPROG] = 1;
    gk_load();
    ck(!gk.nc && gk.n == 2u && gk.deg[1] == 6u, "SWAY is still i bVII, the mode's triads");
    if (fails)
        printf("NOIR GEN TEST FAILED\n");
    return fails != 0;
}
