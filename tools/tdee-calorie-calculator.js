/*
 * TDEE & Calorie Macro Calculator — 100% client-side.
 * Calculate BMR, Total Daily Energy Expenditure (TDEE), and daily macros.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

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

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;">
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
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-top:12px;">
          <label style="font-size:0.85rem;">Activity Level
            <select id="tdee-activity" style="${selectStyle}">
              <option value="1.2">Sedentary (desk job, little exercise)</option>
              <option value="1.375">Lightly Active (1–3 days/week)</option>
              <option value="1.55" selected>Moderately Active (3–5 days/week)</option>
              <option value="1.725">Very Active (6–7 days/week)</option>
              <option value="1.9">Extra Active (athlete / physical job)</option>
            </select>
          </label>
          <label style="font-size:0.85rem;">Goal
            <select id="tdee-goal" style="${selectStyle}">
              <option value="-500">Fat Loss (-500 kcal/day)</option>
              <option value="0" selected>Maintenance (0 kcal/day)</option>
              <option value="300">Lean Muscle Gain (+300 kcal/day)</option>
            </select>
          </label>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:16px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;">BMR (Resting)</div>
            <div id="tdee-bmr-val" style="font-size:1.35rem;font-weight:700;margin-top:4px;">—</div>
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

        <h4 style="margin:0 0 8px;font-size:0.95rem;">Recommended Daily Macros (30% Protein / 40% Carbs / 30% Fat)</h4>
        <div style="display:flex;height:12px;border-radius:999px;overflow:hidden;margin-bottom:12px;background:var(--border-outer);">
          <div style="width:30%;background:#10b981;" title="Protein 30%"></div>
          <div style="width:40%;background:#3b82f6;" title="Carbs 40%"></div>
          <div style="width:30%;background:#f59e0b;" title="Fat 30%"></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;">
            <div style="font-size:0.78rem;color:#10b981;font-weight:600;">Protein (30%)</div>
            <div id="tdee-protein" style="font-size:1.15rem;font-weight:700;margin-top:2px;">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;">
            <div style="font-size:0.78rem;color:#3b82f6;font-weight:600;">Carbs (40%)</div>
            <div id="tdee-carbs" style="font-size:1.15rem;font-weight:700;margin-top:2px;">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;">
            <div style="font-size:0.78rem;color:#f59e0b;font-weight:600;">Fat (30%)</div>
            <div id="tdee-fat" style="font-size:1.15rem;font-weight:700;margin-top:2px;">—</div>
          </div>
        </div>
      </section>
    </div>
  `;

  let unit = 'metric';
  const $ = (id) => container.querySelector('#' + id);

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

    const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161);
    const activity = Number($('tdee-activity').value) || 1.55;
    const tdee = bmr * activity;
    const goalOffset = Number($('tdee-goal').value) || 0;
    const target = Math.max(1200, Math.round(tdee + goalOffset));

    $('tdee-bmr-val').textContent = `${Math.round(bmr).toLocaleString()} kcal`;
    $('tdee-val').textContent = `${Math.round(tdee).toLocaleString()} kcal`;
    $('tdee-target-val').textContent = `${target.toLocaleString()} kcal`;

    $('tdee-protein').textContent = `${Math.round((target * 0.30) / 4)} g`;
    $('tdee-carbs').textContent = `${Math.round((target * 0.40) / 4)} g`;
    $('tdee-fat').textContent = `${Math.round((target * 0.30) / 9)} g`;
  }

  $('tdee-unit-metric').addEventListener('click', () => {
    if (unit === 'metric') return;
    unit = 'metric';
    $('tdee-unit-metric').style.background = 'var(--accent,#6366f1)';
    $('tdee-unit-metric').style.color = '#fff';
    $('tdee-unit-imperial').style.background = 'var(--bg)';
    $('tdee-unit-imperial').style.color = 'var(--text)';
    $('tdee-weight-label').childNodes[0].textContent = 'Weight (kg)\n            ';
    $('tdee-weight').value = (Number($('tdee-weight').value) * 0.45359237).toFixed(1);
    $('tdee-height-metric-wrap').style.display = 'block';
    $('tdee-height-imp-wrap').style.display = 'none';
    calculate();
  });

  $('tdee-unit-imperial').addEventListener('click', () => {
    if (unit === 'imperial') return;
    unit = 'imperial';
    $('tdee-unit-imperial').style.background = 'var(--accent,#6366f1)';
    $('tdee-unit-imperial').style.color = '#fff';
    $('tdee-unit-metric').style.background = 'var(--bg)';
    $('tdee-unit-metric').style.color = 'var(--text)';
    $('tdee-weight-label').childNodes[0].textContent = 'Weight (lbs)\n            ';
    $('tdee-weight').value = (Number($('tdee-weight').value) / 0.45359237).toFixed(1);
    $('tdee-height-metric-wrap').style.display = 'none';
    $('tdee-height-imp-wrap').style.display = 'grid';
    calculate();
  });

  ['tdee-sex', 'tdee-age', 'tdee-weight', 'tdee-height-cm', 'tdee-height-ft', 'tdee-height-in', 'tdee-activity', 'tdee-goal']
    .forEach((id) => $(id).addEventListener('input', calculate));

  calculate();
}
