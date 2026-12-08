/*
 * TDEE & Calorie Macro Calculator — 100% client-side.
 * BMR via Mifflin-St Jeor, Harris-Benedict (revised) or Katch-McArdle;
 * TDEE, daily calorie target, customizable macro split, macro presets,
 * per-meal breakdown, unit toggle, and shareable result link.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const btnStyle = 'padding:7px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.82rem;cursor:pointer;display:inline-flex;align-items:center;gap:6px;';
const presetBtnStyle = 'padding:6px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.78rem;cursor:pointer;white-space:nowrap;';

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Body & Activity Details</h3>
          <div style="display:flex;gap:6px;">
            <button type="button" id="tdee-unit-metric" style="padding:6px 12px;border-radius:8px;border:1px solid var(--accent,#6366f1);background:var(--accent,#6366f1);color:#fff;font-size:0.82rem;cursor:pointer;">Metric (kg/cm)</button>
            <button type="button" id="tdee-unit-imperial" style="padding:6px 12px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.82rem;cursor:pointer;">Imperial (lbs/ft)</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;">
          <label style="font-size:0.85rem;">Sex
            <select id="tdee-sex" style="${selectStyle}">
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </label>
          <label style="font-size:0.85rem;">Age (years)
            <input id="tdee-age" type="number" min="15" max="100" value="28" style="${inputStyle}">
          </label>
          <label id="tdee-weight-label" style="font-size:0.85rem;">Weight (kg)
            <input id="tdee-weight" type="number" min="30" max="300" step="0.1" value="72" style="${inputStyle}">
          </label>
          <div id="tdee-height-metric-wrap">
            <label style="font-size:0.85rem;">Height (cm)
              <input id="tdee-height-cm" type="number" min="100" max="250" value="175" style="${inputStyle}">
            </label>
          </div>
          <div id="tdee-height-imp-wrap" style="display:none;grid-template-columns:1fr 1fr;gap:8px;">
            <label style="font-size:0.85rem;">Height (ft)
              <input id="tdee-height-ft" type="number" min="3" max="8" value="5" style="${inputStyle}">
            </label>
            <label style="font-size:0.85rem;">Height (in)
              <input id="tdee-height-in" type="number" min="0" max="11" value="9" style="${inputStyle}">
            </label>
          </div>
          <label style="font-size:0.85rem;">Activity Level
            <select id="tdee-activity" style="${selectStyle}">
              <option value="1.2">Sedentary (desk job, little exercise)</option>
              <option value="1.375">Lightly Active (1–3 days/week)</option>
              <option value="1.55" selected>Moderately Active (3–5 days/week)</option>
              <option value="1.725">Very Active (6–7 days/week)</option>
              <option value="1.9">Extra Active (athlete / physical job)</option>
            </select>
          </label>
          <label style="font-size:0.85rem;">BMR Formula
            <select id="tdee-formula" style="${selectStyle}">
              <option value="mifflin" selected>Mifflin-St Jeor</option>
              <option value="harris">Harris-Benedict (revised)</option>
              <option value="katch">Katch-McArdle (needs body fat %)</option>
            </select>
          </label>
          <div id="tdee-bodyfat-wrap">
            <label style="font-size:0.85rem;">Body Fat (%)
              <input id="tdee-bodyfat" type="number" min="5" max="60" step="0.1" value="20" style="${inputStyle}">
            </label>
          </div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Goal & Macros</h3>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;">
          <label style="font-size:0.85rem;">Daily Goal
            <select id="tdee-goal" style="${selectStyle}">
              <option value="-500">Fat Loss (-500 kcal/day)</option>
              <option value="0" selected>Maintenance</option>
              <option value="300">Lean Muscle Gain (+300 kcal/day)</option>
              <option value="custom">Custom</option>
            </select>
          </label>
          <div id="tdee-custom-offset-wrap" style="display:none;">
            <label style="font-size:0.85rem;">Custom kcal/day
              <input id="tdee-custom-offset" type="number" min="-1000" max="1000" step="50" value="-500" style="${inputStyle}">
            </label>
          </div>
          <label style="font-size:0.85rem;">Macro Preset</label>
          <div id="tdee-presets" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-width:0;">
            <button type="button" id="tdee-preset-balanced" style="${presetBtnStyle}">Balanced (30/40/30)</button>
            <button type="button" id="tdee-preset-protein" style="${presetBtnStyle}">High Protein (40/30/30)</button>
            <button type="button" id="tdee-preset-lowcarb" style="${presetBtnStyle}">Low Carb (25/25/50)</button>
            <button type="button" id="tdee-preset-keto" style="${presetBtnStyle}">Keto (20/10/70)</button>
          </div>
          <label style="font-size:0.85rem;">Protein (%)
            <input id="tdee-macro-p" type="number" min="0" max="100" step="1" value="30" style="${inputStyle}">
          </label>
          <label style="font-size:0.85rem;">Carbs (%)
            <input id="tdee-macro-c" type="number" min="0" max="100" step="1" value="40" style="${inputStyle}">
          </label>
          <label style="font-size:0.85rem;">Fat (%)
            <input id="tdee-macro-f" type="number" min="0" max="100" step="1" value="30" style="${inputStyle}">
          </label>
          <label style="font-size:0.85rem;">Meals per day
            <select id="tdee-meals" style="${selectStyle}">
              <option value="1">1 meal</option>
              <option value="2">2 meals</option>
              <option value="3" selected>3 meals</option>
              <option value="4">4 meals</option>
              <option value="5">5 meals</option>
              <option value="6">6 meals</option>
            </select>
          </label>
          <div id="tdee-macro-warn" style="font-size:0.8rem;color:#ef4444;margin-top:8px;min-width:0;"></div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:16px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;">BMR (Resting)</div>
            <div id="tdee-bmr-val" style="font-size:1.35rem;font-weight:700;margin-top:4px;">—</div>
            <div id="tdee-formula-note" style="font-size:0.76rem;color:var(--muted);margin-top:4px;"></div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;">Maintenance (TDEE)</div>
            <div id="tdee-val" style="font-size:1.35rem;font-weight:700;margin-top:4px;">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--accent,#6366f1);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.85;">Daily Target</div>
            <div id="tdee-target-val" style="font-size:1.35rem;font-weight:700;margin-top:4px;color:var(--accent,#6366f1);">—</div>
          </div>
        </div>

        <h4 style="margin:0 0 8px;font-size:0.95rem;">Recommended Daily Macros</h4>
        <div style="display:flex;height:12px;border-radius:999px;overflow:hidden;margin-bottom:12px;background:var(--border-outer);" id="tdee-macro-bar">
          <div style="width:30%;background:#10b981;" title="Protein"></div>
          <div style="width:40%;background:#3b82f6;" title="Carbs"></div>
          <div style="width:30%;background:#f59e0b;" title="Fat"></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;">
            <div style="font-size:0.78rem;color:#10b981;font-weight:600;">Protein</div>
            <div id="tdee-protein-pct" style="font-size:1.15rem;font-weight:700;margin-top:2px;">—</div>
            <div id="tdee-protein-g" style="font-size:0.85rem;color:var(--muted);">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;">
            <div style="font-size:0.78rem;color:#3b82f6;font-weight:600;">Carbs</div>
            <div id="tdee-carbs-pct" style="font-size:1.15rem;font-weight:700;margin-top:2px;">—</div>
            <div id="tdee-carbs-g" style="font-size:0.85rem;color:var(--muted);">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;">
            <div style="font-size:0.78rem;color:#f59e0b;font-weight:600;">Fat</div>
            <div id="tdee-fat-pct" style="font-size:1.15rem;font-weight:700;margin-top:2px;">—</div>
            <div id="tdee-fat-g" style="font-size:0.85rem;color:var(--muted);">—</div>
          </div>
        </div>

        <h4 style="margin:18px 0 8px;font-size:0.95rem;">Per-Meal Split</h4>
        <div id="tdee-meals-wrap" style="display:grid;gap:8px;"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Share Result</h3>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0;">
          <input id="tdee-link" type="text" style="flex:1;min-width:0;padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.82rem;box-sizing:border-box;" readonly />
          <button id="tdee-copy-link" type="button" style="${btnStyle}">Copy Result Link</button>
          <button id="tdee-embed" type="button" style="${btnStyle}">&lt;/&gt; Embed</button>
        </div>
        <textarea id="tdee-embed-code" style="display:none;width:100%;min-width:0;padding:10px;margin-top:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.78rem;box-sizing:border-box;"></textarea>
      </section>
    </div>
  `;

  let unit = 'metric';
  const $ = (id) => container.querySelector('#' + id);

  const FORMULA_NOTE = {
    mifflin: 'Mifflin-St Jeor: 10 × weight + 6.25 × height − 5 × age + 5 (male) / −161 (female)',
    harris: 'Harris-Benedict (revised): men 66.47 + 13.75 × W + 5.00 × H − 6.76 × A; women 655.1 + 9.56 × W + 1.85 × H − 4.68 × A',
    katch: 'Katch-McArdle: 370 + 21.6 × lean body mass (lean mass = weight × (1 − body fat %))',
  };

  const PRESETS = {
    balanced: [30, 40, 30],
    protein: [40, 30, 30],
    lowcarb: [25, 25, 50],
    keto: [20, 10, 70],
  };

  function setPreset(key) {
    const [p, c, f] = PRESETS[key];
    $('tdee-macro-p').value = p;
    $('tdee-macro-c').value = c;
    $('tdee-macro-f').value = f;
    calculate();
  }
  $('tdee-preset-balanced').addEventListener('click', () => { setPreset('balanced'); markPreset('tdee-preset-balanced'); });
  $('tdee-preset-protein').addEventListener('click', () => { setPreset('protein'); markPreset('tdee-preset-protein'); });
  $('tdee-preset-lowcarb').addEventListener('click', () => { setPreset('lowcarb'); markPreset('tdee-preset-lowcarb'); });
  $('tdee-preset-keto').addEventListener('click', () => { setPreset('keto'); markPreset('tdee-preset-keto'); });

  function markPreset(activeId) {
    ['tdee-preset-balanced', 'tdee-preset-protein', 'tdee-preset-lowcarb', 'tdee-preset-keto'].forEach((id) => {
      const b = $(id);
      if (id === activeId) {
        b.style.borderColor = 'var(--accent,#6366f1)';
        b.style.color = 'var(--accent,#6366f1)';
        b.style.fontWeight = '600';
      } else {
        b.style.borderColor = 'var(--border-outer)';
        b.style.color = 'var(--text)';
        b.style.fontWeight = '400';
      }
    });
  }

  function setUnit(u) {
    unit = u;
    const metric = u === 'metric';
    $('tdee-unit-metric').style.background = metric ? 'var(--accent,#6366f1)' : 'var(--bg)';
    $('tdee-unit-metric').style.color = metric ? '#fff' : 'var(--text)';
    $('tdee-unit-imperial').style.background = metric ? 'var(--bg)' : 'var(--accent,#6366f1)';
    $('tdee-unit-imperial').style.color = metric ? 'var(--text)' : '#fff';
    $('tdee-weight-label').childNodes[0].textContent = `Weight (${metric ? 'kg' : 'lbs'})\n            `;
    const w = Number($('tdee-weight').value) || 0;
    $('tdee-weight').value = metric ? (w * 0.45359237).toFixed(1) : (w / 0.45359237).toFixed(1);
    $('tdee-height-metric-wrap').style.display = metric ? 'block' : 'none';
    $('tdee-height-imp-wrap').style.display = metric ? 'none' : 'grid';
  }

  $('tdee-unit-metric').addEventListener('click', () => { if (unit === 'metric') return; setUnit('metric'); calculate(); });
  $('tdee-unit-imperial').addEventListener('click', () => { if (unit === 'imperial') return; setUnit('imperial'); calculate(); });

  const formulaWrap = $('tdee-bodyfat-wrap');
  const goalSelect = $('tdee-goal');
  const customWrap = $('tdee-custom-offset-wrap');

  $('tdee-formula').addEventListener('change', () => {
    formulaWrap.style.display = $('tdee-formula').value === 'katch' ? 'block' : 'none';
    calculate();
  });
  goalSelect.addEventListener('change', () => {
    customWrap.style.display = goalSelect.value === 'custom' ? 'block' : 'none';
    calculate();
  });

  ['tdee-macro-p', 'tdee-macro-c', 'tdee-macro-f'].forEach((id) => {
    $(id).addEventListener('input', () => markPreset(null));
  });

  function calculate() {
    const sex = $('tdee-sex').value;
    const age = Math.max(15, Math.min(100, Number($('tdee-age').value) || 28));
    const rawWeight = Number($('tdee-weight').value) || 72;
    const weightKg = unit === 'metric' ? rawWeight : rawWeight * 0.45359237;

    let heightCm;
    if (unit === 'metric') {
      heightCm = Number($('tdee-height-cm').value) || 175;
    } else {
      const ft = Number($('tdee-height-ft').value) || 5;
      const inc = Number($('tdee-height-in').value) || 9;
      heightCm = (ft * 12 + inc) * 2.54;
    }

    const formula = $('tdee-formula').value;
    const bodyFat = Math.max(5, Math.min(60, Number($('tdee-bodyfat').value) || 20));
    let bmr;
    if (formula === 'katch') {
      const leanMass = weightKg * (1 - bodyFat / 100);
      bmr = 370 + 21.6 * leanMass;
    } else if (formula === 'harris') {
      if (sex === 'male') {
        bmr = 66.473 + 13.751 * weightKg + 5.0033 * heightCm - 6.7550 * age;
      } else {
        bmr = 655.0955 + 9.563 * weightKg + 1.8496 * heightCm - 4.6756 * age;
      }
    } else {
      bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161);
    }
    bmr = Math.max(500, bmr);

    const activity = Number($('tdee-activity').value) || 1.55;
    const tdee = bmr * activity;

    let offset;
    if (goalSelect.value === 'custom') {
      offset = Math.max(-1000, Math.min(1000, Number($('tdee-custom-offset').value) || -500));
    } else {
      offset = Number(goalSelect.value) || 0;
    }
    const target = Math.max(1200, Math.round(tdee + offset));

    const pPct = Math.max(0, Math.min(100, Number($('tdee-macro-p').value) || 30));
    const cPct = Math.max(0, Math.min(100, Number($('tdee-macro-c').value) || 40));
    const fPct = Math.max(0, Math.min(100, Number($('tdee-macro-f').value) || 30));

    const pGrams = Math.round((target * pPct / 100) / 4);
    const cGrams = Math.round((target * cPct / 100) / 4);
    const fGrams = Math.round((target * fPct / 100) / 9);

    $('tdee-bmr-val').textContent = `${Math.round(bmr).toLocaleString()} kcal`;
    $('tdee-val').textContent = `${Math.round(tdee).toLocaleString()} kcal`;
    $('tdee-target-val').textContent = `${target.toLocaleString()} kcal`;
    $('tdee-formula-note').textContent = FORMULA_NOTE[formula];

    $('tdee-macro-bar').children[0].style.width = `${(pPct / 100) * 100}%`;
    $('tdee-macro-bar').children[1].style.width = `${(cPct / 100) * 100}%`;
    $('tdee-macro-bar').children[2].style.width = `${(fPct / 100) * 100}%`;

    const totalPct = pPct + cPct + fPct;
    const warn = totalPct !== 100 ? `Macro percentages add up to ${totalPct}% — grams are still calculated from your target.` : '';
    $('tdee-macro-warn').textContent = warn;

    $('tdee-protein-pct').textContent = `${pPct}%`;
    $('tdee-carbs-pct').textContent = `${cPct}%`;
    $('tdee-fat-pct').textContent = `${fPct}%`;
    $('tdee-protein-g').textContent = `${pGrams.toLocaleString()} g`;
    $('tdee-carbs-g').textContent = `${cGrams.toLocaleString()} g`;
    $('tdee-fat-g').textContent = `${fGrams.toLocaleString()} g`;

    const meals = Math.max(1, Math.min(8, Number($('tdee-meals').value) || 3));
    const wrap = $('tdee-meals-wrap');
    wrap.innerHTML = '';
    for (let m = 1; m <= meals; m++) {
      const card = document.createElement('div');
      card.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;min-width:0;';
      card.innerHTML = `
        <strong style="font-size:0.82rem;color:var(--muted);white-space:nowrap;">Meal ${m}</strong>
        <span style="font-size:0.85rem;color:var(--muted);margin-left:auto;">${Math.round(target / meals).toLocaleString()} kcal</span>
        <span style="font-size:0.82rem;color:#10b981;margin-left:8px;">P ${Math.round(pGrams / meals)} g</span>
        <span style="font-size:0.82rem;color:#3b82f6;margin-left:8px;">C ${Math.round(cGrams / meals)} g</span>
        <span style="font-size:0.82rem;color:#f59e0b;margin-left:8px;">F ${Math.round(fGrams / meals)} g</span>
      `;
      wrap.appendChild(card);
    }

    updateShareLink();
  }

  function updateShareLink() {
    const p = new URLSearchParams();
    p.set('sex', $('tdee-sex').value);
    p.set('age', $('tdee-age').value);
    p.set('weight', $('tdee-weight').value);
    p.set('unit', unit);
    p.set('height-cm', $('tdee-height-cm').value);
    p.set('height-ft', $('tdee-height-ft').value);
    p.set('height-in', $('tdee-height-in').value);
    p.set('activity', $('tdee-activity').value);
    p.set('formula', $('tdee-formula').value);
    p.set('bodyfat', $('tdee-bodyfat').value);
    p.set('goal', $('tdee-goal').value);
    p.set('custom', $('tdee-custom-offset').value);
    p.set('mp', $('tdee-macro-p').value);
    p.set('mc', $('tdee-macro-c').value);
    p.set('mf', $('tdee-macro-f').value);
    p.set('meals', $('tdee-meals').value);
    const link = window.location.origin + window.location.pathname + '?tool=tdee-calorie-calculator&' + p.toString();
    $('tdee-link').value = link;
  }

  const inputs = ['tdee-sex', 'tdee-age', 'tdee-weight', 'tdee-height-cm', 'tdee-height-ft', 'tdee-height-in', 'tdee-activity', 'tdee-formula', 'tdee-bodyfat', 'tdee-goal', 'tdee-custom-offset', 'tdee-macro-p', 'tdee-macro-c', 'tdee-macro-f', 'tdee-meals'];
  inputs.forEach((id) => $(id).addEventListener('input', calculate));
  inputs.forEach((id) => $(id).addEventListener('change', calculate));

  $('tdee-copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('tdee-link').value);
      const btn = $('tdee-copy-link');
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = 'Copy Result Link'; }, 1500);
    } catch {
      $('tdee-copy-link').textContent = 'Copy Failed';
      setTimeout(() => { $('tdee-copy-link').textContent = 'Copy Result Link'; }, 1500);
    }
  });

  $('tdee-embed').addEventListener('click', () => {
    const ta = $('tdee-embed-code');
    const link = $('tdee-link').value;
    ta.value = `<iframe src="${link}" style="width:100%;height:720px;border:none;border-radius:14px;"></iframe>`;
    if (ta.style.display === 'none') {
      ta.style.display = 'block';
      ta.focus();
      ta.select();
    } else {
      ta.style.display = 'none';
    }
  });

  // Restore from shareable link
  try {
    const params = new URLSearchParams(window.location.search);
    const get = (key, def) => params.get(key) || def;
    if (params.has('tool') && params.get('tool') === 'tdee-calorie-calculator') {
      $('tdee-sex').value = get('sex', 'male');
      $('tdee-age').value = get('age', '28');
      $('tdee-weight').value = get('weight', '72');
      setUnit(get('unit', 'metric'));
      $('tdee-height-cm').value = get('height-cm', '175');
      $('tdee-height-ft').value = get('height-ft', '5');
      $('tdee-height-in').value = get('height-in', '9');
      $('tdee-activity').value = get('activity', '1.55');
      $('tdee-formula').value = get('formula', 'mifflin');
      $('tdee-bodyfat').value = get('bodyfat', '20');
      $('tdee-goal').value = get('goal', '0');
      $('tdee-custom-offset').value = get('custom', '-500');
      $('tdee-macro-p').value = get('mp', '30');
      $('tdee-macro-c').value = get('mc', '40');
      $('tdee-macro-f').value = get('mf', '30');
      $('tdee-meals').value = get('meals', '3');
      formulaWrap.style.display = $('tdee-formula').value === 'katch' ? 'block' : 'none';
      customWrap.style.display = $('tdee-goal').value === 'custom' ? 'block' : 'none';
      setPreset(null);
    }
  } catch {}

  calculate();
}
