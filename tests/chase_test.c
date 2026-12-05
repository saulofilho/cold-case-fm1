/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* THE CHASE, step 1 (firmware/src/chase.c, cc_scene.c scene_car) on the host, through the UI harness: the first night
 * playing (NOIR, four chords over four bars), the CAR scene shown.
 * Checks: nothing until KNOB 4; then the chase, the CAR kept, its caption; every chord change turns the road, the
 * way the blinker showed in the beat before; both ways over a loop; the road straight again between turns; the bend
 * within its range; KNOB 4 left ends it, another style too. Writes DIR/chase-straight.ppm, chase-bend.ppm. */
#define UI_PAGES_HARNESS_ONLY 1
#include "ui_pages_test.c"

static int fails;
static void ck(int ok, const char *what) { printf("chase: %-92s %s\n", what, ok ? "ok" : "FAIL"); fails += !ok; }

int main(int argc, char **argv)
{
    char nm[160];
    uint32_t i;
    outdir = argc > 1 ? argv[1] : "build/host";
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
    tap(B_PLAY); frames(4);
    vis_style = 1u + SC_CAR;                         /* (the CAR, picked) */
    vis_open(); frames(6);
    ck(sc_scene == SC_CAR && !ca_chase && !ca_bend, "the CAR scene: no chase until KNOB 4");
    vis_knob(3, 1); frames(2);
    ck(ch.on && ca_chase && sc_scene == SC_CAR, "KNOB 4 right in the CAR: THE CHASE");
    {   /* two loops: every chord change a turn, read from the blinker */
        uint32_t loop_beats = trk_len(&trk[0]) / 4u, turns = 0, warned = 0, left = 0, right = 0, straight = 0;
        int32_t last_blink = 0, max_bend = 0, beat0 = (int32_t)vis_beat_q8(), last_beat = beat0;
        uint8_t chord = ch.chord;
        int saved_bend = 0, saved_straight = 0;
        while ((int32_t)vis_beat_q8() - beat0 < (int32_t)(2u * loop_beats * 256u)) {
            int32_t b = (int32_t)vis_beat_q8();
            frame();
            if (ca_blink)
                last_blink = ca_blink, last_beat = b;
            if (ch.chord != chord) {                  /* a change: the road's new target */
                chord = ch.chord;
                if (ch.target) {
                    turns++;
                    left += ch.target < 0, right += ch.target > 0;
                    warned += b - last_beat <= 320 && (last_blink < 0) == (ch.target < 0);
                }
                last_blink = 0;
            }
            if (ch.target == 0 && ca_bend > -3 && ca_bend < 3)
                straight++;
            max_bend = ca_bend > max_bend ? ca_bend : -ca_bend > max_bend ? -ca_bend : max_bend;
            if (!saved_bend && (ca_bend > 40 || ca_bend < -40)) {
                ui.force = 1; frame(); ppm("chase-bend"); saved_bend = 1;
            }
            if (!saved_straight && ch.target == 0 && ca_bend == 0 && turns) {
                ui.force = 1; frame(); ppm("chase-straight"); saved_straight = 1;
            }
        }
        snprintf(nm, sizeof nm, "two loops of NOIR: %u turns (%u left, %u right), one at each chord change", turns, left, right);
        ck(turns >= 7u && left && right, nm);
        snprintf(nm, sizeof nm, "the blinker showed each turn's way in the beat before (%u of %u)", warned, turns);
        ck(warned == turns, nm);
        snprintf(nm, sizeof nm, "the road straight again between turns (%u frames), the bend at most %d px", straight, max_bend);
        ck(straight > 20u && max_bend >= 20 && max_bend <= 56, nm);
        ck(saved_bend && saved_straight, "pictures: chase-bend.ppm, chase-straight.ppm");
    }
    vis_knob(3, -1); frames(2);
    ck(!ch.on && !ca_chase && !ca_bend && !ca_blink, "KNOB 4 left: the chase ends, the road straight");
    vis_knob(3, 1); frames(2);
    vis_select(1); frames(2);
    ck(!ch.on && !ca_chase, "another style: the chase ends");
    printf("chase_test: %s\n", fails ? "FAILED" : "ok");
    return fails != 0;
}
