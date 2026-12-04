/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* STAKEOUT (firmware/src/stakeout.c, Phase 6a) on the host, through the UI harness: the first night playing, nobody
 * touching the FM-1.
 * Checks: nothing before eight bars; then the scene comes up, its caption says STAKEOUT, DRIFT goes up; every sixteen
 * bars the night turns to the next noir plan; ten minutes on its own never play the same four bars twice; a touch puts
 * DRIFT and PROG back; stopping too; a band without GEN is left alone. */
#define UI_PAGES_HARNESS_ONLY 1
#include "ui_pages_test.c"

static int fails;
static void ck(int ok, const char *what) { printf("stakeout: %-90s %s\n", what, ok ? "ok" : "FAIL"); fails += !ok; }
static uint64_t loop_hash(void)                      /* the three synth tracks' four bars, as written now */
{
    uint64_t h = 1469598103934665603ull;
    uint32_t k, i, j;
    for (k = 0; k < NPART; k++)
        for (i = 0; i < 64u; i++) {
            const step_t *s = &trk[k].step[i];
            h = (h ^ s->time) * 1099511628211ull;
            for (j = 0; j < s->n && j < 4u; j++)
                h = (h ^ (uint8_t)s->note[j]) * 1099511628211ull;
        }
    return h;
}
static uint32_t bars_ms(uint32_t bars) { return bars * 4u * 60000u / (uint32_t)song.g[G_BPM]; }

int main(void)
{
    char nm[200];
    uint32_t i, t0;
    bank_resolve();
    panel = PANEL_DEFAULT;
    layers_init();
    host_tracks_init();
    for (i = 0; i < NPART; i++) {                    /* the band (felucca_init) */
        set_engine_of(&trk[i], TRK_DEF[i][0]);
        apply_preset_to(&trk[i], TRK_DEF[i][1]);
        trk[i].engine = trk[i].eng_req;
    }
    TDRUM->p[P_E0] = DRUM_BRUSH;
    cc_first_night();
    go_home(); frames(4);
    song.g[G_GNCHG] = 20;                            /* (the player's DRIFT, below STAKEOUT's) */
    tap(B_PLAY); frames(4);
    t0 = fm1_ms;
    while (fm1_ms - t0 < bars_ms(7))
        frame();
    ck(song.playing && !so.on && !vis_shown(), "seven bars untouched: nothing yet");
    while (fm1_ms - t0 < bars_ms(9))
        frame();
    ck(so.on && vis_shown() && sc_stake && song.g[G_GNCHG] == SO_DRIFT && song.g[G_GKPROG] == GK_NPROG,
       "eight bars untouched: STAKEOUT; the scene comes up, says so, DRIFT up to 48, the plan still NOIR");
    {   /* ten minutes on its own */
        static uint64_t seen[400];
        uint32_t n = 0, dup = 0, plans = 0, last_loop = 0xFFFFFFFFu, j, t1 = fm1_ms;
        int16_t prog = song.g[G_GKPROG];
        while (fm1_ms - t1 < 600000u) {
            frame();
            if (clk_beat / 16u != last_loop) {        /* a new loop: what it plays */
                uint64_t h = loop_hash();
                last_loop = clk_beat / 16u;
                for (j = 0; j < n; j++)
                    if (seen[j] == h) {
                        dup++;
                        printf("stakeout: loop %u plays as loop %u did (bar %u, plan %d)\n", n, j, clk_beat / 4u, song.g[G_GKPROG]);
                    }
                if (n < 400u)
                    seen[n++] = h;
            }
            if (song.g[G_GKPROG] != prog) {
                prog = song.g[G_GKPROG];
                plans++;
            }
        }
        snprintf(nm, sizeof nm, "ten minutes on its own: %u loops, none played twice (%u repeats; %u varied by STAKEOUT), the night turned %u times",
                 n, dup, so.forced, plans);
        ck(so.on && n > 40u && dup == 0u && plans >= 10u && so.turns == plans, nm);
        ck(song.g[G_GKPROG] >= GK_NPROG && song.g[G_GKPROG] < GK_NPROG + GK_NNOIR, "the night turns only through the noir plans");
    }
    key(5);                                          /* a touch */
    frames(2);
    ck(!so.on && !sc_stake && song.g[G_GNCHG] == 20 && song.g[G_GKPROG] == GK_NPROG && song.playing,
       "a key: STAKEOUT ends, DRIFT and PROG as the player left them, the band plays on");
    t0 = fm1_ms;
    while (fm1_ms - t0 < bars_ms(9))
        frame();
    ck(so.on, "untouched again: STAKEOUT again");
    transport_req = 2; frames(4);
    ck(!so.on && song.g[G_GNCHG] == 20, "stopped: STAKEOUT ends");
    gen_on = 0;
    tap(B_PLAY); frames(4);
    t0 = fm1_ms;
    while (fm1_ms - t0 < bars_ms(10))
        frame();
    ck(!so.on && song.g[G_GNCHG] == 20, "a band without GEN: no STAKEOUT, nothing changed");
    transport_req = 2; frames(4);
    if (fails)
        printf("STAKEOUT TEST FAILED\n");
    return fails != 0;
}
