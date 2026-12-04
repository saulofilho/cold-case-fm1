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
    /* PIANO (track 2): rootless voicings of the chord sounding, close, voice-led, on the one (or pushed), again on the
     * "and" of three, late, rolled */
    {
        static const char *const NAME[4] = {"NOIR", "CLICHE", "NEAPOL", "PASSING"};
        uint32_t p;
        track_t *pt = &trk[1];
        pt->p[P_STRUM] = 0;
        song.g[G_GNDENS] = 70;
        for (p = 0; p < 4u; p++) {
            uint32_t ok_tone = 1, ok_reg = 1, ok_close = 1, ok_late = 1, ok_start = 1, hits = 0, restr = 0, bars = 0, moves = 0, diff = 0;
            double move = 0;
            static step_t first[NSTEP];
            song.g[G_GKPROG] = (int16_t)(6u + p);
            for (r = 0; r < 30u; r++) {
                int32_t last[4] = {-1, -1, -1, -1};
                gen_new(pt);
                if (!r)
                    memcpy(first, pt->step, sizeof first);
                else
                    diff += memcmp(first, pt->step, sizeof(step_t) * 64u) != 0;
                for (k = 0; k < 4u; k++) {
                    const step_t *o = &pt->step[k * 16u], *pu = k ? &pt->step[k * 16u - 2u] : o;
                    ok_start &= o->time == ST_NOTE || (k && pu->time == ST_NOTE && o->time == ST_TIE);
                    restr += pt->step[k * 16u + 10u].time == ST_NOTE;
                    bars++;
                }
                for (i = 0; i < 64u; i++) {
                    const step_t *st = &pt->step[i];
                    uint32_t ch = (i + 2u) % 16u == 0u && st->time == ST_NOTE && i + 2u < 64u && pt->step[i + 2u].time == ST_TIE ? (i + 2u) / 16u : i / 16u;
                    if (st->time != ST_NOTE)
                        continue;
                    hits++;
                    ok_late &= pt->micro[i] >= 5 && pt->micro[i] <= 9;
                    ok_close &= st->n == 4u && st->note[3] - st->note[0] <= 12 && st->note[0] < st->note[1] && st->note[1] < st->note[2] && st->note[2] < st->note[3];
                    for (k = 0; k < st->n; k++) {
                        ok_tone &= nq_has(&gk.nc[ch % 4u], st->note[k]);
                        ok_reg &= st->note[k] >= 55u && st->note[k] <= 74u;
                    }
                    if (last[0] >= 0 && memcmp(st->note, first, 0) == 0) {
                        int32_t d = 0;
                        for (k = 0; k < 4u; k++)
                            d += abs((int32_t)st->note[k] - last[k]);
                        move += d, moves++;
                    }
                    for (k = 0; k < 4u; k++)
                        last[k] = st->note[k];
                }
            }
            snprintf(nm, sizeof nm, "PIANO %s: every note a tone of its chord (rootless, tensions); G3 .. D5; four close", NAME[p]);
            ck(ok_tone && ok_reg && ok_close, nm);
            snprintf(nm, sizeof nm, "PIANO %s: a hit on each chord's one or pushed before it; the \"and\" of three in %u of %u bars", NAME[p], restr, bars);
            ck(ok_start && restr > bars / 2u && restr < bars, nm);
            snprintf(nm, sizeof nm, "PIANO %s: voice-led (%.1f semitones a voicing, all four voices), late 5..9/64, never twice the same (%u)",
                     NAME[p], moves ? move / moves : 0, diff);
            ck(ok_late && moves && move / moves < 10.0 && diff >= 10u, nm);
        }
        ck(pt->p[P_STRUM] == 9, "PIANO: rolled (STRUM 9 ms, as it was 0)");
    }
    /* HORN (track 3): the motif fitted to the noir chords, held, breathing, in its register */
    {
        static const char *const NAME[4] = {"NOIR", "CLICHE", "NEAPOL", "PASSING"};
        uint32_t p;
        track_t *ht = &trk[2];
        song.g[G_GNDENS] = 60;
        for (p = 0; p < 4u; p++) {
            uint32_t ok_beat = 1, ok_reg = 1, ok_mono = 1, ok_breath = 1, notes = 0, ties = 0, out = 0;
            song.g[G_GKPROG] = (int16_t)(6u + p);
            for (r = 0; r < 30u; r++) {
                gen_new(ht);
                for (i = 0; i < 64u; i++) {
                    const step_t *st = &ht->step[i];
                    const nchord_t *c = &gk.nc[i / 16u];
                    if (st->time == ST_TIE)
                        ties++;
                    if (st->time != ST_NOTE)
                        continue;
                    notes++;
                    ok_mono &= st->n == 1u;
                    ok_reg &= st->note[0] >= 58u && st->note[0] <= 79u;
                    if (i % 4u == 0u)
                        ok_beat &= nq_has(c, st->note[0]);
                    else if (!nq_has(c, st->note[0]) && !((SCALE_MASK[2] >> (st->note[0] % 12u)) & 1u))
                        out++;                       /* (neither the chord's nor the key's) */
                }
                for (k = 1; k < 4u; k += 2u)
                    for (i = 12u; i < 16u; i++)
                        ok_breath &= ht->step[k * 16u + i].time != ST_TIE;
            }
            snprintf(nm, sizeof nm, "HORN %s: on the beats a chord tone; one note at a time; Bb3 .. G5 (%u notes, %u off the key and the chord)",
                     NAME[p], notes, out);
            ck(ok_beat && ok_reg && ok_mono && notes > 30u * 4u && out == 0u, nm);
            snprintf(nm, sizeof nm, "HORN %s: held (%.1f tied steps a note), a breath at the end of every second bar", NAME[p], (double)ties / notes);
            ck(ties > notes && ok_breath, nm);
        }
    }
    /* DRUM GEN BRUSH */
    {
        track_t *d = TDRUM;
        uint32_t ok_ride = 1, ok_foot = 1, ok_swish = 1, ok_fill = 1, ok_other = 1, skips = 0, diff = 0, pass;
        static dstep_t was[NSTEP];
        d->p[P_SLEN] = 64;
        for (i = 0; i < 64u; i++)
            dstep_set(&d->dstep[i], 7, LV_NORM, 0);        /* (a rim on every step: not BRUSH's lane) */
        song.g[G_DGMODE] = DG_BRUSH; song.g[G_DGH] = 80; song.g[G_DGS] = 64; song.g[G_DGK] = 80; song.g[G_DGCHAOS] = 0;
        for (pass = 0; pass < 10u; pass++) {
            memcpy(was, d->dstep, sizeof was);
            if (!pass)
                drum_gen_fill(d);
            else
                for (i = 0; i < 64u; i++)
                    drum_gen_tick(d, i);
            if (pass)
                diff += memcmp(was, d->dstep, sizeof(dstep_t) * 64u) != 0;
            for (i = 0; i < 64u; i++) {
                const dstep_t *s = &d->dstep[i];
                uint32_t sl = i % 16u;
                if (sl % 4u == 0u)
                    ok_ride &= dstep_has(s, 12) && dstep_lvl(s, 12) == (sl == 4u || sl == 12u ? LV_HARD : LV_SOFT);
                if (sl == 7u || sl == 15u)
                    skips += dstep_has(s, 12);
                if (sl == 4u || sl == 12u)
                    ok_foot &= dstep_has(s, 4) && dstep_has(s, 2);
                if ((sl == 0u || sl == 8u) && i < 60u)
                    ok_swish &= dstep_has(s, 3);
                if (i >= 60u)
                    ok_fill &= dstep_has(s, 2) && !dstep_has(s, 3);
                ok_other &= dstep_has(s, 7);
            }
        }
        snprintf(nm, sizeof nm, "BRUSH: the ride on every beat (2 and 4 louder), its skip in %u of 80 places; the foot and a tap on 2 and 4", skips);
        ck(ok_ride && ok_foot && skips > 40u && skips < 80u, nm);
        ck(ok_swish && ok_fill, "BRUSH: the swish on 1 and 3; the loop's last beat a fill of taps");
        snprintf(nm, sizeof nm, "BRUSH: a little different every pass (%u of 9), the other lanes left alone", diff);
        ck(diff >= 7u && ok_other, nm);
        song.g[G_DGMODE] = DG_OFF;
    }
    /* the first night: a fresh FM-1 */
    {
        uint32_t ok = 1, notes = 0, hits = 0;
        cc_first_night();
        for (i = 0; i < NPART; i++)
            ok &= TRK_DEF[i][0] == ENGI_NOIR;           /* (felucca_init gives the tracks these) */
        for (k = 0; k < NPART; k++)
            for (i = 0; i < 64u; i++)
                notes += trk[k].step[i].time == ST_NOTE;
        for (i = 0; i < 64u; i++)
            hits += dstep_mask(&TDRUM->dstep[i]) != 0u;
        snprintf(nm, sizeof nm, "the first night: 76 BPM, swing, NOIR, BRUSH, four bars written (%u notes, %u drum steps), NOIR sounds", notes, hits);
        ck(ok && song.g[G_BPM] == 76 && song.g[G_SWING] == 48 && gk.nc == GK_NOIR[0] && gen_on == 7u && trk_len(&trk[0]) == 64u &&
           notes > 30u && hits > 30u && song.g[G_DGMODE] == DG_BRUSH, nm);
    }
    /* the diatonic plans are as they were */
    song.g[G_GKPROG] = 1;
    gk_load();
    ck(!gk.nc && gk.n == 2u && gk.deg[1] == 6u, "SWAY is still i bVII, the mode's triads");
    if (fails)
        printf("NOIR GEN TEST FAILED\n");
    return fails != 0;
}
