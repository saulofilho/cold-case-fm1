// COLD DECK: the room's sound, all made here with WebAudio (no files): rain on the window, and the cards.
// Kept low on purpose: the rain sits well under the cards, and the cards are paper, not clicks.
// Nothing plays before the first press of a key or a button (browsers ask for that), and nothing plays at all
// when the player turns the sound off.

let ac = null, out = null, noise = null, rainG = null, dripT = 0, meter = null;
const on = { sound: true, rain: true };

function boot() {
  if (ac) return ac.state === 'suspended' ? ac.resume() : null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  out = ac.createGain(); out.gain.value = 0.55;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
  out.connect(comp).connect(ac.destination);
  meter = ac.createAnalyser(); meter.fftSize = 2048; comp.connect(meter); // for measuring the mix, not heard
  // two seconds of white noise, the stuff of everything below
  const sr = ac.sampleRate;
  noise = ac.createBuffer(1, sr * 2, sr);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  rainBed();
}

// the rain: noise, darkened, through two bands (the street and the glass), breathing slowly as the wind turns
function rainBed() {
  rainG = ac.createGain(); rainG.gain.value = 0;
  rainG.connect(out);
  for (const [lo, hi, level, rate] of [[300, 1400, 0.05, 0.05], [1800, 6000, 0.018, 0.083]]) {
    const src = ac.createBufferSource(); src.buffer = noise; src.loop = true;
    src.playbackRate.value = rate > 0.06 ? 1 : 0.97;
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = lo;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = hi;
    const g = ac.createGain(); g.gain.value = level;
    const lfo = ac.createOscillator(), lg = ac.createGain();
    lfo.frequency.value = rate; lg.gain.value = level * 0.45;
    lfo.connect(lg).connect(g.gain); lfo.start();
    src.connect(hp).connect(lp).connect(g).connect(rainG);
    src.start(0, Math.random() * 1.9);
  }
  setRain();
  drips();
}
// now and then a drop on the ledge
function drips() {
  clearTimeout(dripT);
  dripT = setTimeout(() => {
    if (ac && on.sound && on.rain) {
      const t = ac.currentTime, f = 2400 + Math.random() * 2600;
      burst(t, 0.012, f, 'bandpass', 0.025 + Math.random() * 0.025, 9, rainG);
    }
    drips();
  }, 220 + Math.random() * 1400);
}
function setRain() {
  if (!ac) return;
  rainG.gain.setTargetAtTime(on.sound && on.rain ? 1 : 0, ac.currentTime, 0.6);
}

// a short burst of filtered noise: the grain of every card sound
function burst(t, dur, f, type, level, q = 1, dest = out) {
  const s = ac.createBufferSource(); s.buffer = noise;
  const bq = ac.createBiquadFilter(); bq.type = type; bq.frequency.value = f; bq.Q.value = q;
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + 0.002); g.gain.setTargetAtTime(0, t + 0.003, dur / 3);
  s.connect(bq).connect(g).connect(dest);
  s.start(t, Math.random() * 1.5); s.stop(t + dur * 4 + 0.05);
  return bq;
}
function thump(t, f, level, dur = 0.05) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + dur);
  g.gain.setValueAtTime(level, t); g.gain.setTargetAtTime(0, t, dur / 3);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur * 4);
}
const jitter = (x, k = 0.12) => x * (1 + (Math.random() * 2 - 1) * k);

const SOUNDS = {
  // a card set down on another: paper on paper, and the felt under it
  place(t) { burst(t, 0.03, jitter(1600), 'bandpass', 0.34, 0.9); thump(t, jitter(150), 0.08); },
  // a card turned face up: a quick snap
  flip(t) { burst(t, 0.016, jitter(3200), 'bandpass', 0.36, 1.6); },
  // a card up on its foundation: set down firmly, with a little ring of the pile
  up(t) { burst(t, 0.03, jitter(1900), 'bandpass', 0.36, 1); thump(t, jitter(190), 0.1); burst(t + 0.004, 0.02, jitter(5200), 'highpass', 0.05); },
  // off the stock: a slide
  draw(t) {
    const bq = burst(t, 0.07, 1200, 'bandpass', 0.22, 1.2);
    bq.frequency.setValueAtTime(1100, t); bq.frequency.exponentialRampToValueAtTime(3000, t + 0.08);
  },
  // the waste turned back over, and a new deal: a riffle
  shuffle(t) { for (let i = 0; i < 22; i++) burst(t + i * 0.022 + Math.random() * 0.008, 0.01, jitter(2800, 0.3), 'bandpass', 0.14 + 0.08 * Math.sin(i / 7), 1.4); },
  // it will not go there: two dull taps
  no(t) { thump(t, 110, 0.08, 0.04); thump(t + 0.09, 100, 0.06, 0.04); },
  // case closed: the stamp
  closed(t) { thump(t, 70, 0.2, 0.25); burst(t, 0.06, 900, 'lowpass', 0.2); burst(t + 0.01, 0.03, 2400, 'bandpass', 0.1); },
};

export const sound = {
  wake() { boot(); },
  play(kind, delay = 0) {
    if (!on.sound || !ac || ac.state !== 'running' || !SOUNDS[kind]) return;
    SOUNDS[kind](ac.currentTime + 0.005 + delay);
  },
  // the master's level now, in dBFS (peak and RMS over the last 43 ms): for checking the mix from the console
  level() {
    if (!meter) return null;
    const d = new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(d);
    let pk = 0, sq = 0; for (const x of d) { pk = Math.max(pk, Math.abs(x)); sq += x * x; }
    const db = (x) => Math.round(20 * Math.log10(Math.max(x, 1e-6)) * 10) / 10;
    return { state: ac.state, peak: db(pk), rms: db(Math.sqrt(sq / d.length)) };
  },
  set(prefs) { on.sound = prefs.sound !== false; on.rain = prefs.rain !== false; setRain(); },
};
