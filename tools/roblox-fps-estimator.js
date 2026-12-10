/*
 * Roblox FPS Performance Estimator — 100% client-side.
 * Estimate Roblox FPS based on GPU, CPU, RAM, and graphics settings.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .rfe{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .rfe *{box-sizing:border-box}
      .rfe h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .rfe .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .rfe .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .rfe .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .rfe .row{display:flex;flex-wrap:wrap;gap:12px}
      .rfe .field{flex:1 1 200px;min-width:0}
      .rfe label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .rfe select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .rfe select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .rfe .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .rfe button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .rfe .primary{background:#2563eb;color:#fff}.rfe .primary:hover{background:#1d4ed8}
      .rfe .secondary{background:#e5e7eb;color:#1f2937}.rfe .secondary:hover{background:#d1d5db}
      .rfe button:disabled{opacity:.55;cursor:not-allowed}
      .rfe .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .rfe .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .rfe .status.show{display:block}.rfe .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .rfe .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .rfe .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .rfe .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .rfe .resultrow:last-child{border-bottom:none}
      .rfe .resultlabel{color:#6b7280;font-size:.9rem}
      .rfe .resultvalue{font-weight:700;color:#111827}
      .rfe .verdict{margin-top:12px;padding:12px;border-radius:10px;font-weight:700;display:none}
      .rfe .verdict.show{display:block}
      .rfe .verdict.good{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .rfe .verdict.warn{background:#fef3c7;color:#92400e;border:1px solid #f59e0b}
      .rfe .verdict.bad{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .rfe .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.rfe h2{font-size:1.35rem}.rfe .card{padding:12px}}
    </style>
    <div class="rfe">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Roblox FPS Performance Estimator</h2>
      <p class="sub">Estimate your Roblox FPS based on GPU, CPU, RAM, and graphics quality settings. No uploads, no sign-up, no watermark.</p>

      <div class="card">
        <div class="row">
          <div class="field"><label for="rfeGpu">GPU tier</label><select id="rfeGpu">
            <option value="low">Low (integrated / old)</option>
            <option value="mid" selected>Mid (GTX 1050 / MX150 level)</option>
            <option value="high">High (RTX 3060 / RX 6600 level)</option>
            <option value="ultra">Ultra (RTX 4070+ / RX 7800+ level)</option>
          </select></div>
          <div class="field"><label for="rfeCpu">CPU tier</label><select id="rfeCpu">
            <option value="low">Low (dual-core / old)</option>
            <option value="mid" selected>Mid (quad-core / Ryzen 5 level)</option>
            <option value="high">High (6+ core / Ryzen 7 level)</option>
          </select></div>
          <div class="field"><label for="rfeRam">RAM</label><select id="rfeRam">
            <option value="4">4 GB</option>
            <option value="8" selected>8 GB</option>
            <option value="16">16 GB</option>
            <option value="32">32 GB+</option>
          </select></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="rfeCalc" class="primary">Estimate</button></div>
        </div>
        <div class="row">
          <div class="field"><label for="rfeQuality">Graphics quality</label><select id="rfeQuality">
            <option value="low">Low (Auto / Low)</option>
            <option value="mid" selected>Medium</option>
            <option value="high">High</option>
          </select></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="rfeReset" class="secondary">Reset</button></div>
        </div>
        <div id="rfeStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card result" id="rfeResult" style="display:none">
        <div class="resultrow"><span class="resultlabel">Estimated FPS</span><span class="resultvalue" id="rfeFps">—</span></div>
        <div class="resultrow"><span class="resultlabel">Experience</span><span class="resultvalue" id="rfeExp">—</span></div>
      </div>

      <div class="verdict" id="rfeVerdict"></div>

      <div class="small">Roblox is mostly single-threaded and CPU-bound. GPU helps at higher resolutions/settings. Estimates are approximate; actual FPS varies by game, server, and background apps.</div>
    </div>
  `;

  const gpuSelect = document.getElementById('rfeGpu');
  const cpuSelect = document.getElementById('rfeCpu');
  const ramSelect = document.getElementById('rfeRam');
  const qualitySelect = document.getElementById('rfeQuality');
  const btnCalc = document.getElementById('rfeCalc');
  const btnReset = document.getElementById('rfeReset');
  const status = document.getElementById('rfeStatus');
  const result = document.getElementById('rfeResult');
  const fpsEl = document.getElementById('rfeFps');
  const expEl = document.getElementById('rfeExp');
  const verdictEl = document.getElementById('rfeVerdict');

  const BASE = { low: 30, mid: 60, high: 120, ultra: 200 };
  const GPU_MULT = { low: 0.6, mid: 1.0, high: 1.5, ultra: 2.2 };
  const CPU_MULT = { low: 0.7, mid: 1.0, high: 1.3 };
  const RAM_MULT = { '4': 0.85, '8': 1.0, '16': 1.1, '32': 1.15 };
  const QUALITY_MULT = { low: 1.25, mid: 1.0, high: 0.75 };

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function calc() {
    const gpu = gpuSelect.value;
    const cpu = cpuSelect.value;
    const ram = ramSelect.value;
    const quality = qualitySelect.value;

    let fps = BASE[gpu] * GPU_MULT[gpu] * CPU_MULT[cpu] * RAM_MULT[ram] * QUALITY_MULT[quality];
    fps = Math.max(10, Math.round(fps));

    let exp, vclass, vtext;
    if (fps >= 120) { exp = 'Smooth (120+ FPS)'; vclass = 'good'; vtext = 'Great experience — Roblox will run smoothly.'; }
    else if (fps >= 60) { exp = 'Good (60+ FPS)'; vclass = 'good'; vtext = 'Good experience — playable and smooth.'; }
    else if (fps >= 30) { exp = 'Playable (30+ FPS)'; vclass = 'warn'; vtext = 'Playable but may feel choppy in heavy games.'; }
    else { exp = 'Low (< 30 FPS)'; vclass = 'bad'; vtext = 'Low FPS — try lowering graphics or closing background apps.'; }

    fpsEl.textContent = fps + ' FPS';
    expEl.textContent = exp;

    verdictEl.className = 'verdict show ' + vclass;
    verdictEl.textContent = vtext;

    result.style.display = 'block';
    setStatus('FPS estimated based on your hardware and settings.', 'ok');
  }
  function reset() {
    gpuSelect.value = 'mid';
    cpuSelect.value = 'mid';
    ramSelect.value = '8';
    qualitySelect.value = 'mid';
    result.style.display = 'none';
    verdictEl.className = 'verdict';
    verdictEl.textContent = '';
    clearStatus();
    calc();
  }

  btnCalc.addEventListener('click', calc);
  btnReset.addEventListener('click', reset);
  [gpuSelect, cpuSelect, ramSelect, qualitySelect].forEach(el => el.addEventListener('change', calc));

  calc();
}