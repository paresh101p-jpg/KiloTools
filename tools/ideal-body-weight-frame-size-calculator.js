/**
 * Ideal Body Weight & Frame Size Calculator — 100% client-side.
 */

const STORAGE_KEY = 'toolsmaya_ibw_v1';
const DEFAULTS = { gender: 'male', heightCm: 175 };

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

  const wrap = el('div', 'ibw-wrap');
  wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';

  const topPanel = el('div');
  topPanel.style.cssText = panelStyle;
  const grid = el('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';

  const genderSel = el('select', 'ibw-gender');
  genderSel.style.cssText = inputStyle;
  [['male', 'Male'], ['female', 'Female']].forEach(([v, t]) => {
    const o = el('option'); o.value = v; o.textContent = t;
    genderSel.appendChild(o);
  });
  genderSel.value = state.gender;

  const heightInp = el('input', 'ibw-height');
  heightInp.type = 'number'; heightInp.min = '120'; heightInp.max = '230';
  heightInp.value = String(state.heightCm);
  heightInp.style.cssText = inputStyle;

  const addField = (labelText, inputEl) => {
    const box = el('div');
    const lab = el('label'); lab.textContent = labelText; lab.style.cssText = labelStyle;
    box.appendChild(lab); box.appendChild(inputEl);
    grid.appendChild(box);
  };

  addField('Gender', genderSel);
  addField('Height (cm)', heightInp);
  topPanel.appendChild(grid);
  wrap.appendChild(topPanel);

  const resPanel = el('div');
  resPanel.style.cssText = panelStyle;
  const resGrid = el('div');
  resGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;';

  const makeCard = (cls, title) => {
    const c = el('div');
    c.style.cssText = 'padding:12px;border:1px solid var(--border);border-radius:10px;background:var(--bg);';
    const t = el('div'); t.textContent = title; t.style.cssText = 'font-size:0.74rem;color:var(--muted);margin-bottom:4px;';
    const v = el('div', cls); v.style.cssText = 'font-size:1.15rem;font-weight:800;color:var(--text);';
    c.appendChild(t); c.appendChild(v);
    resGrid.appendChild(c);
    return v;
  };

  const devineVal = makeCard('ibw-devine', 'Devine Formula');
  const robinsonVal = makeCard('ibw-robinson', 'Robinson Formula');
  const millerVal = makeCard('ibw-miller', 'Miller Formula');
  const hamwiVal = makeCard('ibw-hamwi', 'Hamwi Formula');
  const bmiRangeVal = makeCard('ibw-bmi-range', 'Healthy BMI Range (18.5–24.9)');

  resPanel.appendChild(resGrid);
  wrap.appendChild(resPanel);
  container.appendChild(wrap);

  function render() {
    const cm = Math.max(120, Math.min(230, Number(state.heightCm) || 175));
    const inchesOver5Ft = Math.max(0, cm / 2.54 - 60);
    const isMale = state.gender === 'male';

    const devine = (isMale ? 50 : 45.5) + 2.3 * inchesOver5Ft;
    const robinson = (isMale ? 52 : 49) + (isMale ? 1.9 : 1.7) * inchesOver5Ft;
    const miller = (isMale ? 56.2 : 53.1) + (isMale ? 1.41 : 1.36) * inchesOver5Ft;
    const hamwi = (isMale ? 48 : 45.5) + (isMale ? 2.7 : 2.2) * inchesOver5Ft;

    const m = cm / 100;
    const lowKg = 18.5 * m * m;
    const highKg = 24.9 * m * m;

    const fmt = (kg) => `${kg.toFixed(1)} kg (${(kg * 2.20462).toFixed(0)} lb)`;
    devineVal.textContent = fmt(devine);
    robinsonVal.textContent = fmt(robinson);
    millerVal.textContent = fmt(miller);
    hamwiVal.textContent = fmt(hamwi);
    bmiRangeVal.textContent = `${lowKg.toFixed(1)} – ${highKg.toFixed(1)} kg`;
  }

  genderSel.addEventListener('change', () => { state.gender = genderSel.value; save(); render(); });
  heightInp.addEventListener('input', () => { state.heightCm = Number(heightInp.value) || 175; save(); render(); });

  render();
}
