/**
 * Heart Rate Zone & VO2 Max Calculator (Karvonen Method) — 100% client-side.
 */

const STORAGE_KEY = 'toolsmaya_hr_zone_v1';
const DEFAULTS = { age: 30, restingHr: 62 };

const ZONES = [
  { name: 'Zone 1 — Recovery', min: 0.50, max: 0.60, color: '#3b82f6', desc: 'Warm-up, active recovery' },
  { name: 'Zone 2 — Fat Burn / Aerobic Base', min: 0.60, max: 0.70, color: '#10b981', desc: 'Endurance, fat oxidation' },
  { name: 'Zone 3 — Tempo / Cardio', min: 0.70, max: 0.80, color: '#f59e0b', desc: 'Aerobic fitness, stamina' },
  { name: 'Zone 4 — Lactate Threshold', min: 0.80, max: 0.90, color: '#f97316', desc: 'Speed, race pace' },
  { name: 'Zone 5 — VO2 Max / Peak', min: 0.90, max: 1.00, color: '#ef4444', desc: 'Maximal sprint effort' }
];

const inputStyle = 'width:100%;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;min-width:0;';
const panelStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const labelStyle = 'font-size:0.74rem;color:var(--muted);display:block;margin-bottom:4px;';

function el(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}

export function mount(container) {
  container.textContent = '';
  let state = { ...DEFAULTS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) state = { ...DEFAULTS, ...JSON.parse(raw) };
  } catch (e) { /* ignore */ }

  const save = () => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  };

  const wrap = el('div', 'hr-wrap');
  wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';

  const topPanel = el('div');
  topPanel.style.cssText = panelStyle;
  const grid = el('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';

  const ageInp = el('input', 'hr-age');
  ageInp.type = 'number'; ageInp.min = '10'; ageInp.max = '100'; ageInp.value = String(state.age);
  ageInp.style.cssText = inputStyle;

  const restInp = el('input', 'hr-rest');
  restInp.type = 'number'; restInp.min = '30'; restInp.max = '120'; restInp.value = String(state.restingHr);
  restInp.style.cssText = inputStyle;

  const addField = (labelText, inputEl) => {
    const box = el('div');
    const lab = el('label'); lab.textContent = labelText; lab.style.cssText = labelStyle;
    box.appendChild(lab); box.appendChild(inputEl);
    grid.appendChild(box);
  };

  addField('Age (years)', ageInp);
  addField('Resting Heart Rate (bpm)', restInp);
  topPanel.appendChild(grid);
  wrap.appendChild(topPanel);

  const summaryPanel = el('div');
  summaryPanel.style.cssText = panelStyle;
  const sumGrid = el('div');
  sumGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px;';

  const makeChip = (cls, title) => {
    const c = el('div');
    c.style.cssText = 'padding:10px;border:1px solid var(--border);border-radius:10px;background:var(--bg);';
    const t = el('div'); t.textContent = title; t.style.cssText = 'font-size:0.74rem;color:var(--muted);';
    const v = el('div', cls); v.style.cssText = 'font-size:1.2rem;font-weight:800;color:var(--text);margin-top:2px;';
    c.appendChild(t); c.appendChild(v);
    sumGrid.appendChild(c);
    return v;
  };

  const maxHrVal = makeChip('hr-max', 'Estimated Max HR');
  const hrrVal = makeChip('hr-reserve', 'Heart Rate Reserve');
  const vo2Val = makeChip('hr-vo2', 'Est. VO2 Max');
  summaryPanel.appendChild(sumGrid);

  const zonesList = el('div', 'hr-zones');
  zonesList.style.cssText = 'display:grid;gap:8px;';
  summaryPanel.appendChild(zonesList);

  wrap.appendChild(summaryPanel);
  container.appendChild(wrap);

  function render() {
    const age = Math.max(10, Math.min(100, Number(state.age) || 30));
    const rest = Math.max(30, Math.min(120, Number(state.restingHr) || 62));
    const maxHr = Math.round(208 - 0.7 * age);
    const hrr = Math.max(20, maxHr - rest);
    const vo2 = (15.3 * (maxHr / rest)).toFixed(1);

    maxHrVal.textContent = `${maxHr} bpm`;
    hrrVal.textContent = `${hrr} bpm`;
    vo2Val.textContent = `${vo2} mL/kg/min`;

    zonesList.textContent = '';
    ZONES.forEach((z) => {
      const low = Math.round(rest + hrr * z.min);
      const high = Math.round(rest + hrr * z.max);
      const row = el('div', 'hr-zone-row');
      row.style.cssText = `display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border-left:4px solid ${z.color};border-radius:8px;background:var(--bg);flex-wrap:wrap;`;
      const left = el('div');
      const title = el('div'); title.textContent = z.name; title.style.cssText = 'font-size:0.86rem;font-weight:700;color:var(--text);';
      const desc = el('div'); desc.textContent = z.desc; desc.style.cssText = 'font-size:0.74rem;color:var(--muted);';
      left.appendChild(title); left.appendChild(desc);

      const right = el('div'); right.textContent = `${low} – ${high} bpm`;
      right.style.cssText = `font-size:0.95rem;font-weight:800;color:${z.color};`;
      row.appendChild(left); row.appendChild(right);
      zonesList.appendChild(row);
    });
  }

  ageInp.addEventListener('input', () => { state.age = Number(ageInp.value) || 30; save(); render(); });
  restInp.addEventListener('input', () => { state.restingHr = Number(restInp.value) || 62; save(); render(); });

  render();
}
