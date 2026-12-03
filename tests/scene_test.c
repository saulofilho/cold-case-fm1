/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* COLD CASE's scene engine on the host (Phase 2a): the ALLEY scene drawn, checked and written as a picture.
 *   scene_test [OUT.ppm]     (default build/host/scene-alley.ppm: 120 x 120, the three inks)
 * The scene is drawn straight into the canvas, one band of 60 picture rows at a time (as ui_vis.c does); the test
 * draws both bands and reads the picture back from them.
 * Checks: only the three inks, every picture pixel a 2 x 2 block, the inks in sane amounts, the red ink only where
 * the umbrella is, the caption's paper box, the rain moving between frames, the shared mask buffer's size. */
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#include "felucca_tables.h"

#define RGB(r, g, b) ((uint16_t)((((r) >> 3) << 11) | (((g) >> 2) << 5) | ((b) >> 3)))
static inline uint16_t swap16(uint32_t c) { return (uint16_t)(((c >> 8) & 0xFFu) | ((c & 0xFFu) << 8)); }
static uint16_t cv_px[240u * 124u];
#include "../firmware/src/cc_scene.c"

static uint8_t pic[SC_H][SC_W];
static int fails;
static uint32_t blocks_bad;
/* both bands into the canvas, back into pic[][] (3 = not an ink) */
static void render(int step)
{
    uint32_t band, x, y, k;
    for (band = 0; band < 2u; band++) {
        sc_frame(band, step && !band);
        for (y = 0; y < 60u; y++)
            for (x = 0; x < SC_W; x++) {
                uint16_t v = cv_px[y * 480u + x * 2u];
                uint8_t c = 3;
                for (k = 0; k < 3u; k++)
                    if (v == sc_pal[k])
                        c = (uint8_t)k;
                if (cv_px[y * 480u + x * 2u + 1u] != v || cv_px[y * 480u + 240u + x * 2u] != v || cv_px[y * 480u + 241u + x * 2u] != v)
                    blocks_bad++;
                pic[band * 60u + y][x] = c;
            }
    }
}
static void check(int ok, const char *what)
{
    printf("scene: %-80s %s\n", what, ok ? "ok" : "FAIL");
    if (!ok)
        fails++;
}

int main(int argc, char **argv)
{
    const char *out = argc > 1 ? argv[1] : "build/host/scene-alley.ppm";
    uint32_t n[4] = {0, 0, 0, 0}, x, y, redx0 = 999, redx1 = 0, redy0 = 999, redy1 = 0, moved = 0;
    static uint8_t before[SC_H][SC_W];
    FILE *f;
    sc_feed(13926, 0, 0, 1);                           /* the walker at the lamp's edge, the red-ink track sounding */
    render(0);
    for (y = 0; y < SC_H; y++)
        for (x = 0; x < SC_W; x++) {
            uint32_t c = pic[y][x];
            n[c]++;
            if (c == SC_BLOOD) {
                if (x < redx0) redx0 = x;
                if (x > redx1) redx1 = x;
                if (y < redy0) redy0 = y;
                if (y > redy1) redy1 = y;
            }
        }
    check(n[3] == 0, "only the three inks (INK, PAPER, BLOOD)");
    check(blocks_bad == 0, "every picture pixel is a 2 x 2 block on the screen");
    check(sizeof sc_shared == SC_SHARED && sizeof sc_m <= SC_SHARED, "the mask fits in the spectrogram's buffer (no pool used)");
    check(n[0] > 14400u / 2u && n[1] > 14400u / 20u, "mostly ink, enough paper to read (a noir picture)");
    check(n[2] > 50u && n[2] < 600u, "a little red: one object");
    check(redy1 <= 45u && redy0 >= 33u && redx1 - redx0 <= 26u, "the red is the umbrella, nowhere else");
    check(pic[2][2] == SC_INK && pic[4][4] == SC_PAPER, "the scene caption: a paper box with an ink frame");
    /* the rain moves between frames */
    memcpy(before, pic, sizeof pic);
    render(1);
    for (y = 0; y < SC_H; y++)
        for (x = 0; x < SC_W; x++)
            moved += before[y][x] != pic[y][x];
    check(moved > 20u, "the rain falls between frames");
    /* the music: no red without its track; a kick drops a ripple; the walker steps on the beat */
    {
        uint32_t reds = 0, rip = 0;
        sc_feed(13926, 0, 0, 0);
        render(0);
        for (y = 0; y < SC_H; y++)
            for (x = 0; x < SC_W; x++)
                reds += pic[y][x] == SC_BLOOD;
        check(reds == 0, "no red while the red-ink track is silent");
        sc_feed(13926, 255, 1, 0);
        render(1);
        for (x = 0; x < AL_RIPS; x++)
            rip += al_rip[x].r != 0;
        check(rip == 1, "a kick drops one ripple in a puddle");
        sc_feed(13926, 235, 0, 0);
        render(1);
        rip = 0;
        for (x = 0; x < AL_RIPS; x++)
            rip += al_rip[x].r != 0;
        check(rip == 1, "a fading kick drops no second ripple");
        sc_feed(13926 + 128, 0, 0, 1);
        render(0);
        memcpy(before, pic, sizeof pic);
        sc_feed(13926 + 256, 0, 0, 1);
        render(0);
        moved = 0;
        for (y = 60; y < 100; y++)
            for (x = 40; x < 75; x++)
                moved += before[y][x] != pic[y][x];
        check(moved > 10u, "the walker's legs change with the beat");
    }
    /* the picture */
    sc_feed(13926, 0, 0, 1);
    render(0);
    f = fopen(out, "wb");
    if (f) {
        static const uint8_t PAL[4][3] = {{11, 11, 12}, {236, 230, 214}, {211, 18, 28}, {11, 11, 12}};
        fprintf(f, "P6\n%d %d\n255\n", SC_W, SC_H);
        for (y = 0; y < SC_H; y++)
            for (x = 0; x < SC_W; x++)
                fwrite(PAL[pic[y][x]], 1, 3, f);
        fclose(f);
    }
    check(f != NULL, "the picture written");
    printf("scene: inks %u / %u / %u (ink / paper / blood) -> %s\n", n[0], n[1], n[2], out);
    if (fails)
        printf("SCENE TEST FAILED\n");
    return fails != 0;
}
