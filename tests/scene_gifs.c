/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* The site's animated scene captures (Phase 7): each factory case opened in its scene, playing, as the firmware
 * draws it on the host (the UI harness: the real audio, the real scenes). Writes DIR/gif-<case>-<frame>.ppm, one
 * every two UI frames (~31 fps), two bars of each case after one to settle; then THE CHASE in case 3 with a driver
 * on the turns. tools/make_scene_gifs.sh turns them into docs/img/anim/*.gif. Not a test: no checks */
#define UI_PAGES_HARNESS_ONLY 1
#include "ui_pages_test.c"

static void open_case(uint32_t k)
{
    ui.menu = 1; ui.menu_sel = 0; ui.force = 1; frame();
    while (cc_case_sel != k) {
        encs[panel.enc[EN_K1]] = 1; frame();
    }
    tap(B_OCTUP); tap(B_OCTUP); frames(2);
}

static void grab(uint32_t k, uint32_t bars, int drive)
{
    char nm[64];
    int32_t beat0, last_due = -1;
    uint32_t n = 0, pressed_for = 0, f = 0;
    tap(B_PLAY);
    beat0 = (int32_t)vis_beat_q8();
    while ((int32_t)vis_beat_q8() - beat0 < 1024)    /* one bar to settle */
        frame();
    beat0 = (int32_t)vis_beat_q8();
    while ((int32_t)vis_beat_q8() - beat0 < (int32_t)(bars * 1024u)) {
        if (drive) {                                 /* (on the turns, a little late: TIGHT) */
            int32_t q = (int32_t)vis_beat_q8();
            if (pressed_for && !--pressed_for)
                fm1_in.notes &= ~(1u | 1u << 26);
            if (ch.want && ch.due != last_due && q >= ch.due + 12) {
                fm1_in.notes |= ch.want < 0 ? 1u : 1u << 26;
                pressed_for = 3, last_due = ch.due;
            }
        }
        frame();
        if (f++ & 1u)
            continue;
        snprintf(nm, sizeof nm, "gif-%u-%03u", k, n++);
        ppm(nm);
    }
    fm1_in.notes = 0;
    tap(B_PLAY); frames(4);
    printf("scene_gifs: case %u, %u frames\n", k, n);
}

int main(int argc, char **argv)
{
    uint32_t i;
    outdir = argc > 1 ? argv[1] : "build/gif";
    bank_resolve();
    panel = PANEL_DEFAULT;
    palette_set(settings.palette);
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
        open_case(i);
        grab(i + 1u, 2u, 0);
    }
    open_case(2);                                    /* THE CHASE: the CAR, KNOB 4 right, a driver on the turns */
    vis_knob(3, 1); frames(1);
    grab(7u, 4u, 1);
    return 0;
}
