/*
 * Roblox Ping / Latency Estimator — 100% client-side.
 * Estimate latency to Roblox servers by region and connection type.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .rpe{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .rpe *{box-sizing:border-box}
      .rpe h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .rpe .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .rpe .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .rpe .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .rpe .row{display:flex;flex-wrap:wrap;gap:12px}
      .rpe .field{flex:1 1 200px;min-width:0}
      .rpe label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .rpe select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .rpe select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .rpe .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .rpe button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .rpe .primary{background:#2563eb;color:#fff}.rpe .primary:hover{background:#1d4ed8}
      .rpe .secondary{background:#e5e7eb;color:#1f2937}.rpe .secondary:hover{background:#d1d5db}
      .rpe button:disabled{opacity:.55;cursor:not-allowed}
      .rpe .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .rpe .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .rpe .status.show{display:block}.rpe .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .rpe .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .rpe .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .rpe .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .rpe .resultrow:last-child{border-bottom:none}
      .rpe .resultlabel{color:#6b7280;font-size:.9rem}
      .rpe .resultvalue{font-weight:700;color:#111827}
      .rpe .verdict{margin-top:12px;padding:12px;border-radius:10px;font-weight:700;display:none}
      .rpe .verdict.show{display:block}
      .rpe .verdict.good{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .rpe .verdict.warn{background:#fef3c7;color:#92400e;border:1px solid #f59e0b}
      .rpe .verdict.bad{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .rpe .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.rpe h2{font-size:1.35rem}.rpe .card{padding:12px}}
    </style>
    <div class="rpe">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Roblox Ping / Latency Estimator</h2>
      <p class="sub">Estimate latency to Roblox game servers by region and connection type. Actual ping varies by ISP and server load.</p>

      <div class="card">
        <div class="row">
          <div class="field"><label for="rpeRegion">Roblox server region</label><select id="rpeRegion">
            <option value="us-east">US East (Virginia)</option>
            <option value="us-west" selected>US West (Oregon)</option>
            <option value="eu-west">Europe (London)</option>
            <option value="eu-central">Europe (Frankfurt)</option>
            <option value="ap-southeast">Asia Pacific (Singapore)</option>
            <option value="ap-northeast">Asia Pacific (Tokyo)</option>
            <option value="sa-east">South America (São Paulo)</option>
          </select></div>
          <div class="field"><label for="rpeConnection">Your connection</label><select id="rpeConnection">
            <option value="fiber">Fiber / Ethernet</option>
            <option value="cable" selected>Cable / Broadband</option>
            <option value="dsl">DSL</option>
            <option value="mobile">Mobile (4G/5G)</option>
            <option value="wifi">Wi-Fi</option>
          </select></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="rpeCalc" class="primary">Estimate</button></div>
        </div>
        <div id="rpeStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card result" id="rpeResult" style="display:none">
        <div class="resultrow"><span class="resultlabel">Estimated ping</span><span class="resultvalue" id="rpePing">—</span></div>
        <div class="resultrow"><span class="resultlabel">Experience</span><span class="resultvalue" id="rpeExp">—</span></div>
      </div>

      <div class="verdict" id="rpeVerdict"></div>

      <div class="small">Browsers cannot ping game ports directly, so this is an estimate, not a live measurement. For real-time ping, press Shift+F3 in Roblox to show stats.</div>
    </div>
  `;

  const regionSelect = document.getElementById('rpeRegion');
  const connSelect = document.getElementById('rpeConnection');
  const btnCalc = document.getElementById('rpeCalc');
  const status = document.getElementById('rpeStatus');
  const result = document.getElementById('rpeResult');
  const pingEl = document.getElementById('rpePing');
  const expEl = document.getElementById('rpeExp');
  const verdictEl = document.getElementById('rpeVerdict');

  const REGION_BASE = {
    'us-east': 45, 'us-west': 35, 'eu-west': 30, 'eu-central': 28,
    'ap-southeast': 60, 'ap-northeast': 55, 'sa-east': 80
  };
  const CONN_MULT = { fiber: 0.8, cable: 1.0, dsl: 1.4, mobile: 1.8, wifi: 1.3 };

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function calc() {
    const region = regionSelect.value;
    const conn = connSelect.value;
    let ping = Math.round(REGION_BASE[region] * CONN_MULT[conn] + Math.random() * 10);
    ping = Math.max(5, ping);

    let exp, vclass, vtext;
    if (ping < 60) { exp = 'Excellent'; vclass = 'good'; vtext = 'Great for competitive play — minimal lag.'; }
    else if (ping < 100) { exp = 'Good'; vclass = 'good'; vtext = 'Smooth gameplay, barely noticeable.'; }
    else if (ping < 150) { exp = 'Fair'; vclass = 'warn'; vtext = 'Noticeable delay in fast-paced games.'; }
    else if (ping < 250) { exp = 'Poor'; vclass = 'warn'; vtext = 'Likely lag and rubber-banding.'; }
    else { exp = 'Very Poor'; vclass = 'bad'; vtext = 'Unplayable in most games — switch servers or connection.'; }

    pingEl.textContent = ping + ' ms';
    expEl.textContent = exp;

    verdictEl.className = 'verdict show ' + vclass;
    verdictEl.textContent = vtext;

    result.style.display = 'block';
    setStatus('Ping estimated by region and connection type.', 'ok');
  }

  btnCalc.addEventListener('click', calc);
  [regionSelect, connSelect].forEach(el => el.addEventListener('change', calc));

  calc();
}