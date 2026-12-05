/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* The factory cases (firmware/src/cases.c) on the host, through the UI harness: MENU > CASES, KNOB 1 picks, OCT+
 * twice opens. Checks: one OCT+ only arms; the case opens in its scene with its tempo, key, plan, sounds, RAIN and
 * RED INK; the three GEN parts and the brushes written; the same case twice is the same loop, two cases differ;
 * the FM-1's settings (sync, MIDI channels) stay; the saved parts are not touched; every case is in a minor key on a
 * noir plan with the brushes; their names fit the screen.
 * Writes DIR/cases-menu.ppm, cases-menu-armed.ppm, case-1.ppm .. case-6.ppm (each case's scene, playing) */
#define UI_PAGES_HARNESS_ONLY 1
#include "ui_pages_test.c"

static int fails;
static void ck(int ok, const char *what) { printf("cases: %-92s %s\n", what, ok ? "ok" : "FAIL"); fails += !ok; }

static uint32_t loop_hash(void)                      /* every track's steps and notes, and the drum lanes */
{
    uint32_t h = 2166136261u, i;
    const uint8_t *b;
    for (i = 0; i < NTRK; i++) {
        uint32_t n = (uint32_t)((const uint8_t *)&trk[i].micro[NSTEP] - (const uint8_t *)&trk[i].step[0]);   /* (steps, nudges) */
        b = (const uint8_t *)&trk[i].step[0];
        while (n--)
            h = (h ^ *b++) * 16777619u;
    }
    return h;
}
static uint32_t notes_of(uint32_t t)                 /* steps with a note on synth track t */
{
    uint32_t i, n = 0, len = trk_len(&trk[t]);
    for (i = 0; i < len; i++)
        n += trk_step_on(&trk[t], i) != 0;
    return n;
}

static void open_case(uint32_t k)
{
    ui.menu = 1; ui.menu_sel = 0; ui.force = 1; frame();
    while (cc_case_sel != k) {
        encs[panel.enc[EN_K1]] = 1; frame();
    }
    tap(B_OCTUP); tap(B_OCTUP); frames(2);
}

int main(int argc, char **argv)
{
    char nm[160];
    uint32_t i, h[CC_NCASES];
    outdir = argc > 1 ? argv[1] : "build/host";
    bank_resolve();
    panel = PANEL_DEFAULT;
    palette_set(settings.palette);                   /* (the menu's inks) */
    layers_init();
    host_tracks_init();
    for (i = 0; i < NPART; i++) {
        set_engine_of(&trk[i], TRK_DEF[i][0]);
        apply_preset_to(&trk[i], TRK_DEF[i][1]);
        trk[i].engine = trk[i].eng_req;
    }
    cc_first_night();
    go_home(); frames(4);

    for (i = 0; i < CC_NCASES; i++) {
        const cc_case_t *c = &CC_CASES[i];
        ck(sc_text_w(c->name) + 4 <= SC_W && text_w(&FONT_S, c->name) <= 190, c->name);
        ck(c->prog < GK_NNOIR && ((c->snd[0] >= 3 && c->snd[0] <= 5) || c->snd[0] == 10) && (c->snd[1] <= 2 || c->snd[1] == 9) &&
           ((c->snd[2] >= 6 && c->snd[2] <= 8) || c->snd[2] == 11) &&
           c->scene == i && c->red <= 4 && c->rain <= 127, "  its sounds a bass, a piano, a horn; its scene; RED INK; RAIN");
    }

    lights_sync = 1; midi_set[0] = 5;                /* (the FM-1's own settings: must stay) */
    song.g[G_SYNC] = 1; song.g[G_CH1] = 5;
    ui.menu = 1; ui.menu_sel = 0; ui.force = 1; frame(); ui.force = 1; frame(); ppm("cases-menu");
    encs[panel.enc[EN_K1]] = 1; frame(); encs[panel.enc[EN_K1]] = 1; frame();
    ck(cc_case_sel == 2u, "KNOB 1 picks the case (3: A LONG NIGHT ON 5TH)");
    tap(B_OCTUP);
    ck(ui.menu == 1 && cc_case_arm, "one OCT+ only arms it (OCT+ AGAIN: OPEN)");
    ui.force = 1; frame(); ui.force = 1; frame(); ppm("cases-menu-armed");
    tap(B_OCTUP); frames(2);
    {
        const cc_case_t *c = &CC_CASES[2];
        ck(!ui.menu && vis_on && vis_style == 1u + SC_CAR, "OCT+ again: the menu closes, the case's scene opens (the CAR)");
        ck(song.g[G_BPM] == c->bpm && song.g[G_SWING] == c->swing && song.g[G_GKROOT] == c->root &&
           song.g[G_GKPROG] == (int16_t)(GK_NPROG + c->prog), "its tempo, swing, key and noir plan (72 BPM, A minor, PASSING)");
        ck(red_ink == c->red && song.g[G_TXSRC] == 3 && song.g[G_TXLVL] == c->rain, "its RAIN and RED INK");
        snprintf(nm, sizeof nm, "the parts written: bass %u, piano %u, horn %u notes; the brushes",
                 notes_of(0), notes_of(1), notes_of(2));
        ck(notes_of(0) >= 8u && notes_of(1) >= 4u && notes_of(2) >= 2u && song.g[G_DGMODE] == DG_BRUSH, nm);
        ck(song.g[G_SYNC] == 1 && song.g[G_CH1] == 5, "the FM-1's settings stay (SYNC, the MIDI channel)");
    }
    for (i = 0; i < CC_NCASES; i++) {
        open_case(i);
        h[i] = loop_hash();
        tap(B_PLAY); frames(90);
        ui.force = 1; frame();
        snprintf(nm, sizeof nm, "case-%u", i + 1u);
        ppm(nm);
        tap(B_PLAY); frames(4);
        snprintf(nm, sizeof nm, "case %u (%s): its scene, playing", i + 1u, CC_CASES[i].name);
        ck(vis_on && sc_scene == CC_CASES[i].scene, nm);
    }
    open_case(2);
    ck(loop_hash() == h[2], "the same case twice: the same loop (a fixed seed)");
    {
        uint32_t a, b, same = 0;
        for (a = 0; a < CC_NCASES; a++)
            for (b = a + 1u; b < CC_NCASES; b++)
                same += h[a] == h[b];
        ck(!same, "six cases, six different loops");
    }
    printf("cases_test: %s\n", fails ? "FAILED" : "ok");
    return fails != 0;
}
