/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* STAKEOUT (Phase 6a): when the band plays on its own (PLAY, GEN on a synth track) and nobody touches the FM-1 for
 * SO_IDLE_BARS bars, the city carries on by itself:
 *   - the scene comes up (the visualiser opens, if it was not on the screen); its caption says STAKEOUT
 *   - DRIFT goes up to at least SO_DRIFT: the GEN tracks walk their parts again as they come round
 *   - every SO_TURN_BARS bars the night turns: the next noir chord plan (NOIR, CLICHE, NEAPOL, PASSING), and every GEN
 *     track's part is written again on it (gen_ui_sync, ui_studio.c, does that and names the chords)
 *   - never the same loop twice running: DRIFT is chance, so a loop about to play just as the last one did gets one
 *     GEN part varied (the horn's, else the piano's, else the bass's: gen_tick at full DRIFT)
 * The touch that ends it (a button, a key, a knob) or the transport stopping puts DRIFT and PROG back as they were
 * (the parts written again on the player's plan). Tracks without GEN are never changed. Main loop (ui_input). */
#define SO_IDLE_BARS 8u
#define SO_TURN_BARS 16u
#define SO_DRIFT 48
static struct {
    uint8_t on;
    int16_t drift, prog;                             /* the player's DRIFT and PROG, put back after */
    uint32_t bar0, touch;                            /* the bar of the last turn; ui_input_ms when it began */
    uint32_t turns;                                  /* (how many times the night turned: the tests) */
    uint32_t loop, sum;                              /* the loop playing (4 bars), what the last one held */
    uint32_t forced;                                 /* (loops varied because they would have repeated: the tests) */
} so;

static uint32_t so_bar(void) { return clk_beat / 4u; }
static uint32_t so_idle_ms(void)                     /* SO_IDLE_BARS bars at the tempo */
{
    uint32_t bpm = (uint32_t)clamp(song.g[G_BPM], 20, 300);
    return SO_IDLE_BARS * 4u * 60000u / bpm;
}
static uint32_t so_sum(void)                        /* what the GEN tracks hold now (a cheap hash) */
{
    uint32_t h = 2166136261u, k, i, j;
    for (k = 0; k < NPART; k++)
        if ((gen_on >> k) & 1u)
            for (i = 0; i < 64u; i++) {
                const step_t *st = &trk[k].step[i];
                h = (h ^ st->time) * 16777619u;
                for (j = 0; j < st->n && j < 4u; j++)
                    h = (h ^ (uint8_t)st->note[j]) * 16777619u;
            }
    return h;
}
static void so_vary(void)                            /* one GEN part varied now, as DRIFT at its top would */
{
    static const uint8_t ORDER[3] = {2, 1, 0};       /* (horn, piano, bass) */
    int16_t c = song.g[G_GNCHG];
    uint32_t k;
    gk_load();
    song.g[G_GNCHG] = 127;
    for (k = 0; k < 3u; k++)
        if ((gen_on >> ORDER[k]) & 1u) {
            gen_tick(&trk[ORDER[k]], 0);
            break;
        }
    song.g[G_GNCHG] = c;
}
static void stakeout_end(void)
{
    so.on = 0;
    song.g[G_GNCHG] = so.drift;
    if (song.g[G_GKPROG] != so.prog)
        song.g[G_GKPROG] = so.prog;                  /* (gen_ui_sync: the parts on the player's plan again) */
    sc_stake = 0;
}
static void stakeout_poll(void)
{
    if (so.on) {
        if (!song.playing || ui_input_ms != so.touch || !(gen_on & 7u)) {
            stakeout_end();
            return;
        }
        if (so_bar() / 4u != so.loop) {              /* a new loop: not as the last one, ever */
            uint32_t h = so_sum();
            so.loop = so_bar() / 4u;
            if (h == so.sum) {
                so_vary();
                so.forced++;
                h = so_sum();
            }
            so.sum = h;
        }
        if (so_bar() - so.bar0 >= SO_TURN_BARS) {     /* (the first frame of the bar: a plan changes on the bar) */
            int32_t p = song.g[G_GKPROG];
            so.bar0 = so_bar();
            so.turns++;
            if (p >= GK_NPROG)                       /* a noir plan: the next one round */
                song.g[G_GKPROG] = (int16_t)(GK_NPROG + (p - GK_NPROG + 1) % GK_NNOIR);
        }
        return;
    }
    if (!song.playing || !(gen_on & 7u) || ui.menu || fm1_ms - ui_input_ms < so_idle_ms())
        return;
    so.on = 1;
    so.touch = ui_input_ms;
    so.bar0 = so_bar();
    so.loop = so_bar() / 4u;
    so.sum = so_sum();
    so.drift = song.g[G_GNCHG];
    so.prog = song.g[G_GKPROG];
    if (song.g[G_GNCHG] < SO_DRIFT)
        song.g[G_GNCHG] = SO_DRIFT;
    sc_stake = 1;
    if (!vis_shown()) {                              /* the scene comes up (HOME, the TRACKS screen, under it) */
        go_home();
        vis_open();
    }
}
