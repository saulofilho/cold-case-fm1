/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* COLD CASE 6c: leaning into the keys takes you deeper into the scene. The FM-1's keys are switches (no velocity, no
 * pressure), so the lean is how long and with how many keys the notes are held: one key brings it up in ~2 s, a chord
 * of three or more in ~0.7 s; let go and it sinks back in ~1.2 s. An external keyboard (USB / TRS MIDI in, seq.c) leans
 * with its aftertouch directly, and a hard note (velocity over 96) throws it up at once. cc_lean (params.c), 0..255:
 * more rain, in the sound and the picture (fx.c tx_lvl, ui_vis.c), the scene's smoke (cc_scene.c sc_fog), DUST's
 * low-pass opening (fx.c dust_process). Once a frame, from ui_input. */
static struct {
    uint32_t q8;                 /* the keys' lean, 0 .. 255 << 8 */
    uint32_t ms;                 /* the last frame's clock */
    uint32_t hit;                /* a hard note's lean, 0 .. 255 << 8, sinking */
} lean;

static uint32_t lean_keys(uint32_t m)
{
    uint32_t n = 0;
    for (; m; m &= m - 1u)
        n++;
    return n;
}

/* one frame: dt ms since the last; held: the FM-1's keys down (fm1_in.notes) */
static uint32_t lean_step(uint32_t dt, uint32_t held)
{
    uint32_t k = lean_keys(held), top = 255u << 8, at = cc_press_at, v;
    if (dt > 100u)
        dt = 100u;                                       /* (a long frame or the first: no jump) */
    if (k) {                                             /* up: ~2 s with one key, faster with more (3+: ~0.7 s) */
        static const uint8_t RATE[4] = {0, 32, 56, 96};   /* q8 a ms: 1 key ~2 s, 2 keys ~1.2 s, 3+ ~0.7 s */
        uint32_t up = dt * RATE[k > 3u ? 3u : k];
        lean.q8 = lean.q8 + up > top ? top : lean.q8 + up;
    } else {                                             /* down: ~1.2 s from the top */
        uint32_t down = dt * 54u;
        lean.q8 = lean.q8 > down ? lean.q8 - down : 0u;
    }
    if (cc_press_hit) {                                  /* a hard note from outside: up at once, then it sinks */
        uint32_t h = cc_press_hit > 192u ? ((uint32_t)cc_press_hit - 192u) * 4u << 8 : 0u;
        if (h > lean.hit)
            lean.hit = h > top ? top : h;
        cc_press_hit = 0;
    }
    lean.hit = lean.hit > dt * 54u ? lean.hit - dt * 54u : 0u;
    v = lean.q8 > lean.hit ? lean.q8 : lean.hit;
    v >>= 8;
    return v > at ? v : at;
}

static void lean_tick(void)
{
    uint32_t now = fm1_ms;
    cc_lean = (uint8_t)lean_step(now - lean.ms, fm1_in.notes & ~cc_kbmask);
    lean.ms = now;
}
