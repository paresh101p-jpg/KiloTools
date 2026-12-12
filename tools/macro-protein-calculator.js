/**
 * Macro & Protein Calculator — 100% client-side.
 */

const STORAGE_KEY = 'toolsmaya_macro_calc_v1';
const DEFAULTS = {
  calories: 2200,
  weightKg: 75,
  goal: 'maintain',
  diet: 'balanced'
};

const DIET_SPLITS = {
  balanced: { p: 0.30, c: 0.40, f: 0.30, label: 'Balanced (30P / 40C / 30F)' },
  high_protein: { p: 0.40, c: 0.35, f: 0.25, label: 'High Protein (40P / 35C / 25F)' },
  low_carb: { p: 0.35, c: 0.20, f: 0.45, label: 'Low Carb (35P / 20C / 45F)' },
  keto: { p: 0.25, c: 0.05, f: 0.70, label: 'Keto (25P / 5C / 70F)' }
};

const GOAL_ADJ = {
  cut: { factor: 0.80, label: 'Fat Loss (-20%)' },
  maintain: { factor: 1.00, label: 'Maintenance (0%)' },
  bulk: { factor: 1.15, label: 'Lean Muscle Gain (+15%)' }
};

const inputStyle = 'width:100%;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;min-width:0;';
const panelStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const labelStyle = 'font-size:0.74rem;color:var(--muted);display:block;margin-bottom:4px;';

function el(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch (e) { /* ignore */ }
  return { ...DEFAULTS };
}

export function mount(container) {
  container.textContent = '';
  const state = loadState();
  const save = () => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  };

  const wrap = el('div', 'macro-wrap');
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

  const calInp = el('input', 'macro-cal');
  calInp.type = 'number'; calInp.min = '800'; calInp.max = '8000'; calInp.value = String(state.calories);
  calInp.style.cssText = inputStyle;

  const wtInp = el('input', 'macro-wt');
  wtInp.type = 'number'; wtInp.min = '30'; wtInp.max = '250'; wtInp.value = String(state.weightKg);
  wtInp.style.cssText = inputStyle;

  const goalSel = el('select', 'macro-goal');
  goalSel.style.cssText = inputStyle;
  Object.entries(GOAL_ADJ).forEach(([k, v]) => {
    const o = el('option'); o.value = k; o.textContent = v.label;
    goalSel.appendChild(o);
  });
  goalSel.value = state.goal;

  const dietSel = el('select', 'macro-diet');
  dietSel.style.cssText = inputStyle;
  Object.entries(DIET_SPLITS).forEach(([k, v]) => {
    const o = el('option'); o.value = k; o.textContent = v.label;
    dietSel.appendChild(o);
  });
  dietSel.value = state.diet;

  addField('Daily Maintenance Calories (TDEE)', calInp);
  addField('Body Weight (kg)', wtInp);
  addField('Goal', goalSel);
  addField('Macro Split', dietSel);
  topPanel.appendChild(grid);
  wrap.appendChild(topPanel);

  const resPanel = el('div');
  resPanel.style.cssText = panelStyle;
  const resGrid = el('div');
  resGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;';

  const makeCard = (cls, title, color) => {
    const c = el('div');
    c.style.cssText = 'padding:12px;border:1px solid var(--border);border-radius:10px;background:var(--bg);';
    const t = el('div'); t.textContent = title; t.style.cssText = 'font-size:0.74rem;color:var(--muted);margin-bottom:4px;';
    const v = el('div', cls); v.style.cssText = `font-size:1.25rem;font-weight:800;color:${color || 'var(--text)'};`;
    const sub = el('div', `${cls}-sub`); sub.style.cssText = 'font-size:0.75rem;color:var(--muted);margin-top:2px;';
    c.appendChild(t); c.appendChild(v); c.appendChild(sub);
    resGrid.appendChild(c);
    return { v, sub };
  };

  const targetCard = makeCard('macro-target', 'Target Calories', 'var(--primary)');
  const proCard = makeCard('macro-protein', 'Protein / day', '#10b981');
  const carbCard = makeCard('macro-carbs', 'Carbs / day', '#3b82f6');
  const fatCard = makeCard('macro-fats', 'Fats / day', '#f59e0b');

  resPanel.appendChild(resGrid);
  wrap.appendChild(resPanel);
  container.appendChild(wrap);

  function render() {
    const baseCal = Math.max(800, Number(state.calories) || 2200);
    const wt = Math.max(30, Number(state.weightKg) || 75);
    const adj = GOAL_ADJ[state.goal] || GOAL_ADJ.maintain;
    const split = DIET_SPLITS[state.diet] || DIET_SPLITS.balanced;

    const targetCal = Math.round(baseCal * adj.factor);
    const pGrams = Math.round((targetCal * split.p) / 4);
    const cGrams = Math.round((targetCal * split.c) / 4);
    const fGrams = Math.round((targetCal * split.f) / 9);

    targetCard.v.textContent = `${targetCal.toLocaleString()} kcal`;
    targetCard.sub.textContent = adj.label;
    proCard.v.textContent = `${pGrams}g`;
    proCard.sub.textContent = `${(pGrams / wt).toFixed(1)} g/kg • ${Math.round(split.p * 100)}%`;
    carbCard.v.textContent = `${cGrams}g`;
    carbCard.sub.textContent = `${Math.round(split.c * 100)}% of calories`;
    fatCard.v.textContent = `${fGrams}g`;
    fatCard.sub.textContent = `${Math.round(split.f * 100)}% of calories`;
  }

  calInp.addEventListener('input', () => { state.calories = Number(calInp.value) || 2200; save(); render(); });
  wtInp.addEventListener('input', () => { state.weightKg = Number(wtInp.value) || 75; save(); render(); });
  goalSel.addEventListener('change', () => { state.goal = goalSel.value; save(); render(); });
  dietSel.addEventListener('change', () => { state.diet = dietSel.value; save(); render(); });

  render();
}
