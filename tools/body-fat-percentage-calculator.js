/**
 * Body Fat Percentage Calculator (U.S. Navy & BMI Method) — 100% client-side.
 */

const STORAGE_KEY = 'toolsmaya_body_fat_v1';
const DEFAULTS = {
  unit: 'metric',
  gender: 'male',
  age: 30,
  weightKg: 78,
  heightCm: 178,
  neckCm: 38,
  waistCm: 84,
  hipCm: 96,
  weightLb: 172,
  heightIn: 70,
  neckIn: 15,
  waistIn: 33,
  hipIn: 38
};

const inputStyle = 'width:100%;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;min-width:0;';
const panelStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const labelStyle = 'font-size:0.74rem;color:var(--muted);display:block;margin-bottom:4px;';
const btnStyle = 'padding:9px 13px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.84rem;font-weight:600;cursor:pointer;';

function el(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}

function num(v, fb) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : fb;
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch (e) { /* ignore */ }
  return { ...DEFAULTS };
}

function getCategory(bf, gender) {
  if (gender === 'male') {
    if (bf < 6) return ['Essential Fat', '#3b82f6'];
    if (bf < 14) return ['Athletes', '#10b981'];
    if (bf < 18) return ['Fitness', '#22c55e'];
    if (bf < 25) return ['Average', '#f59e0b'];
    return ['Obese', '#ef4444'];
  }
  if (bf < 14) return ['Essential Fat', '#3b82f6'];
  if (bf < 21) return ['Athletes', '#10b981'];
  if (bf < 25) return ['Fitness', '#22c55e'];
  if (bf < 32) return ['Average', '#f59e0b'];
  return ['Obese', '#ef4444'];
}

export function mount(container) {
  container.textContent = '';
  const state = loadState();
  const save = () => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  };

  const wrap = el('div', 'bf-wrap');
  wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';

  const topPanel = el('div');
  topPanel.style.cssText = panelStyle;

  const controls = el('div');
  controls.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:12px;';

  const unitSel = el('select', 'bf-unit');
  unitSel.style.cssText = inputStyle;
  [['metric', 'Metric (kg / cm)'], ['imperial', 'Imperial (lb / in)']].forEach(([val, txt]) => {
    const o = el('option'); o.value = val; o.textContent = txt;
    unitSel.appendChild(o);
  });
  unitSel.value = state.unit;

  const genderSel = el('select', 'bf-gender');
  genderSel.style.cssText = inputStyle;
  [['male', 'Male'], ['female', 'Female']].forEach(([val, txt]) => {
    const o = el('option'); o.value = val; o.textContent = txt;
    genderSel.appendChild(o);
  });
  genderSel.value = state.gender;

  const ageInp = el('input', 'bf-age');
  ageInp.type = 'number'; ageInp.min = '10'; ageInp.max = '100'; ageInp.value = String(state.age);
  ageInp.style.cssText = inputStyle;

  const addField = (parent, labelText, inputEl) => {
    const box = el('div');
    const lab = el('label'); lab.textContent = labelText; lab.style.cssText = labelStyle;
    box.appendChild(lab); box.appendChild(inputEl);
    parent.appendChild(box);
  };

  addField(controls, 'Units', unitSel);
  addField(controls, 'Gender', genderSel);
  addField(controls, 'Age (years)', ageInp);
  topPanel.appendChild(controls);

  const measureGrid = el('div');
  measureGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px;';
  topPanel.appendChild(measureGrid);

  const resetBtn = el('button', 'bf-reset');
  resetBtn.type = 'button';
  resetBtn.textContent = 'Reset Defaults';
  resetBtn.style.cssText = btnStyle + 'margin-top:12px;';
  topPanel.appendChild(resetBtn);
  wrap.appendChild(topPanel);

  const resPanel = el('div');
  resPanel.style.cssText = panelStyle;
  const resGrid = el('div');
  resGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;';

  const makeCard = (cls, title) => {
    const c = el('div');
    c.style.cssText = 'padding:12px;border:1px solid var(--border);border-radius:10px;background:var(--bg);min-width:0;';
    const t = el('div'); t.textContent = title; t.style.cssText = 'font-size:0.74rem;color:var(--muted);margin-bottom:4px;';
    const v = el('div', cls); v.style.cssText = 'font-size:1.25rem;font-weight:800;color:var(--text);';
    c.appendChild(t); c.appendChild(v);
    resGrid.appendChild(c);
    return v;
  };

  const navyVal = makeCard('bf-navy', 'Body Fat (U.S. Navy)');
  const catVal = makeCard('bf-cat', 'Fitness Category');
  const fatMassVal = makeCard('bf-fat-mass', 'Body Fat Mass');
  const leanMassVal = makeCard('bf-lean-mass', 'Lean Body Mass');
  const bmiBfVal = makeCard('bf-bmi-est', 'BMI-Based Estimate');

  resPanel.appendChild(resGrid);
  wrap.appendChild(resPanel);
  container.appendChild(wrap);

  function buildInputs() {
    measureGrid.textContent = '';
    const isMetric = state.unit === 'metric';
    const fields = [
      [isMetric ? 'weightKg' : 'weightLb', isMetric ? 'Weight (kg)' : 'Weight (lb)'],
      [isMetric ? 'heightCm' : 'heightIn', isMetric ? 'Height (cm)' : 'Height (in)'],
      [isMetric ? 'neckCm' : 'neckIn', isMetric ? 'Neck (cm)' : 'Neck (in)'],
      [isMetric ? 'waistCm' : 'waistIn', isMetric ? 'Waist (cm)' : 'Waist (in)']
    ];
    if (state.gender === 'female') {
      fields.push([isMetric ? 'hipCm' : 'hipIn', isMetric ? 'Hip (cm)' : 'Hip (in)']);
    }
    fields.forEach(([key, label]) => {
      const inp = el('input', `bf-inp-${key}`);
      inp.type = 'number'; inp.step = '0.1'; inp.min = '1';
      inp.value = String(state[key]);
      inp.style.cssText = inputStyle;
      inp.addEventListener('input', () => {
        state[key] = num(inp.value, state[key]);
        save();
        render();
      });
      addField(measureGrid, label, inp);
    });
  }

  function render() {
    const isMetric = state.unit === 'metric';
    const weightKg = isMetric ? state.weightKg : state.weightLb * 0.45359237;
    const heightCm = isMetric ? state.heightCm : state.heightIn * 2.54;
    const neckCm = isMetric ? state.neckCm : state.neckIn * 2.54;
    const waistCm = isMetric ? state.waistCm : state.waistIn * 2.54;
    const hipCm = isMetric ? state.hipCm : state.hipIn * 2.54;

    let bf = 0;
    if (state.gender === 'male') {
      const diff = Math.max(1, waistCm - neckCm);
      bf = 495 / (1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(heightCm)) - 450;
    } else {
      const sum = Math.max(1, waistCm + hipCm - neckCm);
      bf = 495 / (1.29579 - 0.35004 * Math.log10(sum) + 0.22100 * Math.log10(heightCm)) - 450;
    }
    bf = Math.max(2, Math.min(65, bf));

    const bmi = weightKg / Math.pow(heightCm / 100, 2);
    const bmiBf = Math.max(2, Math.min(65, 1.2 * bmi + 0.23 * state.age - (state.gender === 'male' ? 16.2 : 5.4)));

    const fatKg = weightKg * (bf / 100);
    const leanKg = weightKg - fatKg;
    const unitLabel = isMetric ? 'kg' : 'lb';
    const factor = isMetric ? 1 : 2.20462;

    const [catName, catColor] = getCategory(bf, state.gender);
    navyVal.textContent = `${bf.toFixed(1)}%`;
    catVal.textContent = catName;
    catVal.style.color = catColor;
    fatMassVal.textContent = `${(fatKg * factor).toFixed(1)} ${unitLabel}`;
    leanMassVal.textContent = `${(leanKg * factor).toFixed(1)} ${unitLabel}`;
    bmiBfVal.textContent = `${bmiBf.toFixed(1)}%`;
  }

  unitSel.addEventListener('change', () => {
    state.unit = unitSel.value;
    save();
    buildInputs();
    render();
  });
  genderSel.addEventListener('change', () => {
    state.gender = genderSel.value;
    save();
    buildInputs();
    render();
  });
  ageInp.addEventListener('input', () => {
    state.age = num(ageInp.value, 30);
    save();
    render();
  });
  resetBtn.addEventListener('click', () => {
    Object.assign(state, DEFAULTS);
    unitSel.value = state.unit;
    genderSel.value = state.gender;
    ageInp.value = String(state.age);
    save();
    buildInputs();
    render();
  });

  buildInputs();
  render();
}
