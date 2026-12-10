/*
 * Roblox Limited Item Value Calculator — 100% client-side.
 * Estimate limited item value from RAP and demand.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .rlv{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .rlv *{box-sizing:border-box}
      .rlv h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .rlv .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .rlv .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .rlv .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .rlv .row{display:flex;flex-wrap:wrap;gap:12px}
      .rlv .field{flex:1 1 200px;min-width:0}
      .rlv label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .rlv input[type="number"],.rlv select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .rlv input:focus,.rlv select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .rlv .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .rlv button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .rlv .primary{background:#2563eb;color:#fff}.rlv .primary:hover{background:#1d4ed8}
      .rlv .secondary{background:#e5e7eb;color:#1f2937}.rlv .secondary:hover{background:#d1d5db}
      .rlv button:disabled{opacity:.55;cursor:not-allowed}
      .rlv .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .rlv .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .rlv .status.show{display:block}.rlv .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .rlv .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .rlv .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .rlv .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .rlv .resultrow:last-child{border-bottom:none}
      .rlv .resultlabel{color:#6b7280;font-size:.9rem}
      .rlv .resultvalue{font-weight:700;color:#111827}
      .rlv .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.rlv h2{font-size:1.35rem}.rlv .card{padding:12px}}
    </style>
    <div class="rlv">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Roblox Limited Item Value Calculator</h2>
      <p class="sub">Estimate a Roblox limited/collectible item's value from its RAP (Recent Average Price) and demand level.</p>

      <div class="card">
        <div class="row">
          <div class="field"><label for="rlvRap">RAP (Recent Average Price)</label><input id="rlvRap" type="number" min="0" value="5000" /></div>
          <div class="field"><label for="rlvDemand">Demand level</label><select id="rlvDemand">
            <option value="low">Low (hard to sell)</option>
            <option value="medium" selected>Medium</option>
            <option value="high">High (trending)</option>
            <option value="extreme">Extreme (hyped)</option>
          </select></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="rlvCalc" class="primary">Estimate</button></div>
        </div>
        <div id="rlvStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card result" id="rlvResult" style="display:none">
        <div class="resultrow"><span class="resultlabel">RAP</span><span class="resultvalue" id="rlvOutRap">—</span></div>
        <div class="resultrow"><span class="resultlabel">Estimated value</span><span class="resultvalue" id="rlvOutValue">—</span></div>
        <div class="resultrow"><span class="resultlabel">Value range</span><span class="resultvalue" id="rlvOutRange">—</span></div>
      </div>

      <div class="small">RAP is Roblox's Recent Average Price. Actual trading value depends on buyer demand, stock, and recent sales. Use this as a rough guide only.</div>
    </div>
  `;

  const rapInput = document.getElementById('rlvRap');
  const demandSelect = document.getElementById('rlvDemand');
  const btnCalc = document.getElementById('rlvCalc');
  const status = document.getElementById('rlvStatus');
  const result = document.getElementById('rlvResult');
  const outRap = document.getElementById('rlvOutRap');
  const outValue = document.getElementById('rlvOutValue');
  const outRange = document.getElementById('rlvOutRange');

  const DEMAND_MULT = { low: 0.7, medium: 1.0, high: 1.3, extreme: 1.7 };

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function calc() {
    const rap = Math.max(0, parseFloat(rapInput.value) || 0);
    const demand = demandSelect.value;
    const mult = DEMAND_MULT[demand];
    const value = rap * mult;
    const low = Math.round(value * 0.8);
    const high = Math.round(value * 1.25);

    outRap.textContent = rap.toLocaleString() + ' Robux';
    outValue.textContent = Math.round(value).toLocaleString() + ' Robux';
    outRange.textContent = low.toLocaleString() + ' – ' + high.toLocaleString() + ' Robux';

    result.style.display = 'block';
    setStatus('Value estimated from RAP and demand level.', 'ok');
  }

  btnCalc.addEventListener('click', calc);
  rapInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') calc(); });
  demandSelect.addEventListener('change', calc);

  calc();
}