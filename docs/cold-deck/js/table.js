// COLD DECK: the table. Lays the rules' state out on the page, and turns clicks and drags into moves.
// Everything the player does is a move in rules.js; the page only draws the state and keeps the history.
import { deal, apply, undo, legal, lifted, bestMove, autoMove, won, rankOf, suitOf } from './rules.js';
import { cardEl, cardName, setFace } from './cardview.js';
import { W, H, SUIT_GLYPH, isRed } from './deck.js';

const SAVE = 'cold-deck.game.v1';
const PREFS = 'cold-deck.prefs.v1';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function makeTable(board, hud, sfx = { play() {} }) {
  let s, hist = [], seed, draw, elapsed = 0, runningSince = 0, closed = false;
  let scale = 1, g = null;
  const prefs = { auto: true, still: false, sound: true, rain: true, deck: 'paper', ...JSON.parse(localStorage.getItem(PREFS) || '{}') };
  setFace(prefs.deck);
  // no motion when the system asks for less, or when the player turns it off here
  const calm = () => prefs.still || reduced.matches;
  const setCalm = () => document.documentElement.classList.toggle('calm', calm());
  setCalm();
  reduced.addEventListener('change', setCalm);
  const els = new Map(); // card number → element
  const slots = {};

  // ---- the game ----
  function start(n, d, groups = [], time = 0) {
    seed = n >>> 0; draw = d === 3 ? 3 : 1;
    s = deal(seed, draw); hist = []; elapsed = time; runningSince = 0; closed = false;
    for (const moves of groups) {
      const recs = [];
      for (const m of moves) { if (!legal(s, m)) break; recs.push(apply(s, m)); }
      hist.push({ moves, recs });
    }
    closed = won(s);
    build(); save(); hud.update(); hud.dealt?.(); hud.closed(closed);
    if (!groups.length) sfx.play('shuffle');
  }
  const newCase = (d = draw) => {
    const r = new Uint32Array(1); crypto.getRandomValues(r);
    start(1 + (r[0] % 99999), d);
  };
  const time = () => elapsed + (runningSince ? performance.now() - runningSince : 0);
  function save() {
    localStorage.setItem(SAVE, JSON.stringify({ seed, draw, groups: hist.map((h) => h.moves), elapsed: Math.round(time()) }));
  }
  function load() {
    const url = new URLSearchParams(location.search);
    if (url.has('case')) {
      const n = parseInt(url.get('case'), 10);
      if (n > 0) { history.replaceState(null, '', location.pathname); return start(n, +url.get('draw') === 3 ? 3 : 1); }
    }
    try {
      const g0 = JSON.parse(localStorage.getItem(SAVE));
      if (g0 && g0.seed) return start(g0.seed, g0.draw, g0.groups || [], g0.elapsed || 0);
    } catch { /* an old or broken save: deal a new case */ }
    newCase(1);
  }

  // one move from the player, then the safe moves up that follow it, as one step to undo
  function play(m) {
    if (closed || !legal(s, m)) return false;
    const step = { moves: [m], recs: [apply(s, m)] };
    if (prefs.auto) for (let a = autoMove(s); a; a = autoMove(s)) { step.moves.push(a); step.recs.push(apply(s, a)); }
    hist.push(step);
    if (!runningSince) runningSince = performance.now();
    voice(step);
    after();
    return true;
  }
  function takeBack() {
    const step = hist.pop();
    if (!step) return say('nothing to take back');
    say('took back a move');
    sfx.play('place');
    for (let i = step.recs.length - 1; i >= 0; i--) undo(s, step.recs[i]);
    if (closed) { closed = false; hud.closed(false); if (!runningSince) runningSince = performance.now(); }
    after();
  }
  function after() {
    if (!closed && won(s)) {
      closed = true;
      elapsed = time(); runningSince = 0;
      sfx.play('closed', 0.35);
      hud.closed(true, { fresh: true });
    }
    render(); save(); hud.update();
  }

  // what a step sounds like: each move in turn, a little apart, and the snap of a card turning up
  function voice(step) {
    step.moves.forEach((m, i) => {
      const r = step.recs[i], d = Math.min(i, 12) * 0.07;
      if (m.t === 'draw') sfx.play(r.recycled ? 'shuffle' : 'draw', d);
      else sfx.play(m.to[0] === 'f' ? 'up' : 'place', d);
      if (r.flipped) sfx.play('flip', d + 0.07);
    });
  }

  // ---- where everything goes ----
  function measure() {
    const dpr = window.devicePixelRatio || 1;
    const bw = board.clientWidth, bh = Math.max(320, innerHeight - board.getBoundingClientRect().top - 8);
    const gapK = 8 / 64; // the gap, in card widths
    const narrow = bw < 560; // a phone held upright: use the width, a little more tightly
    const raw = Math.min(bw / (7 * W + (narrow ? 4 : 8) * W * gapK), bh / (H * (narrow ? 3.1 : 3.6)), 3.5);
    // whole device pixels keep the pixel art sharp, unless that would lose more than a tenth of the size
    const k = Math.floor(raw * dpr);
    scale = k >= 1 && k / dpr >= raw * 0.9 ? k / dpr : raw;
    const gap = Math.max(2, Math.round(W * gapK * scale * (narrow ? 0.5 : 1))), cw = W * scale, ch = H * scale;
    const left = Math.max(0, Math.round((bw - (7 * cw + 6 * gap)) / 2));
    g = { gap, cw, ch, bh, col: (i) => left + i * (cw + gap), top: 0, tab: ch + gap * 2 };
    board.style.height = `${bh}px`;
  }
  // the spot of every card: { x, y, up, z }
  function spots() {
    const out = new Map(), { col, tab, ch } = g;
    s.stock.forEach((c, i) => out.set(c, { x: col(0), y: 0, up: false, z: i }));
    const fan = draw === 3 ? Math.round(14 * scale) : 0, wl = s.waste.length;
    s.waste.forEach((c, i) => out.set(c, { x: col(1) + Math.max(0, i - (wl - 3)) * fan, y: 0, up: true, z: i }));
    s.found.forEach((f, k) => f.forEach((c, i) => out.set(c, { x: col(3 + k), y: 0, up: true, z: i })));
    s.tableau.forEach((p, i) => {
      let dDown = Math.round(7 * scale), dUp = Math.round(24 * scale);
      const need = p.reduce((a, x, j) => a + (j < p.length - 1 ? (x.up ? dUp : dDown) : 0), 0) + ch;
      const room = g.bh - tab - 4;
      if (need > room) { const f = (room - ch) / (need - ch); dDown = Math.max(2, Math.floor(dDown * f)); dUp = Math.max(8, Math.floor(dUp * f)); }
      let y = tab;
      p.forEach((x, j) => { out.set(x.c, { x: col(i), y, up: x.up, z: j }); y += x.up ? dUp : dDown; });
    });
    return out;
  }

  function slot(name, x, y, label, text = '') {
    const el = document.createElement('div');
    el.className = 'slot'; el.dataset.slot = name;
    Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${g.cw}px`, height: `${g.ch}px` });
    el.setAttribute('aria-label', label);
    el.textContent = text;
    board.append(el);
    slots[name] = el;
  }
  function build() {
    measure();
    board.textContent = ''; els.clear();
    slot('stock', g.col(0), 0, 'stock: draw', '');
    slot('waste', g.col(1), 0, 'waste');
    for (let f = 0; f < 4; f++) {
      slot(`f${f}`, g.col(3 + f), 0, `foundation, ${['spades', 'hearts', 'diamonds', 'clubs'][f]}`, SUIT_GLYPH[f]);
      if (isRed(f)) slots[`f${f}`].classList.add('red');
    }
    for (let i = 0; i < 7; i++) slot(`t${i}`, g.col(i), g.tab, `pile ${i + 1}`);
    for (let c = 0; c < 52; c++) {
      const el = cardEl(rankOf(c), suitOf(c), scale, { down: true });
      el.dataset.c = c;
      board.append(el);
      els.set(c, el);
    }
    board.tabIndex = 0;
    board.setAttribute('role', 'application');
    board.setAttribute('aria-roledescription', 'card table');
    board.setAttribute('aria-label', 'the table. Arrow keys move between the piles, Enter picks cards up and puts them down, M moves them to the best place, Escape puts them back');
    board.classList.add('still');
    render();
    requestAnimationFrame(() => requestAnimationFrame(() => board.classList.remove('still')));
  }
  function render() {
    const at = spots();
    for (const [c, el] of els) {
      const p = at.get(c);
      el.style.left = `${p.x}px`; el.style.top = `${p.y}px`;
      el.style.zIndex = String((p.y > 0 ? 100 : 10) + p.z);
      el.classList.toggle('down', !p.up);
      el.setAttribute('aria-label', p.up ? cardName(rankOf(c), suitOf(c)) : 'a card, face down');
    }
    slots.stock.textContent = !s.stock.length && s.waste.length ? '↻' : '';
    slots.stock.classList.toggle('again', !s.stock.length && s.waste.length > 0);
    if (sel && !lifted(s, sel.from, sel.n)) sel = null;
    fix();
    showCursor();
  }

  // ---- what a card under the pointer stands for ----
  function source(c) {
    if (s.stock.includes(c)) return { stock: true };
    if (s.waste.at(-1) === c) return { from: ['w'], n: 1 };
    for (let f = 0; f < 4; f++) if (s.found[f].at(-1) === c) return { from: ['f', f], n: 1 };
    for (let i = 0; i < 7; i++) {
      const p = s.tableau[i], j = p.findIndex((x) => x.c === c);
      if (j >= 0 && p[j].up && lifted(s, ['t', i], p.length - j)) return { from: ['t', i], n: p.length - j, cards: p.slice(j).map((x) => x.c) };
    }
    return null;
  }
  const nudge = (el) => { sfx.play('no'); if (calm()) return; el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); };
  function click(c) {
    const src = source(c);
    if (!src) return;
    if (src.stock) return play({ t: 'draw' });
    const m = bestMove(s, src.from, src.n);
    if (!m || !play(m)) nudge(els.get(c));
  }

  // ---- pointer: a press that moves becomes a drag, one that does not is a click ----
  let press = null;
  board.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || closed) return;
    const el = e.target.closest('.card'), sl = e.target.closest('.slot');
    if (!el) { if (sl && sl.dataset.slot === 'stock') play({ t: 'draw' }); return; }
    const c = +el.dataset.c, src = source(c);
    if (!src) return;
    press = { c, src, x: e.clientX, y: e.clientY, dragging: false, id: e.pointerId };
    board.setPointerCapture(e.pointerId);
  });
  board.addEventListener('pointermove', (e) => {
    if (!press || e.pointerId !== press.id || press.src.stock) return;
    const dx = e.clientX - press.x, dy = e.clientY - press.y;
    if (!press.dragging && Math.hypot(dx, dy) < 5) return;
    const cards = press.src.cards || [press.c];
    if (!press.dragging) {
      press.dragging = true;
      press.els = cards.map((c) => els.get(c));
      press.els.forEach((el, i) => { el.classList.add('lifted'); el.style.zIndex = String(1000 + i); el.dataset.x = el.style.left; el.dataset.y = el.style.top; });
    }
    press.els.forEach((el) => { el.style.left = `${parseFloat(el.dataset.x) + dx}px`; el.style.top = `${parseFloat(el.dataset.y) + dy}px`; });
  });
  const release = (e) => {
    if (!press || e.pointerId !== press.id) return;
    const p = press; press = null;
    if (!p.dragging) return click(p.c);
    p.els.forEach((el) => el.classList.remove('lifted'));
    const lead = p.els[0].getBoundingClientRect();
    const to = dropTarget(lead, p.src);
    if (!to || !play({ t: 'move', from: p.src.from, to, n: p.src.n })) render();
  };
  board.addEventListener('pointerup', release);
  board.addEventListener('pointercancel', (e) => { if (press && press.dragging) { press = null; render(); } else press = null; });

  // the pile the dragged cards overlap most
  function dropTarget(r, src) {
    let best = null, area = 0;
    const piles = [];
    for (let f = 0; f < 4; f++) piles.push([['f', f], slots[`f${f}`]]);
    for (let i = 0; i < 7; i++) {
      const p = s.tableau[i];
      piles.push([['t', i], p.length ? els.get(p.at(-1).c) : slots[`t${i}`]]);
    }
    for (const [to, el] of piles) {
      if (src.from[0] === to[0] && src.from[1] === to[1]) continue;
      const b = el.getBoundingClientRect();
      const a = Math.max(0, Math.min(r.right, b.right) - Math.max(r.left, b.left)) * Math.max(0, Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top));
      if (a > area && legal(s, { t: 'move', from: src.from, to, n: src.n })) { area = a; best = to; }
    }
    return best;
  }

  // ---- the keyboard: a cursor over the piles, Enter to pick cards up and Enter again to put them down ----
  // spots: stock, waste, f0..f3 on the top row; t0..t6 below. In a pile the cursor sits on one face-up card.
  const TOP = ['stock', 'waste', null, 'f0', 'f1', 'f2', 'f3'];
  let cur = { spot: 't0', j: -1 }, sel = null, kb = false;
  const pileOf = (spot) => (spot[0] === 't' ? s.tableau[+spot[1]] : null);
  // the first face-up card that can be lifted with everything on it
  const firstUp = (i) => { const p = s.tableau[i]; for (let j = 0; j < p.length; j++) if (p[j].up && lifted(s, ['t', i], p.length - j)) return j; return p.length - 1; };
  function fix() { // keep the cursor on a card that is there
    const p = pileOf(cur.spot);
    if (!p) return;
    if (!p.length) { cur.j = -1; return; }
    const lo = firstUp(+cur.spot[1]);
    if (cur.j < lo || cur.j > p.length - 1) cur.j = p.length - 1;
  }
  const what = (spot, j) => {
    if (spot === 'stock') return s.stock.length ? `the stock, ${s.stock.length} cards` : s.waste.length ? 'the stock, empty: Enter turns the waste over' : 'the stock, empty';
    if (spot === 'waste') return s.waste.length ? `the waste, ${name(s.waste.at(-1))}` : 'the waste, empty';
    if (spot[0] === 'f') { const f = s.found[+spot[1]]; return `the ${['spades', 'hearts', 'diamonds', 'clubs'][+spot[1]]} foundation, ${f.length ? `up to ${name(f.at(-1))}` : 'empty'}`; }
    const p = pileOf(spot), hidden = p.filter((x) => !x.up).length;
    if (!p.length) return `pile ${+spot[1] + 1}, empty`;
    const n = p.length - j;
    return `pile ${+spot[1] + 1}, ${name(p[j].c)}${n > 1 ? ` and ${n - 1} on it` : ''}${hidden ? `, ${hidden} face down` : ''}`;
  };
  const name = (c) => cardName(rankOf(c), suitOf(c));
  function srcAt(spot, j) {
    if (spot === 'waste') return s.waste.length ? { from: ['w'], n: 1 } : null;
    if (spot[0] === 'f') return s.found[+spot[1]].length ? { from: ['f', +spot[1]], n: 1 } : null;
    if (spot[0] === 't') { const p = pileOf(spot); return p.length && lifted(s, ['t', +spot[1]], p.length - j) ? { from: ['t', +spot[1]], n: p.length - j } : null; }
    return null;
  }
  const toOf = (spot) => (spot[0] === 'f' ? ['f', +spot[1]] : spot[0] === 't' ? ['t', +spot[1]] : null);
  function key(e) {
    if (e.altKey || e.metaKey || e.ctrlKey) return false;
    const k = e.key;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' ', 'Escape', 'm', 'M'].includes(k)) return false;
    kb = true;
    fix();
    const top = cur.spot[0] !== 't';
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      const d = k === 'ArrowLeft' ? -1 : 1;
      if (top) { let i = TOP.indexOf(cur.spot); do i = (i + d + 7) % 7; while (!TOP[i]); cur = { spot: TOP[i], j: -1 }; }
      else cur = { spot: `t${(+cur.spot[1] + d + 7) % 7}`, j: Infinity };
      fix();
    } else if (k === 'ArrowUp') {
      const p = pileOf(cur.spot);
      if (p && p.length && cur.j > firstUp(+cur.spot[1])) cur.j--;
      else if (!top) { const i = +cur.spot[1]; cur = { spot: TOP[i] || 'waste', j: -1 }; }
    } else if (k === 'ArrowDown') {
      const p = pileOf(cur.spot);
      if (top) { const i = TOP.indexOf(cur.spot); cur = { spot: `t${i}`, j: Infinity }; }
      else if (p.length && cur.j < p.length - 1) cur.j++;
    } else if (k === 'Escape') {
      if (!sel) return false;
      sel = null; say('put back');
    } else if (k === 'm' || k === 'M') {
      const src = srcAt(cur.spot, cur.j);
      const m = src && bestMove(s, src.from, src.n);
      sel = null;
      if (m && play(m)) say(`moved to ${where(m.to)}`); else say('no place for it');
    } else { // Enter or Space
      if (cur.spot === 'stock' && !sel) { const turned = !s.stock.length; if (!play({ t: 'draw' })) say('nothing left to draw'); else say(turned ? 'the waste turned back over' : `drew: ${name(s.waste.at(-1))}`); }
      else if (!sel) {
        const src = srcAt(cur.spot, cur.j);
        if (!src) say('nothing to pick up there');
        else { sel = { ...src, spot: cur.spot }; say(`picked up ${src.n > 1 ? `${src.n} cards from ` : ''}${name(lifted(s, src.from, src.n)[0])}. Move to a pile and press Enter.`); }
      } else if (sel.spot === cur.spot) { sel = null; say('put back'); }
      else {
        const to = toOf(cur.spot), m = to && { t: 'move', from: sel.from, to, n: sel.n };
        if (m && legal(s, m)) { sel = null; play(m); cur.j = Infinity; say(`moved to ${where(to)}`); }
        else say('it will not go there');
      }
    }
    fix();
    if (!['Enter', ' ', 'm', 'M'].includes(k)) say(what(cur.spot, cur.j) + (sel ? ' (carrying cards)' : ''));
    showCursor();
    e.preventDefault();
    return true;
  }
  const where = (to) => (to[0] === 'f' ? `the ${['spades', 'hearts', 'diamonds', 'clubs'][to[1]]} foundation` : `pile ${to[1] + 1}`);
  let cursorEl = null;
  function showCursor() {
    if (!cursorEl) { cursorEl = document.createElement('div'); cursorEl.className = 'cursor'; cursorEl.setAttribute('aria-hidden', 'true'); }
    if (!cursorEl.isConnected) board.append(cursorEl);
    cursorEl.hidden = !kb;
    for (const el of els.values()) el.classList.remove('picked');
    if (sel) { const cards = lifted(s, sel.from, sel.n) || []; cards.forEach((c) => els.get(c).classList.add('picked')); }
    if (!kb) return;
    let el = slots[cur.spot];
    const p = pileOf(cur.spot);
    if (p && p.length) el = els.get(p[Math.max(0, cur.j)].c);
    else if (cur.spot === 'waste' && s.waste.length) el = els.get(s.waste.at(-1));
    else if (cur.spot[0] === 'f' && s.found[+cur.spot[1]].length) el = els.get(s.found[+cur.spot[1]].at(-1));
    else if (cur.spot === 'stock' && s.stock.length) el = els.get(s.stock.at(-1));
    Object.assign(cursorEl.style, { left: el.style.left, top: el.style.top, width: `${g.cw}px`, height: `${g.ch}px` });
    cursorEl.classList.toggle('carry', !!sel);
  }
  board.addEventListener('keydown', key);
  board.addEventListener('pointerdown', () => { if (kb || sel) { kb = false; sel = null; showCursor(); } }, true);
  let sayT = 0;
  const say = (text) => { const live = hud.live; if (!live) return; clearTimeout(sayT); live.textContent = ''; sayT = setTimeout(() => { live.textContent = text; }, 30); };

  // every card that can go up now, safe or not: the end of a case, in one step
  function allUp() {
    if (closed) return;
    const step = { moves: [], recs: [] };
    for (let again = true; again;) {
      again = false;
      for (const from of [['w'], ...[0, 1, 2, 3, 4, 5, 6].map((i) => ['t', i])]) {
        const c = lifted(s, from, 1);
        if (!c) continue;
        const m = { t: 'move', from, to: ['f', suitOf(c[0])], n: 1 };
        if (legal(s, m)) { step.moves.push(m); step.recs.push(apply(s, m)); again = true; }
      }
    }
    if (!step.moves.length) return say('nothing can go up');
    hist.push(step);
    if (!runningSince) runningSince = performance.now();
    say(`${step.moves.length} card${step.moves.length > 1 ? 's' : ''} up`);
    voice(step);
    after();
  }

  let t = 0;
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(build, 120); });

  return {
    load, newCase, play, takeBack, allUp,
    redeal: () => start(seed, draw),
    setDraw: (d) => start(seed, d),
    open: (n) => start(n, draw),
    setAuto: (on) => { prefs.auto = on; localStorage.setItem(PREFS, JSON.stringify(prefs)); if (on) { const step = { moves: [], recs: [] }; for (let a = autoMove(s); a; a = autoMove(s)) { step.moves.push(a); step.recs.push(apply(s, a)); } if (step.moves.length) { hist.push(step); voice(step); after(); } } },
    setSound: (k, on) => { prefs[k] = on; localStorage.setItem(PREFS, JSON.stringify(prefs)); sfx.set?.(prefs); hud.update(); },
    get prefs() { return { ...prefs }; },
    setDeck: (f) => { prefs.deck = f === 'ink' ? 'ink' : 'paper'; localStorage.setItem(PREFS, JSON.stringify(prefs)); setFace(prefs.deck); build(); hud.update(); },
    setStill: (on) => { prefs.still = on; localStorage.setItem(PREFS, JSON.stringify(prefs)); setCalm(); },
    get state() { return s; },
    get info() { return { seed, draw, moves: hist.length, time: time(), closed, auto: prefs.auto, still: prefs.still, systemStill: reduced.matches, canUndo: hist.length > 0 }; },
  };
}
