/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* The factory cases to listen to (Phase 7): each case opened from the menu and played for four bars, the whole mix
 * (the band, the brushes, the city, the master) as the FM-1 renders it, through the UI harness. Writes
 * DIR/case-1.wav .. case-6.wav (44.1 kHz stereo). Not a test: for ears.
 *   clang -O1 -w -Ibuild/gen -Ifirmware/src -Ifirmware/hal -o build/host/case_audio tests/case_audio.c build/host/libplx.a -lc++ -lm */
#define UI_PAGES_HARNESS_ONLY 1
#include "ui_pages_test.c"

#define CA_MAX (44100u * 30u)
static int16_t ca_pcm[CA_MAX * 2u];
static uint32_t ca_n;

static void aframe(void)                             /* frame(), keeping the audio */
{
    uint32_t q, i;
    static int32_t o[CTL * 2];
    for (q = 0; q < 22u; q++) {
        mix_block(o, CTL);
        for (i = 1; i < CTL; i += 2u) {
            scope_bufr[scope_w & (SCOPE_N - 1u)] = vis_tap[2u * i + 1u];
            scope_buf[scope_w++ & (SCOPE_N - 1u)] = vis_tap[2u * i];
        }
        for (i = 0; i < CTL && ca_n < CA_MAX; i++, ca_n++) {
            ca_pcm[2u * ca_n] = (int16_t)clamp(o[2u * i], -32768, 32767);
            ca_pcm[2u * ca_n + 1u] = (int16_t)clamp(o[2u * i + 1u], -32768, 32767);
        }
    }
    ui_input(); ui_leds(); ui_draw(); fm1_ms += 16;
}
static void put32(FILE *f, uint32_t v) { fputc(v & 255, f); fputc(v >> 8 & 255, f); fputc(v >> 16 & 255, f); fputc(v >> 24, f); }
static void wav_out(const char *path)
{
    FILE *f = fopen(path, "wb");
    if (!f)
        return;
    fwrite("RIFF", 1, 4, f); put32(f, 36u + ca_n * 4u); fwrite("WAVEfmt ", 1, 8, f);
    put32(f, 16); put32(f, 1u | 2u << 16); put32(f, 44100); put32(f, 44100u * 4u); put32(f, 4u | 16u << 16);
    fwrite("data", 1, 4, f); put32(f, ca_n * 4u);
    fwrite(ca_pcm, 4, ca_n, f);
    fclose(f);
}

int main(int argc, char **argv)
{
    char nm[256];
    uint32_t i, k;
    outdir = argc > 1 ? argv[1] : "build/host";
    bank_resolve();
    panel = PANEL_DEFAULT;
    layers_init();
    host_tracks_init();
    for (i = 0; i < NPART; i++) {
        set_engine_of(&trk[i], TRK_DEF[i][0]);
        apply_preset_to(&trk[i], TRK_DEF[i][1]);
        trk[i].engine = trk[i].eng_req;
    }
    cc_first_night();
    go_home(); frames(4);
    for (k = 0; k < CC_NCASES; k++) {
        int32_t beat0;
        ui.menu = 1; ui.menu_sel = 0; ui.force = 1; frame();
        while (cc_case_sel != k) {
            encs[panel.enc[EN_K1]] = 1; frame();
        }
        tap(B_OCTUP); tap(B_OCTUP); frames(30);       /* (the stop's tail gone) */
        tap(B_PLAY);
        ca_n = 0;
        beat0 = (int32_t)vis_beat_q8();
        while ((int32_t)vis_beat_q8() - beat0 < 4 * 1024 && ca_n < CA_MAX)
            aframe();
        for (i = 0; i < 90u; i++)                    /* (the last notes ring out) */
            aframe();
        tap(B_PLAY); frames(4);
        snprintf(nm, sizeof nm, "%s/case-%u.wav", outdir, k + 1u);
        wav_out(nm);
        printf("case_audio: %s (%s), %.1f s\n", nm, CC_CASES[k].name, ca_n / 44100.0);
    }
    return 0;
}
