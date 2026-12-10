/*
 * Valorant eDPI Calculator — 100% client-side.
 * Calculate eDPI (DPI × sensitivity), cm/360, and in/360 for Valorant.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .ved{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .ved *{box-sizing:border-box}
      .ved h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .ved .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .ved .pill{display:inline-block;background:#fee2e2;color:#991b1b;border:1px solid #fecaca;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .ved .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .ved .row{display:flex;flex-wrap:wrap;gap:12px}
      .ved .field{flex:1 1 180px;min-width:0}
      .ved label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .ved input[type="number"],.ved select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .ved input:focus,.ved select:focus{outline:2px solid #ef4444;outline-offset:1px;border-color:#ef4444}
      .ved .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .ved button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .ved .primary{background:#ef4444;color:#fff}.ved .primary:hover{background:#dc2626}
      .ved .secondary{background:#e5e7eb;color:#1f2937}.ved .secondary:hover{background:#d1d5db}
      .ved .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .ved .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .ved .status.show{display:block}.ved .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .ved .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .ved .grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
      .ved .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px}
      .ved .result h3{margin:0 0 10px;font-size:1rem;color:#111827}
      .ved .stat{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0;font-size:.95rem;gap:10px}
      .ved .stat:last-child{border-bottom:none}
      .ved .k{color:#6b7280;font-weight:600}
      .ved .v{font-weight:800;color:#111827;font-variant-numeric:tabular-nums;text-align:right}
      .ved .big{font-size:1.25rem;color:#dc2626}
      .ved .barwrap{margin-top:12px}
      .ved .barlabel{display:flex;justify-content:space-between;font-size:.78rem;color:#6b7280;margin-bottom:6px}
      .ved .bar{height:14px;background:#e5e7eb;border-radius:999px;position:relative;overflow:visible}
      .ved .range{position:absolute;left:20%;width:40%;top:0;bottom:0;background:#bbf7d0;border-radius:999px}
      .ved .marker{position:absolute;top:-4px;width:4px;height:22px;background:#dc2626;border-radius:2px;transform:translateX(-2px)}
      .ved .note{font-size:.84rem;color:#4b5563;line-height:1.6;margin-top:10px;background:#fff7ed;border:1px solid #fed7aa;padding:10px 12px;border-radius:10px}
      .ved .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:800px){.ved .grid2{grid-template-columns:1fr}}
      @media (max-width:640px){.ved h2{font-size:1.35rem}.ved .card{padding:12px}}
    </style>
    <div class="ved">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Valorant eDPI Calculator</h2>
      <p class="sub">Calculate your Valorant eDPI (DPI × sensitivity), cm/360, and inches/360. Compare your aim sensitivity to common pro ranges — all locally in your browser.</p>

      <div class="card">
        <div class="row">
          <div class="field">
            <label for="vedDpi">Mouse DPI</label>
            <input id="vedDpi" type="number" min="1" value="800" step="1" />
          </div>
          <div class="field">
            <label for="vedSens">Valorant in-game sensitivity</label>
            <input id="vedSens" type="number" min="0.001" value="0.35" step="0.01" />
          </div>
          <div class="field">
            <label for="vedTarget">Target eDPI (optional, for suggestion)</label>
            <input id="vedTarget" type="number" min="1" value="280" step="1" />
          </div>
        </div>
        <div class="btns">
          <button id="vedCalc" class="primary">Calculate eDPI</button>
          <button id="vedReset" class="ghost" type="button">Reset</button>
        </div>
        <div id="vedStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="grid2">
        <div class="result">
          <h3>🎯 Your sensitivity</h3>
          <div class="stat"><span class="k">eDPI (DPI × Sens)</span><span class="v big" id="vedOutEdpi">280</span></div>
          <div class="stat"><span class="k">cm / 360° turn</span><span class="v" id="vedOutCm">46.65 cm</span></div>
          <div class="stat"><span class="k">inches / 360° turn</span><span class="v" id="vedOutIn">18.37 in</span></div>
          <div class="stat"><span class="k">Suggested sens for target eDPI</span><span class="v" id="vedOutSug">0.35</span></div>
          <div class="barwrap">
            <div class="barlabel"><span>Low (100)</span><span>Common pro range</span><span>High (500+)</span></div>
            <div class="bar"><div class="range" title="Common range ~200-350 eDPI"></div><div class="marker" id="vedMarker" style="left:28%"></div></div>
          </div>
        </div>
        <div class="result">
          <h3>📊 What it means</h3>
          <div class="stat"><span class="k">Sensitivity feel</span><span class="v" id="vedOutFeel">Balanced</span></div>
          <div class="stat"><span class="k">Common Valorant pro eDPI</span><span class="v">~200–350</span></div>
          <div class="stat"><span class="k">Low-sens aim style</span><span class="v">More arm aim, stable</span></div>
          <div class="stat"><span class="k">High-sens aim style</span><span class="v">More wrist, fast turns</span></div>
          <div class="note" id="vedNote">Your eDPI is 280. That's in a common Valorant range where many players balance precision and fast turns.</div>
        </div>
      </div>
      <div class="small">Formula: eDPI = DPI × in-game sensitivity. cm/360 for Valorant uses the game's yaw (0.07): cm/360 = 13062.86 / eDPI. This is a math estimate — always fine-tune in the Range/Deathmatch.</div>
    </div>
  `;

  const dpiIn = container.querySelector('#vedDpi');
  const sensIn = container.querySelector('#vedSens');
  const targetIn = container.querySelector('#vedTarget');
  const status = container.querySelector('#vedStatus');
  const outEdpi = container.querySelector('#vedOutEdpi');
  const outCm = container.querySelector('#vedOutCm');
  const outIn = container.querySelector('#vedOutIn');
  const outSug = container.querySelector('#vedOutSug');
  const outFeel = container.querySelector('#vedOutFeel');
  const note = container.querySelector('#vedNote');
  const marker = container.querySelector('#vedMarker');

  function showStatus(msg, kind){ status.textContent=msg; status.className='status show '+(kind||'ok'); }
  function clearStatus(){ status.textContent=''; status.className='status'; }
  function round(n, d){ const p=Math.pow(10,d); return Math.round(n*p)/p; }

  function calc(){
    clearStatus();
    const dpi = parseFloat(dpiIn.value);
    const sens = parseFloat(sensIn.value);
    const target = parseFloat(targetIn.value);
    if(!Number.isFinite(dpi) || dpi <= 0){ showStatus('Enter a valid DPI greater than 0.', 'err'); return; }
    if(!Number.isFinite(sens) || sens <= 0){ showStatus('Enter a valid Valorant sensitivity greater than 0.', 'err'); return; }
    const edpi = dpi * sens;
    // Valorant yaw = 0.07, counts/rev = 360/(0.07*sens), inches/360 = counts/rev/dpi, cm = inches*2.54
    const cm360 = 13062.857142857143 / edpi; // 360/0.07*2.54 / edpi
    const in360 = cm360 / 2.54;

    outEdpi.textContent = String(round(edpi, 2));
    outCm.textContent = round(cm360, 2) + ' cm';
    outIn.textContent = round(in360, 2) + ' in';

    if(Number.isFinite(target) && target > 0){
      const sug = target / dpi;
      outSug.textContent = round(sug, 3) + ' (for ' + round(target,2) + ' eDPI)';
    } else {
      outSug.textContent = '—';
    }

    let feel = 'Balanced';
    let msg = 'Your eDPI is ' + round(edpi,2) + '. ';
    if(edpi < 200){ feel='Low (more arm aim)'; msg += 'This is lower than the common Valorant range (about 200–350). It can feel very stable for precision, but needs more mouse space.'; }
    else if(edpi <= 350){ feel='Common pro range'; msg += 'This sits in a common Valorant range (about 200–350), balancing precision and quick turns.'; }
    else if(edpi <= 450){ feel='Medium-high'; msg += 'This is a bit above the common 200–350 range. It can feel fast; make sure you can still micro-adjust.'; }
    else { feel='High (more wrist aim)'; msg += 'This is high for Valorant. Fast for flicks/turns, but tracking and micro-aim may be harder.'; }
    outFeel.textContent = feel;
    note.textContent = msg + ' cm/360: ' + round(cm360,2) + ' cm.';

    // marker position on 100..600 scale (clamped)
    const min=100, max=600;
    const pct = Math.max(0, Math.min(100, ((edpi - min) / (max - min)) * 100));
    marker.style.left = pct + '%';
    showStatus('Calculated eDPI: ' + round(edpi,2) + ' (' + round(cm360,2) + ' cm/360).', 'ok');
  }

  container.querySelector('#vedCalc').addEventListener('click', calc);
  container.querySelector('#vedReset').addEventListener('click', ()=>{ dpiIn.value=800; sensIn.value=0.35; targetIn.value=280; clearStatus(); calc(); });
  [dpiIn,sensIn,targetIn].forEach(el=>el.addEventListener('input', calc));
  calc();
}
