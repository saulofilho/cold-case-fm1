// COLD DECK: windows drawn by Cellframe (docs/vendor/cellframe, theme cold-case) on a desk over the table.
//   dialog({ title, lines, buttons, tone, still }) → Promise of the pressed button's value (or the cancel value)
// `lines` are box lines (text, '---' for a rule); buttons are { label, key, value, default, cancel }.
const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

let desk = null;
export function getDesk() {
  if (!desk) {
    desk = document.createElement('div');
    desk.className = 'cf-desk deck-desk';
    desk.dataset.cfTheme = 'cold-case';
    document.body.append(desk);
  }
  return desk;
}
export const anyOpen = () => !!desk && [...desk.children].some((w) => !w.hidden);

// a window built from markup; resolves with { win, done } where done() closes and removes it
export async function openWindow({ title, html, tone, still, id, shadow = true }) {
  const d = getDesk();
  const win = document.createElement('pre');
  win.className = 'tui';
  Object.assign(win.dataset, { tui: 'window', x: 'center', y: 'center' });
  if (still) win.dataset.steps = '1';
  if (tone) win.dataset.cfTone = tone;
  if (shadow) win.dataset.shadow = '';
  win.dataset.modal = '';
  win.dataset.title = title;
  if (id) win.id = id;
  win.hidden = true;
  win.innerHTML = html;
  d.append(win);
  d.classList.add('dim');
  await new Promise((r) => requestAnimationFrame(r)); // let Cellframe draw it once
  await window.Cellframe.open(win);
  let gone = false;
  const done = async () => {
    if (gone) return;
    gone = true;
    await window.Cellframe.close(win);
    win.remove();
    if (!anyOpen()) d.classList.remove('dim');
  };
  win.addEventListener('cf-close', () => { if (!gone) { gone = true; win.remove(); if (!anyOpen()) d.classList.remove('dim'); } });
  return { win, done };
}

export function buttonRow(buttons) {
  return '::center ' + buttons.map((b) =>
    `<button data-tui="button" data-hotkey="${b.key || b.label[0].toLowerCase()}"${b.default ? ' data-default' : ''}${b.cancel ? ' data-cancel' : ''} data-value="${esc(b.value)}">${esc(b.label)}</button>`).join(' ');
}

export async function dialog({ title, lines = [], buttons, tone, still }) {
  const cancel = (buttons.find((b) => b.cancel) || buttons.at(-1)).value;
  const html = [...lines.map(esc), '', buttonRow(buttons)].join('\n');
  const { win, done } = await openWindow({ title, html, tone, still });
  return new Promise((resolve) => {
    let settled = false;
    const finish = (v) => { if (settled) return; settled = true; resolve(v); done(); };
    win.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-value]');
      if (b) finish(b.dataset.value);
    });
    win.addEventListener('cf-close', () => finish(cancel));
  });
}

export const ask = (question, opts = {}) =>
  dialog({
    title: opts.title || 'COLD DECK',
    lines: Array.isArray(question) ? question : [question],
    buttons: [{ label: opts.yes || 'Yes', key: 'y', value: 'yes', default: true }, { label: opts.no || 'No', key: 'n', value: 'no', cancel: true }],
    still: opts.still,
  }).then((v) => v === 'yes');
