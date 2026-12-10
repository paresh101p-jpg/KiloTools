/*
 * Fortnite Storm Damage Calculator — 100% client-side.
 * Show storm damage per second for each Fortnite storm circle phase.
 * Estimates only — verify in-game.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  const PHASES = [
    { name: 'Circle 1', dps: 1, duration: '3:00' },
    { name: 'Circle 2', dps: 1, duration: '2:30' },
    { name: 'Circle 3', dps: 2, duration: '2:00' },
    { name: 'Circle 4', dps: 2, duration: '1:30' },
    { name: 'Circle 5', dps: 5, duration: '1:00' },
    { name: 'Circle 6', dps: 5, duration: '0:45' },
    { name: 'Circle 7 (Final)', dps: 10, duration: '0:35' },
  ];

  container.innerHTML = `
    <style>
      .fsd{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .fsd *{box-sizing:border-box}
      .fsd h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .fsd .sub{margin:0 0 12px;color:#4b5563;line-height:1.5}
      .fsd .pill{display:inline-block;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .fsd .warn{background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:10px 12px;border-radius:10px;font-size:.86rem;margin-bottom:14px;line-height:1.5}
      .fsd .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .fsd .row{display:flex;flex-wrap:wrap;gap:12px}
      .fsd .field{flex:1 1 200px;min-width:0}
      .fsd label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .fsd input[type="number"]{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .fsd input:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .fsd .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .fsd button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .fsd .primary{background:#2563eb;color:#fff}.fsd .primary:hover{background:#1d4ed8}
      .fsd .secondary{background:#e5e7eb;color:#1f2937}.fsd .secondary:hover{background:#d1d5db}
      .fsd button:disabled{opacity:.55;cursor:not-allowed}
      .fsd .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .fsd .status.show{display:block}.fsd .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .fsd .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .fsd .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .fsd .result h3{margin:0 0 10px;font-size:1rem;color:#374151;text-transform:uppercase;letter-spacing:.05em}
      .fsd .table{width:100%;border-collapse:collapse}
      .fsd .table th{text-align:left;padding:8px 10px;font-size:.85rem;color:#6b7280;border-bottom:1px solid #e2e8f0}
      .fsd .table td{padding:8px 10px;border-bottom:1px solid #f1f5f9;font-size:.9rem}
      .fsd .table tr:last-child td{border-bottom:none}
      .fsd .dps{font-weight:700;color:#111827}
      .fsd .dps.high{color:#dc2626}
      .fsd .dps.med{color:#ca8a04}
      .fsd .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.fsd h2{font-size:1.35rem}.fsd .card{padding:12px}}
    </style>
    <div class="fsd">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Fortnite Storm Damage Calculator</h2>
      <p class="sub">See how much storm damage you take per second in each Fortnite storm circle phase. Also estimate total damage over time spent in the storm.</p>

      <div class="warn"><strong>Estimates only.</strong> Storm damage varies by Fortnite mode (Battle Royale, Zero Build, Ranked) and changes with updates. Always verify in-game.</div>

      <div class="card">
        <div class="row">
          <div class="field"><label for="fsdSeconds">Seconds in storm</label><input id="fsdSeconds" type="number" min="0" value="30" /></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="fsdCalc" class="primary">Calculate</button></div>
        </div>
        <div id="fsdStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="result" id="fsdResult" style="display:none">
        <h3>Damage estimate</h3>
        <div class="row" style="margin-bottom:10px">
          <div class="field"><label for="fsdPhase">Storm circle phase</label><select id="fsdPhase"></select></div>
        </div>
        <div class="grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px">
          <div class="stat" style="border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;background:#fff">
            <span class="statlabel" style="font-size:.78rem;color:#6b7280;margin-bottom:4px;text-transform:uppercase;letter-spacing:.04em">Damage per second</span>
            <span class="statvalue dps" id="fsdOutDps" style="font-weight:700;color:#111827;font-size:1.05rem">—</span>
          </div>
          <div class="stat" style="border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;background:#fff">
            <span class="statlabel" style="font-size:.78rem;color:#6b7280;margin-bottom:4px;text-transform:uppercase;letter-spacing:.04em">Total damage</span>
            <span class="statvalue dps" id="fsdOutTotal" style="font-weight:700;color:#111827;font-size:1.05rem">—</span>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 8px;font-size:1rem;color:#374151">Storm damage by circle phase</h3>
        <table class="table">
          <thead><tr><th>Circle</th><th>Damage / sec</th><th>Typical duration</th></tr></thead>
          <tbody id="fsdTable"></tbody>
        </table>
      </div>

      <div class="small">Damage is in hit points per second spent in the storm. Higher circle numbers deal more damage. Get out of the storm or build cover quickly.</div>
    </div>
  `;

  const secondsInput = document.getElementById('fsdSeconds');
  const phaseSelect = document.getElementById('fsdPhase');
  const btnCalc = document.getElementById('fsdCalc');
  const status = document.getElementById('fsdStatus');
  const result = document.getElementById('fsdResult');
  const outDps = document.getElementById('fsdOutDps');
  const outTotal = document.getElementById('fsdOutTotal');
  const table = document.getElementById('fsdTable');

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function renderTable() {
    table.innerHTML = '';
    PHASES.forEach(function(p) {
      const tr = document.createElement('tr');
      const dpsClass = p.dps >= 5 ? 'high' : p.dps >= 2 ? 'med' : '';
      tr.innerHTML = '<td>' + p.name + '</td><td class="dps ' + dpsClass + '">' + p.dps + ' HP/sec</td><td>' + p.duration + '</td>';
      table.appendChild(tr);
    });
  }
  function calc() {
    const seconds = Math.max(0, Math.floor(parseFloat(secondsInput.value) || 0));
    const phaseIndex = Math.max(0, Math.min(PHASES.length - 1, phaseSelect.selectedIndex));
    const phase = PHASES[phaseIndex];
    const dps = phase.dps;
    const total = seconds * dps;

    outDps.textContent = dps + ' HP/sec';
    outDps.className = 'statvalue dps' + (dps >= 5 ? ' high' : dps >= 2 ? ' med' : '');
    outTotal.textContent = total.toLocaleString() + ' HP';

    result.style.display = 'block';
    setStatus('Storm damage calculated for ' + phase.name + '.', 'ok');
  }

  renderTable();
  PHASES.forEach(function(p) {
    const opt = document.createElement('option');
    opt.textContent = p.name + ' (' + p.dps + ' HP/sec)';
    phaseSelect.appendChild(opt);
  });

  btnCalc.addEventListener('click', calc);
  secondsInput.addEventListener('input', calc);
  phaseSelect.addEventListener('change', calc);

  calc();
}