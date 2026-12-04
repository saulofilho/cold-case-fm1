#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""cc_stakeout_run.py [SECONDS]: the 6d device run. GEN on for tracks 1-3, SYNC to USB, then this Mac sends a 76 BPM
clock and START, so the FM-1 plays untouched and STAKEOUT takes the night; the load and STAKEOUT's state once a
second, and at the end STOP and SYNC back to INT. Leave the FM-1 alone while it runs (a touch ends STAKEOUT).
  cc_stakeout_run.py 630 > tests/device/stakeout-10min.log"""
import sys, time, threading
import os
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'cc_ed.py')).read())
import importlib.util
spec = importlib.util.spec_from_file_location('cc_stat', os.path.join(HERE, 'cc_stat.py')); cs = importlib.util.module_from_spec(spec); spec.loader.exec_module(cs)
SECS = float(sys.argv[1]) if len(sys.argv) > 1 else 630.0; BPM = 76
for k in range(3):
    ask(27, [k]); time.sleep(0.4)
    set_(83, 0); time.sleep(0.3); set_(83, 1); time.sleep(0.6)
ask(27, [0]); time.sleep(0.3)
print('GEN', [get(83)], 'sync was', get(13), flush=True)
set_(13, 1)
stop = False
def clock():
    per = 60.0 / BPM / 24; t = time.perf_counter()
    o.send(mido.Message('start'))
    while not stop:
        o.send(mido.Message('clock')); t += per
        d = t - time.perf_counter()
        if d > 0: time.sleep(d)
th = threading.Thread(target=clock, daemon=True); th.start()
t0 = time.time(); prev = None; worst = 0; late = 0; cut = 0; first_on = None
while time.time() - t0 < SECS:
    s = cs.stat(i, o)
    if s:
        if prev:
            late += s['late'] - prev['late']; cut += s['shed'] - prev['shed']
        worst = max(worst, s['cpu_q8'] * 100 // 256)
        if s['so_on'] and first_on is None: first_on = time.time() - t0
        print(f"{time.time()-t0:6.1f}s play={s['playing']} bpm={s['bpm']} cpu={s['cpu_q8']*100//256}% late={late} cut={cut} max_us={s['max_us']}{cs.stake(s)}", flush=True)
        prev = s
    else:
        print(f"{time.time()-t0:6.1f}s no answer", flush=True)
    time.sleep(0.95)
stop = True; time.sleep(0.1)
o.send(mido.Message('stop')); time.sleep(0.5)
set_(13, 0)
print(f"END stakeout_from={first_on} worst_cpu={worst}% late={late} cut={cut} turns={prev and prev['so_turns']} varied={prev and prev['so_forced']}", flush=True)
