/*
 * BMI Calculator — 100% client-side.
 * Body Mass Index with WHO categories, ideal weight range, metric/imperial toggle,
 * color-coded gauge, copy/print/clear. No uploads, no sign-up, runs locally.
 *
 * Upgraded with:
 *   - Child & Teen BMI (ages 2–19): CDC-style percentile cut-offs, interpolated,
 *     approximate screening note (not medical diagnosis).
 *   - Pregnancy BMI indicator: pre-pregnancy BMI class + IOM 2009 weight-gain range.
 *   - BMI trend & history tracker: localStorage "kt-bmi-history" (max 30), list +
 *     SVG sparkline, Clear history.
 *   - Detailed health risk breakdown + optional waist circumference thresholds.
 *   - Alternative indices: Ponderal Index (kg/m³) and Body Adiposity Index (BAI).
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

        <!-- Child & Teen fields (ages 2–19) -->
        <div id="bmi-child-wrap" style="display:none;margin-top:12px;padding:12px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;">
          <div style="font-size:0.8rem;opacity:0.75;text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px;">Child &amp; Teen (ages 2–19)</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;">
            <label style="font-size:0.85rem;">Sex for CDC chart
              <select id="bmi-child-sex" style="${selectStyle}">
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </label>
            <label style="font-size:0.85rem;">Age years
              <input id="bmi-child-age-y" type="number" min="2" max="19" value="10" style="${inputStyle}">
            </label>
            <label style="font-size:0.85rem;">Age months
              <input id="bmi-child-age-m" type="number" min="0" max="11" value="0" style="${inputStyle}">
            </label>
            <label style="font-size:0.85rem;">Height (cm)
              <input id="bmi-child-height-cm" type="number" min="50" max="250" step="0.1" value="140" style="${inputStyle}">
            </label>
            <div id="bmi-child-height-imp-wrap" style="display:none;grid-template-columns:1fr 1fr;gap:8px;content-visibility:auto;">
              <label style="font-size:0.85rem;">Height (ft)
                <input id="bmi-child-height-ft" type="number" min="2" max="7" value="4" style="${inputStyle}">
              </label>
              <label style="font-size:0.85rem;">Height (in)
                <input id="bmi-child-height-in" type="number" min="0" max="11" value="7" style="${inputStyle}">
              </label>
            </div>
            <label style="font-size:0.85rem;">Weight (kg)
              <input id="bmi-child-weight-kg" type="number" min="5" max="200" step="0.1" value="35" style="${inputStyle}">
            </label>
            <div id="bmi-child-weight-imp-wrap" style="display:none;grid-template-columns:1fr 1fr;gap:8px;content-visibility:auto;">
              <label style="font-size:0.85rem;">Weight (lbs)
                <input id="bmi-child-weight-lbs" type="number" min="10" max="500" step="0.1" value="77" style="${inputStyle}">
              </label>
            </div>
          </div>
          <p id="bmi-child-note" style="margin:8px 0 0;font-size:0.8rem;color:var(--muted);"></p>
        </div>
      </section>

      <!-- Pregnancy indicator fields -->
      <section id="bmi-pregnancy-wrap" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="font-size:0.8rem;opacity:0.75;text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;">Pregnancy BMI Indicator (pre-pregnancy)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;">
          <label style="font-size:0.85rem;">Pre-pregnancy weight (kg)
            <input id="bmi-preg-weight-kg" type="number" min="30" max="300" step="0.1" value="65" style="${inputStyle}">
          </label>
          <div id="bmi-preg-weight-imp-wrap" style="display:none;grid-template-columns:1fr 1fr;gap:8px;content-visibility:auto;">
            <label style="font-size:0.85rem;">Weight (lbs)
              <input id="bmi-preg-weight-lbs" type="number" min="60" max="700" step="0.1" value="143" style="${inputStyle}">
            </label>
          </div>
          <label style="font-size:0.85rem;">Height (cm)
            <input id="bmi-preg-height-cm" type="number" min="120" max="220" step="0.1" value="165" style="${inputStyle}">
          </label>
          <div id="bmi-preg-height-imp-wrap" style="display:none;grid-template-columns:1fr 1fr;gap:8px;content-visibility:auto;">
            <label style="font-size:0.85rem;">Height (ft)
              <input id="bmi-preg-height-ft" type="number" min="3" max="7" value="5" style="${inputStyle}">
            </label>
            <label style="font-size:0.85rem;">Height (in)
              <input id="bmi-preg-height-in" type="number" min="0" max="11" value="5" style="${inputStyle}">
            </label>
          </div>
        </div>
        <p id="bmi-preg-note" style="margin:8px 0 0;font-size:0.8rem;color:var(--muted);"></p>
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

      <!-- Child & Teen result -->
      <section id="bmi-child-result-wrap" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="font-size:0.8rem;opacity:0.75;text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px;">CDC Percentile (ages 2–19)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:10px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;">BMI Percentile</div>
            <div id="bmi-child-pct" style="font-size:1.4rem;font-weight:800;margin-top:4px;">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;">CDC Category</div>
            <div id="bmi-child-cat" style="font-size:1rem;font-weight:700;margin-top:4px;">—</div>
          </div>
        </div>
        <p id="bmi-child-disclaimer" style="margin:0;font-size:0.78rem;color:var(--muted);">Approximate screening only — not a medical diagnosis. Consult a pediatrician or healthcare provider.</p>
      </section>

      <!-- Pregnancy result -->
      <section id="bmi-preg-result-wrap" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="font-size:0.8rem;opacity:0.75;text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px;">Pre-pregnancy Weight Gain (IOM 2009)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:10px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;">Pre-pregnancy BMI class</div>
            <div id="bmi-preg-class" style="font-size:1rem;font-weight:700;margin-top:4px;">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;">Recommended total gain</div>
            <div id="bmi-preg-gain" style="font-size:1.1rem;font-weight:700;margin-top:4px;">—</div>
          </div>
        </div>
        <p id="bmi-preg-disclaimer" style="margin:0;font-size:0.78rem;color:var(--muted);">Not medical advice — ranges are for singleton pregnancy; discuss with your obstetrician or midwife.</p>
      </section>

      <!-- Health risk breakdown -->
      <section id="bmi-risk-wrap" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="font-size:0.8rem;opacity:0.75;text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;">Health Risk Breakdown (by BMI class)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:10px;">
          <label style="font-size:0.85rem;">Waist circumference (cm)
            <input id="bmi-waist-cm" type="number" min="20" max="250" step="0.1" placeholder="optional" style="${inputStyle}">
          </label>
          <div id="bmi-waist-imp-wrap" style="display:none;grid-template-columns:1fr 1fr;gap:8px;content-visibility:auto;">
            <label style="font-size:0.85rem;">Waist (in)
              <input id="bmi-waist-in" type="number" min="5" max="100" step="0.1" placeholder="optional" style="${inputStyle}">
            </label>
          </div>
        </div>
        <div id="bmi-risks" style="margin-bottom:8px;"></div>
        <p id="bmi-waist-note" style="margin:0;font-size:0.78rem;color:var(--muted);">Elevated risk thresholds: men &gt;102 cm (40 in), women &gt;88 cm (35 in). Waist measure is optional; static information only, not a diagnosis.</p>
      </section>

      <!-- Alternative indices -->
      <section id="bmi-alt-wrap" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="font-size:0.8rem;opacity:0.75;text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px;">Alternative Indices</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:10px;">
          <label style="font-size:0.85rem;">Hip circumference (cm)
            <input id="bmi-hip-cm" type="number" min="20" max="250" step="0.1" placeholder="optional (for BAI)" style="${inputStyle}">
          </label>
          <div id="bmi-hip-imp-wrap" style="display:none;grid-template-columns:1fr 1fr;gap:8px;content-visibility:auto;">
            <label style="font-size:0.85rem;">Hip (in)
              <input id="bmi-hip-in" type="number" min="5" max="100" step="0.1" placeholder="optional (for BAI)" style="${inputStyle}">
            </label>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;">Ponderal Index</div>
            <div id="bmi-pi" style="font-size:1.3rem;font-weight:700;margin-top:4px;">—</div>
            <div style="font-size:0.75rem;opacity:0.7;margin-top:3px;">kg/m³</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;">Body Adiposity Index</div>
            <div id="bmi-bai" style="font-size:1.3rem;font-weight:700;margin-top:4px;">—</div>
            <div style="font-size:0.75rem;opacity:0.7;margin-top:3px;">% body fat estimate</div>
          </div>
        </div>
      </section>

      <!-- History tracker -->
      <section id="bmi-history-wrap" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div style="font-size:0.8rem;opacity:0.75;text-transform:uppercase;letter-spacing:.06em;">BMI Trend &amp; History</div>
          <button type="button" id="bmi-history-clear" style="padding:6px 12px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.82rem;cursor:pointer;">Clear history</button>
        </div>
        <div id="bmi-spark" style="height:90px;width:100%;display:flex;align-items:flex-end;justify-content:space-between;gap:4px;padding:8px 0;border-bottom:1px solid var(--border-outer);margin-bottom:8px;min-width:0;"></div>
        <div id="bmi-history-list" style="max-height:220px;overflow:auto;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);font-size:0.8rem;"></div>
        <p id="bmi-history-empty" style="margin:6px 0 0;font-size:0.8rem;color:var(--muted);">No saved results yet. Calculate a BMI to add it here.</p>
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

  // ---------------- unit toggle ----------------
  function setUnit(u) {
    unit = u;
    const metric = u === 'metric';
    $('bmi-unit-metric').style.background = metric ? 'var(--accent,#6366f1)' : 'var(--bg)';
    $('bmi-unit-metric').style.color = metric ? '#fff' : 'var(--text)';
    $('bmi-unit-imperial').style.background = metric ? 'var(--bg)' : 'var(--accent,#6366f1)';
    $('bmi-unit-imperial').style.color = metric ? 'var(--text)' : '#fff';
    $('bmi-weight-label').childNodes[0].textContent = metric ? 'Weight (kg)' : 'Weight (lbs)';
    const wVal = Number($('bmi-weight').value) || 0;
    $('bmi-weight').value = (metric ? wVal * 0.45359237 : wVal / 0.45359237).toFixed(1);
    $('bmi-height-metric-wrap').style.display = metric ? 'block' : 'none';
    $('bmi-height-imp-wrap').style.display = metric ? 'none' : 'grid';

    // Child fields
    const childMetric = metric;
    const cHcm = Number($('bmi-child-height-cm').value) || 0;
    const cWkg = Number($('bmi-child-weight-kg').value) || 0;
    if (!childMetric) {
      const totalIn = cHcm / 2.54;
      $('bmi-child-height-ft').value = Math.floor(totalIn / 12).toFixed(0);
      $('bmi-child-height-in').value = (totalIn % 12).toFixed(1);
      $('bmi-child-weight-lbs').value = (cWkg / 0.45359237).toFixed(1);
    } else {
      const totalLbs = Number($('bmi-child-weight-lbs').value) || 0;
      const totalIn2 = Number($('bmi-child-height-ft').value) * 12 + Number($('bmi-child-height-in').value);
      $('bmi-child-height-cm').value = (totalIn2 * 2.54).toFixed(1);
      $('bmi-child-weight-kg').value = (totalLbs * 0.45359237).toFixed(1);
    }
    $('bmi-child-height-cm').parentElement.style.display = childMetric ? 'block' : 'none';
    $('bmi-child-height-imp-wrap').style.display = childMetric ? 'none' : 'grid';
    $('bmi-child-weight-kg').parentElement.style.display = childMetric ? 'block' : 'none';
    $('bmi-child-weight-imp-wrap').style.display = childMetric ? 'none' : 'grid';

    // Pregnancy fields
    const pKg = Number($('bmi-preg-weight-kg').value) || 0;
    $('bmi-preg-weight-kg').value = metric ? pKg.toFixed(1) : (pKg / 0.45359237).toFixed(1);
    $('bmi-preg-weight-lbs').value = metric ? (pKg / 0.45359237).toFixed(1) : pKg.toFixed(1);
    $('bmi-preg-weight-kg').parentElement.style.display = metric ? 'block' : 'none';
    $('bmi-preg-weight-imp-wrap').style.display = metric ? 'none' : 'grid';
    const pCm = Number($('bmi-preg-height-cm').value) || 0;
    if (!metric) {
      const totalIn = pCm / 2.54;
      const ft = Math.floor(totalIn / 12);
      const inch = totalIn % 12;
      $('bmi-preg-height-ft').value = ft.toFixed(0);
      $('bmi-preg-height-in').value = inch.toFixed(1);
    }
    $('bmi-preg-height-cm').parentElement.style.display = metric ? 'block' : 'none';
    $('bmi-preg-height-imp-wrap').style.display = metric ? 'none' : 'grid';

    calculate();
  }

  // ---------------- CDC percentile reference table ----------------
  // CDC BMI-for-age percentile cut-offs (5th, 85th, 95th) by sex and age (2–19).
  // Approximated from CDC growth charts; values interpolated between integer ages.
  const CDC_TABLE = {
    male: {
      2:  { p5: 14.2, p85: 17.9, p95: 19.1 },
      3:  { p5: 13.9, p85: 17.5, p95: 18.6 },
      4:  { p5: 13.7, p85: 17.2, p95: 18.3 },
      5:  { p5: 13.6, p85: 17.1, p95: 18.2 },
      6:  { p5: 13.6, p85: 17.2, p95: 18.4 },
      7:  { p5: 13.7, p85: 17.5, p95: 18.8 },
      8:  { p5: 13.9, p85: 18.0, p95: 19.4 },
      9:  { p5: 14.1, p85: 18.6, p95: 20.2 },
      10: { p5: 14.4, p85: 19.3, p95: 21.0 },
      11: { p5: 14.7, p85: 20.1, p95: 21.9 },
      12: { p5: 15.1, p85: 21.0, p95: 22.9 },
      13: { p5: 15.6, p85: 22.0, p95: 24.0 },
      14: { p5: 16.1, p85: 23.0, p95: 25.1 },
      15: { p5: 16.6, p85: 23.9, p95: 26.0 },
      16: { p5: 17.0, p85: 24.6, p95: 26.8 },
      17: { p5: 17.4, p85: 25.2, p95: 27.4 },
      18: { p5: 17.7, p85: 25.7, p95: 27.9 },
      19: { p5: 17.9, p85: 26.1, p95: 28.3 },
    },
    female: {
      2:  { p5: 14.1, p85: 17.7, p95: 18.8 },
      3:  { p5: 13.8, p85: 17.2, p95: 18.3 },
      4:  { p5: 13.6, p85: 16.9, p95: 18.0 },
      5:  { p5: 13.5, p85: 16.8, p95: 17.9 },
      6:  { p5: 13.5, p85: 16.9, p95: 18.1 },
      7:  { p5: 13.6, p85: 17.2, p95: 18.5 },
      8:  { p5: 13.8, p85: 17.7, p95: 19.1 },
      9:  { p5: 14.1, p85: 18.4, p95: 19.8 },
      10: { p5: 14.4, p85: 19.1, p95: 20.6 },
      11: { p5: 14.8, p85: 19.9, p95: 21.5 },
      12: { p5: 15.3, p85: 20.8, p95: 22.5 },
      13: { p5: 15.8, p85: 21.8, p95: 23.5 },
      14: { p5: 16.3, p85: 22.7, p95: 24.4 },
      15: { p5: 16.8, p85: 23.5, p95: 25.2 },
      16: { p5: 17.1, p85: 24.2, p95: 25.9 },
      17: { p5: 17.4, p85: 24.7, p95: 26.4 },
      18: { p5: 17.6, p85: 25.1, p95: 26.8 },
      19: { p5: 17.8, p85: 25.4, p95: 27.1 },
    },
  };

  function cdcInterpolate(sex, ageYears) {
    const table = CDC_TABLE[sex] || CDC_TABLE.male;
    const lo = Math.floor(ageYears);
    const hi = Math.ceil(ageYears);
    const frac = ageYears - lo;
    if (lo === hi || !(lo in table)) return table[hi] || table[lo] || null;
    const a = table[lo];
    const b = table[hi];
    if (!a || !b) return null;
    return {
      p5: a.p5 + (b.p5 - a.p5) * frac,
      p85: a.p85 + (b.p85 - a.p85) * frac,
      p95: a.p95 + (b.p95 - a.p95) * frac,
    };
  }

  function cdcCategory(bmi, cut) {
    if (bmi < cut.p5) return { cat: 'underweight', label: 'Underweight (<5th percentile)' };
    if (bmi < cut.p85) return { cat: 'healthy', label: 'Healthy weight (5th to <85th percentile)' };
    if (bmi < cut.p95) return { cat: 'overweight', label: 'Overweight (85th to <95th percentile)' };
    return { cat: 'obese', label: 'Obese (≥95th percentile)' };
  }

  // ---------------- pregnancy ----------------
  const IOM_RANGES = {
    underweight: { label: 'Underweight', kg: '12.5–18 kg', lb: '28–40 lb' },
    normal: { label: 'Normal weight', kg: '11.5–16 kg', lb: '25–35 lb' },
    overweight: { label: 'Overweight', kg: '7–11.5 kg', lb: '15–25 lb' },
    obese: { label: 'Obese', kg: '5–9 kg', lb: '11–20 lb' },
  };

  function pregnancyGain(bmi) {
    const cat = category(bmi);
    const r = IOM_RANGES[cat];
    return { cat: r.label, kg: r.kg, lb: r.lb };
  }

  // ---------------- health risk ----------------
  const RISK_BY_CLASS = {
    underweight: ['Nutritional deficiencies', 'Osteoporosis (bone loss)', 'Fertility issues', 'Weakened immune function'],
    normal: ['Baseline risk — maintain healthy habits'],
    overweight: ['Type 2 diabetes', 'Hypertension (high blood pressure)', 'Sleep apnea', 'Joint stress (knees/hips)', 'High cholesterol'],
    obese: ['Type 2 diabetes', 'Hypertension', 'Sleep apnea', 'Joint stress', 'Cardiovascular disease', 'Certain cancers', 'Fatty liver disease'],
  };

  // ---------------- alternative indices ----------------
  function ponderalIndex(weightKg, heightM) {
    return weightKg / (heightM * heightM * heightM);
  }
  function baiIndex(hipM, heightM) {
    return hipM / (heightM ** 1.5) - 18;
  }

  // ---------------- history ----------------
  const HISTORY_KEY = 'kt-bmi-history';
  const HISTORY_MAX = 30;

  function historyLoad() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch { return []; }
  }
  function historySave(arr) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(arr.slice(0, HISTORY_MAX)));
    } catch {}
  }
  function historyAdd(bmi, catLabel) {
    const arr = historyLoad();
    const entry = {
      date: new Date().toISOString().slice(0, 10),
      bmi: Number(bmi.toFixed(1)),
      cat: catLabel,
    };
    arr.unshift(entry);
    historySave(arr);
    renderHistory();
  }
  function historyClear() {
    try { localStorage.removeItem(HISTORY_KEY); } catch {}
    renderHistory();
  }
  function renderHistory() {
    const arr = historyLoad();
    const list = $('bmi-history-list');
    const empty = $('bmi-history-empty');
    const spark = $('bmi-spark');
    if (!list || !empty || !spark) return;
    if (arr.length === 0) {
      empty.style.display = '';
      list.innerHTML = '';
      spark.innerHTML = '';
      return;
    }
    empty.style.display = 'none';
    list.innerHTML = arr.map((e) => {
      const safeDate = String(e.date || '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c] || c));
      const safeCat = String(e.cat || '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c] || c));
      const safeBmi = String(e.bmi || '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c] || c));
      return `<div style="padding:8px 10px;border-bottom:1px solid var(--border-outer);display:flex;justify-content:space-between;align-items:center;min-width:0;">
        <div style="min-width:0;overflow:hidden;">
          <div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${safeDate} — BMI ${safeBmi}</div>
          <div style="font-size:0.72rem;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${safeCat}</div>
        </div>
      </div>`;
    }).join('');

    // Sparkline
    const values = arr.map((e) => Number(e.bmi)).filter((v) => !isNaN(v));
    const minV = Math.min(...values);
    const maxV = Math.max(...values);
    const range = maxV - minV || 1;
    const barCount = Math.max(values.length, 1);
    const rects = values.map((v, i) => {
      const h = 20 + ((v - minV) / range) * 60;
      const x = i * (100 / barCount);
      const w = 90 / barCount;
      return `<rect x="${x}" y="${90 - h}" width="${w}" height="${h}" fill="var(--accent,#6366f1)" rx="1">` +
        `<animate attributeName="height" values="0;${h}" dur="0.6s" fill="freeze"/>` +
        `</rect>`;
    }).join('');
    spark.innerHTML = `<svg width="100%" height="90" viewBox="0 0 100 100" preserveAspectRatio="none" style="display:block;">
      ${rects}
    </svg>`;
  }

  // ---------------- helpers ----------------
  function hexRgb(hex) {
    const v = hex.replace('#', '');
    return [
      parseInt(v.substring(0, 2), 16),
      parseInt(v.substring(2, 4), 16),
      parseInt(v.substring(4, 6), 16),
    ].join(',');
  }

  function category(bmi) {
    if (bmi < 18.5) return 'underweight';
    if (bmi < 25) return 'normal';
    if (bmi < 30) return 'overweight';
    return 'obese';
  }

  // ---------------- main calculation ----------------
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

    // ---- Child & Teen ----
    const childAgeY = Number($('bmi-child-age-y').value) || 10;
    const childAgeM = Number($('bmi-child-age-m').value) || 0;
    const childAge = childAgeY + childAgeM / 12;
    const childInRange = childAge >= 2 && childAge <= 19;
    const childWrap = $('bmi-child-wrap');
    const childResult = $('bmi-child-result-wrap');
    if (childWrap) childWrap.style.display = childInRange ? '' : 'none';
    if (childResult) childResult.style.display = childInRange ? '' : 'none';

    if (childInRange) {
      let cWeightKg, cHeightM;
      if (unit === 'metric') {
        cWeightKg = Number($('bmi-child-weight-kg').value) || 35;
        cHeightM = (Number($('bmi-child-height-cm').value) || 140) / 100;
      } else {
        const cLbs = Number($('bmi-child-weight-lbs').value) || 77;
        const cFt = Number($('bmi-child-height-ft').value) || 4;
        const cIn = Number($('bmi-child-height-in').value) || 7;
        cWeightKg = cLbs * 0.45359237;
        cHeightM = (cFt * 12 + cIn) * 0.0254;
      }
      const cBmi = cWeightKg / (cHeightM * cHeightM);
      const cut = cdcInterpolate($('bmi-child-sex').value, childAge);
      const cdc = cdcCategory(cBmi, cut);
      const cColor = catColors[cdc.cat] || '#64748b';

      $('bmi-child-pct').textContent = cdc.label;
      $('bmi-child-pct').style.color = cColor;
      $('bmi-child-cat').textContent = cBmi.toFixed(1) + ' (approx.)';
      $('bmi-child-cat').style.color = cColor;
      $('bmi-child-note').textContent = 'Approximate screening only — not a medical diagnosis. Consult a pediatrician or healthcare provider.';
    }

    // ---- Pregnancy ----
    const pregWrap = $('bmi-pregnancy-wrap');
    const pregResult = $('bmi-preg-result-wrap');
    const showPreg = sex === 'female';
    if (pregWrap) pregWrap.style.display = showPreg ? '' : 'none';
    if (pregResult) pregResult.style.display = showPreg ? '' : 'none';
    if (showPreg) {
      let pWeightKg, pHeightM;
      if (unit === 'metric') {
        pWeightKg = Number($('bmi-preg-weight-kg').value) || 65;
        pHeightM = (Number($('bmi-preg-height-cm').value) || 165) / 100;
      } else {
        const pLbs = Number($('bmi-preg-weight-lbs').value) || 143;
        const pFt = Number($('bmi-preg-height-ft').value) || 5;
        const pIn = Number($('bmi-preg-height-in').value) || 5;
        pWeightKg = pLbs * 0.45359237;
        pHeightM = (pFt * 12 + pIn) * 0.0254;
      }
      const pBmi = pWeightKg / (pHeightM * pHeightM);
      const gain = pregnancyGain(pBmi);
      const pColor = catColors[category(pBmi)] || '#64748b';

      $('bmi-preg-class').textContent = gain.cat;
      $('bmi-preg-class').style.color = pColor;
      const gainUnit = unit === 'metric' ? gain.kg : gain.lb;
      $('bmi-preg-gain').textContent = gainUnit;
    }

    // ---- Health risk + waist ----
    const riskWrap = $('bmi-risk-wrap');
    const risksEl = $('bmi-risks');
    const waistNote = $('bmi-waist-note');
    const waistCmEl = $('bmi-waist-cm');
    const waistInEl = $('bmi-waist-in');
    riskWrap.style.display = '';
    risksEl.innerHTML = '';
    const risks = RISK_BY_CLASS[cat] || [];
    risks.forEach((r) => {
      const d = document.createElement('div');
      d.style.cssText = 'padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);margin-bottom:6px;font-size:0.85rem;min-width:0;';
      d.textContent = '• ' + r;
      risksEl.appendChild(d);
    });

    // Waist evaluation
    let waistMsg = '';
    const waistCmRaw = Number(waistCmEl.value);
    const waistInRaw = Number(waistInEl.value);
    const hasWaist = !isNaN(waistCmRaw) || !isNaN(waistInRaw);
    if (hasWaist) {
      let waistCm;
      if (!isNaN(waistCmRaw)) waistCm = waistCmRaw;
      else waistCm = waistInRaw * 2.54;
      const threshold = sex === 'female' ? 88 : 102;
      const thresholdIn = sex === 'female' ? 35 : 40;
      const elevated = waistCm > threshold;
      waistMsg = elevated
        ? `Waist ${waistCm.toFixed(1)} cm (${(waistCm / 2.54).toFixed(1)} in) is above the elevated-risk threshold for ${sex === 'female' ? 'women' : 'men'} (>${threshold} cm / ${thresholdIn} in).`
        : `Waist ${waistCm.toFixed(1)} cm (${(waistCm / 2.54).toFixed(1)} in) is below the elevated-risk threshold for ${sex === 'female' ? 'women' : 'men'} (>${threshold} cm / ${thresholdIn} in).`;
    }
    if (waistNote) waistNote.textContent = waistMsg
      ? waistMsg + ' Waist measure is optional; static information only, not a diagnosis.'
      : 'Elevated risk thresholds: men >102 cm (40 in), women >88 cm (35 in). Waist measure is optional; static information only, not a diagnosis.';

    // ---- Alternative indices ----
    const pi = ponderalIndex(weightKg, heightM);
    $('bmi-pi').textContent = pi.toFixed(1);

    let baiMsg = '—';
    const hipCmRaw = Number($('bmi-hip-cm').value);
    const hipInRaw = Number($('bmi-hip-in').value);
    if (!isNaN(hipCmRaw) || !isNaN(hipInRaw)) {
      let hipM;
      if (!isNaN(hipCmRaw)) hipM = hipCmRaw / 100;
      else hipM = (hipInRaw * 2.54) / 100;
      const bai = baiIndex(hipM, heightM);
      baiMsg = bai.toFixed(1);
    }
    $('bmi-bai').textContent = baiMsg;

    // ---- History ----
    historyAdd(bmi, catLabels[cat]);
    renderHistory();
  }

  // ---------------- event wiring ----------------
  $('bmi-unit-metric').addEventListener('click', () => setUnit('metric'));
  $('bmi-unit-imperial').addEventListener('click', () => setUnit('imperial'));

  const inputIds = [
    'bmi-sex', 'bmi-age', 'bmi-weight', 'bmi-height-cm', 'bmi-height-ft', 'bmi-height-in',
    'bmi-child-sex', 'bmi-child-age-y', 'bmi-child-age-m', 'bmi-child-height-cm',
    'bmi-child-height-ft', 'bmi-child-height-in', 'bmi-child-weight-kg', 'bmi-child-weight-lbs',
    'bmi-preg-weight-kg', 'bmi-preg-weight-lbs', 'bmi-preg-height-cm', 'bmi-preg-height-ft',
    'bmi-preg-height-in', 'bmi-waist-cm', 'bmi-waist-in', 'bmi-hip-cm', 'bmi-hip-in',
  ];
  inputIds.forEach((id) => {
    const el = $(id);
    if (el) el.addEventListener('input', calculate);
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
    $('bmi-child-age-y').value = 10;
    $('bmi-child-age-m').value = 0;
    $('bmi-child-weight-kg').value = 35;
    $('bmi-child-weight-lbs').value = 77;
    $('bmi-child-height-cm').value = 140;
    $('bmi-child-height-ft').value = 4;
    $('bmi-child-height-in').value = 7;
    $('bmi-preg-weight-kg').value = 65;
    $('bmi-preg-weight-lbs').value = 143;
    $('bmi-preg-height-cm').value = 165;
    $('bmi-preg-height-ft').value = 5;
    $('bmi-preg-height-in').value = 5;
    $('bmi-waist-cm').value = '';
    $('bmi-waist-in').value = '';
    $('bmi-hip-cm').value = '';
    $('bmi-hip-in').value = '';
    calculate();
  });

  $('bmi-history-clear').addEventListener('click', historyClear);

  setUnit(unit);
  calculate();
}
