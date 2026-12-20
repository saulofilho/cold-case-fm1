// COLD DECK: rain on the window behind the table. Thin slanting streaks in COLD CASE's dark grey, drawn on a
// canvas under everything, at a low frame rate. It stops (and the canvas clears) whenever `live()` says so:
// rain off, or reduced motion.
export function startRain(cv, live) {
  const ctx = cv.getContext('2d');
  let drops = [], last = 0, w = 0, h = 0, dpr = 1;
  const size = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const n = Math.round((w * h) / 9000);
    drops = Array.from({ length: n }, () => drop(Math.random() * h));
  };
  const drop = (y = -20) => ({ x: Math.random() * (w + 200) - 100, y, l: 6 + Math.random() * 16, v: 260 + Math.random() * 260, a: 0.25 + Math.random() * 0.5 });
  addEventListener('resize', size);
  size();
  let was = false;
  function frame(t) {
    requestAnimationFrame(frame);
    const on = live();
    if (!on) { if (was) { ctx.clearRect(0, 0, cv.width, cv.height); was = false; } last = t; return; }
    was = true;
    if (t - last < 40) return; // about 25 frames a second is plenty for rain
    const dt = Math.min(0.1, (t - last) / 1000); last = t;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    for (const d of drops) {
      d.y += d.v * dt; d.x -= d.v * dt * 0.18;
      if (d.y - d.l > h) Object.assign(d, drop());
      ctx.strokeStyle = `rgba(59, 56, 50, ${d.a})`;
      ctx.beginPath(); ctx.moveTo(Math.round(d.x) + 0.5, d.y); ctx.lineTo(Math.round(d.x + d.l * 0.18) + 0.5, d.y - d.l); ctx.stroke();
    }
  }
  requestAnimationFrame(frame);
}
