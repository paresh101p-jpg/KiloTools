/*
 * Call of Duty KD Ratio Calculator — 100% client-side.
 * Calculate K/D, KDA, and kills needed to reach a target KD.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .ckd{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .ckd *{box-sizing:border-box}
      .ckd h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .ckd .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .ckd .pill{display:inline-block;background:#ecfeff;color:#155e75;border:1px solid #a5f3fc;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .ckd .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .ckd .row{display:flex;flex-wrap:wrap;gap:12px}
      .ckd .field{flex:1 1 180px;min-width:0}
      .ckd label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .ckd input[type="number"]{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .ckd input:focus{outline:2px solid #0891b2;outline-offset:1px;border-color:#0891b2}
      .ckd .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .ckd button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .ckd .primary{background:#0891b2;color:#fff}.ckd .primary:hover{background:#0e7490}
      .ckd .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .ckd .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .ckd .status.show{display:block}.ckd .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .ckd .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .ckd .grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
      .ckd .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px}
      .ckd .result h3{margin:0 0 10px;font-size:1rem;color:#111827}
      .ckd .stat{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0;font-size:.95rem;gap:10px}
      .ckd .stat:last-child{border-bottom:none}
      .ckd .k{color:#6b7280;font-weight:600}
      .ckd .v{font-weight:800;color:#111827;font-variant-numeric:tabular-nums;text-align:right}
      .ckd .big{font-size:1.25rem;color:#0e7490}
      .ckd .note{font-size:.84rem;color:#4b5563;line-height:1.6;margin-top:10px;background:#ecfeff;border:1px solid #a5f3fc;padding:10px 12px;border-radius:10px}
      .ckd .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:800px){.ckd .grid2{grid-template-columns:1fr}}
      @media (max-width:640px){.ckd h2{font-size:1.35rem}.ckd .card{padding:12px}}
    </style>
    <div class="ckd">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Call of Duty KD Ratio Calculator</h2>
      <p class="sub">Calculate your Call of Duty K/D ratio, KDA, and how many kills you need to reach a target KD. Works for Warzone, Modern Warfare, and any COD mode.</p>

      <div class="card">
        <div class="row">
          <div class="field"><label for="ckdKills">Kills</label><input id="ckdKills" type="number" min="0" value="2500" step="1" /></div>
          <div class="field"><label for="ckdDeaths">Deaths</label><input id="ckdDeaths" type="number" min="0" value="2000" step="1" /></div>
          <div class="field"><label for="ckdAssists">Assists (optional)</label><input id="ckdAssists" type="number" min="0" value="300" step="1" /></div>
          <div class="field"><label for="ckdTarget">Target K/D</label><input id="ckdTarget" type="number" min="0.01" value="1.5" step="0.01" /></div>
        </div>
        <div class="btns">
          <button id="ckdCalc" class="primary">Calculate KD</button>
          <button id="ckdReset" class="ghost" type="button">Reset</button>
        </div>
        <div id="ckdStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="grid2">
        <div class="result">
          <h3>🎮 Your stats</h3>
          <div class="stat"><span class="k">K/D ratio</span><span class="v big" id="ckdOutKd">1.25</span></div>
          <div class="stat"><span class="k">KDA ratio ((K+A)/D)</span><span class="v" id="ckdOutKda">1.40</span></div>
          <div class="stat"><span class="k">Kills per death</span><span class="v" id="ckdOutKpd">1.25</span></div>
          <div class="stat"><span class="k">Total eliminations (K+A)</span><span class="v" id="ckdOutElims">2800</span></div>
        </div>
        <div class="result">
          <h3>🎯 Target KD plan</h3>
          <div class="stat"><span class="k">Target K/D</span><span class="v" id="ckdOutTarget">1.50</span></div>
          <div class="stat"><span class="k">Kills needed (no more deaths)</span><span class="v big" id="ckdOutNeed">500</span></div>
          <div class="stat"><span class="k">Status</span><span class="v" id="ckdOutStatus">Below target</span></div>
          <div class="note" id="ckdNote">You need 500 more kills without dying to reach a 1.50 K/D.</div>
        </div>
      </div>
      <div class="small">K/D = Kills ÷ Deaths. KDA = (Kills + Assists) ÷ Deaths. If deaths are 0, K/D is shown as your kill count (perfect ratio). This works for COD/Warzone/MW stats you enter manually.</div>
    </div>
  `;

  const killsIn = container.querySelector('#ckdKills');
  const deathsIn = container.querySelector('#ckdDeaths');
  const assistsIn = container.querySelector('#ckdAssists');
  const targetIn = container.querySelector('#ckdTarget');
  const status = container.querySelector('#ckdStatus');
  const outKd = container.querySelector('#ckdOutKd');
  const outKda = container.querySelector('#ckdOutKda');
  const outKpd = container.querySelector('#ckdOutKpd');
  const outElims = container.querySelector('#ckdOutElims');
  const outTarget = container.querySelector('#ckdOutTarget');
  const outNeed = container.querySelector('#ckdOutNeed');
  const outStatus = container.querySelector('#ckdOutStatus');
  const note = container.querySelector('#ckdNote');

  function showStatus(msg, kind){ status.textContent=msg; status.className='status show '+(kind||'ok'); }
  function clearStatus(){ status.textContent=''; status.className='status'; }
  function r(n,d){ const p=Math.pow(10,d); return Math.round(n*p)/p; }
  function fmt(n){ return Number.isFinite(n) ? (Math.abs(n - Math.round(n)) < 1e-9 ? String(Math.round(n)) : String(r(n,2))) : '—'; }

  function calc(){
    clearStatus();
    const kills = parseFloat(killsIn.value);
    const deaths = parseFloat(deathsIn.value);
    const assists = parseFloat(assistsIn.value || '0');
    const target = parseFloat(targetIn.value);
    if([kills,deaths,assists,target].some(v=>!Number.isFinite(v) || v < 0)){ showStatus('Enter valid non-negative numbers.', 'err'); return; }
    if(target <= 0){ showStatus('Target K/D must be greater than 0.', 'err'); return; }

    const kd = deaths === 0 ? kills : kills / deaths;
    const kda = deaths === 0 ? (kills + assists) : (kills + assists) / deaths;
    outKd.textContent = r(kd,3).toFixed(3).replace(/\.?0+$/,'');
    outKda.textContent = r(kda,3).toFixed(3).replace(/\.?0+$/,'');
    outKpd.textContent = outKd.textContent;
    outElims.textContent = fmt(kills + assists);
    outTarget.textContent = r(target,2).toFixed(2).replace(/\.?0+$/,'');

    // kills needed with no more deaths: (kills + x) / deaths = target => x = target*deaths - kills
    let needText = '0';
    let statusText = 'On target';
    let noteText = '';
    if (deaths === 0) {
      needText = '0';
      statusText = kills >= target ? 'Above target' : 'Below target';
      noteText = 'Deaths are 0, so your K/D is perfect right now. Keep deaths low to maintain it.';
    } else {
      const needed = target * deaths - kills;
      if (needed <= 0) {
        needText = '0';
        statusText = 'Above target';
        const extra = Math.floor(kills - target * deaths);
        noteText = 'You are already above a ' + r(target,2) + ' K/D. You can afford about ' + extra + ' more death(s) at this kill count before dropping below it (approx).';
      } else {
        const needKills = Math.ceil(needed);
        needText = String(needKills);
        statusText = 'Below target';
        noteText = 'You need ' + needKills + ' more kill(s) without dying to reach a ' + r(target,2) + ' K/D (from ' + fmt(kills) + '/' + fmt(deaths) + ').';
      }
    }
    outNeed.textContent = needText;
    outStatus.textContent = statusText;
    note.textContent = noteText;
    showStatus('Calculated K/D: ' + outKd.textContent + ' | KDA: ' + outKda.textContent, 'ok');
  }

  container.querySelector('#ckdCalc').addEventListener('click', calc);
  container.querySelector('#ckdReset').addEventListener('click', ()=>{ killsIn.value=2500; deathsIn.value=2000; assistsIn.value=300; targetIn.value=1.5; clearStatus(); calc(); });
  [killsIn,deathsIn,assistsIn,targetIn].forEach(el=>el.addEventListener('input', calc));
  calc();
}
