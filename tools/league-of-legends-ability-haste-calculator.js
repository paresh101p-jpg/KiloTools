/*
 * League of Legends Ability Haste Calculator — 100% client-side.
 * Convert ability haste to CDR% and show cooldown reduction.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .lah{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .lah *{box-sizing:border-box}
      .lah h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .lah .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .lah .pill{display:inline-block;background:#e0f2fe;color:#075985;border:1px solid #bae6fd;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .lah .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .lah .row{display:flex;flex-wrap:wrap;gap:12px}
      .lah .field{flex:1 1 180px;min-width:0}
      .lah label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .lah input[type="number"]{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .lah input:focus{outline:2px solid #0284c7;outline-offset:1px;border-color:#0284c7}
      .lah .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .lah button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .lah .primary{background:#0284c7;color:#fff}.lah .primary:hover{background:#0369a1}
      .lah .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .lah .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .lah .status.show{display:block}.lah .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .lah .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .lah .grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
      .lah .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px}
      .lah .result h3{margin:0 0 10px;font-size:1rem;color:#111827}
      .lah .stat{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0;font-size:.95rem;gap:10px}
      .lah .stat:last-child{border-bottom:none}
      .lah .k{color:#6b7280;font-weight:600}
      .lah .v{font-weight:800;color:#111827;font-variant-numeric:tabular-nums;text-align:right}
      .lah .big{font-size:1.25rem;color:#0369a1}
      .lah .note{font-size:.84rem;color:#4b5563;line-height:1.6;margin-top:10px;background:#f0f9ff;border:1px solid #bae6fd;padding:10px 12px;border-radius:10px}
      .lah .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      .lah table{width:100%;border-collapse:collapse;margin-top:8px}
      .lah th,.lah td{padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:.88rem}
      .lah th{color:#6b7280;font-weight:700}
      @media (max-width:800px){.lah .grid2{grid-template-columns:1fr}}
      @media (max-width:640px){.lah h2{font-size:1.35rem}.lah .card{padding:12px}}
    </style>
    <div class="lah">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>League of Legends Ability Haste Calculator</h2>
      <p class="sub">Convert League of Legends ability haste into cooldown reduction (CDR %) and see your final ability cooldown. No uploads, no sign-up.</p>

      <div class="card">
        <div class="row">
          <div class="field">
            <label for="lahHaste">Ability Haste</label>
            <input id="lahHaste" type="number" min="0" value="50" step="1" />
          </div>
          <div class="field">
            <label for="lahBase">Base cooldown (seconds)</label>
            <input id="lahBase" type="number" min="0.1" value="10" step="0.1" />
          </div>
        </div>
        <div class="btns">
          <button id="lahCalc" class="primary">Calculate Cooldown</button>
          <button id="lahReset" class="ghost" type="button">Reset</button>
        </div>
        <div id="lahStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="grid2">
        <div class="result">
          <h3>⏱️ Cooldown result</h3>
          <div class="stat"><span class="k">Cooldown reduction (CDR)</span><span class="v big" id="lahOutCdr">33.33%</span></div>
          <div class="stat"><span class="k">Final cooldown</span><span class="v big" id="lahOutFinal">6.67 s</span></div>
          <div class="stat"><span class="k">Seconds saved</span><span class="v" id="lahOutSaved">3.33 s</span></div>
          <div class="stat"><span class="k">Casts in 60 seconds</span><span class="v" id="lahOutCasts">9.0</span></div>
          <div class="note" id="lahNote">50 ability haste = 33.33% CDR. A 10s cooldown becomes 6.67s.</div>
        </div>
        <div class="result">
          <h3>📌 Quick reference</h3>
          <table>
            <thead><tr><th>Ability Haste</th><th>CDR %</th><th>10s CD becomes</th></tr></thead>
            <tbody id="lahTable"></tbody>
          </table>
        </div>
      </div>
      <div class="small">Formula: CDR% = Ability Haste / (100 + Ability Haste) × 100. Final cooldown = Base cooldown × 100 / (100 + Ability Haste). Ability Haste has no hard cap, but each point gives diminishing CDR.</div>
    </div>
  `;

  const hasteIn = container.querySelector('#lahHaste');
  const baseIn = container.querySelector('#lahBase');
  const status = container.querySelector('#lahStatus');
  const outCdr = container.querySelector('#lahOutCdr');
  const outFinal = container.querySelector('#lahOutFinal');
  const outSaved = container.querySelector('#lahOutSaved');
  const outCasts = container.querySelector('#lahOutCasts');
  const note = container.querySelector('#lahNote');
  const table = container.querySelector('#lahTable');

  function showStatus(msg, kind){ status.textContent=msg; status.className='status show '+(kind||'ok'); }
  function clearStatus(){ status.textContent=''; status.className='status'; }
  function r(n,d){ const p=Math.pow(10,d); return Math.round(n*p)/p; }

  function renderTable(){
    const rows=[0,10,20,30,50,75,100,150];
    table.innerHTML='';
    rows.forEach(h=>{
      const cdr = (h/(100+h))*100;
      const final = 10 * 100/(100+h);
      const tr=document.createElement('tr');
      tr.innerHTML = '<td>'+h+'</td><td>'+r(cdr,2)+'%</td><td>'+r(final,2)+'s</td>';
      table.appendChild(tr);
    });
  }

  function calc(){
    clearStatus();
    const haste = parseFloat(hasteIn.value);
    const base = parseFloat(baseIn.value);
    if(!Number.isFinite(haste) || haste < 0){ showStatus('Enter a valid ability haste (0 or more).','err'); return; }
    if(!Number.isFinite(base) || base <= 0){ showStatus('Enter a valid base cooldown greater than 0.','err'); return; }
    const cdr = (haste/(100+haste))*100;
    const finalCd = base * 100/(100+haste);
    const saved = base - finalCd;
    const casts = 60 / finalCd;
    outCdr.textContent = r(cdr,2) + '%';
    outFinal.textContent = r(finalCd,2) + ' s';
    outSaved.textContent = r(saved,2) + ' s';
    outCasts.textContent = r(casts,2);
    note.textContent = haste + ' ability haste = ' + r(cdr,2) + '% CDR. A ' + r(base,2) + 's cooldown becomes ' + r(finalCd,2) + 's (you save ' + r(saved,2) + 's per cast).';
    showStatus('Calculated: ' + r(cdr,2) + '% CDR, final cooldown ' + r(finalCd,2) + 's.', 'ok');
  }

  container.querySelector('#lahCalc').addEventListener('click', calc);
  container.querySelector('#lahReset').addEventListener('click', ()=>{ hasteIn.value=50; baseIn.value=10; clearStatus(); calc(); });
  [hasteIn, baseIn].forEach(el=>el.addEventListener('input', calc));
  renderTable();
  calc();
}
