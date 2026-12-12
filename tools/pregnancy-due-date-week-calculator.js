/**
 * Pregnancy Due Date & Week Calculator — 100% client-side.
 */

const STORAGE_KEY = 'toolsmaya_pregnancy_due_v1';

const inputStyle = 'width:100%;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;min-width:0;';
const panelStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const labelStyle = 'font-size:0.74rem;color:var(--muted);display:block;margin-bottom:4px;';

function el(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}

function defaultLmp() {
  const d = new Date();
  d.setDate(d.getDate() - 70);
  return d.toISOString().slice(0, 10);
}

function fmtDate(d) {
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function mount(container) {
  container.textContent = '';
  let state = { method: 'lmp', date: defaultLmp(), cycleLen: 28 };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) state = { ...state, ...JSON.parse(raw) };
  } catch (e) { /* ignore */ }

  const save = () => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  };

  const wrap = el('div', 'preg-wrap');
  wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';

  const topPanel = el('div');
  topPanel.style.cssText = panelStyle;
  const grid = el('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';

  const addField = (labelText, inputEl) => {
    const box = el('div');
    const lab = el('label'); lab.textContent = labelText; lab.style.cssText = labelStyle;
    box.appendChild(lab); box.appendChild(inputEl);
    grid.appendChild(box);
  };

  const methodSel = el('select', 'preg-method');
  methodSel.style.cssText = inputStyle;
  [
    ['lmp', 'First Day of Last Period (LMP)'],
    ['conception', 'Conception Date'],
    ['ivf3', 'IVF 3-Day Transfer'],
    ['ivf5', 'IVF 5-Day Transfer']
  ].forEach(([v, t]) => {
    const o = el('option'); o.value = v; o.textContent = t;
    methodSel.appendChild(o);
  });
  methodSel.value = state.method;

  const dateInp = el('input', 'preg-date');
  dateInp.type = 'date';
  dateInp.value = state.date;
  dateInp.style.cssText = inputStyle;

  const cycleInp = el('input', 'preg-cycle');
  cycleInp.type = 'number'; cycleInp.min = '21'; cycleInp.max = '45';
  cycleInp.value = String(state.cycleLen);
  cycleInp.style.cssText = inputStyle;

  addField('Calculation Method', methodSel);
  addField('Reference Date', dateInp);
  addField('Cycle Length (days, LMP only)', cycleInp);
  topPanel.appendChild(grid);
  wrap.appendChild(topPanel);

  const resPanel = el('div');
  resPanel.style.cssText = panelStyle;
  const resGrid = el('div');
  resGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';

  const makeCard = (cls, title) => {
    const c = el('div');
    c.style.cssText = 'padding:12px;border:1px solid var(--border);border-radius:10px;background:var(--bg);';
    const t = el('div'); t.textContent = title; t.style.cssText = 'font-size:0.74rem;color:var(--muted);margin-bottom:4px;';
    const v = el('div', cls); v.style.cssText = 'font-size:1.15rem;font-weight:800;color:var(--text);';
    c.appendChild(t); c.appendChild(v);
    resGrid.appendChild(c);
    return v;
  };

  const dueVal = makeCard('preg-due', 'Estimated Due Date');
  const ageVal = makeCard('preg-age', 'Gestational Age');
  const triVal = makeCard('preg-tri', 'Current Trimester');
  const remVal = makeCard('preg-rem', 'Days Remaining');

  resPanel.appendChild(resGrid);
  wrap.appendChild(resPanel);
  container.appendChild(wrap);

  function render() {
    const ref = new Date(`${state.date}T00:00:00`);
    if (Number.isNaN(ref.getTime())) return;
    const cycleAdj = (Number(state.cycleLen) || 28) - 28;
    const due = new Date(ref);
    if (state.method === 'lmp') due.setDate(due.getDate() + 280 + cycleAdj);
    else if (state.method === 'conception') due.setDate(due.getDate() + 266);
    else if (state.method === 'ivf3') due.setDate(due.getDate() + 263);
    else due.setDate(due.getDate() + 261);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const msDay = 86400000;
    const daysRemaining = Math.round((due.getTime() - today.getTime()) / msDay);
    const gestDays = Math.max(0, 280 - daysRemaining);
    const weeks = Math.floor(gestDays / 7);
    const days = gestDays % 7;

    let tri = '1st Trimester';
    if (weeks >= 28) tri = '3rd Trimester';
    else if (weeks >= 13) tri = '2nd Trimester';

    dueVal.textContent = fmtDate(due);
    ageVal.textContent = `${weeks}w ${days}d`;
    triVal.textContent = tri;
    remVal.textContent = daysRemaining >= 0 ? `${daysRemaining} days` : 'Past due date';
  }

  methodSel.addEventListener('change', () => { state.method = methodSel.value; save(); render(); });
  dateInp.addEventListener('input', () => { state.date = dateInp.value; save(); render(); });
  cycleInp.addEventListener('input', () => { state.cycleLen = Number(cycleInp.value) || 28; save(); render(); });

  render();
}
