/*
 * BMI Calculator — 100% client-side.
 * Body Mass Index with WHO categories, ideal weight range, metric/imperial toggle,
 * color-coded gauge, copy/print/clear. No uploads, no sign-up, runs locally.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Your Details</h3>
          <div style="display:flex;gap:6px;">
            <button type="button" id="bmi-unit-metric" style="padding:6px 12px;border-radius:8px;border:1px solid var(--accent,#6366f1);background:var(--accent,#6366f1);color:#fff;font-size:0.82rem;cursor:pointer;">Metric (kg/cm)</button>
            <button type="button" id="bmi-unit-imperial" style="padding:6px 12px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.82rem;cursor:pointer;">Imperial (lbs/ft)</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;">
          <label style="font-size:0.85rem;">Sex
            <select id="bmi-sex" style="${selectStyle}">
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Prefer not to say</option>
            </select>
          </label>
          <label style="font-size:0.85rem;">Age (years)
            <input id="bmi-age" type="number" min="2" max="120" value="30" style="${inputStyle}">
          </label>
          <label id="bmi-weight-label" style="font-size:0.85rem;">Weight (kg)
            <input id="bmi-weight" type="number" min="10" max="500" step="0.1" value="72" style="${inputStyle}">
          </label>
          <div id="bmi-height-metric-wrap">
            <label style="font-size:0.85rem;">Height (cm)
              <input id="bmi-height-cm" type="number" min="50" max="250" value="175" style="${inputStyle}">
            </label>
          </div>
          <div id="bmi-height-imp-wrap" style="display:none;grid-template-columns:1fr 1fr;gap:8px;">
            <label style="font-size:0.85rem;">Height (ft)
              <input id="bmi-height-ft" type="number" min="2" max="9" value="5" style="${inputStyle}">
            </label>
            <label style="font-size:0.85rem;">Height (in)
              <input id="bmi-height-in" type="number" min="0" max="11" value="9" style="${inputStyle}">
            </label>
          </div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;margin-bottom:14px;">
          <div id="bmi-val-wrap" style="text-align:center;">
            <div style="font-size:0.8rem;opacity:0.75;text-transform:uppercase;letter-spacing:.06em;">Your BMI</div>
            <div id="bmi-val" style="font-size:2.6rem;font-weight:800;line-height:1;">—</div>
          </div>
          <div id="bmi-cat" style="padding:10px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:700;font-size:0.95rem;min-width:140px;text-align:center;">—</div>
        </div>

        <div id="bmi-gauge" style="height:14px;border-radius:999px;overflow:hidden;background:var(--border-outer);margin-bottom:10px;position:relative;">
          <div id="bmi-gauge-seg-uw" style="height:100%;width:18.5%;background:#eab308;"></div>
          <div id="bmi-gauge-seg-normal" style="height:100%;width:6.4%;background:#22c55e;"></div>
          <div id="bmi-gauge-seg-ow" style="height:100%;width:4.9%;background:#f59e0b;"></div>
          <div id="bmi-gauge-seg-obese" style="height:100%;background:#ef4444;"></div>
          <div id="bmi-gauge-needle" style="position:absolute;left:50%;top:0;width:2px;height:20px;background:#0f172a;border-radius:1px;transform:translateX(-50%);z-index:2;box-shadow:0 2px 4px rgba(0,0,0,0.3);"></div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;">Healthy Weight Range</div>
            <div id="bmi-range" style="font-size:1.2rem;font-weight:700;margin-top:4px;">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;">Weight Status</div>
            <div id="bmi-status" style="font-size:1rem;font-weight:700;margin-top:4px;">—</div>
          </div>
        </div>

        <p id="bmi-note" style="margin:0;font-size:0.85rem;color:var(--muted);"></p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:14px;min-width:0;">
        <p style="font-size:0.82rem;color:var(--muted);margin:0 0 10px;">BMI = weight ÷ height² (WHO adult categories). 100% calculated in your browser — nothing is stored or sent anywhere.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="bmi-copy" style="flex:1 1 140px;padding:10px 14px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.85rem;">Copy Result</button>
          <button type="button" id="bmi-print" style="flex:1 1 140px;padding:10px 14px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.85rem;">Print</button>
          <button type="button" id="bmi-reset" style="flex:1 1 140px;padding:10px 14px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.85rem;">Clear</button>
        </div>
      </section>
    </div>
  `;

  let unit = 'metric';
  const $ = (id) => container.querySelector('#' + id);

  const catColors = {
    underweight: '#eab308',
    normal: '#22c55e',
    overweight: '#f59e0b',
    obese: '#ef4444',
  };
  const catLabels = {
    underweight: 'Underweight',
    normal: 'Normal weight',
    overweight: 'Overweight',
    obese: 'Obese',
  };

  function setUnit(u) {
    unit = u;
    const metric = u === 'metric';
    $('bmi-unit-metric').style.background = metric ? 'var(--accent,#6366f1)' : 'var(--bg)';
    $('bmi-unit-metric').style.color = metric ? '#fff' : 'var(--text)';
    $('bmi-unit-imperial').style.background = metric ? 'var(--bg)' : 'var(--accent,#6366f1)';
    $('bmi-unit-imperial').style.color = metric ? 'var(--text)' : '#fff';
    // Only touch the label's text node; the #bmi-weight input lives inside this
    // label, so setting .textContent would destroy it.
    $('bmi-weight-label').childNodes[0].textContent = metric ? 'Weight (kg)' : 'Weight (lbs)';
    $('bmi-weight').value = metric
      ? (Number($('bmi-weight').value) * 0.45359237).toFixed(1)
      : (Number($('bmi-weight').value) / 0.45359237).toFixed(1);
    $('bmi-height-metric-wrap').style.display = metric ? 'block' : 'none';
    $('bmi-height-imp-wrap').style.display = metric ? 'none' : 'grid';
    calculate();
  }

  function category(bmi) {
    if (bmi < 18.5) return 'underweight';
    if (bmi < 25) return 'normal';
    if (bmi < 30) return 'overweight';
    return 'obese';
  }

  function calculate() {
    const sex = $('bmi-sex').value;
    const age = Math.max(2, Math.min(120, Number($('bmi-age').value) || 30));

    let weightKg, heightM;
    if (unit === 'metric') {
      weightKg = Number($('bmi-weight').value) || 72;
      heightM = (Number($('bmi-height-cm').value) || 175) / 100;
    } else {
      const lbs = Number($('bmi-weight').value) || 159;
      const ft = Number($('bmi-height-ft').value) || 5;
      const inc = Number($('bmi-height-in').value) || 9;
      weightKg = lbs * 0.45359237;
      heightM = (ft * 12 + inc) * 0.0254;
    }

    const bmi = weightKg / (heightM * heightM);
    const cat = category(bmi);
    const color = catColors[cat];

    // Healthy range for current height (BMI 18.5 - 24.9)
    const minKg = 18.5 * heightM * heightM;
    const maxKg = 24.9 * heightM * heightM;
    const showMin = unit === 'metric' ? minKg.toFixed(1) : (minKg / 0.45359237).toFixed(1);
    const showMax = unit === 'metric' ? maxKg.toFixed(1) : (maxKg / 0.45359237).toFixed(1);
    const rangeUnit = unit === 'metric' ? 'kg' : 'lbs';

    // Gauge needle position: clamp BMI 12-40 across the bar
    const pct = Math.min(100, Math.max(0, ((bmi - 12) / 28) * 100));
    $('bmi-gauge-needle').style.left = `${pct}%`;

    $('bmi-val').textContent = bmi.toFixed(1);
    $('bmi-val').style.color = color;
    $('bmi-cat').textContent = catLabels[cat];
    $('bmi-cat').style.background = `rgba(${hexRgb(color)},0.12)`;
    $('bmi-cat').style.color = color;
    $('bmi-cat').style.borderColor = `rgba(${hexRgb(color)},0.45)`;
    $('bmi-range').textContent = `${showMin} – ${showMax} ${rangeUnit}`;
    $('bmi-status').textContent = catLabels[cat];

    let note;
    if (cat === 'underweight') note = 'Below the healthy range. Consider speaking with a healthcare provider about nutrition.';
    else if (cat === 'normal') note = 'Within the healthy weight range. Keep up balanced eating and regular activity.';
    else if (cat === 'overweight') note = 'Above the healthy range. Small, steady changes in diet and activity can help.';
    else note = 'Well above the healthy range. A healthcare provider can help with a personal plan.';
    $('bmi-note').textContent = note;
  }

  function hexRgb(hex) {
    const v = hex.replace('#', '');
    return [
      parseInt(v.substring(0, 2), 16),
      parseInt(v.substring(2, 4), 16),
      parseInt(v.substring(4, 6), 16),
    ].join(',');
  }

  $('bmi-unit-metric').addEventListener('click', () => setUnit('metric'));
  $('bmi-unit-imperial').addEventListener('click', () => setUnit('imperial'));

  ['bmi-sex', 'bmi-age', 'bmi-weight', 'bmi-height-cm', 'bmi-height-ft', 'bmi-height-in'].forEach((id) => {
    $(id).addEventListener('input', calculate);
  });

  $('bmi-copy').addEventListener('click', () => {
    const text = `BMI: ${$('bmi-val').textContent} — ${$('bmi-cat').textContent}. Healthy range: ${$('bmi-range').textContent}.`;
    navigator.clipboard.writeText(text).then(() => {
      const old = $('bmi-copy').textContent;
      $('bmi-copy').textContent = 'Copied!';
      setTimeout(() => { $('bmi-copy').textContent = old; }, 1400);
    });
  });

  $('bmi-print').addEventListener('click', () => {
    window.print();
  });

  $('bmi-reset').addEventListener('click', () => {
    $('bmi-age').value = 30;
    if (unit === 'metric') {
      $('bmi-weight').value = 72;
      $('bmi-height-cm').value = 175;
    } else {
      $('bmi-weight').value = 159;
      $('bmi-height-ft').value = 5;
      $('bmi-height-in').value = 9;
    }
    calculate();
  });

  calculate();
}
