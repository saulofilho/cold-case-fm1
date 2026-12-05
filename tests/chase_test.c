/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* THE CHASE, step 1 (firmware/src/chase.c, cc_scene.c scene_car) on the host, through the UI harness: the first night
 * playing (NOIR, four chords over four bars), the CAR scene shown.
 * Checks: nothing until KNOB 4; then the chase, the CAR kept, its caption; every chord change turns the road, the
 * way the blinker showed in the beat before; both ways over a loop; the road straight again between turns; the bend
 * within its range; KNOB 4 left ends it, another style too.
 * Step 2: whole chases with a driver: on the turn wins, never steering or the wrong way loses, 150 ms late is OK at
 * 60 and at 120 BPM (the window is in ms), 320 ms late loses; the steering keys play nothing.
 * Step 3: each GOT HIM closes a case (CASE n CLOSED.), a LOST HIM none; the rain hides the far road.
 * Writes DIR/chase-straight.ppm, chase-bend.ppm, chase-got-him.ppm, chase-lost-him.ppm, chase-rain.ppm. */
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
            ch.dist = 110;                            /* (no driver here: the road only, never lost) */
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
    /* step 2: whole chases with a driver who presses F3 / G5 at a set time from each turn (ms; 9999: never;
     * -9999: the wrong way) */
    {
        static const struct { int bpm, at_ms, res; uint32_t want; const char *who; } D[] = {
            {76, 50, 1, CH_TIGHT, "on the turn (+50 ms)"}, {76, 9999, 2, CH_MISS, "who never steers"},
            {76, -9999, 2, CH_WRONG, "who steers the wrong way"},
            {60, 150, 1, CH_OK, "at 60 BPM, 150 ms late"}, {120, 150, 1, CH_OK, "at 120 BPM, 150 ms late"},
            {120, 320, 2, CH_LATE, "at 120 BPM, 320 ms late"},
        };
        uint32_t d;
        for (d = 0; d < sizeof D / sizeof D[0]; d++) {
            uint32_t pressed_for = 0, n = 0, bars, sounding = 0;
            int32_t last_due = -1, beat0;
            song.g[G_BPM] = (int16_t)D[d].bpm;
            vis_knob(3, -1); frames(2);
            vis_knob(3, 1); frames(1);
            beat0 = (int32_t)vis_beat_q8();
            while (!ch.res && (int32_t)vis_beat_q8() - beat0 < (int32_t)((CH_BARS + 2u) * 1024u)) {
                int32_t q = (int32_t)vis_beat_q8(), when = D[d].at_ms * D[d].bpm * 256 / 60000;
                if (pressed_for && !--pressed_for)
                    fm1_in.notes &= ~CH_KEYS;
                if (D[d].at_ms != 9999 && ch.want && ch.due != last_due &&
                    q >= ch.due + (D[d].at_ms == -9999 ? 0 : when)) {
                    int way = D[d].at_ms == -9999 ? -ch.want : ch.want;
                    fm1_in.notes |= way < 0 ? 1u : 1u << 26;
                    pressed_for = 3, last_due = ch.due, n++;
                }
                frame();
                sounding += (kb_prev & CH_KEYS) != 0u;   /* (the keyboard never saw the steering keys: they play nothing) */
            }
            fm1_in.notes &= ~CH_KEYS;
            bars = (uint32_t)(((int32_t)vis_beat_q8() - beat0) / 1024);
            snprintf(nm, sizeof nm, "a driver %s: %s after %u bars (TIGHT %u OK %u EARLY %u LATE %u WRONG %u MISSED %u)",
                     D[d].who, ch.res == 1 ? "GOT HIM" : ch.res == 2 ? "LOST HIM" : "still driving", bars,
                     ch.stats[0], ch.stats[1], ch.stats[2], ch.stats[3], ch.stats[4], ch.stats[5]);
            ck(ch.res == D[d].res && ch.stats[D[d].want] * 2u > ch.stats[0] + ch.stats[1] + ch.stats[2] + ch.stats[3] +
               ch.stats[4] + ch.stats[5] && !sounding, nm);
            if (d == 0u) {
                ui.force = 1; frame(); ppm("chase-got-him");
                ck(cc_closed == 1u && !strcmp(ca_case ? ca_case : "", "CASE 1 CLOSED."),
                   "GOT HIM closes a case: CASE 1 CLOSED. (the count kept with the settings)");
            }
            if (d == 1u) {
                ui.force = 1; frame(); ppm("chase-lost-him");
            }
        }
        song.g[G_BPM] = 76;
        ck(cc_closed == 3u, "only the chases won closed a case (3 of 6)");
        ck(cc_kbmask == CH_KEYS, "during the chase F3 and G5 steer (the keyboard leaves them alone)");
        {   /* RAIN hides the far road (the suspect's lights still show); lightning shows it all */
            int16_t src = song.g[G_TXSRC], lvl = song.g[G_TXLVL];
            vis_knob(3, 1); frames(30);
            song.g[G_TXSRC] = 3, song.g[G_TXLVL] = 127;
            frames(4); ui.force = 1; frame(); ppm("chase-rain");
            song.g[G_TXSRC] = src, song.g[G_TXLVL] = lvl;
        }
    }
    vis_knob(3, -1); frames(2);
    ck(!ch.on && !ca_chase && !ca_bend && !ca_blink && !cc_kbmask, "KNOB 4 left: the chase ends, the road straight, the keys play again");
    vis_knob(3, 1); frames(2);
    vis_select(1); frames(2);
    ck(!ch.on && !ca_chase, "another style: the chase ends");
    printf("chase_test: %s\n", fails ? "FAILED" : "ok");
    return fails != 0;
}
