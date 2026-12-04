/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* COLD CASE's scene engine on the host (Phase 2a): the ALLEY scene drawn, checked and written as a picture.
 *   scene_test [OUT.ppm]     (default build/host/scene-alley.ppm: 120 x 120, the three inks)
 * The scene is drawn straight into the canvas, one band of 60 picture rows at a time (as ui_vis.c does); the test
 * draws both bands and reads the picture back from them.
 * Phase 5: the six scenes (scene-office.ppm, -car, -club, -interrogation, -cemetery) and CASE, the scenes in turn on the bar.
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
static uint16_t INKS[3];
static uint32_t ms = 1, bolts;                          /* the clock; the city's lightning flashes so far */                                 /* the clock the scene is fed (a drawn frame ~66 ms) */
static int fails;
static uint32_t fx_umbrella(void) { return (uint32_t)(-12 + (int32_t)((sc.beat_q8 * 5 / 4 / 256) % 146) + 5); }
static uint32_t blocks_bad;
/* both bands into the canvas, back into pic[][] (3 = not an ink) */
static void render(int step)
{
    uint32_t band, x, y, k;
    INKS[0] = swap16(RGB(11, 11, 12));
    INKS[1] = swap16(RGB(236, 230, 214));
    INKS[2] = swap16(RGB(211, 18, 28));
    for (band = 0; band < 2u; band++) {
        sc_frame(band, step && !band);
        for (y = 0; y < 60u; y++)
            for (x = 0; x < SC_W; x++) {
                uint16_t v = cv_px[y * 480u + x * 2u];
                uint8_t c = 3;
                for (k = 0; k < 3u; k++)                /* (the real colours: during a flash sc_pal is swapped) */
                    if (v == INKS[k])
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

/* ---- Phase 5a: the OFFICE, and CASE (the scenes in turn, on the bar) ---- */
static uint32_t count(uint32_t x0, uint32_t y0, uint32_t x1, uint32_t y1, uint32_t c)
{
    uint32_t x, y, n = 0;
    for (y = y0; y < y1; y++)
        for (x = x0; x < x1; x++)
            n += pic[y][x] == c;
    return n;
}
static void write_ppm(const char *path)
{
    static const uint8_t PAL[4][3] = {{11, 11, 12}, {236, 230, 214}, {211, 18, 28}, {11, 11, 12}};
    uint32_t x, y;
    FILE *f = fopen(path, "wb");
    if (!f)
        return;
    fprintf(f, "P6\n%d %d\n255\n", SC_W, SC_H);
    for (y = 0; y < SC_H; y++)
        for (x = 0; x < SC_W; x++)
            fwrite(PAL[pic[y][x]], 1, 3, f);
    fclose(f);
}
/* the picture next to the alley's: scene-NAME.ppm */
static void write_next(const char *alley_out, const char *name)
{
    char path[300];
    const char *p = strstr(alley_out, "alley");
    if (p)
        snprintf(path, sizeof path, "%.*s%s%s", (int)(p - alley_out), alley_out, name, p + 5);
    else
        snprintf(path, sizeof path, "%s.%s.ppm", alley_out, name);
    write_ppm(path);
}
static void office_and_case(const char *alley_out)
{
    uint32_t a, b, i, rx0 = 999, rx1 = 0, ry0 = 999, ry1 = 0, x, y;
    static uint8_t keep[SC_H][SC_W];
    char path[300];
    sc_set(1u + SC_OFFICE, 0);
    ms += 5000;
    sc_feed(0, 0, 0, 1, 10, bolts, ms);
    for (i = 0; i < 30u; i++) {                         /* (the blinds and the lamp settle) */
        sc_feed((int32_t)(i * 40u), 0, 0, 1, 10, bolts, ms += 66);
        render(1);
    }
    check(count(0, 0, SC_W, SC_H, 3) == 0 && blocks_bad == 0, "office: only the three inks, 2 x 2 blocks");
    check(pic[2][2] == SC_INK && pic[4][4] == SC_PAPER && sc_scene == SC_OFFICE, "office: its scene caption");
    for (y = 0; y < SC_H; y++)
        for (x = 0; x < SC_W; x++)
            if (pic[y][x] == SC_BLOOD) {
                if (x < rx0) rx0 = x;
                if (x > rx1) rx1 = x;
                if (y < ry0) ry0 = y;
                if (y > ry1) ry1 = y;
            }
    check(rx0 >= 63u && rx1 <= 66u && ry0 >= 58u && ry1 <= 61u && count(0, 0, SC_W, SC_H, SC_BLOOD) >= 2u,
          "office: the red is the cigarette's ember, nowhere else");
    check(count(0, 0, SC_W, SC_H, SC_INK) > 14400u / 2u, "office: mostly ink (a noir picture)");
    write_next(alley_out, "office");
    sc_feed(0, 0, 0, 0, 10, bolts, ms += 66);
    render(1);
    check(count(0, 0, SC_W, SC_H, SC_BLOOD) == 0, "office: no ember red while the red-ink track is silent");
    /* nothing drifts at random: the same beat, the same smoke and wall (the rain only falls in the window) */
    sc_feed(4000, 0, 0, 0, 10, bolts, ms += 66);
    render(1);
    memcpy(keep, pic, sizeof pic);
    sc_feed(4000, 0, 0, 0, 10, bolts, ms += 66);
    render(1);
    for (a = 0, y = 12; y < 86; y++)
        for (x = 50; x < SC_W; x++)
            a += keep[y][x] != pic[y][x];
    sc_feed(4000 + 300, 0, 0, 0, 10, bolts, ms += 66);
    render(1);
    for (b = 0, y = 14; y < 58; y++)
        for (x = 50; x < 72; x++)
            b += keep[y][x] != pic[y][x];
    check(a == 0 && b > 10u, "office: the smoke curls with the beat, and only with it");
    /* a piano chord: the blinds open, the headlights cross the wall; the bass: the lamp */
    a = count(52, 4, SC_W, 86, SC_PAPER);
    sc_set(1u + SC_OFFICE, 2);
    sc_feed(4300, 0, 0, 0, 10, bolts, ms += 66);
    render(1);
    sc_set(1u + SC_OFFICE, 0);
    b = count(52, 4, SC_W, 86, SC_PAPER);
    check(of_open == 16 && of_sweep > 0 && b > a + a / 2, "office: a piano chord opens the blinds, the wall lights up");
    {
        uint32_t k, at[2], lit[2];
        for (k = 0; k < 2u; k++) {
            uint32_t j, sx = 0, n = 0;
            int32_t sw;
            for (j = 0; j < 6u; j++) {
                sc_feed(4300, 0, 0, 0, 10, bolts, ms += 66);
                render(1);
            }
            sw = of_sweep;                              /* the wall without the headlights, then with them */
            of_sweep = 0;
            render(0);
            memcpy(keep, pic, sizeof pic);
            of_sweep = sw;
            render(0);
            for (y = 0; y < SC_H; y++)
                for (x = 50; x < SC_W; x++)
                    if (keep[y][x] != pic[y][x])
                        sx += x, n++;
            at[k] = n ? sx / n : 0;
            lit[k] = n;
        }
        snprintf(path, sizeof path, "office: the headlights sweep across the wall, left to right (x %u -> %u)", at[0], at[1]);
        check(lit[0] > 20u && lit[1] > 20u && at[1] > at[0] + 10u, path);
    }
    for (i = 0; i < 40u; i++) {
        sc_feed(4300, 0, 0, 0, 10, bolts, ms += 66);
        render(1);
    }
    a = count(26, 70, 46, 87, SC_PAPER);
    sc_set(1u + SC_OFFICE, 1);
    sc_feed(4300, 0, 0, 0, 10, bolts, ms += 66);
    render(1);
    sc_set(1u + SC_OFFICE, 0);
    b = count(26, 70, 46, 87, SC_PAPER);
    check(of_lamp == 16 && of_sweep == 0 && b > a + 8u, "office: a bass note lights the desk lamp up");
    /* CASE: the scenes in order, SC_BARS bars each, changing on the bar */
    {
        const int32_t bar = 1024;
        int ok;
        sc_set(0, 0);
        sc_feed(0, 0, 0, 0, 10, bolts, ms += 66);
        ok = sc_scene == SC_OFFICE;
        sc_feed(bar * (int32_t)SC_BARS - 1, 0, 0, 0, 10, bolts, ms += 66);
        ok &= sc_scene == SC_OFFICE;
        for (i = 0; i < 200u; i++)                      /* (the caption's seconds run out) */
            sc_feed(bar * (int32_t)SC_BARS - 1, 0, 0, 0, 10, bolts, ms += 66);
        render(0);
        a = pic[112][116] == SC_PAPER && pic[110][117] == SC_INK;
        sc_feed(bar * (int32_t)SC_BARS, 0, 0, 0, 10, bolts, ms += 66);
        ok &= sc_scene == SC_ALLEY;
        render(0);
        b = pic[110][117] == SC_INK && pic[112][116] == SC_PAPER;
        for (i = 0; i < SC_N; i++) {
            sc_feed(bar * (int32_t)(SC_BARS * i + 3u), 0, 0, 0, 10, bolts, ms += 66);
            ok &= sc_scene == i;
        }
        sc_feed(bar * (int32_t)(SC_BARS * SC_N), 0, 0, 0, 10, bolts, ms += 66);
        ok &= sc_scene == SC_OFFICE;
        check(ok, "case: the six scenes in order, eight bars each, then the first again");
        check(!a && b, "case: a new scene opens with its narration caption");
        sc_set(1u + SC_CEMETERY, 0);
        sc_feed(0, 0, 0, 0, 10, bolts, ms += 66);
        check(sc_scene == SC_CEMETERY, "case: a scene picked stays, whatever the bar");
        /* the city sounds the scenes ask for: a toll on each of the cemetery's bars, a siren as the car opens */
        {
            uint32_t tolls = 0, sir = 0, other = 0;
            sc_ev = 0;
            for (i = 0; i < 64u; i++) {                 /* four bars in the cemetery */
                sc_feed((int32_t)(i * 64u), 0, 0, 0, 10, bolts, ms += 66);
                tolls += (sc_ev & SC_EV_BELL) != 0u;
                sc_ev = 0;
            }
            sc_set(1u + SC_ALLEY, 0);
            for (i = 64; i < 128u; i++) {                /* four in the alley */
                sc_feed((int32_t)(i * 64u), 0, 0, 0, 10, bolts, ms += 66);
                other += sc_ev != 0u;
                sc_ev = 0;
            }
            sc_set(1u + SC_CAR, 0);
            for (i = 128; i < 192u; i++) {
                sc_feed((int32_t)(i * 64u), 0, 0, 0, 10, bolts, ms += 66);
                sir += (sc_ev & SC_EV_SIREN) != 0u;
                sc_ev = 0;
            }
            check(tolls == 3u && other == 0u && sir == 1u, "case: the cemetery tolls on each bar, the car calls one siren as it opens, the alley none");
        }
    }
}

/* ---- Phase 5b: the CAR and the CLUB ---- */
static void red_box(uint32_t *x0, uint32_t *y0, uint32_t *x1, uint32_t *y1)
{
    uint32_t x, y;
    *x0 = *y0 = 999;
    *x1 = *y1 = 0;
    for (y = 0; y < SC_H; y++)
        for (x = 0; x < SC_W; x++)
            if (pic[y][x] == SC_BLOOD) {
                if (x < *x0) *x0 = x;
                if (x > *x1) *x1 = x;
                if (y < *y0) *y0 = y;
                if (y > *y1) *y1 = y;
            }
}
static void car_and_club(const char *alley_out)
{
    uint32_t i, x0, y0, x1, y1, a, b, x, y;
    static uint8_t keep[SC_H][SC_W];
    /* the CAR */
    sc_set(1u + SC_CAR, 0);
    for (i = 0; i < 20u; i++) {
        sc_feed(0, 0, 0, 1, 10, bolts, ms += 66);
        render(1);
    }
    red_box(&x0, &y0, &x1, &y1);
    check(count(0, 0, SC_W, SC_H, 3) == 0 && blocks_bad == 0 && sc_scene == SC_CAR, "car: only the three inks, 2 x 2 blocks");
    check(x0 >= 44u && x1 <= 76u && y0 >= 9u && y1 <= 19u && count(0, 0, SC_W, SC_H, SC_BLOOD) > 20u,
          "car: the red is the siren in the rear-view mirror, nowhere else");
    write_next(alley_out, "car");
    sc_feed(128, 0, 0, 1, 10, bolts, ms += 66);
    render(0);
    red_box(&a, &y0, &b, &y1);
    check(a != x0, "car: the siren turns from side to side on the half beat");
    sc_feed(0, 0, 0, 0, 10, bolts, ms += 66);
    render(0);
    check(count(0, 0, SC_W, SC_H, SC_BLOOD) == 0, "car: no siren while the red-ink track is silent");
    check(ca_angle(0) == 1012 && ca_angle(256) == 560 && ca_angle(512) == 1012 && ca_angle(128) == 786,
          "car: the wipers go across and back every two beats");
    {   /* drops gather while the wipers rest, a sweep clears those it crosses */
        static int8_t px[CA_DROPS], py[CA_DROPS];
        uint32_t in = 0, gone = 0;
        for (i = 0; i < 60u; i++) {
            sc_feed(0, 0, 0, 0, 16, bolts, ms += 66);
            render(1);
        }
        for (i = 0; i < CA_DROPS; i++) {
            px[i] = ca_drop[i].x;
            py[i] = ca_drop[i].y;
        }
        for (i = 0; i <= 16u; i++) {                   /* (a full sweep, a frame every eighth of a beat) */
            sc_feed((int32_t)(i * 32u), 0, 0, 0, 0, bolts, ms += 66);
            render(1);
        }
        for (i = 0; i < CA_DROPS; i++) {
            int32_t k, reach = 0;
            if (!py[i])
                continue;
            for (k = 0; k < 2; k++) {
                int32_t dx = px[i] - CA_PIV[k], dy = py[i] - CA_GB;
                reach |= dx * dx + dy * dy < 52 * 52 && dy < -4;
            }
            if (!reach)
                continue;
            in++;
            gone += ca_drop[i].y != py[i] || ca_drop[i].x != px[i];
        }
        char nm[120];
        snprintf(nm, sizeof nm, "car: the drops gather on the glass (%u in the wipers' reach), a sweep clears them (%u)", in, gone);
        check(in >= 10u && gone * 10u >= in * 9u, nm);
    }
    /* the CLUB */
    sc_set(1u + SC_CLUB, 0);
    sc_pitches(36, 60, 64);
    for (i = 0; i < 20u; i++) {
        sc_feed(0, 0, 0, 1, 10, bolts, ms += 66);
        render(1);
    }
    red_box(&x0, &y0, &x1, &y1);
    check(count(0, 0, SC_W, SC_H, 3) == 0 && blocks_bad == 0 && sc_scene == SC_CLUB, "club: only the three inks, 2 x 2 blocks");
    check(x0 >= 90u && x1 <= 117u && y0 >= 5u && y1 <= 19u && count(0, 0, SC_W, SC_H, SC_BLOOD) > 30u,
          "club: the red is the BAR sign, nowhere else");
    write_next(alley_out, "club");
    sc_feed(0, 0, 0, 0, 10, bolts, ms += 66);
    render(1);
    check(count(0, 0, SC_W, SC_H, SC_BLOOD) == 0, "club: the sign unlit while the red-ink track is silent");
    memcpy(keep, pic, sizeof pic);
    sc_set(1u + SC_CLUB, 2);                            /* a piano note: C4 */
    sc_pitches(36, 60, 64);
    sc_feed(0, 0, 0, 0, 10, bolts, ms += 66);
    render(1);
    sc_set(1u + SC_CLUB, 0);
    for (a = 0, y = 74; y < 81; y++)
        for (x = 80; x < 118; x++)
            a += keep[y][x] != pic[y][x];
    check(cl_key[12] == 4 && a > 0 && a < 12, "club: a piano note pushes its key down, that key only");
    for (i = 0; i < 8u; i++) {
        sc_feed(0, 0, 0, 0, 10, bolts, ms += 66);
        render(1);
    }
    memcpy(keep, pic, sizeof pic);
    sc_set(1u + SC_CLUB, 1);                            /* a bass note: the string shakes */
    sc_feed(0, 0, 0, 0, 10, bolts, ms += 66);
    render(1);
    sc_set(1u + SC_CLUB, 0);
    for (a = 0, y = 30; y < 94; y++)
        for (x = 12; x < 19; x++)
            a += keep[y][x] != pic[y][x];
    check(cl_str > 0 && a > 20u, "club: a bass note shakes the string");
    sc_feed(0, 0, 1, 0, 10, bolts, ms += 66);           /* a hit: the ride wobbles */
    render(1);
    check(cl_ride > 0, "club: a drum hit sets the ride wobbling");
    for (i = 0; i < 10u; i++) {
        sc_feed(0, 0, 0, 0, 10, bolts, ms += 66);
        render(1);
    }
    a = (uint32_t)cl_tilt;
    sc_pitches(36, 60, 79);                             /* the horn up high */
    for (i = 0; i < 10u; i++) {
        sc_feed(0, 0, 0, 0, 10, bolts, ms += 66);
        render(1);
    }
    memcpy(keep, pic, sizeof pic);
    b = (uint32_t)cl_tilt;
    sc_pitches(36, 60, 50);                             /* .. and low */
    for (i = 0; i < 10u; i++) {
        sc_feed(0, 0, 0, 0, 10, bolts, ms += 66);
        render(1);
    }
    for (x0 = 0, y = 50; y < 85; y++)
        for (x = 44; x < 80; x++)
            x0 += keep[y][x] != pic[y][x];
    check((int32_t)a > -10 && (int32_t)a < 10 && (int32_t)b > 40 && cl_tilt < -40 && x0 > 10u, "club: the sax tilts with the horn's pitch");
}

/* ---- Phase 5c: the INTERROGATION and the CEMETERY ---- */
static void interrogation_and_cemetery(const char *alley_out)
{
    uint32_t i, x0, y0, x1, y1, a, b, x, y;
    static uint8_t keep[SC_H][SC_W];
    /* the INTERROGATION */
    sc_set(1u + SC_INTERROGATION, 0);
    for (i = 0; i < 12u; i++) {
        sc_feed(64, 0, 0, 1, 10, bolts, ms += 66);
        render(1);
    }
    red_box(&x0, &y0, &x1, &y1);
    check(count(0, 0, SC_W, SC_H, 3) == 0 && blocks_bad == 0 && sc_scene == SC_INTERROGATION,
          "interrogation: only the three inks, 2 x 2 blocks");
    check(x0 >= 50u && x1 <= 67u && y0 >= 52u && y1 <= 65u && count(0, 0, SC_W, SC_H, SC_BLOOD) > 40u,
          "interrogation: the red is the case file, nowhere else");
    write_next(alley_out, "interrogation");
    sc_feed(64, 0, 0, 0, 10, bolts, ms += 66);
    render(1);
    check(count(0, 0, SC_W, SC_H, SC_BLOOD) == 0, "interrogation: no red while the red-ink track is silent");
    {   /* the lamp swings across and back every two beats; the light decides what shows */
        uint32_t lft[2], rgt[2], k;
        static const int32_t AT[2] = {128, 384};
        for (k = 0; k < 2u; k++) {
            sc_feed(AT[k], 0, 0, 0, 10, bolts, ms += 66);
            render(1);
            lft[k] = count(0, 20, 40, 112, SC_PAPER);
            rgt[k] = count(80, 20, 120, 112, SC_PAPER);
        }
        check(lft[1] > lft[0] * 2u && rgt[0] > rgt[1] * 2u, "interrogation: the lamp swings, the light goes from side to side");
        sc_feed(0, 0, 0, 0, 10, bolts, ms += 66);
        render(1);
        memcpy(keep, pic, sizeof pic);
        sc_feed(512, 0, 0, 0, 10, bolts, ms += 66);
        render(1);
        check(!memcmp(keep, pic, sizeof pic), "interrogation: two beats later, the same picture (nothing at random)");
        sc_feed(128, 0, 0, 0, 10, bolts, ms += 66);        /* (the lamp over on the right: the far left, 64 px off) */
        render(1);
        check(count(0, 12, 16, 106, SC_PAPER) == 0 && count(16, 12, 60, 106, SC_PAPER) > 100u,
              "interrogation: away from the light, the room is black");
    }
    /* the CEMETERY */
    sc_set(1u + SC_CEMETERY, 0);
    for (i = 0; i < 12u; i++) {
        sc_feed(100, 0, 0, 1, 10, bolts, ms += 66);
        render(1);
    }
    red_box(&x0, &y0, &x1, &y1);
    check(count(0, 0, SC_W, SC_H, 3) == 0 && blocks_bad == 0 && sc_scene == SC_CEMETERY, "cemetery: only the three inks, 2 x 2 blocks");
    check(x0 >= 46u && x1 <= 50u && y0 >= 102u && y1 <= 105u && count(0, 0, SC_W, SC_H, SC_BLOOD) >= 8u,
          "cemetery: the red is the rose on the grave, nowhere else");
    write_next(alley_out, "cemetery");
    sc_feed(100, 0, 0, 0, 10, bolts, ms += 66);
    render(1);
    check(count(0, 0, SC_W, SC_H, SC_BLOOD) == 0, "cemetery: no red while the red-ink track is silent");
    for (i = 0; i < 20u; i++)                           /* (the bell at rest) */
        sc_feed(1000, 0, 0, 0, 10, bolts, ms += 66), render(1);
    a = (uint32_t)ce_bell;
    sc_feed(1030, 0, 0, 0, 10, bolts, ms += 66);        /* the bar line */
    render(1);
    check(a == 0 && ce_bell > 0, "cemetery: the chapel's bell swings on the bar");
    for (i = 0; i < 20u; i++)
        sc_feed(1100, 0, 0, 0, 10, bolts, ms += 66), render(1);
    sc_set(1u + SC_CEMETERY, 2);                        /* a chord: the head bows */
    sc_feed(1100, 0, 0, 0, 10, bolts, ms += 66);
    render(1);
    sc_set(1u + SC_CEMETERY, 0);
    a = (uint32_t)ce_bow;
    render(0);                                          /* (the same frame, bowed and not: the rain held still) */
    memcpy(keep, pic, sizeof pic);
    ce_bow = 0;
    render(0);
    ce_bow = (int32_t)a;
    for (b = 0, y = 70; y < 84; y++)
        for (x = 56; x < 68; x++)
            b += keep[y][x] != pic[y][x];
    check(ce_bow > 0 && b > 6u, "cemetery: the mourner's head bows on a chord");
}

int main(int argc, char **argv)
{
    const char *out = argc > 1 ? argv[1] : "build/host/scene-alley.ppm";
    uint32_t n[4] = {0, 0, 0, 0}, x, y, redx0 = 999, redx1 = 0, redy0 = 999, redy1 = 0, moved = 0;
    static uint8_t before[SC_H][SC_W];
    FILE *f;
    sc_set(1u + SC_ALLEY, 0);                                               /* (the alley, kept) */
    sc_feed(13926, 0, 0, 1, 10, bolts, ms += 66);                           /* the walker at the lamp's edge, the red-ink track sounding */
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
        sc_feed(13926, 0, 0, 0, 10, bolts, ms += 66);
        render(0);
        for (y = 0; y < SC_H; y++)
            for (x = 0; x < SC_W; x++)
                reds += pic[y][x] == SC_BLOOD;
        check(reds == 0, "no red while the red-ink track is silent");
        sc_feed(13926, 255, 1, 0, 10, bolts, ms += 66);
        render(1);
        for (x = 0; x < AL_RIPS; x++)
            rip += al_rip[x].r != 0;
        check(rip == 1, "a kick drops one ripple in a puddle");
        sc_feed(13926, 235, 0, 0, 10, bolts, ms += 66);
        render(1);
        rip = 0;
        for (x = 0; x < AL_RIPS; x++)
            rip += al_rip[x].r != 0;
        check(rip == 1, "a fading kick drops no second ripple");
        sc_feed(13926 + 128, 0, 0, 1, 10, bolts, ms += 66);
        render(0);
        memcpy(before, pic, sizeof pic);
        sc_feed(13926 + 256, 0, 0, 1, 10, bolts, ms += 66);
        render(0);
        moved = 0;
        for (y = 60; y < 100; y++)
            for (x = 40; x < 75; x++)
                moved += before[y][x] != pic[y][x];
        check(moved > 10u, "the walker's legs change with the beat");
    }
    /* the caption: shown when the scene opens, gone after its seconds; back when the scene opens again */
    {
        int on_open, later, again;
        ms += 5000;                                     /* (not drawn for five seconds: the scene opens again) */
        sc_feed(13926, 0, 0, 0, 10, bolts, ms);
        render(0);
        on_open = pic[110][117] == SC_INK && pic[112][116] == SC_PAPER;
        for (x = 0; x < (SC_CAP_MS + 500u) / 66u; x++)     /* drawn all along: the caption's seconds run out */
            sc_feed(13926, 0, 0, 0, 10, bolts, ms += 66);
        render(0);
        later = pic[112][116] != SC_PAPER || pic[110][117] != SC_INK;
        ms += 2000;
        sc_feed(13926, 0, 0, 0, 10, bolts, ms);
        render(0);
        again = pic[110][117] == SC_INK && pic[112][116] == SC_PAPER;
        check(on_open && later && again, "the narration caption: on when the scene opens, off after 7 s, on again");
    }
    /* the rain: more drops at a higher level; lightning flips the inks only in a storm */
    {
        uint32_t lit_lo = 0, lit_hi = 0, flips = 0, f;
        sc_feed(13926, 0, 0, 0, 0, bolts, ms += 66);
        render(1);
        for (y = 12; y < 100; y++) for (x = 0; x < 30; x++) lit_lo += pic[y][x] == SC_PAPER;
        sc_feed(13926, 0, 0, 0, 16, bolts, ms += 66);
        render(1);
        for (y = 12; y < 100; y++) for (x = 0; x < 30; x++) lit_hi += pic[y][x] == SC_PAPER;
        check(lit_hi > lit_lo + 20u, "more rain on screen at a higher RAIN level");
        for (f = 0; f < 600u; f++) {                   /* forty seconds of storm: the city strikes twice */
            if (f == 100u || f == 400u)
                bolts++;
            sc_feed(13926, 0, 0, 0, 16, bolts, ms += 66);
            flips += (sc.flash & 1u) != 0u;
        }
        check(flips == 4u, "a flash for each of the city's lightning bolts (flash, dark, flash), not a strobe");
        flips = 0;
        for (f = 0; f < 600u; f++) {
            sc_feed(13926, 0, 0, 0, 16, bolts, ms += 66);
            flips += sc.flash != 0u;
        }
        check(flips == 0u, "no flash without a bolt, however hard it rains");
        sc_feed(13926, 0, 0, 1, 0, bolts, ms += 66);
        render(0);
        x = fx_umbrella() - 5u;                         /* the walker's coat: solid ink */
        y = pic[75][x] == SC_INK;
        sc.flash = 1;
        render(0);
        check(y && pic[75][x] == SC_PAPER && pic[39][fx_umbrella()] == SC_BLOOD, "a flash: the ink turns paper, the red stays red");
        sc.flash = 0;
    }
    /* the picture */
    sc_feed(13926, 0, 0, 1, 10, bolts, ms += 66);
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
    office_and_case(out);
    car_and_club(out);
    interrogation_and_cemetery(out);
    printf("scene: inks %u / %u / %u (ink / paper / blood) -> %s\n", n[0], n[1], n[2], out);
    if (fails)
        printf("SCENE TEST FAILED\n");
    return fails != 0;
}
