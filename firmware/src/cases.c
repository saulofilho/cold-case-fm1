/* SPDX-License-Identifier: GPL-3.0-only
 * Copyright (C) 2026 saulofilho (COLD CASE) */
/* COLD CASE's factory cases (Phase 7): six nights ready to play, one per scene. MENU (hold HOME) > CASES: KNOB 1
 * picks a case, OCT+ twice opens it. A case is a recipe, not a recording: the band's sounds, the tempo and swing, the
 * key, the noir chord plan, how busy the parts are, RAIN and RED INK, and the scene; GEN writes the parts from a
 * fixed seed, so a case plays the same every time it is opened. Opening one replaces the loop playing (as a fresh
 * FM-1 would start), never the saved parts or songs, and never the FM-1's own settings (MIDI, sync). PLAY: the case
 * begins, in its scene, with its caption. Included after ui_layers.c (it needs the scene's vis_style), before
 * ui_menu.c (which opens it) */
typedef struct {
    const char *name;
    uint8_t scene;                                   /* SC_OFFICE .. SC_CEMETERY: the scene style it opens in */
    uint8_t bpm, swing, root, prog;                  /* prog: the noir plan (0 NOIR, 1 CLICHE, 2 NEAPOL, 3 PASSING) */
    uint8_t snd[3];                                  /* the NOIR presets of bass, piano, horn (eng_noir.c NOIR_PRESETS: bass 3-5, 10;
                                                      * keys 0-2, 9; horn 6-8, 11) */
    uint8_t rain, red, dens, drift;                  /* RAIN (0..127), RED INK (0 SEL .. 4 HORN), GEN DENS, DRIFT */
    uint32_t seed;
} cc_case_t;

#define CC_NCASES 6u
static const cc_case_t CC_CASES[CC_NCASES] = {
    /* name, scene, bpm, swing, root, plan, {bass, piano, horn}, rain, red, dens, drift, seed */
    {"THE 3 AM CLIENT", 0, 76, 48, 0, 0, {3, 0, 6}, 56, 3, 45, 32, 0x3A11u},      /* OFFICE, C minor, NOIR */
    {"NO NAME ON THE DOOR", 1, 84, 52, 2, 1, {5, 2, 8}, 80, 1, 56, 40, 0x5EEDu},  /* ALLEY, D minor, CLICHE */
    {"A LONG NIGHT ON 5TH", 2, 72, 44, 9, 3, {4, 1, 7}, 96, 4, 40, 28, 0xCA55u},  /* CAR, A minor, PASSING */
    {"THE LAST SET", 3, 92, 56, 5, 2, {5, 2, 8}, 24, 3, 64, 44, 0xB1A5u},         /* CLUB, F minor, NEAPOL */
    {"NOBODY TALKS", 4, 66, 40, 4, 0, {10, 9, 11}, 40, 2, 34, 24, 0x7A1Bu},         /* INTERROGATION, E minor, NOIR */
    {"THE RAIN KEEPS IT", 5, 60, 44, 7, 1, {3, 1, 7}, 112, 4, 30, 20, 0xF06Eu},   /* CEMETERY, G minor, CLICHE */
};
static uint8_t cc_case_sel, cc_case_arm;             /* the case KNOB 1 shows; OCT+ pressed once (opens on the next) */
static uint32_t cc_case_until;

/* a fresh band (felucca_init's), then the case on it */
static void cc_case_open(uint32_t k)
{
    const cc_case_t *c = &CC_CASES[k % CC_NCASES];
    uint32_t i;
    transport_req = 2;
    panic_req = (1u << NTRK) - 1u;
    drum_mute = 0;
    fm1_irq_off();                                   /* (the audio must not see half a band) */
    for (i = 0; i < G_COUNT; i++)
        song.g[i] = GP[i].def;
    for (i = 0; i < NTRK; i++) {
        track_defaults(&trk[i]);
        track_defaults_steps(&trk[i]);
    }
    TDRUM->p[P_E0] = DRUM_DEFAULT_KIT;               /* the brushes */
    song.sel = 0;
    fm1_irq_on();
    for (i = 0; i < NPART; i++) {
        set_engine_of(&trk[i], ENGI_NOIR);
        apply_preset_to(&trk[i], c->snd[i]);
    }
    song.g[G_SYNC] = (int16_t)lights_sync;           /* (the FM-1's settings stay: main.c felucca_init) */
    song.g[G_MIDI] = (int16_t)lights_mout;
    song.g[G_ROUTE] = (int16_t)lights_min;
    song.g[G_KNOBS] = (int16_t)midi_knobs;
    song.g[G_CH1] = midi_set[0], song.g[G_CH2] = midi_set[1], song.g[G_CH3] = midi_set[2];
    song.g[G_DRCH] = midi_set[3], song.g[G_CHOTH] = midi_set[4], song.g[G_BEND] = midi_set[5];
    song.g[G_BPM] = c->bpm;
    song.g[G_SWING] = c->swing;
    song.g[G_GKPROG] = (int16_t)(GK_NPROG + c->prog % GK_NNOIR);
    song.g[G_DGMODE] = DG_BRUSH;
    song.g[G_GKROOT] = (int16_t)(c->root % 12u), song.g[G_GKMODE] = 0;
    gen_key_set(c->root % 12u, 0);                   /* (minor) */
    song.g[G_GNDENS] = c->dens;
    song.g[G_GNCHG] = c->drift;
    song.g[G_TXSRC] = 3, song.g[G_TXLVL] = c->rain;  /* RAIN */
    red_ink = (uint8_t)(c->red % 5u);
    for (i = 0; i < NTRK; i++)
        trk[i].p[P_SLEN] = 64;
    rng_state = c->seed;                             /* (the same case every time) */
    gen_on = 7u;
    song.g[G_GNON] = 1;
    for (i = 0; i < NPART; i++)
        gen_new(&trk[i]);
    drum_gen_fill(TDRUM);
    vis_style = (uint8_t)(1u + c->scene);
    settings_later = 1;                              /* (the scene style: kept with the settings, once stopped) */
    sync_reload = 1;
    ui.force = 1;
}
