/*
 * EA FC / FIFA Ultimate Team Squad Rating Calculator — 100% client-side.
 * Calculates base squad rating (average of 11), total chemistry, and rating upgrades needed.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .fcs{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .fcs *{box-sizing:border-box}
      .fcs h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .fcs .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .fcs .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .fcs .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .fcs .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
      .fcs .field{min-width:0}
      .fcs label{display:block;font-weight:600;font-size:.82rem;margin-bottom:6px;color:#374151}
      .fcs input[type="number"]{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .fcs input:focus{outline:2px solid #16a34a;outline-offset:1px;border-color:#16a34a}
      .fcs .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .fcs button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .fcs .primary{background:#16a34a;color:#fff}.fcs .primary:hover{background:#15803d}
      .fcs .secondary{background:#e5e7eb;color:#1f2937}.fcs .secondary:hover{background:#d1d5db}
      .fcs .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .fcs .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .fcs .status.show{display:block}.fcs .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .fcs .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .fcs .grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
      .fcs .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px}
      .fcs .result h3{margin:0 0 10px;font-size:1rem;color:#111827}
      .fcs .stat{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0;font-size:.95rem;gap:10px}
      .fcs .stat:last-child{border-bottom:none}
      .fcs .k{color:#6b7280;font-weight:600}
      .fcs .v{font-weight:800;color:#111827;font-variant-numeric:tabular-nums;text-align:right}
      .fcs .big{font-size:1.25rem;color:#15803d}
      .fcs .note{font-size:.84rem;color:#4b5563;line-height:1.6;margin-top:10px;background:#f0fdf4;border:1px solid #bbf7d0;padding:10px 12px;border-radius:10px}
      .fcs .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:800px){.fcs .grid2{grid-template-columns:1fr}}
      @media (max-width:640px){.fcs h2{font-size:1.35rem}.fcs .card{padding:12px}}
    </style>
    <div class="fcs">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>EA FC / FIFA Ultimate Team Squad Rating Calculator</h2>
      <p class="sub">Enter your 11 player ratings to calculate base squad rating (average), total rating points, and how many rating points you need to reach a target squad rating. Runs locally in your browser.</p>

      <div class="card">
        <div style="font-weight:700;margin-bottom:10px;color:#374151">Player ratings (11 players)</div>
        <div class="grid" id="fcsGrid"></div>
        <div class="btns">
          <button id="fcsCalc" class="primary">Calculate Squad Rating</button>
          <button id="fcsFill" class="secondary" type="button">Fill Example (83 squad)</button>
          <button id="fcsReset" class="ghost" type="button">Reset</button>
        </div>
        <div class="row" style="margin-top:12px">
          <div class="field" style="max-width:260px">
            <label for="fcsTarget">Target squad rating</label>
            <input id="fcsTarget" type="number" min="1" max="99" value="85" />
          </div>
        </div>
        <div id="fcsStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="grid2">
        <div class="result">
          <h3>📊 Squad rating</h3>
          <div class="stat"><span class="k">Base squad rating (average)</span><span class="v big" id="fcsOutAvg">83</span></div>
          <div class="stat"><span class="k">Exact average</span><span class="v" id="fcsOutExact">83.00</span></div>
          <div class="stat"><span class="k">Total rating points</span><span class="v" id="fcsOutTotal">913</span></div>
          <div class="stat"><span class="k">Highest / lowest player</span><span class="v" id="fcsOutHiLo">84 / 82</span></div>
        </div>
        <div class="result">
          <h3>🎯 Target planner</h3>
          <div class="stat"><span class="k">Target squad rating</span><span class="v" id="fcsOutTarget">85</span></div>
          <div class="stat"><span class="k">Points needed (total)</span><span class="v big" id="fcsOutNeed">22</span></div>
          <div class="stat"><span class="k">Simple upgrade idea</span><span class="v" id="fcsOutIdea">—</span></div>
          <div class="note" id="fcsNote">Enter 11 ratings and calculate.</div>
        </div>
      </div>
      <div class="small">Base squad rating is calculated as the average of your 11 player ratings (rounded down). EA FC/FUT squad rating in-game can also be affected by how ratings are distributed; use this as a fast planning estimate.</div>
    </div>
  `;

  const grid = container.querySelector('#fcsGrid');
  const targetIn = container.querySelector('#fcsTarget');
  const status = container.querySelector('#fcsStatus');
  const outAvg = container.querySelector('#fcsOutAvg');
  const outExact = container.querySelector('#fcsOutExact');
  const outTotal = container.querySelector('#fcsOutTotal');
  const outHiLo = container.querySelector('#fcsOutHiLo');
  const outTarget = container.querySelector('#fcsOutTarget');
  const outNeed = container.querySelector('#fcsOutNeed');
  const outIdea = container.querySelector('#fcsOutIdea');
  const note = container.querySelector('#fcsNote');

  const defaults = [84,84,83,83,83,83,83,83,83,82,82];
  for (let i=0;i<11;i++){
    const div=document.createElement('div');
    div.className='field';
    div.innerHTML = `<label for="fcsP${i+1}">Player ${i+1}</label><input id="fcsP${i+1}" type="number" min="1" max="99" value="${defaults[i]}" />`;
    grid.appendChild(div);
  }
  const inputs = Array.from(grid.querySelectorAll('input'));

  function showStatus(msg, kind){ status.textContent=msg; status.className='status show '+(kind||'ok'); }
  function clearStatus(){ status.textContent=''; status.className='status'; }
  function r(n,d){ const p=Math.pow(10,d); return Math.round(n*p)/p; }

  function calc(){
    clearStatus();
    const ratings = inputs.map(inp => parseFloat(inp.value));
    if (ratings.some(v => !Number.isFinite(v) || v < 1 || v > 99)) { showStatus('Enter valid player ratings between 1 and 99 for all 11 players.', 'err'); return; }
    const target = parseFloat(targetIn.value);
    if (!Number.isFinite(target) || target < 1 || target > 99) { showStatus('Enter a valid target squad rating (1-99).', 'err'); return; }
    const total = ratings.reduce((a,b)=>a+b,0);
    const exact = total/11;
    const base = Math.floor(exact);
    const min = Math.min(...ratings);
    const max = Math.max(...ratings);
    outAvg.textContent = String(base);
    outExact.textContent = r(exact,2).toFixed(2);
    outTotal.textContent = String(Math.round(total));
    outHiLo.textContent = max + ' / ' + min;
    outTarget.textContent = String(Math.round(target));

    // points needed for average >= target
    const neededTotal = Math.ceil(target * 11);
    const need = Math.max(0, neededTotal - total);
    outNeed.textContent = String(Math.round(need));

    if (need <= 0) {
      outIdea.textContent = 'Target already reached';
      note.textContent = 'Your base squad rating is ' + base + ' (exact ' + r(exact,2).toFixed(2) + '). You already meet the target of ' + Math.round(target) + '.';
      showStatus('Squad rating calculated. Target reached.', 'ok');
    } else {
      const perPlayer = r(need/11,2);
      outIdea.textContent = '+' + r(perPlayer,2) + ' avg per player';
      note.textContent = 'Your base squad rating is ' + base + ' (exact ' + r(exact,2).toFixed(2) + '). You need ' + Math.round(need) + ' more total rating points across the squad to average ' + Math.round(target) + ' (about +' + r(perPlayer,2) + ' per player).';
      showStatus('Squad rating calculated. ' + Math.round(need) + ' total points needed for target.', 'ok');
    }
  }

  container.querySelector('#fcsCalc').addEventListener('click', calc);
  container.querySelector('#fcsFill').addEventListener('click', () => { inputs.forEach((inp,i)=> inp.value = defaults[i]); targetIn.value = 85; clearStatus(); calc(); });
  container.querySelector('#fcsReset').addEventListener('click', () => { inputs.forEach(inp=> inp.value = 80); targetIn.value = 85; clearStatus(); calc(); });
  inputs.forEach(inp => inp.addEventListener('input', calc));
  targetIn.addEventListener('input', calc);
  calc();
}
