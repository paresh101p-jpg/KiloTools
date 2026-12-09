/*
 * Minecraft Sensitivity Converter — 100% client-side.
 * Convert mouse sensitivity between games and Minecraft.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .msc{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .msc *{box-sizing:border-box}
      .msc h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .msc .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .msc .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .msc .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .msc .row{display:flex;flex-wrap:wrap;gap:12px}
      .msc .field{flex:1 1 200px;min-width:0}
      .msc label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .msc input[type="number"],.msc select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .msc input:focus,.msc select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .msc .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .msc button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .msc .primary{background:#2563eb;color:#fff}.msc .primary:hover{background:#1d4ed8}
      .msc .secondary{background:#e5e7eb;color:#1f2937}.msc .secondary:hover{background:#d1d5db}
      .msc .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .msc button:disabled{opacity:.55;cursor:not-allowed}
      .msc .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .msc .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .msc .status.show{display:block}.msc .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .msc .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .msc .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .msc .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .msc .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .msc .resultrow:last-child{border-bottom:none}
      .msc .resultlabel{color:#6b7280;font-size:.9rem}
      .msc .resultvalue{font-weight:700;color:#111827}
      .msc .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.msc h2{font-size:1.35rem}.msc .card{padding:12px}}
    </style>
    <div class="msc">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Minecraft Sensitivity Converter</h2>
      <p class="sub">Convert mouse sensitivity between games and Minecraft. Match your aim across titles — no uploads, no sign-up, no watermark.</p>

      <div class="card">
        <div class="row">
          <div class="field">
            <label for="mscFrom">From game</label>
            <select id="mscFrom">
              <option value="minecraft">Minecraft</option>
              <option value="valorant">Valorant</option>
              <option value="csgo">CS:GO / CS2</option>
              <option value="fortnite">Fortnite</option>
              <option value="apex">Apex Legends</option>
              <option value="overwatch">Overwatch 2</option>
              <option value="other">Custom multiplier</option>
            </select>
          </div>
          <div class="field">
            <label for="mscTo">To game</label>
            <select id="mscTo">
              <option value="minecraft" selected>Minecraft</option>
              <option value="valorant">Valorant</option>
              <option value="csgo">CS:GO / CS2</option>
              <option value="fortnite">Fortnite</option>
              <option value="apex">Apex Legends</option>
              <option value="overwatch">Overwatch 2</option>
              <option value="other">Custom multiplier</option>
            </select>
          </div>
          <div class="field">
            <label for="mscSens">Sensitivity</label>
            <input id="mscSens" type="number" min="0" step="0.01" value="1.0" />
          </div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end">
            <label style="visibility:hidden">x</label>
            <button id="mscCalc" class="primary">Convert</button>
          </div>
        </div>
        <div id="mscStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card result" id="mscResult" style="display:none">
        <div class="resultrow"><span class="resultlabel">Converted sensitivity</span><span class="resultvalue" id="mscOut">—</span></div>
        <div class="resultrow"><span class="resultlabel">From</span><span class="resultvalue" id="mscFromLabel">—</span></div>
        <div class="resultrow"><span class="resultlabel">To</span><span class="resultvalue" id="mscToLabel">—</span></div>
      </div>

      <div class="small">Multipliers (approx): CS:GO/CS2 → Minecraft ×3.18, Valorant → Minecraft ×3.18, Fortnite → Minecraft ×1.9, Overwatch 2 → Minecraft ×3.18, Apex → Minecraft ×1.06. Minecraft base FOV = 70°.</div>
    </div>
  `;

  const fromSelect = document.getElementById('mscFrom');
  const toSelect = document.getElementById('mscTo');
  const sensInput = document.getElementById('mscSens');
  const btnCalc = document.getElementById('mscCalc');
  const status = document.getElementById('mscStatus');
  const result = document.getElementById('mscResult');
  const out = document.getElementById('mscOut');
  const fromLabel = document.getElementById('mscFromLabel');
  const toLabel = document.getElementById('mscToLabel');

  // Multiplier relative to Minecraft base
  const mult = {
    minecraft: 1.0,
    valorant: 3.18,
    csgo: 3.18,
    fortnite: 1.9,
    apex: 1.06,
    overwatch: 3.18,
    other: 1.0
  };

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function nameOf(key) {
    const names = {
      minecraft: 'Minecraft', valorant: 'Valorant', csgo: 'CS:GO / CS2',
      fortnite: 'Fortnite', apex: 'Apex Legends', overwatch: 'Overwatch 2',
      other: 'Custom'
    };
    return names[key] || key;
  }
  function calc() {
    const val = Math.max(0, parseFloat(sensInput.value) || 0);
    const f = fromSelect.value;
    const t = toSelect.value;
    if (f === t) {
      out.textContent = val.toFixed(4);
      fromLabel.textContent = nameOf(f);
      toLabel.textContent = nameOf(t);
      result.style.display = 'block';
      setStatus('Same game — sensitivity unchanged.', 'info');
      return;
    }
    // convert from → minecraft base → to
    const base = val / mult[f];
    const resultVal = base * mult[t];
    out.textContent = resultVal.toFixed(4);
    fromLabel.textContent = nameOf(f) + ' × ' + mult[f];
    toLabel.textContent = nameOf(t) + ' × ' + mult[t];
    result.style.display = 'block';
    setStatus('Converted.', 'ok');
  }

  btnCalc.addEventListener('click', calc);
  sensInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') calc(); });
  fromSelect.addEventListener('change', () => { result.style.display = 'none'; clearStatus(); });
  toSelect.addEventListener('change', () => { result.style.display = 'none'; clearStatus(); });

  calc();
}
JS