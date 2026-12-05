/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* COLD CASE's scene engine (Phase 2a): the screen as a 120 x 120 picture in three inks (0 INK, 1 PAPER, 2 BLOOD),
 * drawn straight into the canvas (gfx.c cv_px) doubled, one band of 60 picture rows (120 screen rows) at a time. Half-tones are a 4 x 4 Bayer dither (a level
 * 0..16: 16 is solid), bodies are a mask filled with ink and given one pixel of light on the side the light comes
 * from (sc_sil), letters are the 3 x 5 font of the website and the boot screen. Integer only (no FPU on the FM-1):
 * angles are 1024 a turn (sc_sin / sc_cos, Q15), distances come from sc_isqrt.
 * No picture buffer: each band draws the whole scene, clipped to its rows (the canvas is 240 x 124). The mask shares
 * the spectrogram's buffer (ui_vis.c vis_sg), unused while a scene is on screen: no pool used. Main loop only. */

#define SC_W 120
#define SC_H 120
enum { SC_INK = 0, SC_PAPER = 1, SC_BLOOD = 2 };

/* the spectrogram's history (ui_vis.c, 72 x 48) and the scenes' mask (1 bit a pixel) are never needed together */
#define SC_SHARED (72u * 48u)
static union {
    uint8_t sg[SC_SHARED];
    uint8_t mask[SC_W * SC_H / 8];
} sc_shared __attribute__((section(".pool")));
#define sc_m (sc_shared.mask)
static uint32_t sc_band;                                /* 0: picture rows 0..59, 1: rows 60..119 */
static uint16_t sc_pal[4];                              /* the inks, as the canvas stores them */
static const uint8_t SC_BAY[16] = {0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5};
static uint32_t sc_rnd = 1955u;
static int32_t sc_sin(uint32_t a) { return SINE[a & 1023u]; }          /* a: 1024 a turn; Q15 */
static int32_t sc_cos(uint32_t a) { return SINE[(a + 256u) & 1023u]; }

static uint32_t sc_rand(void)                           /* xorshift: the rain, the flicker */
{
    sc_rnd ^= sc_rnd << 13;
    sc_rnd ^= sc_rnd >> 17;
    sc_rnd ^= sc_rnd << 5;
    return sc_rnd;
}
static uint32_t sc_isqrt(uint32_t v)
{
    uint32_t r = 0, b = 1u << 30;
    while (b > v)
        b >>= 2;
    while (b) {
        if (v >= r + b) {
            v -= r + b;
            r = (r >> 1) + b;
        } else {
            r >>= 1;
        }
        b >>= 2;
    }
    return r;
}

static void sc_cls(uint32_t c)
{
    uint32_t i;
    for (i = 0; i < 240u * 120u; i++)
        cv_px[i] = sc_pal[c & 3u];
}
/* a picture pixel: a 2 x 2 block of the canvas, if its row is in this band */
static inline void sc_px(int32_t x, int32_t y, uint32_t c)
{
    uint16_t *p, v;
    y -= (int32_t)(sc_band * 60u);
    if ((uint32_t)x >= SC_W || (uint32_t)y >= 60u)
        return;
    p = cv_px + (uint32_t)y * 480u + (uint32_t)x * 2u;
    v = sc_pal[c & 3u];
    p[0] = p[1] = p[240] = p[241] = v;
}
/* a dithered pixel: level 0..16 of the colour over what is there */
static inline void sc_dp(int32_t x, int32_t y, int32_t lvl, uint32_t c)
{
    if (lvl > 0 && (int32_t)SC_BAY[((y & 3) << 2) | (x & 3)] < lvl)
        sc_px(x, y, c);
}
static void sc_rect(int32_t x, int32_t y, int32_t w, int32_t h, uint32_t c)
{
    int32_t i, j;
    for (j = y; j < y + h; j++)
        for (i = x; i < x + w; i++)
            sc_px(i, j, c);
}
static void sc_box(int32_t x, int32_t y, int32_t w, int32_t h, uint32_t c)
{
    int32_t i;
    for (i = x; i < x + w; i++) {
        sc_px(i, y, c);
        sc_px(i, y + h - 1, c);
    }
    for (i = y; i < y + h; i++) {
        sc_px(x, i, c);
        sc_px(x + w - 1, i, c);
    }
}
static void sc_line(int32_t x0, int32_t y0, int32_t x1, int32_t y1, int32_t lvl, uint32_t c)
{
    int32_t dx = x1 > x0 ? x1 - x0 : x0 - x1, sx = x0 < x1 ? 1 : -1;
    int32_t dy = -(y1 > y0 ? y1 - y0 : y0 - y1), sy = y0 < y1 ? 1 : -1, e = dx + dy, e2;
    for (;;) {
        if (lvl >= 16)
            sc_px(x0, y0, c);
        else
            sc_dp(x0, y0, lvl, c);
        if (x0 == x1 && y0 == y1)
            break;
        e2 = 2 * e;
        if (e2 >= dy) {
            e += dy;
            x0 += sx;
        }
        if (e2 <= dx) {
            e += dx;
            y0 += sy;
        }
    }
}
/* an arc of an ellipse, angles a0..a1 in 1024ths of a turn (0 = right, 256 = down) */
static void sc_arc(int32_t cx, int32_t cy, int32_t rx, int32_t ry, int32_t a0, int32_t a1, int32_t lvl, uint32_t c)
{
    int32_t a, step = 1024 / (8 * (rx + ry) + 8) + 1, lx = 0, ly = 0, first = 1;
    for (a = a0; a <= a1 + step - 1; a += step) {
        int32_t aa = a > a1 ? a1 : a;
        int32_t x = cx + ((sc_cos((uint32_t)aa) * rx + 16384) >> 15);
        int32_t y = cy + ((sc_sin((uint32_t)aa) * ry + 16384) >> 15);
        if (!first)
            sc_line(lx, ly, x, y, lvl, c);
        lx = x;
        ly = y;
        first = 0;
    }
}

/* ---- the mask: shapes for a body, then sc_sil fills them with ink and lights one edge ---- */
static void sc_mclr(void)
{
    uint32_t i;
    for (i = 0; i < sizeof sc_m; i++)
        sc_m[i] = 0;
}
static inline void sc_mset(int32_t x, int32_t y)
{
    uint32_t i;
    if ((uint32_t)x >= SC_W || (uint32_t)y >= SC_H)
        return;
    i = (uint32_t)y * SC_W + (uint32_t)x;
    sc_m[i >> 3] |= (uint8_t)(1u << (i & 7u));
}
static inline int sc_mget(int32_t x, int32_t y)
{
    uint32_t i;
    if ((uint32_t)x >= SC_W || (uint32_t)y >= SC_H)
        return 0;
    i = (uint32_t)y * SC_W + (uint32_t)x;
    return (sc_m[i >> 3] >> (i & 7u)) & 1u;
}
static void sc_mrect(int32_t x, int32_t y, int32_t w, int32_t h)
{
    int32_t i, j;
    for (j = y; j < y + h; j++)
        for (i = x; i < x + w; i++)
            sc_mset(i, j);
}
static void sc_mdisc(int32_t cx, int32_t cy, int32_t r)
{
    int32_t x, y;
    for (y = -r; y <= r; y++)
        for (x = -r; x <= r; x++)
            if (x * x + y * y <= r * r + r / 2)
                sc_mset(cx + x, cy + y);
}
/* a polygon, even-odd, points as x0, y0, x1, y1 .. */
static void sc_mpoly(const int32_t *p, uint32_t n)
{
    int32_t y0 = 9999, y1 = -9999, x0 = 9999, x1 = -9999, x, y;
    uint32_t i, j;
    for (i = 0; i < n; i++) {
        if (p[2 * i] < x0) x0 = p[2 * i];
        if (p[2 * i] > x1) x1 = p[2 * i];
        if (p[2 * i + 1] < y0) y0 = p[2 * i + 1];
        if (p[2 * i + 1] > y1) y1 = p[2 * i + 1];
    }
    for (y = y0; y <= y1; y++)
        for (x = x0; x <= x1; x++) {
            int in = 0;
            int32_t tx = 2 * x + 1, ty = 2 * y + 1;              /* the pixel's centre, in half pixels */
            for (i = 0, j = n - 1u; i < n; j = i++) {
                int32_t xi = 2 * p[2 * i], yi = 2 * p[2 * i + 1], xj = 2 * p[2 * j], yj = 2 * p[2 * j + 1];
                if ((yi > ty) != (yj > ty) && tx < xi + (xj - xi) * (ty - yi) / (yj - yi))
                    in = !in;
            }
            if (in)
                sc_mset(x, y);
        }
}
/* fill the mask with ink; a masked pixel whose neighbour toward the light (dirs: pairs of dx, dy) is outside gets
 * the light, at level lvl (16 = a solid line) */
static void sc_sil(const int8_t *dirs, uint32_t nd, int32_t lvl)
{
    int32_t x, y;
    uint32_t k;
    for (y = 0; y < SC_H; y++)
        for (x = 0; x < SC_W; x++) {
            if (!sc_mget(x, y))
                continue;
            sc_px(x, y, SC_INK);
            for (k = 0; k < nd; k++)
                if (!sc_mget(x + dirs[2 * k], y + dirs[2 * k + 1])) {
                    if (lvl >= 16)
                        sc_px(x, y, SC_PAPER);
                    else
                        sc_dp(x, y, lvl, SC_PAPER);
                    break;
                }
        }
}

/* ---- the 3 x 5 letters (rows of 3 bits, top first), the comic caption ---- */
static const uint16_t SC_FONT[64] = {          /* ' ' .. '_' : 15 bits, bit 14 = top left */
    0x0000, 0x2482, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x2400, 0x0000, 0x0000, 0x0000, 0x0000, 0x0014, 0x01C0,
    0x0002, 0x12A4, 0x7B6F, 0x2C97, 0x62A7, 0x628E, 0x5BC9, 0x798E, 0x39EF, 0x7292, 0x7BEF, 0x7BCE, 0x0410, 0x0000,
    0x0000, 0x0000, 0x0000, 0x0000, 0x0000, 0x2BED, 0x6BAE, 0x3923, 0x6B6E, 0x79A7, 0x79A4, 0x396B, 0x5BED, 0x7497,
    0x126A, 0x5BAD, 0x4927, 0x5FED, 0x6B6D, 0x2B6A, 0x6BA4, 0x2B73, 0x6BAD, 0x388E, 0x7492, 0x5B6F, 0x5B6A, 0x5BFD,
    0x5AAD, 0x5A92, 0x72A7, 0x0000, 0x0000, 0x0000, 0x0000, 0x0000,
};
static int32_t sc_text(const char *s, int32_t x, int32_t y, uint32_t c)
{
    for (; *s; s++) {
        uint32_t ch = (uint8_t)*s, g, i;
        if (ch >= 'a' && ch <= 'z')
            ch -= 32u;
        if (ch == 0xB7u)                        /* the middle dot of "SCENE 2 · ALLEY" (Latin-1) */
            g = 0x0080;
        else
            g = ch >= 32u && ch < 96u ? SC_FONT[ch - 32u] : 0u;
        for (i = 0; i < 15u; i++)
            if (g & (1u << (14u - i)))
                sc_px(x + (int32_t)(i % 3u), y + (int32_t)(i / 3u), c);
        x += 4;
    }
    return x;
}
static int32_t sc_text_w(const char *s)
{
    int32_t n = 0;
    while (*s++)
        n++;
    return n * 4 - 1;
}
static void sc_caption(const char *s, int32_t x, int32_t y)
{
    int32_t w = sc_text_w(s) + 4;
    sc_rect(x, y, w, 9, SC_PAPER);
    sc_box(x, y, w, 9, SC_INK);
    sc_text(s, x + 2, y + 2, SC_INK);
}

/* ---- rain: one diagonal (~72 degrees), drops in 1/16 pixel ---- */
#define SC_DROPS 160u
static struct { int16_t x, y; uint8_t l, s; } sc_drop[SC_DROPS];
static uint8_t sc_rain_ready;
static void sc_rain_init(void)
{
    uint32_t i;
    for (i = 0; i < SC_DROPS; i++) {
        sc_drop[i].x = (int16_t)(sc_rand() % (150u * 16u));
        sc_drop[i].y = (int16_t)(sc_rand() % (130u * 16u));
        sc_drop[i].l = (uint8_t)(3u + sc_rand() % 5u);
        sc_drop[i].s = (uint8_t)(36u + sc_rand() % 26u);       /* 2.3 .. 3.9 px a frame */
    }
    sc_rain_ready = 1;
}
/* n drops; vis(x, y) says how visible a drop is there (0 = hidden, 16 = all of them); ground: where they splash */
static void sc_rain(uint32_t n, int32_t (*vis)(int32_t, int32_t), int32_t ground, int step)
{
    uint32_t i;
    if (!sc_rain_ready)
        sc_rain_init();
    if (n > SC_DROPS)
        n = SC_DROPS;
    for (i = 0; i < n; i++) {
        int32_t j, keep = (int32_t)((i * 2654435761u) >> 28);        /* this drop's place among 16 */
        if (step) {
            sc_drop[i].y = (int16_t)(sc_drop[i].y + sc_drop[i].s);
            sc_drop[i].x = (int16_t)(sc_drop[i].x - (sc_drop[i].s * 5) / 16);
            if (sc_drop[i].y > ground * 16 || sc_drop[i].y > 126 * 16) {
                if (sc_drop[i].y <= 126 * 16 && (sc_rand() & 1u)) {       /* a splash where it lands */
                    int32_t sx = sc_drop[i].x >> 4;
                    sc_px(sx - 1, ground, SC_PAPER);
                    sc_px(sx + 1, ground, SC_PAPER);
                }
                sc_drop[i].y = (int16_t)-(int32_t)(sc_rand() % 320u);
                sc_drop[i].x = (int16_t)(sc_rand() % (160u * 16u));
            }
        }
        for (j = 0; j < sc_drop[i].l; j++) {
            int32_t x = (sc_drop[i].x + j * 5) >> 4, y = (sc_drop[i].y >> 4) - j;
            int32_t v = vis ? vis(x, y) : 16;
            if (v >= 16 || (v > 0 && keep < v))
                sc_px(x, y, SC_PAPER);
        }
    }
}

/* ======== the scenes ======== */
/* the scene's state from the music (ui_vis.c feeds it every drawn frame: sc_feed) */
static struct {
    int32_t beat_q8;            /* beats since the start, 1/256 (the transport's, or a free count when stopped) */
    uint8_t red, kick, snare;   /* the red-ink track sounding; the kick, a drum hit that is not a kick (0..255, fading) */
    uint8_t rain;               /* 0..16 */
    uint8_t fog;                /* 0..255: the smoke of leaning into the keys (6c: ui_vis.c sets it from cc_lean) */
    uint8_t kick_last;          /* (the kick a frame ago: a new kick is one that rose) */
    uint8_t flash;              /* lightning: frames left with the inks flipped */
    uint32_t last_ms, cap_until, bolts;      /* bolts: the city's lightning flashes as last seen */
} sc = {0, 0, 0, 0, 4, 0, 0, 0, 0, 0};
#define SC_CAP_MS 7000u          /* the narration caption: the first seven seconds of a scene */
/* the case: six scenes. CASE (pick 0) runs them in order, SC_BARS bars each, changing on the bar; pick 1..6 keeps one */
#define SC_N 6u
#define SC_BARS 8u
enum { SC_OFFICE, SC_ALLEY, SC_CAR, SC_CLUB, SC_INTERROGATION, SC_CEMETERY };
static const char *const SC_NAME[SC_N] = {"OFFICE", "ALLEY", "CAR", "CLUB", "INTERROGATION", "CEMETERY"};
static uint8_t sc_pick, sc_scene = SC_ALLEY;
static uint8_t sc_stake;         /* STAKEOUT on (stakeout.c): the scene caption says so */
/* THE CHASE (chase.c sets these; all 0 while it is off): the road's bend at the horizon (px, + right), the suspect's
 * blinker (-1 left, 1 right, 0 none) and the game on (the tail lights take the red ink, the mirror none) */
static int32_t ca_bend;
static int8_t ca_blink;
static uint8_t ca_chase;
static uint8_t ca_dist = 110;                                   /* how far ahead the suspect is (0 close .. 255 gone) */
static int8_t ca_wheel;                                         /* the wheel turned: -1 left, 1 right */
static const char *ca_say, *ca_end, *ca_case;                   /* the last turn's verdict; GOT HIM / LOST HIM; CASE n CLOSED */
static uint8_t sc_ev;            /* the city sounds the scenes ask for (ui_vis.c hands them to city.c): */
#define SC_EV_BELL 1u            /*   the cemetery: a toll on every bar */
#define SC_EV_SIREN 2u           /*   the car: a siren behind, when the scene opens */
static int32_t sc_bar = -1;
static uint8_t sc_notes;         /* the band's notes that started on this frame: 1 bass, 2 piano, 4 horn */
/* before sc_feed: the visualiser's style (0 CASE, 1..6 a scene) and the band's new notes */
static void sc_set(uint32_t pick, uint32_t notes)
{
    sc_pick = (uint8_t)(pick <= SC_N ? pick : 0u);
    sc_notes = (uint8_t)(notes & 7u);
}
static uint8_t sc_note[3] = {36, 60, 67};   /* the band's last notes (MIDI): bass, piano, horn */
static void sc_pitches(uint32_t bass, uint32_t piano, uint32_t horn)
{
    sc_note[0] = (uint8_t)(bass & 127u);
    sc_note[1] = (uint8_t)(piano & 127u);
    sc_note[2] = (uint8_t)(horn & 127u);
}
/* one drawn frame's music: the beat, the kick's level, a drum hit on this frame, the red-ink track sounding, the
 * rain (0..16), the lightning flashes so far (the city's, fx.c city.c: the thunder follows them; a new one flashes) and
 * the clock (ms). A scene that was not drawn for a second counts as opened again: its caption shows */
static void sc_feed(int32_t beat_q8, uint32_t kick, int drum_hit, int red_on, uint32_t rain, uint32_t bolts, uint32_t now_ms)
{
    uint32_t scene = ca_chase ? (uint32_t)SC_CAR                /* (THE CHASE keeps the CAR, also in CASE) */
                   : sc_pick ? sc_pick - 1u : (uint32_t)(beat_q8 < 0 ? 0 : beat_q8) / (256u * 4u * SC_BARS) % SC_N;
    if (now_ms - sc.last_ms > 1000u || !sc.cap_until || scene != sc_scene) {
        sc.cap_until = now_ms + SC_CAP_MS;              /* (a scene that opens: its caption) */
        if (scene == SC_CAR)
            sc_ev |= SC_EV_SIREN;
    }
    if ((beat_q8 >> 10) != sc_bar) {
        if (sc_bar >= 0 && scene == SC_CEMETERY)
            sc_ev |= SC_EV_BELL;
        sc_bar = beat_q8 >> 10;
    }
    sc_scene = (uint8_t)scene;
    sc.last_ms = now_ms;
    sc.rain = (uint8_t)(rain > 16u ? 16u : rain);
    if (sc.flash)
        sc.flash--;
    else if (bolts != sc.bolts)
        sc.flash = 3;                                   /* (three frames: flash, dark, flash) */
    sc.bolts = bolts;
    sc.kick_last = sc.kick;
    sc.beat_q8 = beat_q8;
    sc.kick = (uint8_t)(kick > 255u ? 255u : kick);
    if (drum_hit && sc.kick < 200u)
        sc.snare = 255;
    else
        sc.snare = (uint8_t)(sc.snare > 60u ? sc.snare - 60u : 0u);
    sc.red = (uint8_t)(red_on != 0);
}

/* 1 OFFICE: blinds, the street light through them in stripes across the wall, the detective behind the desk, the
 * desk lamp, the cigarette's smoke. A piano chord opens the blinds and sends a car's headlights across the wall; the
 * bass lights the lamp; the smoke curls with the beat; the ember is the red ink */
#define OF_WX 8                                                 /* the window */
#define OF_WY 14
#define OF_WW 38
#define OF_WH 50
static int32_t of_open = 4, of_lamp = 8, of_sweep;              /* blinds 0..16, the lamp 0..16, headlights (0 none) */
static int of_slat(int32_t y)                                   /* a slat of the blinds covers this row */
{
    int32_t gap = 1 + of_open / 4;                              /* (the light between two slats, 1 .. 5 of 6 rows) */
    return (y - OF_WY) % 6 >= gap;
}
static int32_t of_rain_vis(int32_t x, int32_t y)                /* the rain: only seen through the window's gaps */
{
    return x > OF_WX && x < OF_WX + OF_WW - 1 && y > OF_WY && y < OF_WY + OF_WH - 1 && !of_slat(y) ? 16 : 0;
}
static void scene_office(int step)
{
    int32_t x, y;
    static const int8_t LIT[6] = {-1, 0, -1, -1, 0, -1};      /* (the lamp: down on the left) */
    sc_cls(SC_INK);
    if (step) {
        if (sc_notes & 2u) {                                    /* a chord: the blinds open, a car goes by */
            of_open = 16;
            if (!of_sweep)
                of_sweep = 1;
        } else if (of_open > 4 && (sc.beat_q8 & 64)) {
            of_open--;
        }
        if (of_sweep && (of_sweep += 3) > 84)
            of_sweep = 0;
        of_lamp = (sc_notes & 1u) ? 16 : of_lamp > 7 ? of_lamp - 1 : 7;   /* the bass: the lamp glows up */
    }
    /* the window: the street's glow behind the blinds; the slats lit on their lower edge */
    for (y = OF_WY + 1; y < OF_WY + OF_WH - 1; y++) {
        int slat = of_slat(y);
        for (x = OF_WX + 1; x < OF_WX + OF_WW - 1; x++)
            if (!slat)
                sc_dp(x, y, 6 + (y & 1) * 4, SC_PAPER);
            else if (!of_slat(y + 1))
                sc_dp(x, y, 7, SC_PAPER);
    }
    sc_box(OF_WX, OF_WY, OF_WW, OF_WH, SC_PAPER);
    sc_line(OF_WX + OF_WW / 2, OF_WY, OF_WX + OF_WW / 2, OF_WY + OF_WH - 1, 12, SC_PAPER);
    sc_line(OF_WX + OF_WW - 4, OF_WY, OF_WX + OF_WW - 4, OF_WY + 34, 9, SC_PAPER);   /* the cord */
    /* the stripes on the wall, falling to the right; the headlights a bright band crossing them */
    for (y = 4; y < 86; y++)
        for (x = 52; x < 120; x++) {
            int32_t v = y - (x - 52) / 2 - 6, l = 5, d;          /* (the window's rows, thrown down the wall) */
            if (v < OF_WY || v >= OF_WY + OF_WH - 4 || of_slat(v))
                continue;
            d = x - (36 + of_sweep);
            if (of_sweep && d > -8 && d < 8)
                l = 13 - (d < 0 ? -d : d);
            sc_dp(x, y, l, SC_PAPER);
        }
    /* the desk lamp: its shade, its stem, the light it throws down */
    for (y = 75; y < 87; y++)
        for (x = 30 - (y - 75); x <= 40 + (y - 75); x++)
            sc_dp(x, y, of_lamp * (y - 70) / 32, SC_PAPER);
    sc_line(35, 74, 33, 86, 16, SC_PAPER);
    sc_rect(29, 86, 10, 1, SC_PAPER);
    {
        int32_t shade[8] = {27, 75, 30, 69, 40, 69, 43, 75};
        sc_mclr();
        sc_mpoly(shade, 4);
        sc_sil(LIT + 4, 1, 16);                                 /* (lit on top) */
        sc_line(28, 75, 42, 75, of_lamp, SC_PAPER);             /* the bulb's rim under it */
    }
    /* the detective: hat, head, shoulders behind the desk, lit from the lamp's side */
    {
        int32_t crown[8] = {69, 50, 71, 42, 83, 42, 85, 50};
        int32_t body[8] = {62, 66, 92, 66, 98, 86, 56, 86};
        sc_mclr();
        sc_mrect(63, 49, 29, 2);
        sc_mpoly(crown, 4);
        sc_mdisc(77, 57, 6);
        sc_mrect(74, 61, 7, 6);
        sc_mpoly(body, 4);
        sc_sil(LIT, 3, of_lamp > 12 ? 16 : 12);                 /* (the bass: the rim brightens too) */
        sc_line(70, 47, 84, 47, 6, SC_PAPER);                   /* the hat's band */
    }
    /* the desk: its top in the lamp's light, the grain of its front */
    for (x = 12; x < 120; x++) {
        int32_t d = x - 35;
        d = d < 0 ? -d : d;
        sc_dp(x, 87, d < 30 ? 16 - d / 3 + of_lamp / 4 - 4 : 6, SC_PAPER);
    }
    for (y = 92; y < 120; y += 5)
        sc_line(14, y, 119, y + 1, 2, SC_PAPER);
    sc_line(12, 87, 12, 119, 8, SC_PAPER);
    /* the cigarette, the ember (the red ink), the smoke: it rises and curls on the beat */
    sc_line(66, 60, 70, 60, 16, SC_PAPER);
    sc_px(65, 60, sc.red ? SC_BLOOD : SC_PAPER);
    sc_px(64, 60, sc.red ? SC_BLOOD : SC_PAPER);
    if (sc.red)
        sc_px(64, 59, SC_BLOOD);
    for (y = 58; y > 14; y--) {
        int32_t h = 58 - y;
        x = 64 - h / 6 + ((sc_sin((uint32_t)(h * 14 - (sc.beat_q8 >> 2))) * (1 + h / 7)) >> 15);
        sc_dp(x, y, 12 - h / 4, SC_PAPER);
        if (h > 12)
            sc_dp(x + 1, y, 8 - h / 6, SC_PAPER);
    }
    sc_rain(120u * sc.rain / 16u + 30u, of_rain_vis, 126, step);
}

/* 3 CAR: the stakeout, from inside. The windshield, rain lit by the headlights, the car ahead, the wheel, the hands.
 * The wipers sweep across and back every two beats and clear the drops gathered on the glass; the siren in the
 * rear-view mirror is the red ink (it turns from side to side on the half beat) */
#define CA_GY 9                                                 /* the glass: rows 9 .. 77 */
#define CA_GB 78
#define CA_HZ 44                                                /* the horizon, the road's vanishing point */
#define CA_DROPS 40u
static struct { int8_t x, y; } ca_drop[CA_DROPS];               /* drops on the glass (y 0: none) */
static int32_t ca_wa = 1012;                                    /* the wipers' angle a frame ago */
static const int8_t CA_PIV[2] = {30, 80};                       /* their pivots' x, at the glass's foot */
static int32_t ca_cx(int32_t y)                                 /* the road's centre on row y: it bends far off */
{
    int32_t t = CA_GB - y;
    return 60 + ca_bend * t * t / ((CA_GB - CA_HZ) * (CA_GB - CA_HZ));
}
static int ca_beam(int32_t x, int32_t y)                       /* the headlights: a wedge up the road */
{
    int32_t h = y - CA_HZ, dx = x - 60;
    if (h < 2 || y >= CA_GB)
        return 0;
    dx = dx < 0 ? -dx : dx;
    return dx * 4 < h * 5 + 8;
}
static int32_t ca_rain_vis(int32_t x, int32_t y)
{
    return y < CA_GY || y >= CA_GB ? 0 : ca_beam(x, y) ? 16 : 3;
}
static int32_t ca_angle(int32_t beat_q8)                       /* across and back every two beats (512) */
{
    int32_t p = beat_q8 & 511, tri = p < 256 ? p : 512 - p;
    return 1012 - 452 * tri / 256;                              /* (right, flat .. up .. left, flat) */
}
static void scene_car(int step)
{
    int32_t x, y, a = ca_angle(sc.beat_q8), k;
    uint32_t i;
    static const int8_t LIT_UP[2] = {0, -1};
    sc_cls(SC_INK);
    /* outside: the road into the dark, the beams on it, the car ahead in them */
    /* (the chase: the rain hides the far road, lightning shows all of it; the kicks jolt the car: j) */
    int32_t vis_top = ca_chase && !sc.flash ? CA_HZ + 1 + sc.rain * 26 / 16 : CA_HZ + 1;
    int32_t j = ca_chase && sc.kick > 150u ? ((int32_t)sc.kick - 150) / 36 : 0;
    for (y = vis_top; y < CA_GB; y++) {
        int32_t h = y - CA_HZ, edge = h * 2 + 6, cx = ca_cx(y);  /* (the beams go straight; the road may bend away) */
        for (x = cx - edge; x <= cx + edge; x++)
            if (ca_beam(x, y))
                sc_dp(x, y, 1 + h / 9, SC_PAPER);
        sc_dp(cx - edge, y, ca_chase ? 16 : 10, SC_PAPER);     /* the kerbs (the chase: solid, the bend must read) */
        sc_dp(cx + edge, y, ca_chase ? 16 : 10, SC_PAPER);
        if (ca_chase && !((y + (sc.beat_q8 >> 3)) % 7)) {       /* the chase: reflector posts, coming on with the tempo */
            sc_rect(cx - edge - 2 - h / 8, y - 1 - h / 10, 1 + h / 12, 2 + h / 10, SC_PAPER);
            sc_rect(cx + edge + 2, y - 1 - h / 10, 1 + h / 12, 2 + h / 10, SC_PAPER);
        }
        if (((y + (sc.beat_q8 >> 4)) / 4) & 1)                  /* the centre line, coming on with the tempo */
            sc_dp(cx, y, 4 + h / 4, SC_PAPER);
    }
    for (x = 0; x < SC_W; x += 9)                               /* the city, far off: lit windows */
        for (y = 30; y < CA_HZ; y += 4)
            if (((x * 7 + y * 13) % 11) < 3)
                sc_px(x + (y & 3), y, SC_PAPER);
    {   /* the car ahead: drawn about its bottom centre at a scale (Q8); the chase sets how far off it is */
        int32_t d = ca_dist, sc8 = ca_chase ? 64 + 192 * (255 - d) / 255 : 256;
        int32_t by = ca_chase ? CA_HZ + 4 + (CA_GB - 6 - CA_HZ) * (255 - d) / 255 : 75;
        int32_t cx = ca_cx(ca_chase ? by - 8 : 60);             /* (the suspect keeps to the road) */
#define CX(v) (cx + (((int32_t)(v) * sc8) >> 8))
#define CY(v) (by + (((int32_t)(v) * sc8) >> 8))
#define CL(v) ((((int32_t)(v) * sc8) >> 8) > 0 ? (((int32_t)(v) * sc8) >> 8) : 1)
        int32_t body[8] = {CX(-20), CY(-17), CX(20), CY(-17), CX(22), CY(-3), CX(-22), CY(-3)};
        int32_t roof[8] = {CX(-14), CY(-27), CX(14), CY(-27), CX(18), CY(-17), CX(-18), CY(-17)};
        int32_t rx, ry;
        sc_mclr();
        sc_mpoly(roof, 4);
        sc_mpoly(body, 4);
        sc_mrect(CX(-20), CY(-3), CL(6), CL(3));                /* the tyres */
        sc_mrect(CX(14), CY(-3), CL(6), CL(3));
        sc_sil(LIT_UP, 1, 16);
        for (ry = -25; ry < -18; ry++)                          /* its rear window, the beams on it */
            for (rx = -12 - (-18 - ry) / 3; rx <= 12 + (-18 - ry) / 3; rx++)
                sc_dp(CX(rx), CY(ry), 4, SC_PAPER);
        for (ry = -15; ry < -3; ry++)                           /* its back in the beams */
            for (rx = -20; rx < 21; rx++)
                sc_dp(CX(rx), CY(ry), 3, SC_PAPER);
        if (ca_chase) {                                         /* the chase: its tail lights are the red ink; the
                                                                 * blinker flashes paper, a lamp wider, on that side */
            sc_rect(CX(-19), CY(-14), CL(6), CL(3), SC_BLOOD);
            sc_rect(CX(14), CY(-14), CL(6), CL(3), SC_BLOOD);
            if (ca_blink < 0)
                sc_rect(CX(-22), CY(-15), CL(9), CL(5), SC_PAPER);
            if (ca_blink > 0)
                sc_rect(CX(14), CY(-15), CL(9), CL(5), SC_PAPER);
        } else {
            sc_rect(CX(-19), CY(-14), CL(6), CL(3), SC_PAPER);  /* its tail lights */
            sc_rect(CX(14), CY(-14), CL(6), CL(3), SC_PAPER);
        }
        sc_rect(CX(-7), CY(-9), CL(14), CL(3), SC_INK);         /* the plate */
        sc_box(CX(-7), CY(-9), CL(14), CL(3), SC_PAPER);
#undef CX
#undef CY
#undef CL
    }
    /* the drops on the glass: more in harder rain; the wipers wipe what they cross */
    if (step) {
        uint32_t add = 1u + sc.rain / 4u;
        for (i = 0; i < CA_DROPS && add; i++)
            if (!ca_drop[i].y && (sc_rand() & 3u) < 2u) {
                ca_drop[i].x = (int8_t)(4 + sc_rand() % 112u);
                ca_drop[i].y = (int8_t)(CA_GY + 2 + sc_rand() % (uint32_t)(CA_GB - CA_GY - 4));
                add--;
            }
        for (i = 0; i < CA_DROPS; i++)
            if (ca_drop[i].y)
                for (k = 0; k < 2; k++) {                       /* crossed: the side of the blade changed */
                    int32_t dx = ca_drop[i].x - CA_PIV[k], dy = ca_drop[i].y - CA_GB;
                    int32_t c0 = dx * sc_sin((uint32_t)ca_wa) - dy * sc_cos((uint32_t)ca_wa);
                    int32_t c1 = dx * sc_sin((uint32_t)a) - dy * sc_cos((uint32_t)a);
                    if ((c0 < 0) != (c1 < 0) && dx * dx + dy * dy < 56 * 56 && dy < 0)
                        ca_drop[i].y = 0;
                }
        ca_wa = a;
    }
    sc_rain(100u * sc.rain / 16u + 20u, ca_rain_vis, 126, step);
    for (i = 0; i < CA_DROPS; i++)
        if (ca_drop[i].y) {
            int lit = ca_beam(ca_drop[i].x, ca_drop[i].y);
            sc_px(ca_drop[i].x, ca_drop[i].y, SC_PAPER);
            sc_dp(ca_drop[i].x, ca_drop[i].y + 1, lit ? 12 : 5, SC_PAPER);
        }
    /* the wipers */
    for (k = 0; k < 2; k++) {
        int32_t ex = CA_PIV[k] + ((sc_cos((uint32_t)a) * 54) >> 15), ey = CA_GB + ((sc_sin((uint32_t)a) * 54) >> 15);
        sc_line(CA_PIV[k], CA_GB, ex, ey, 16, SC_INK);
        sc_line(CA_PIV[k], CA_GB - 1, ex, ey - 1, 10, SC_PAPER);
    }
    /* the car's own frame: roof, pillars, the dashboard */
    sc_rect(0, 0, SC_W, CA_GY, SC_INK);
    sc_line(0, CA_GY, 119, CA_GY, 8, SC_PAPER);
    for (y = CA_GY; y < CA_GB; y++) {
        int32_t w = 6 - (y - CA_GY) / 14;
        sc_rect(0, y, w, 1, SC_INK);
        sc_rect(SC_W - w, y, w, 1, SC_INK);
        sc_dp(w, y, 9, SC_PAPER);
        sc_dp(SC_W - 1 - w, y, 9, SC_PAPER);
    }
    sc_rect(0, CA_GB, SC_W, SC_H - CA_GB, SC_INK);
    sc_arc(60, CA_GB + 30 - j, 80, 30, 640, 896, 10, SC_PAPER);   /* the dash's top, lit by the beams */
    /* the rear-view mirror: the siren behind, from side to side on the half beat */
    sc_rect(44, CA_GY + 1, 32, 9, SC_INK);
    sc_box(44, CA_GY + 1, 32, 9, SC_PAPER);
    sc_line(60, 0, 60, CA_GY, 16, SC_PAPER);
    if (sc.red && !ca_chase) {                                  /* (the chase: the red is the suspect's) */
        int32_t sx = (sc.beat_q8 & 128) ? 52 : 66;
        sc_rect(sx - 3, CA_GY + 3, 7, 5, SC_BLOOD);
        sc_px(sx - 4, CA_GY + 5, SC_BLOOD);
        sc_px(sx + 4, CA_GY + 5, SC_BLOOD);
    } else {
        for (x = 46; x < 74; x++)
            sc_dp(x, CA_GY + 6, 3, SC_PAPER);
    }
    /* the wheel and the hands on it */
    sc_arc(40, 106 - j, 28, 18, 512, 1024, 16, SC_PAPER);
    sc_arc(40, 106 - j, 26, 16, 512, 1024, 6, SC_PAPER);
    sc_line(40, 106 - j, 40, 119, 8, SC_PAPER);
    sc_line(14, 106 - j - 6 * ca_wheel, 66, 106 - j + 6 * ca_wheel, 8, SC_PAPER);   /* (the chase: the wheel turns) */
    {
        static const int8_t LIT_HAND[4] = {0, -1, 1, -1};
        sc_mclr();
        sc_mdisc(17, 96 - j - 4 * ca_wheel, 5);
        sc_mdisc(63, 96 - j + 4 * ca_wheel, 5);
        sc_mrect(8, 100, 10, 20);                               /* the sleeves */
        sc_mrect(62, 100, 10, 20);
        sc_sil(LIT_HAND, 2, 16);
    }
}

/* 4 CLUB: a spotlight in the smoke on the sax player, the piano, the upright bass, the ride, tables with candles.
 * The piano's keys go down with its notes; the bass string shakes with the bass; the ride wobbles when it is hit;
 * the sax tilts with the horn's pitch; the smoke turns with the beat. The BAR sign is the red ink */
#define CL_SX 46                                                /* the spotlight's (and the player's) x */
static uint8_t cl_key[30];                                      /* the piano's keys: frames left down */
static int32_t cl_str, cl_ride, cl_tilt;                        /* the bass string's shake, the ride's wobble, the sax */
static void scene_club(int step)
{
    int32_t x, y;
    uint32_t i;
    static const int8_t LIT_TOP[6] = {0, -1, -1, -1, 1, -1};
    sc_cls(SC_INK);
    if (step) {
        if (sc_notes & 2u)
            cl_key[(sc_note[1] + 12u) % 30u] = 5;          /* (a key a semitone: C3 the first, round) */
        for (i = 0; i < 30u; i++)
            if (cl_key[i])
                cl_key[i]--;
        cl_str = (sc_notes & 1u) ? 6 : cl_str > 0 ? cl_str - 1 : 0;    /* (six frames of shaking) */
        if (sc.snare > 200u)
            cl_ride = 6;
        else if (cl_ride)
            cl_ride--;
        {
            int32_t want = ((int32_t)sc_note[2] - 64) * 6;         /* higher: the bell up */
            want = want < -60 ? -60 : want > 60 ? 60 : want;
            cl_tilt += (want - cl_tilt) / 2;
        }
    }
    /* the spotlight: a cone of smoke, its bands turning with the beat */
    for (y = 0; y < 104; y++) {
        int32_t half = 4 + y * 22 / 104, band = (sc_sin((uint32_t)(y * 12 + (sc.beat_q8 >> 1))) >> 13) + 3;
        for (x = CL_SX - half; x <= CL_SX + half; x++)
            sc_dp(x, y, band + (y > 90 ? 3 : 0), SC_PAPER);
    }
    sc_arc(CL_SX, 104, 26, 4, 0, 1024, 12, SC_PAPER);           /* its pool on the floor */
    /* the sax player: lit from above */
    {
        int32_t body[8] = {CL_SX - 8, 58, CL_SX + 8, 58, CL_SX + 10, 104, CL_SX - 10, 104};
        sc_mclr();
        sc_mdisc(CL_SX, 50, 5);
        sc_mrect(CL_SX - 6, 44, 12, 2);                         /* (a low hat) */
        sc_mrect(CL_SX - 4, 40, 8, 4);
        sc_mpoly(body, 4);
        sc_sil(LIT_TOP, 3, 16);
    }
    {   /* the sax: from the mouth down to the bell, swung by the pitch */
        int32_t a = 256 - 64 + cl_tilt;                         /* (1024 a turn: down and forward) */
        int32_t ex = CL_SX + 4 + ((sc_cos((uint32_t)a) * 26) >> 15), ey = 53 + ((sc_sin((uint32_t)a) * 26) >> 15);
        sc_line(CL_SX + 4, 53, ex, ey, 16, SC_PAPER);
        sc_line(CL_SX + 5, 53, ex + 1, ey, 16, SC_PAPER);
        sc_arc(ex + 3, ey - 1, 3, 2, 768, 1024 + 256, 16, SC_PAPER);   /* the bell, turned up */
    }
    /* the upright bass on the left: its body, its neck, the string shaking */
    {
        static const int8_t LIT_R[4] = {1, 0, 1, -1};
        sc_mclr();
        sc_mdisc(14, 72, 7);
        sc_mdisc(14, 86, 9);
        sc_mrect(13, 30, 3, 40);
        sc_mrect(11, 28, 6, 3);
        sc_sil(LIT_R, 2, 12);
        for (y = 32; y < 92; y++)                               /* (a zigzag that flips every frame while it rings) */
            sc_px(15 + (cl_str ? ((((y - 32) / 10 + cl_str) & 1) ? 1 : -1) : 0), y, SC_PAPER);
    }
    /* the ride on its stand */
    sc_line(66, 60, 66, 100, 8, SC_PAPER);
    {
        int32_t ry = 2 + (cl_ride ? (((cl_ride & 1) ? 2 : 0)) : 0), dy = cl_ride ? ((cl_ride & 2) ? -2 : 2) : 0;
        sc_arc(66, 58, 11, ry, 0, 1024, 16, SC_PAPER);
        sc_line(55, 58 - dy, 77, 58 + dy, 16, SC_PAPER);
    }
    /* the piano on the right: its lid, its keys */
    {
        int32_t lid[8] = {80, 62, 116, 48, 118, 50, 82, 66};
        static const int8_t LIT_UL[4] = {-1, 0, -1, -1};
        sc_mclr();
        sc_mpoly(lid, 4);
        sc_mrect(80, 66, 38, 8);
        sc_mrect(82, 82, 3, 18);
        sc_mrect(113, 82, 3, 18);
        sc_sil(LIT_UL, 2, 12);
        for (i = 0; i < 30u; i++) {                             /* white keys a pixel each, gaps between */
            int32_t kx = 82 + (int32_t)i;
            int black = (0x54A >> (i % 12u)) & 1;                /* (C# D# F# G# A#) */
            sc_line(kx, 75 + (cl_key[i] ? 2 : 0), kx, 80, black ? 4 : (cl_key[i] ? 8 : 16), SC_PAPER);
        }
        sc_line(80, 81, 117, 81, 10, SC_PAPER);
    }
    /* the tables, the candles: their flames jump on the kick */
    for (i = 0; i < 3u; i++) {
        int32_t tx = 14 + (int32_t)i * 46, ty = 110 - (int32_t)(i & 1) * 4, f = sc.kick > 150u ? 2 : 1;
        sc_arc(tx, ty, 12, 3, 0, 1024, 12, SC_PAPER);
        sc_line(tx, ty + 3, tx, 119, 8, SC_PAPER);
        sc_line(tx, ty - 1, tx, ty - 3, 16, SC_PAPER);
        sc_line(tx, ty - 4, tx, ty - 4 - f, 16, SC_PAPER);
        for (x = -4; x <= 4; x++)
            sc_dp(tx + x, ty - 3, 5 - (x < 0 ? -x : x), SC_PAPER);
    }
    /* the BAR sign, top right: red while the red-ink track plays, an unlit tube else */
    {   /* (the letters at twice the size: a sign) */
        static const char BAR[3] = {'B', 'A', 'R'};
        uint32_t c = sc.red ? SC_BLOOD : SC_PAPER, j, k;
        sc_box(90, 5, 28, 15, c);
        for (j = 0; j < 3u; j++) {
            uint32_t g = SC_FONT[BAR[j] - 32];
            for (k = 0; k < 15u; k++)
                if (g & (1u << (14u - k)))
                    sc_rect(93 + (int32_t)j * 8 + (int32_t)(k % 3u) * 2, 8 + (int32_t)(k / 3u) * 2, 2, 2, c);
        }
    }
}

/* 5 INTERROGATION: from above. A tilted tile floor, the table, the case file on it, the suspect across it, the
 * detective's hat this side, the lamp hanging over them. The lamp swings with the swing, across and back every two
 * beats, and its light decides what shows: away from it the room is black. The case file is the red ink */
static int32_t in_lx = 60, in_ly = 60;                          /* the light's centre on the floor */
static int32_t in_light(int32_t x, int32_t y)                  /* 0..16: 16 under the lamp, 0 past 64 px */
{
    int32_t dx = x - in_lx, dy = y - in_ly, l = 16 - (dx * dx + dy * dy) / 256;
    return l < 0 ? 0 : l;
}
static void in_dp(int32_t x, int32_t y, int32_t lvl)           /* a pixel of paper at lvl, lit by the lamp */
{
    sc_dp(x, y, lvl * in_light(x, y) / 16, SC_PAPER);
}
static void in_ring(int32_t cx, int32_t cy, int32_t r, int32_t lvl)   /* an outline, lit where it is */
{
    int32_t x, y, r2 = r * r;
    for (y = -r; y <= r; y++)
        for (x = -r; x <= r; x++) {
            int32_t d = x * x + y * y;
            if (d <= r2 + r / 2 && d > r2 - r - r / 2)
                in_dp(cx + x, cy + y, lvl);
        }
}
static void scene_interrogation(int step)
{
    int32_t x, y, sw = sc_sin((uint32_t)(sc.beat_q8 * 2));    /* (1024 a turn every 512: two beats) */
    (void)step;
    in_lx = 60 + ((sw * 24) >> 15);
    in_ly = 58 + ((sc_cos((uint32_t)(sc.beat_q8 * 2)) * 4) >> 15);
    sc_cls(SC_INK);
    for (y = 12; y < SC_H; y++)                                 /* the floor: tiles set at a slant */
        for (x = 0; x < SC_W; x++) {
            int32_t u = x * 3 + y, v = y * 3 - x + 240;
            if (u % 22 == 0 || v % 22 == 0)
                in_dp(x, y, 8);
            else if (((u / 22 + v / 22) & 1) == 0)
                in_dp(x, y, 2);
        }
    for (y = 40; y < 80; y++)                                   /* the table: its top, its edge */
        for (x = 30; x < 90; x++) {
            int edge = y == 40 || y == 79 || x == 30 || x == 89;
            sc_px(x, y, SC_INK);
            in_dp(x, y, edge ? 16 : ((x + y) % 7 == 0 ? 6 : 2));
        }
    sc_rect(32, 80, 56, 2, SC_INK);                             /* (its shadow, toward us) */
    /* the case file: red while the red-ink track plays (lit or not), paper in the light else */
    for (y = 52; y < 66; y++)
        for (x = 50; x < 68; x++) {
            int edge = y == 52 || y == 65 || x == 50 || x == 67;
            if (sc.red)
                sc_px(x, y, (edge || (y > 55 && y < 62 && (x & 1))) ? SC_BLOOD : SC_INK);
            else
                in_dp(x, y, edge ? 16 : (y == 56 || y == 59 || y == 62) && x > 52 && x < 65 ? 12 : 4);
        }
    /* the suspect across the table: the top of a head, the shoulders, two hands on the table */
    for (y = 14; y < 40; y++)
        for (x = 36; x < 84; x++) {
            int32_t dx = x - 60, dy = y - 34, sh = dx * dx * 4 + dy * dy * 36 < 22 * 22 * 4;
            int32_t hd = (x - 60) * (x - 60) + (y - 26) * (y - 26) <= 50;
            if (sh || hd)
                sc_px(x, y, SC_INK);
        }
    in_ring(60, 26, 7, 16);
    for (x = 39; x < 82; x++)
        in_dp(x, 34 - (int32_t)sc_isqrt((uint32_t)(484 - (x - 60) * (x - 60) > 0 ? 484 - (x - 60) * (x - 60) : 0)) / 3, 14);
    in_ring(48, 44, 3, 16);
    in_ring(72, 44, 3, 16);
    /* the detective's hat this side: its brim, its crown, the dent */
    for (y = 80; y < 104; y++)
        for (x = 48; x < 72; x++)
            if ((x - 60) * (x - 60) + (y - 92) * (y - 92) <= 121)
                sc_px(x, y, SC_INK);
    in_ring(60, 92, 11, 16);
    in_ring(60, 92, 6, 12);
    for (y = 89; y < 96; y++)
        in_dp(60, y, 8);
    /* the lamp, hanging over it all: its shade from above, the bulb */
    for (y = -5; y <= 5; y++)
        for (x = -5; x <= 5; x++)
            if (x * x + y * y <= 27)
                sc_px(in_lx + x, in_ly - 18 + y, x * x + y * y > 12 ? SC_PAPER : SC_INK);
    sc_px(in_lx, in_ly - 18, SC_PAPER);
    sc_line(in_lx, in_ly - 23, 60, 0, 6, SC_PAPER);             /* the cord, up to the ceiling */
}

/* 6 CEMETERY: the chapel on its hill, the fence, the graves, the pines, clouds drawn as outlines, fog, someone under
 * an umbrella at a grave. The chapel's bell swings on every bar; the mourner's head bows on each chord; the fog rolls
 * with the beat. The rose on the grave is the red ink */
static int32_t ce_bell, ce_bow, ce_bar = -1;
static int32_t ce_rain_vis(int32_t x, int32_t y)
{
    (void)x;
    return y < 30 ? 6 : 12;
}
static void scene_cemetery(int step)
{
    int32_t x, y, i, bar = sc.beat_q8 >> 10;
    static const int8_t LIT_L[4] = {-1, 0, -1, -1};
    sc_cls(SC_INK);
    if (step) {
        if (bar != ce_bar) {                                    /* a new bar: the bell swings */
            if (ce_bar >= 0)
                ce_bell = 12;
            ce_bar = bar;
        } else if (ce_bell) {
            ce_bell--;
        }
        ce_bow = (sc_notes & 2u) ? 8 : ce_bow > 0 ? ce_bow - 1 : 0;
    }
    /* the clouds: outlines, carried along with the bars */
    for (i = 0; i < 3; i++) {
        int32_t cx = (int32_t)((i * 53 + (sc.beat_q8 >> 7)) % 160) - 20, cy = 10 + i * 6;
        sc_arc(cx, cy, 10, 4, 512, 1024, 8, SC_PAPER);
        sc_arc(cx + 9, cy - 1, 7, 4, 512, 1024, 8, SC_PAPER);
        sc_line(cx - 10, cy, cx + 16, cy, 6, SC_PAPER);
    }
    /* the hill, the chapel and its tower, the bell in it */
    sc_arc(80, 92, 70, 30, 512, 1024, 10, SC_PAPER);
    {
        int32_t roof[6] = {76, 54, 94, 40, 112, 54};
        sc_mclr();
        sc_mpoly(roof, 3);
        sc_mrect(78, 54, 32, 30);
        sc_mrect(89, 26, 10, 16);
        sc_sil(LIT_L, 2, 16);
        sc_line(94, 18, 94, 25, 16, SC_PAPER);                  /* the cross */
        sc_line(91, 21, 97, 21, 16, SC_PAPER);
        sc_rect(91, 29, 6, 6, SC_INK);                          /* the belfry's opening */
        sc_box(91, 29, 6, 6, SC_PAPER);
        x = ce_bell ? ((ce_bell & 2) ? -1 : 1) : 0;
        sc_arc(94 + x, 33, 2, 2, 512, 1024, 16, SC_PAPER);       /* the bell */
        sc_line(92 + x, 33, 96 + x, 33, 16, SC_PAPER);
        sc_rect(91, 64, 6, 20, SC_INK);                         /* the door, a lit window */
        sc_box(91, 64, 6, 20, SC_PAPER);
        for (y = 58; y < 62; y++)
            sc_dp(102, y, 12, SC_PAPER);
    }
    /* the pines on the left */
    for (i = 0; i < 2; i++) {
        int32_t px = 10 + i * 16, top = 30 + i * 10, k;
        sc_mclr();
        for (k = 0; k < 3; k++) {
            int32_t t[6] = {px - 7 - k * 2, top + 12 + k * 10, px, top + k * 10, px + 7 + k * 2, top + 12 + k * 10};
            sc_mpoly(t, 3);
        }
        sc_mrect(px - 1, top + 32, 3, 8);
        sc_sil(LIT_L, 2, 14);
    }
    /* the fog: bands rolling with the beat */
    for (y = 78; y < 98; y++)
        for (x = 0; x < SC_W; x++)
            sc_dp(x, y, 3 + (sc_sin((uint32_t)(x * 9 + y * 20 + (sc.beat_q8 >> 2))) >> 13), SC_PAPER);
    /* the fence */
    sc_line(0, 88, 119, 88, 12, SC_PAPER);
    for (x = 2; x < SC_W; x += 5) {
        sc_line(x, 86, x, 98, 10, SC_PAPER);
        sc_px(x, 85, SC_PAPER);
    }
    /* the graves: headstones and a cross */
    {
        static const int8_t GX[4] = {16, 40, 92, 108};
        sc_mclr();
        for (i = 0; i < 4; i++) {
            sc_mrect(GX[i] - 5, 100 + (i & 1) * 2, 11, 12);
            sc_mdisc(GX[i], 100 + (i & 1) * 2, 5);
        }
        sc_mrect(74, 96, 2, 16);
        sc_mrect(70, 100, 10, 2);
        sc_sil(LIT_L, 2, 16);
    }
    sc_rect(0, 112, SC_W, 8, SC_INK);
    sc_line(0, 112, 119, 112, 8, SC_PAPER);
    /* the rose laid at the headstone, in front of the mourner */
    sc_line(46, 111, 48, 105, 16, SC_PAPER);
    {
        uint32_t c = sc.red ? SC_BLOOD : SC_PAPER;
        sc_rect(47, 103, 3, 2, c);
        sc_px(48, 102, c);
        if (sc.red) {
            sc_px(46, 103, c);
            sc_px(50, 104, c);
        }
    }
    /* the mourner under the umbrella: the head bows on a chord */
    {
        int32_t hx = 62 + (ce_bow ? 2 : 0), hy = 77 + (ce_bow ? 3 : 0);
        int32_t coat[8] = {58, 82, 68, 82, 71, 110, 55, 110};
        sc_mclr();
        sc_mdisc(hx, hy, 4);
        sc_mpoly(coat, 4);
        sc_sil(LIT_L, 2, 14);
        sc_line(68, 84, 68, 62, 16, SC_PAPER);                  /* the umbrella */
        sc_arc(68, 66, 14, 9, 512, 1024, 16, SC_PAPER);
        sc_line(54, 66, 82, 66, 16, SC_PAPER);
    }
    sc_rain(110u * sc.rain / 16u + 20u, ce_rain_vis, 112, step);
}

/* 2 ALLEY: a lamp, wet brick that shows only near its light, a door far back, someone walking with an umbrella */
#define AL_LX 34
#define AL_LY 22
static int32_t al_lamp = 15;                                    /* the lamp's light, 0..16 (it flickers on snares) */
#define AL_RIPS 6u
static struct { int8_t x, y; uint8_t r; } al_rip[AL_RIPS];    /* the puddles' ripples (r 0 = none) */
static int al_cone(int32_t x, int32_t y)
{
    int32_t dx = x - AL_LX;
    if (dx < 0)
        dx = -dx;
    return y > 24 && y < 100 && dx * 100 < (y - 24) * 32 + 200;
}
static int32_t al_rain_vis(int32_t x, int32_t y)
{
    return al_cone(x, y) ? 16 : 5;
}
static void scene_alley(int step)
{
    int32_t x, y, fx;
    uint32_t i;
    sc_cls(SC_INK);
    if (step)                                           /* (once a frame: both bands see the same lamp) */
        al_lamp = sc.snare > 160 && (sc_rand() % 3u) == 0 ? 6 : 15;
    /* the brick wall on the right: mortar lines lit by the lamp's distance */
    for (y = 0; y < 100; y++)
        for (x = 72; x < 120; x++) {
            int mort = (y % 6) == 0 || ((x + ((y / 6) % 2) * 5) % 10) == 0;
            if (mort) {
                int32_t d = (int32_t)sc_isqrt((uint32_t)((x - AL_LX) * (x - AL_LX) + (y - AL_LY) * (y - AL_LY)));
                int32_t l = al_lamp * (92 - d) / 80;                   /* (1.15 - d / 80) x the lamp */
                sc_dp(x, y, l, SC_PAPER);
            }
        }
    sc_line(72, 0, 72, 99, al_lamp * 13 / 16, SC_PAPER);
    /* the building on the left and its fire escape */
    for (y = 10; y < 96; y += 22) {
        sc_line(0, y, 14, y, 6, SC_PAPER);
        sc_line(14, y, 2, y + 22, 4, SC_PAPER);
    }
    sc_line(15, 0, 15, 99, 6, SC_PAPER);
    /* a doorway far back */
    for (y = 64; y < 98; y++)
        for (x = 52; x < 62; x++)
            sc_dp(x, y, 2, SC_PAPER);
    sc_box(51, 63, 12, 35, SC_PAPER);
    /* the lamp and its dithered cone */
    sc_line(30, 22, 30, 100, 16, SC_PAPER);
    sc_line(30, 20, 37, 20, 16, SC_PAPER);
    sc_rect(33, 20, 6, 4, SC_PAPER);
    for (y = 25; y < 100; y++)
        for (x = 0; x < 72; x++)
            if (al_cone(x, y))
                sc_dp(x, y, al_lamp * 9 * (100 - (y - 24)) / (16 * 100) + 1, SC_PAPER);
    /* the wet ground and the lamp's reflection */
    sc_line(0, 100, 119, 100, 8, SC_PAPER);
    for (y = 102; y < 120; y += 2)
        sc_line(AL_LX - 1, y, AL_LX + 1, y, al_lamp * 13 / 16, SC_PAPER);
    for (x = 0; x < 120; x++)
        if ((x * 7) % 11 == 0)
            sc_px(x, 101 + (x % 5), SC_PAPER);
    /* a kick drops a ripple in a puddle; it spreads and fades in about a second */
    if (step) {
        if (sc.kick > 200u && sc.kick > sc.kick_last + 40u) {
            for (i = 0; i < AL_RIPS && al_rip[i].r; i++)
                ;
            if (i < AL_RIPS) {
                al_rip[i].x = (int8_t)(10 + (int32_t)(sc_rand() % 100u));
                al_rip[i].y = (int8_t)(104 + (int32_t)(sc_rand() % 12u));
                al_rip[i].r = 1;
            }
        }
        for (i = 0; i < AL_RIPS; i++)
            if (al_rip[i].r && ++al_rip[i].r > 12u)
                al_rip[i].r = 0;
    }
    for (i = 0; i < AL_RIPS; i++)
        if (al_rip[i].r)
            sc_arc(al_rip[i].x, al_rip[i].y, al_rip[i].r, al_rip[i].r * 3 / 10 + 1, 0, 1024, 16 - (int32_t)al_rip[i].r, SC_PAPER);
    /* the rain: thin outside the light, all of it inside */
    sc_rain(150u * sc.rain / 16u + 20u, al_rain_vis, 100, step);
    /* the walker: steps on each beat, from the left into the light (still in 2a: under the lamp's edge) */
    fx = -12 + (int32_t)((sc.beat_q8 * 5 / 4 / 256) % 146);
    {
        int32_t hat[8] = {fx - 4, 51, fx - 3, 48, fx + 3, 48, fx + 4, 51};
        int32_t coat[8] = {fx - 6, 62, fx + 6, 62, fx + 8, 90, fx - 8, 90};
        int32_t leg1[8] = {fx - 4, 90, fx - 1, 90, fx - 5, 100, fx - 8, 100};
        int32_t leg2[8] = {fx + 1, 90, fx + 4, 90, fx + 6, 100, fx + 3, 100};
        static const int8_t LIT_L[6] = {-1, 0, 0, -1, -1, -1}, LIT_R[6] = {1, 0, 0, -1, 1, -1};
        int stepping = (sc.beat_q8 >> 7) & 1;
        sc_mclr();
        sc_mdisc(fx, 57, 4);
        sc_mrect(fx - 6, 53, 12, 1);
        sc_mpoly(hat, 4);
        sc_mpoly(coat, 4);
        if (stepping) {
            sc_mpoly(leg1, 4);
            sc_mpoly(leg2, 4);
        } else {
            sc_mrect(fx - 3, 90, 3, 10);
            sc_mrect(fx + 1, 90, 3, 10);
        }
        sc_sil(fx > AL_LX ? LIT_L : LIT_R, 3, (fx - AL_LX < 40 && AL_LX - fx < 40) ? 16 : 10);
        /* the umbrella: red while the red-ink track plays */
        sc_line(fx + 5, 62, fx + 5, 44, 16, SC_PAPER);
        if (sc.red) {
            for (y = 0; y <= 9; y++)
                for (x = -12; x <= 12; x++)
                    if (x * x * 81 + y * y * 144 <= 144 * 81)
                        sc_px(fx + 5 + x, 44 - y, SC_BLOOD);
        }
        sc_arc(fx + 5, 44, 12, 9, 512, 1024, 16, sc.red ? SC_BLOOD : SC_PAPER);
        sc_line(fx - 7, 44, fx + 17, 44, 16, sc.red ? SC_BLOOD : SC_PAPER);
    }
}

/* (6c) the smoke of leaning into the keys: paper dithered up from the floor, as high and as thick as the lean (fog
 * 0..255: up to half the picture, thin at its top, at most a quarter of its pixels: the scene still reads), drifting in slow waves.
 * Only the rows of this band are walked. */
static void sc_fog(void)
{
    int32_t top = 120 - (int32_t)sc.fog * 60 / 255, y0 = (int32_t)sc_band * 60, y, x;
    uint32_t drift = sc.last_ms / 24u;
    if (!sc.fog)
        return;
    for (y = top > y0 ? top : y0; y < y0 + 60; y++) {
        int32_t lvl = (y - top) * (1 + (int32_t)sc.fog / 64) / 14, wob = sc_sin(drift + (uint32_t)y * 37u) >> 12;
        if (lvl > 4)
            lvl = 4;
        for (x = 0; x < SC_W; x++)
            sc_dp(x + wob, y, lvl - ((sc_sin((uint32_t)x * 9u + drift * 2u + (uint32_t)y * 5u) >> 13) & 3), SC_PAPER);
    }
}

/* the scene on the screen, every other frame (ui_vis.c vis_draw: two bands) */
static const char *const SC_CAP[6] = {"SHE CAME IN WITH THE RAIN.", "THE ALLEY KNEW MY NAME.", "3 AM. NOBODY CAME OUT.",
                                      "THE SAX TOLD THE TRUTH.", "THE LAMP TALKED. HE DIDN'T.", "CASE CLOSED. NOT THE RAIN."};
/* draw the scene into the canvas band (0 or 1); step: advance the rain (the first band of a frame only) */
static void sc_frame(uint32_t band, int step)
{
    uint32_t d;
    sc_band = band;
    sc_pal[0] = sc_pal[3] = swap16(RGB(11, 11, 12));
    sc_pal[1] = swap16(RGB(236, 230, 214));
    if (sc.flash & 1u) {                                /* lightning: ink and paper trade places, the red stays */
        uint16_t t = sc_pal[0];
        sc_pal[0] = sc_pal[3] = sc_pal[1];
        sc_pal[1] = t;
    }
    sc_pal[2] = swap16(RGB(211, 18, 28));
    {
        static void (*const DRAW[SC_N])(int) = {scene_office, scene_alley, scene_car, scene_club, scene_interrogation, scene_cemetery};
        uint32_t n = sc_scene;
        char t[28] = "SCENE 1 \xB7 ";
        const char *nm = SC_NAME[n];
        uint32_t i = 10;
        DRAW[n](step);
        sc_fog();
        t[6] = (char)('1' + n);
        if (ca_chase) {                                 /* "THE CHASE" */
            static const char TC[] = "THE CHASE";
            for (i = 0; TC[i]; i++)
                t[i] = TC[i];
            nm = "";
        } else if (sc_stake) {                                 /* "STAKEOUT \xB7 CAR" */
            static const char SO[] = "STAKEOUT \xB7 ";
            for (i = 0; SO[i]; i++)
                t[i] = SO[i];
        }
        while (*nm && i < sizeof t - 1u)
            t[i++] = *nm++;
        t[i] = 0;
        sc_caption(t, 2, 2);
        d = n;
    }
    if (ca_chase && (ca_say || ca_end)) {               /* THE CHASE: the verdict below, the end in the middle */
        if (ca_end)
            sc_caption(ca_end, (SC_W - sc_text_w(ca_end) - 4) / 2, 30);
        if (ca_case)
            sc_caption(ca_case, (SC_W - sc_text_w(ca_case) - 4) / 2, 40);
        if (ca_say)
            sc_caption(ca_say, (SC_W - sc_text_w(ca_say) - 4) / 2, 108);
    } else if (!ca_chase && (int32_t)(sc.cap_until - sc.last_ms) > 0) {   /* the narration, the scene's first seconds only */
        const char *c = SC_CAP[d];
        int32_t w = sc_text_w(c) + 4;
        sc_caption(c, SC_W - 2 - w, 108);
    }
}
