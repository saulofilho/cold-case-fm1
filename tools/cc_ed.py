#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
"""cc_ed.py: a small helper for the editor SysEx (7D 43 43): ask(cmd, args), get/set_ of a global parameter (index
in core.h's G_ enum), desc. Used by cc_stakeout_run.py. Needs mido + python-rtmidi."""
import mido, time
H=[0x7D,0x43,0x43]
ins=[n for n in mido.get_input_names() if 'Felucca' in n or 'COLD' in n][0]
outs=[n for n in mido.get_output_names() if 'Felucca' in n or 'COLD' in n][0]
i=mido.open_input(ins); o=mido.open_output(outs)
def ask(cmd,args,t=0.6):
    for _ in i.iter_pending(): pass
    o.send(mido.Message('sysex',data=H+[cmd]+args))
    end=time.time()+t
    while time.time()<end:
        for m in i.iter_pending():
            if m.type=='sysex' and list(m.data[:4])==H+[cmd]: return list(m.data[4:])
        time.sleep(0.005)
def v14(x): u=x+8192; return [u&127,(u>>7)&127]
def desc(g):
    r=ask(5,[1,g]); 
    if not r: return None
    return bytes(b for b in r[9:17] if b).decode()
def get(g):
    r=ask(2,[1,g]); return None if not r else (r[2]|r[3]<<7)-8192
def set_(g,v):
    r=ask(3,[1,g]+v14(v)); return None if not r else (r[2]|r[3]<<7)-8192
