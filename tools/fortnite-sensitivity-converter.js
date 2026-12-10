/*
 * Fortnite Sensitivity Converter — 100% client-side.
 * Convert Fortnite sensitivity to eDPI, cm/360, and approximate
 * equivalents in other games. Estimates only — verify in-game.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  const GAMES = [
    { key: 'fortnite', label: 'Fortnite', yaw: 0.022, scale: 1.0 },
    { key: 'cs2', label: 'CS2', yaw: 0.022, scale: 1.0 },
    { key: 'valorant', label: 'Valorant', yaw: 0.022, scale: 0.343 },
    { key: 'apex', label: 'Apex Legends', yaw: 0.022, scale: 1.0 },
    { key: 'overwatch', label: 'Overwatch 2', yaw: 0.022, scale: 1.0 },
    { key: 'r6', label: 'Rainbow Six Siege', yaw: 0.022, scale: 1.0 }
  ];

  const scaleByKey = {};
  GAMES.forEach(g => { scaleByKey[g.key] = g.scale; });

  container.innerHTML = `
    <style>
      .fsc{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .fsc *{box-sizing:border-box}
      .fsc h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .fsc .sub{margin:0 0 12px;color:#4b5563;line-height:1.5}
      .fsc .pill{display:inline-block;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .fsc .warn{background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:10px 12px;border-radius:10px;font-size:.86rem;margin-bottom:14px;line-height:1.5}
      .fsc .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .fsc .row{display:flex;flex-wrap:wrap;gap:12px}
      .fsc .field{flex:1 1 200px;min-width:0}
      .fsc label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .fsc input[type="number"],.fsc select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .fsc input:focus,.fsc select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .fsc .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .fsc button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .fsc .primary{background:#2563eb;color:#fff}.fsc .primary:hover{background:#1d4ed8}
      .fsc .secondary{background:#e5e7eb;color:#1f2937}.fsc .secondary:hover{background:#d1d5db}
      .fsc button:disabled{opacity:.55;cursor:not-allowed}
      .fsc .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .fsc .status.show{display:block}.fsc .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .fsc .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .fsc .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .fsc .result h3{margin:0 0 10px;font-size:1rem;color:#374151;text-transform:uppercase;letter-spacing:.05em}
      .fsc .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
      .fsc .stat{border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;background:#fff}
      .fsc .statlabel{font-size:.78rem;color:#6b7280;margin-bottom:4px;text-transform:uppercase;letter-spacing:.04em}
      .fsc .statvalue{font-weight:700;color:#111827;font-size:1.05rem}
      .fsc .converts{margin-top:12px;border-top:1px solid #e2e8f0;padding-top:10px}
      .fsc .convertrow{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #f1f5f9;font-size:.9rem}
      .fsc .convertrow:last-child{border-bottom:none}
      .fsc .convertgame{color:#374151}
      .fsc .convertval{font-weight:700;color:#111827}
      .fsc .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.fsc h2{font-size:1.35rem}.fsc .card{padding:12px}}
    </style>
    <div class="fsc">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Fortnite Sensitivity Converter</h2>
      <p class="sub">Convert your Fortnite sensitivity to eDPI, cm/360, and inches/360. Also see approximate equivalents in other games.</p>

      <div class="warn"><strong>Estimate only.</strong> Cross-game conversions are approximate because each game handles mouse input differently. Always verify and adjust in-game.</div>

      <div class="card">
        <div class="row">
          <div class="field"><label for="fscSensX">Sensitivity X</label><input id="fscSensX" type="number" step="0.01" min="0" value="7.00" /></div>
          <div class="field"><label for="fscSensY">Sensitivity Y</label><input id="fscSensY" type="number" step="0.01" min="0" value="7.00" /></div>
          <div class="field"><label for="fscDpi">Mouse DPI</label><input id="fscDpi" type="number" min="100" value="800" /></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="fscCalc" class="primary">Convert</button></div>
        </div>
        <div id="fscStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="result" id="fscResult" style="display:none">
        <div class="grid">
          <div class="stat"><span class="statlabel">eDPI (X)</span><span class="statvalue" id="fscOutEdpiX">—</span></div>
          <div class="stat"><span class="statlabel">eDPI (Y)</span><span class="statvalue" id="fscOutEdpiY">—</span></div>
          <div class="stat"><span class="statlabel">cm / 360° (X)</span><span class="statvalue" id="fscOutCmX">—</span></div>
          <div class="stat"><span class="statlabel">cm / 360° (Y)</span><span class="statvalue" id="fscOutCmY">—</span></div>
          <div class="stat"><span class="statlabel">in / 360° (X)</span><span class="statvalue" id="fscOutInX">—</span></div>
          <div class="stat"><span class="statlabel">Speed</span><span class="statvalue" id="fscOutSpeed">—</span></div>
        </div>
        <div class="converts" id="fscConverts"></div>
      </div>

      <div class="small">cm/360 = how far you move the mouse (in cm) for a full 360° turn. Lower = faster. eDPI = sensitivity × DPI. Cross-game numbers assume the same DPI and are approximate.</div>
    </div>
  `;

  const sensX = document.getElementById('fscSensX');
  const sensY = document.getElementById('fscSensY');
  const dpiIn = document.getElementById('fscDpi');
  const btnCalc = document.getElementById('fscCalc');
  const status = document.getElementById('fscStatus');
  const result = document.getElementById('fscResult');
  const converts = document.getElementById('fscConverts');

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }

  function cmPer360(sens, dpi, yaw) {
    // degrees per inch = sens * dpi * yaw ; inches per 360 = 360 / degrees_per_inch
    const degPerInch = Math.max(sens, 0.0001) * dpi * yaw;
    const inches = 360 / degPerInch;
    return inches * 2.54;
  }
  function speedLabel(cm) {
    if (cm <= 15) return 'Very fast';
    if (cm <= 30) return 'Fast';
    if (cm <= 50) return 'Medium';
    if (cm <= 90) return 'Slow';
    return 'Very slow';
  }

  function calc() {
    const sx = Math.max(0, parseFloat(sensX.value) || 0);
    const sy = Math.max(0, parseFloat(sensY.value) || 0);
    const dpi = Math.max(100, Math.floor(parseFloat(dpiIn.value) || 800));

    const edpiX = sx * dpi;
    const edpiY = sy * dpi;
    const cmX = cmPer360(sx, dpi, 0.022);
    const cmY = cmPer360(sy, dpi, 0.022);

    document.getElementById('fscOutEdpiX').textContent = edpiX.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    document.getElementById('fscOutEdpiY').textContent = edpiY.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    document.getElementById('fscOutCmX').textContent = cmX.toFixed(2) + ' cm';
    document.getElementById('fscOutCmY').textContent = cmY.toFixed(2) + ' cm';
    document.getElementById('fscOutInX').textContent = (cmX / 2.54).toFixed(2) + ' in';
    document.getElementById('fscOutSpeed').textContent = speedLabel(cmX);

    // Cross-game equivalents (approximate): target_sens = source_sens * (scale_source / scale_target)
    const srcScale = scaleByKey['fortnite'];
    converts.innerHTML = '<h3>Approximate equivalents (same DPI)</h3>';
    GAMES.forEach(function(g) {
      if (g.key === 'fortnite') return;
      const vx = sx * (srcScale / g.scale);
      const vy = sy * (srcScale / g.scale);
      const row = document.createElement('div');
      row.className = 'convertrow';
      row.innerHTML = '<span class="convertgame">' + g.label + '</span><span class="convertval">X: ' + vx.toFixed(3) + ' · Y: ' + vy.toFixed(3) + '</span>';
      converts.appendChild(row);
    });

    result.style.display = 'block';
    setStatus('Sensitivity converted.', 'ok');
  }

  btnCalc.addEventListener('click', calc);
  [sensX, sensY, dpiIn].forEach(function(el) {
    el.addEventListener('keypress', function(e) { if (e.key === 'Enter') calc(); });
  });

  calc();
}