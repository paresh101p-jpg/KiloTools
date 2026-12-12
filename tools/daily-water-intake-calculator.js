/*
 * Daily Water Intake & Hydration Calculator
 * Calculate daily water needs in liters, oz, and glasses based on weight, activity, and climate.
 * 100% client-side, no upload, no signup.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .wi-wrap { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: start; }
      @media (max-width: 780px) { .wi-wrap { grid-template-columns: 1fr; } }
      .wi-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 12px; }
      .wi-field { display: flex; flex-direction: column; gap: 4px; }
      .wi-field label { font-size: .8rem; font-weight: 700; color: #334155; }
      .wi-field input, .wi-field select { padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 10px; font: inherit; font-size: .88rem; background: #fff; }
      .wi-row { display: flex; gap: 8px; }
      .wi-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .wi-stat { background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 12px; padding: 12px; text-align: center; }
      .wi-stat b { display: block; font-size: 1.35rem; color: #0369a1; }
      .wi-stat span { font-size: .76rem; color: #475569; font-weight: 600; }
      .wi-btns { display: flex; gap: 8px; flex-wrap: wrap; }
      .wi-btn { padding: 8px 14px; border-radius: 10px; border: 1px solid #cbd5e1; background: #f8fafc; font: inherit; font-size: .84rem; font-weight: 700; cursor: pointer; }
      .wi-btn.primary { background: #0f172a; color: #fff; border-color: #0f172a; }
      .wi-prog { display: none; width: 100%; background: #e2e8f0; border-radius: 999px; height: 7px; overflow: hidden; }
      .wi-prog.show { display: block; }
      .wi-prog i { display: block; height: 100%; width: 0%; background: #10b981; transition: width .15s; }
      .wi-status { font-size: .82rem; color: #475569; min-height: 18px; }
    </style>
    <div class="wi-wrap">
      <div class="wi-card">
        <div class="wi-field">
          <label for="wiWeight">Body Weight</label>
          <div class="wi-row">
            <input type="number" id="wiWeight" value="70" min="20" max="300" style="flex:1" />
            <select id="wiUnit" style="width:90px">
              <option value="kg">kg</option>
              <option value="lbs">lbs</option>
            </select>
          </div>
        </div>
        <div class="wi-field">
          <label for="wiExercise">Daily Exercise (minutes)</label>
          <input type="number" id="wiExercise" value="30" min="0" max="300" />
        </div>
        <div class="wi-field">
          <label for="wiClimate">Climate / Weather</label>
          <select id="wiClimate">
            <option value="0">Cool / Temperate</option>
            <option value="0.35">Warm</option>
            <option value="0.65">Hot &amp; Humid</option>
          </select>
        </div>
      </div>
      <div class="wi-card">
        <div class="wi-stats">
          <div class="wi-stat"><b id="wiLiters">2.7 L</b><span>Liters / day</span></div>
          <div class="wi-stat"><b id="wiOz">91 oz</b><span>Fluid Ounces / day</span></div>
          <div class="wi-stat"><b id="wiGlasses">11</b><span>Glasses (250 ml)</span></div>
          <div class="wi-stat"><b id="wiBottles">5.4</b><span>Bottles (500 ml)</span></div>
        </div>
        <div class="wi-btns">
          <button type="button" class="wi-btn" id="wiCopy">Copy Result</button>
          <button type="button" class="wi-btn primary" id="wiDownload">Download Plan (.txt)</button>
        </div>
        <div class="wi-prog" id="wiProg"><i id="wiBar"></i></div>
        <div class="wi-status" id="wiStatus">Adjust your weight, exercise, and climate.</div>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);

  function calc() {
    let w = parseFloat($('wiWeight').value) || 70;
    if ($('wiUnit').value === 'lbs') w = w * 0.453592;
    const ex = Math.max(0, parseFloat($('wiExercise').value) || 0);
    const clim = parseFloat($('wiClimate').value) || 0;
    const liters = Math.max(1.2, w * 0.033 + (ex / 30) * 0.35 + clim);
    const oz = Math.round(liters * 33.814);
    const glasses = Math.ceil((liters * 1000) / 250);
    const bottles = (liters / 0.5).toFixed(1);

    $('wiLiters').textContent = `${liters.toFixed(2)} L`;
    $('wiOz').textContent = `${oz} oz`;
    $('wiGlasses').textContent = `${glasses}`;
    $('wiBottles').textContent = `${bottles}`;
    return { liters: liters.toFixed(2), oz, glasses, bottles };
  }

  $('wiCopy').onclick = async () => {
    const r = calc();
    await navigator.clipboard.writeText(`Daily Water Intake: ${r.liters} L (${r.oz} oz / ${r.glasses} glasses)`);
    $('wiStatus').textContent = 'Copied to clipboard!';
  };

  $('wiDownload').onclick = () => {
    const r = calc();
    $('wiProg').classList.add('show');
    $('wiBar').style.width = '50%';
    $('wiStatus').textContent = 'Preparing hydration plan… 50%';
    setTimeout(() => {
      const txt = `Daily Hydration Plan\nTarget: ${r.liters} L (${r.oz} oz)\nGlasses (250 ml): ${r.glasses}\nBottles (500 ml): ${r.bottles}\n\nTip: Drink 1 glass on waking, 1 before each meal, and sip during exercise.`;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' }));
      a.download = 'daily-hydration-plan.txt';
      a.click();
      $('wiBar').style.width = '100%';
      $('wiStatus').textContent = 'Downloaded — 100%';
    }, 60);
  };

  ['wiWeight', 'wiUnit', 'wiExercise', 'wiClimate'].forEach((id) => {
    $(id).oninput = calc;
    $(id).onchange = calc;
  });
  calc();
}
