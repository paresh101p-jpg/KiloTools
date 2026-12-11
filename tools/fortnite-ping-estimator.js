/*
 * Fortnite Ping / Latency Estimator — 100% client-side.
 * Estimate latency to Fortnite server regions by connection type.
 * Browsers cannot ping game ports directly — estimates only.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  const REGIONS = [
    { key: 'nae', label: 'North America East', base: 28 },
    { key: 'naw', label: 'North America West', base: 35 },
    { key: 'eu', label: 'Europe', base: 32 },
    { key: 'br', label: 'Brazil', base: 90 },
    { key: 'asia', label: 'Asia', base: 95 },
    { key: 'oce', label: 'Oceania', base: 110 },
    { key: 'me', label: 'Middle East', base: 105 },
    { key: 'sa', label: 'South America', base: 85 },
  ];

  const CONN = [
    { key: 'fiber', label: 'Fiber', add: 5 },
    { key: 'cable', label: 'Cable', add: 15 },
    { key: 'dsl', label: 'DSL', add: 35 },
    { key: 'mobile', label: 'Mobile (4G/5G)', add: 55 },
    { key: 'wifi', label: 'Wi-Fi', add: 25 },
  ];

  container.innerHTML = `
    <style>
      .fpe{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .fpe *{box-sizing:border-box}
      .fpe h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .fpe .sub{margin:0 0 12px;color:#4b5563;line-height:1.5}
      .fpe .pill{display:inline-block;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .fpe .warn{background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:10px 12px;border-radius:10px;font-size:.86rem;margin-bottom:14px;line-height:1.5}
      .fpe .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .fpe .row{display:flex;flex-wrap:wrap;gap:12px}
      .fpe .field{flex:1 1 200px;min-width:0}
      .fpe label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .fpe select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .fpe select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .fpe .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .fpe button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .fpe .primary{background:#2563eb;color:#fff}.fpe .primary:hover{background:#1d4ed8}
      .fpe .secondary{background:#e5e7eb;color:#1f2937}.fpe .secondary:hover{background:#d1d5db}
      .fpe button:disabled{opacity:.55;cursor:not-allowed}
      .fpe .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .fpe .status.show{display:block}.fpe .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .fpe .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .fpe .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .fpe .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .fpe .resultrow:last-child{border-bottom:none}
      .fpe .resultlabel{color:#6b7280;font-size:.9rem}
      .fpe .resultvalue{font-weight:700;color:#111827}
      .fpe .verdict{margin-top:12px;padding:10px 12px;border-radius:10px;font-weight:700;display:none}
      .fpe .verdict.show{display:block}
      .fpe .verdict.excellent{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .fpe .verdict.good{background:#dcfce7;color:#15803d;border:1px solid #86efac}
      .fpe .verdict.fair{background:#fef3c7;color:#92400e;border:1px solid #fcd34d}
      .fpe .verdict.poor{background:#fecaca;color:#991b1b;border:1px solid #fecaca}
      .fpe .verdict.verypoor{background:#7f1d1d;color:#fecaca;border:1px solid #450a0a}
      .fpe .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.fpe h2{font-size:1.35rem}.fpe .card{padding:12px}}
    </style>
    <div class="fpe">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Fortnite Ping / Latency Estimator</h2>
      <p class="sub">Estimate latency to Fortnite server regions based on your connection type.</p>

      <div class="warn"><strong>Estimate only.</strong> Browsers cannot ping game ports directly, and Fortnite does not expose live ping. This is an estimate based on typical regional latency — not a real measurement.</div>

      <div class="card">
        <div class="row">
          <div class="field"><label for="fpeRegion">Fortnite server region</label><select id="fpeRegion"></select></div>
          <div class="field"><label for="fpeConn">Connection type</label><select id="fpeConn"></select></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="fpeCalc" class="primary">Estimate</button></div>
        </div>
        <div id="fpeStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card result" id="fpeResult" style="display:none">
        <div class="resultrow"><span class="resultlabel">Region</span><span class="resultvalue" id="fpeOutRegion">—</span></div>
        <div class="resultrow"><span class="resultlabel">Connection</span><span class="resultvalue" id="fpeOutConn">—</span></div>
        <div class="resultrow"><span class="resultlabel">Estimated ping</span><span class="resultvalue" id="fpeOutPing">—</span></div>
      </div>

      <div class="verdict" id="fpeVerdict"></div>

      <div class="small">Ping shown in milliseconds (ms). Lower is better. For your real in-game ping, enable net debug stats in Fortnite settings.</div>
    </div>
  `;

  const regionSelect = document.getElementById('fpeRegion');
  const connSelect = document.getElementById('fpeConn');
  const btnCalc = document.getElementById('fpeCalc');
  const status = document.getElementById('fpeStatus');
  const result = document.getElementById('fpeResult');
  const outRegion = document.getElementById('fpeOutRegion');
  const outConn = document.getElementById('fpeOutConn');
  const outPing = document.getElementById('fpeOutPing');
  const verdictEl = document.getElementById('fpeVerdict');

  regionSelect.innerHTML = REGIONS.map(function(r) {
    return '<option value="' + r.key + ',' + r.base + '">' + r.label + '</option>';
  }).join('');
  connSelect.innerHTML = CONN.map(function(c) {
    return '<option value="' + c.key + ',' + c.add + '">' + c.label + '</option>';
  }).join('');

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function verdictText(ms) {
    if (ms <= 30) return { cls: 'excellent', text: 'Excellent — smooth gameplay.' };
    if (ms <= 60) return { cls: 'good', text: 'Good — playable for most.' };
    if (ms <= 100) return { cls: 'fair', text: 'Fair — noticeable delay.' };
    if (ms <= 150) return { cls: 'poor', text: 'Poor — lag likely.' };
    return { cls: 'verypoor', text: 'Very poor — very laggy.' };
  }
  function calc() {
    const regionParts = regionSelect.value.split(',').map(Number);
    const connParts = connSelect.value.split(',').map(Number);
    const base = regionParts[1];
    const add = connParts[1];
    const ping = base + add;

    const regionMatch = REGIONS.find(r => r.key === regionParts[0]);
    const connMatch = CONN.find(c => c.key === connParts[0]);
    const regionLabel = regionMatch ? regionMatch.label : String(regionParts[0]);
    const connLabel = connMatch ? connMatch.label : String(connParts[0]);

    outRegion.textContent = regionLabel;
    outConn.textContent = connLabel;
    outPing.textContent = ping + ' ms';

    const v = verdictText(ping);
    verdictEl.className = 'verdict show ' + v.cls;
    verdictEl.textContent = v.text;

    result.style.display = 'block';
    setStatus('Ping estimated.', 'ok');
  }

  btnCalc.addEventListener('click', calc);
  regionSelect.addEventListener('change', calc);
  connSelect.addEventListener('change', calc);

  calc();
}