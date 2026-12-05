/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* COLD CASE 6c on the host: leaning into the keys (firmware/src/lean.c) and the smoke it raises in the scene
 * (cc_scene.c sc_fog). The lean: one key up in ~2 s, a chord faster, back down in ~1.2 s after letting go; an
 * external keyboard's aftertouch at once; a hard note thrown up and sinking. The smoke: none at 0; at the top, paper
 * dithered in the lower half only, never more than a quarter of it, and it drifts.
 *   lean_test [OUT.ppm]      (default build/host/scene-lean.ppm: the ALLEY leaned into) */
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#include "felucca_tables.h"

#define RGB(r, g, b) ((uint16_t)((((r) >> 3) << 11) | (((g) >> 2) << 5) | ((b) >> 3)))
static inline uint16_t swap16(uint32_t c) { return (uint16_t)(((c >> 8) & 0xFFu) | ((c & 0xFFu) << 8)); }
static uint16_t cv_px[240u * 124u];
static volatile uint8_t cc_lean, cc_press_at, cc_press_hit;
static volatile uint32_t cc_kbmask;
static uint32_t fm1_ms;
static struct { uint32_t notes; } fm1_in;
#include "../firmware/src/lean.c"
#include "../firmware/src/cc_scene.c"

static int fails;
static void ck(int ok, const char *what)
{
    printf("lean: %-74s %s\n", what, ok ? "ok" : "FAIL");
    fails += !ok;
}
static void run(uint32_t ms, uint32_t keys)            /* frames of 33 ms with these keys down */
{
    fm1_in.notes = keys;
    for (uint32_t t = 0; t < ms; t += 33u) {
        fm1_ms += 33u;
        lean_tick();
    }
}
static uint32_t paper(int32_t y0, int32_t y1)           /* paper pixels in picture rows y0..y1-1 */
{
    uint32_t n = 0;
    uint16_t p = swap16(RGB(236, 230, 214));
    for (int32_t y = y0; y < y1; y++)
        for (int32_t x = 0; x < SC_W; x++)
            n += cv_px[(uint32_t)(y % 60) * 480u + (uint32_t)x * 2u] == p;
    return n;
}
static uint32_t draw(uint32_t band, uint8_t fog, uint32_t ms)
{
    sc.fog = fog;
    sc.last_ms = ms;
    sc.cap_until = 0;
    sc_frame(band, 0);
    return paper((int32_t)band * 60, (int32_t)band * 60 + 60);
}

int main(int argc, char **argv)
{
    const char *out = argc > 1 ? argv[1] : "build/host/scene-lean.ppm";
    uint32_t a, b;
    /* the keys */
    lean_tick();
    ck(cc_lean == 0, "nothing held: no lean");
    run(1000, 1u);
    a = cc_lean;
    run(1100, 1u);
    ck(a > 90 && a < 170 && cc_lean == 255, "one key: about half in 1 s, all of it by ~2 s");
    run(1300, 0);
    ck(cc_lean == 0, "let go: back to nothing in ~1.2 s");
    run(700, 7u);
    ck(cc_lean >= 250, "a chord of three: all of it in ~0.7 s");
    run(400, 0);
    a = cc_lean;
    ck(a > 120 && a < 200, "... sinking, not dropping at once");
    run(1200, 0);
    /* an external keyboard */
    cc_press_at = 200;
    run(33, 0);
    ck(cc_lean == 200, "MIDI aftertouch: the lean at once, no keys needed");
    cc_press_at = 0;
    run(33, 0);
    ck(cc_lean == 0, "... and gone with it");
    cc_press_hit = 254;
    run(33, 0);
    a = cc_lean;
    run(600, 0);
    b = cc_lean;
    ck(a > 200 && b < a && b > 0, "a hard note (velocity 127): thrown up, then sinking");
    run(1500, 0);
    cc_press_hit = 150;
    run(33, 0);
    ck(cc_lean == 0, "a soft note: no lean");
    /* the smoke */
    sc_rain_init();
    sc_scene = SC_ALLEY;
    sc_pal[0] = sc_pal[3] = swap16(RGB(11, 11, 12));
    {
        uint32_t top0 = draw(0, 0, 5000), bot0 = draw(1, 0, 5000);
        uint32_t top1 = draw(0, 255, 5000), bot1 = draw(1, 255, 5000), bot2;
        uint32_t half = 60u * SC_W;
        ck(top1 == top0, "full lean: the upper half untouched");
        ck(bot1 > bot0 + half / 16u, "full lean: smoke in the lower half");
        ck(bot1 - bot0 <= half / 4u, "... at most a quarter of it: the scene still reads");
        bot2 = draw(1, 255, 9000);
        ck(bot2 != bot1, "... and it drifts");
        ck(draw(1, 128, 5000) < bot1, "half a lean: less smoke");
        {                                               /* the picture, leaned into */
            static uint16_t img[120][120];
            FILE *f = fopen(out, "wb");
            for (uint32_t band = 0; band < 2u; band++) {
                draw(band, 255, 5000);
                for (uint32_t y = 0; y < 60u; y++)
                    for (uint32_t x = 0; x < 120u; x++)
                        img[band * 60u + y][x] = swap16(cv_px[y * 480u + x * 2u]);
            }
            if (f) {
                fprintf(f, "P6\n120 120\n255\n");
                for (uint32_t y = 0; y < 120u; y++)
                    for (uint32_t x = 0; x < 120u; x++) {
                        uint16_t v = img[y][x];
                        fputc((v >> 11) * 255 / 31, f), fputc(((v >> 5) & 63) * 255 / 63, f), fputc((v & 31) * 255 / 31, f);
                    }
                fclose(f);
            }
        }
    }
    printf(fails ? "lean: %d FAILED\n" : "lean: all passed\n", fails);
    return fails != 0;
}
