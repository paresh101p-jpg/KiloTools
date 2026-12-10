/*
 * Minecraft Nether Portal Calculator — 100% client-side.
 * Convert Overworld <-> Nether coordinates and plan linked portals.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .mnp{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .mnp *{box-sizing:border-box}
      .mnp h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .mnp .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .mnp .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .mnp .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .mnp .row{display:flex;flex-wrap:wrap;gap:12px}
      .mnp .field{flex:1 1 160px;min-width:0}
      .mnp label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .mnp input[type="number"],.mnp select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .mnp input:focus,.mnp select:focus{outline:2px solid #7c3aed;outline-offset:1px;border-color:#7c3aed}
      .mnp .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .mnp button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .mnp .primary{background:#7c3aed;color:#fff}.mnp .primary:hover{background:#6d28d9}
      .mnp .secondary{background:#e5e7eb;color:#1f2937}.mnp .secondary:hover{background:#d1d5db}
      .mnp .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .mnp .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .mnp .status.show{display:block}.mnp .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .mnp .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .mnp .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .mnp .grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
      .mnp .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px}
      .mnp .result h3{margin:0 0 10px;font-size:1rem;color:#111827}
      .mnp .coord{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0;font-size:.95rem}
      .mnp .coord:last-child{border-bottom:none}
      .mnp .coord .k{color:#6b7280;font-weight:600}
      .mnp .coord .v{font-weight:800;color:#111827;font-variant-numeric:tabular-nums}
      .mnp .big{font-size:1.1rem;color:#7c3aed}
      .mnp .note{font-size:.84rem;color:#4b5563;line-height:1.6;margin-top:10px;background:#faf5ff;border:1px solid #e9d5ff;padding:10px 12px;border-radius:10px}
      .mnp .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:800px){.mnp .grid2{grid-template-columns:1fr}}
      @media (max-width:640px){.mnp h2{font-size:1.35rem}.mnp .card{padding:12px}}
    </style>
    <div class="mnp">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Minecraft Nether Portal Calculator</h2>
      <p class="sub">Convert Overworld and Nether coordinates instantly (8:1 ratio) and find the exact spot to build a linked portal. No uploads, no sign-up.</p>

      <div class="card">
        <div class="row">
          <div class="field">
            <label for="mnpMode">I know my coordinates in</label>
            <select id="mnpMode">
              <option value="ow" selected>Overworld (find Nether coords)</option>
              <option value="nether">Nether (find Overworld coords)</option>
            </select>
          </div>
        </div>
        <div class="row" style="margin-top:10px">
          <div class="field">
            <label for="mnpX">X coordinate</label>
            <input id="mnpX" type="number" value="800" step="1" />
          </div>
          <div class="field">
            <label for="mnpY">Y coordinate (height)</label>
            <input id="mnpY" type="number" value="64" step="1" />
          </div>
          <div class="field">
            <label for="mnpZ">Z coordinate</label>
            <input id="mnpZ" type="number" value="-400" step="1" />
          </div>
        </div>
        <div class="btns">
          <button id="mnpCalc" class="primary">Calculate Portal Coordinates</button>
          <button id="mnpSwap" class="secondary" type="button">Swap Overworld ↔ Nether</button>
          <button id="mnpReset" class="ghost" type="button">Reset</button>
        </div>
        <div id="mnpStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="grid2">
        <div class="result">
          <h3>🌍 Overworld portal location</h3>
          <div class="coord"><span class="k">X</span><span class="v big" id="mnpOwX">800</span></div>
          <div class="coord"><span class="k">Y</span><span class="v" id="mnpOwY">64</span></div>
          <div class="coord"><span class="k">Z</span><span class="v big" id="mnpOwZ">-400</span></div>
          <div class="coord"><span class="k">Command</span><span class="v" id="mnpOwCmd" style="font-size:.8rem;font-weight:600">/tp @s 800 64 -400</span></div>
        </div>
        <div class="result">
          <h3>🔥 Nether portal location</h3>
          <div class="coord"><span class="k">X</span><span class="v big" id="mnpNeX">100</span></div>
          <div class="coord"><span class="k">Y</span><span class="v" id="mnpNeY">64</span></div>
          <div class="coord"><span class="k">Z</span><span class="v big" id="mnpNeZ">-50</span></div>
          <div class="coord"><span class="k">Command</span><span class="v" id="mnpNeCmd" style="font-size:.8rem;font-weight:600">/tp @s 100 64 -50</span></div>
        </div>
      </div>

      <div class="note" id="mnpNote">
        <strong>How linking works:</strong> Minecraft divides Overworld X and Z by 8 to find the Nether destination (and multiplies by 8 going back). Y is kept the same. Build the Nether portal within ~128 blocks of the calculated Nether coordinates for a reliable link.
      </div>
      <div class="small">Works for Java and Bedrock. Keep Y safe (around 64-70). This tool does the math only — it never connects to your game.</div>
    </div>
  `;

  const mode = container.querySelector('#mnpMode');
  const xIn = container.querySelector('#mnpX');
  const yIn = container.querySelector('#mnpY');
  const zIn = container.querySelector('#mnpZ');
  const status = container.querySelector('#mnpStatus');
  const owX = container.querySelector('#mnpOwX');
  const owY = container.querySelector('#mnpOwY');
  const owZ = container.querySelector('#mnpOwZ');
  const owCmd = container.querySelector('#mnpOwCmd');
  const neX = container.querySelector('#mnpNeX');
  const neY = container.querySelector('#mnpNeY');
  const neZ = container.querySelector('#mnpNeZ');
  const neCmd = container.querySelector('#mnpNeCmd');
  const note = container.querySelector('#mnpNote');

  function showStatus(msg, kind) {
    status.textContent = msg;
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() { status.textContent = ''; status.className = 'status'; }
  function fmt(n) { return Number.isInteger(n) ? String(n) : n.toFixed(1); }

  function calc() {
    clearStatus();
    const x = parseFloat(xIn.value);
    const y = parseFloat(yIn.value);
    const z = parseFloat(zIn.value);
    if ([x, y, z].some(v => Number.isNaN(v))) {
      showStatus('Please enter valid numbers for X, Y, and Z.', 'err');
      return;
    }
    let overworld, nether;
    if (mode.value === 'ow') {
      overworld = { x, y, z };
      nether = { x: Math.floor(x / 8), y: y, z: Math.floor(z / 8) };
    } else {
      nether = { x, y, z };
      overworld = { x: Math.floor(x * 8), y: y, z: Math.floor(z * 8) };
    }
    owX.textContent = fmt(overworld.x);
    owY.textContent = fmt(overworld.y);
    owZ.textContent = fmt(overworld.z);
    owCmd.textContent = '/tp @s ' + fmt(overworld.x) + ' ' + fmt(overworld.y) + ' ' + fmt(overworld.z);
    neX.textContent = fmt(nether.x);
    neY.textContent = fmt(nether.y);
    neZ.textContent = fmt(nether.z);
    neCmd.textContent = '/tp @s ' + fmt(nether.x) + ' ' + fmt(nether.y) + ' ' + fmt(nether.z);

    const distOw = Math.round(Math.sqrt(overworld.x * overworld.x + overworld.z * overworld.z));
    note.innerHTML = '<strong>Link tip:</strong> Build your Nether portal at <strong>X ' + fmt(nether.x) + ', Y ' + fmt(nether.y) + ', Z ' + fmt(nether.z) + '</strong>. ' +
      'The Overworld counterpart is <strong>X ' + fmt(overworld.x) + ', Z ' + fmt(overworld.z) + '</strong> (' + distOw + ' blocks from Overworld spawn on the XZ plane). ' +
      'Minecraft searches within 128 Nether blocks (1024 Overworld blocks) for an existing portal — place it close to the exact spot to avoid mislinks.';
    showStatus('Coordinates calculated. Build the portal at the highlighted Nether location for a clean link.', 'ok');
  }

  container.querySelector('#mnpCalc').addEventListener('click', calc);
  container.querySelector('#mnpSwap').addEventListener('click', () => {
    mode.value = mode.value === 'ow' ? 'nether' : 'ow';
    const ox = parseFloat(owX.textContent);
    const oy = parseFloat(owY.textContent);
    const oz = parseFloat(owZ.textContent);
    const nx = parseFloat(neX.textContent);
    const ny = parseFloat(neY.textContent);
    const nz = parseFloat(neZ.textContent);
    if (mode.value === 'ow') { xIn.value = fmt(ox); yIn.value = fmt(oy); zIn.value = fmt(oz); }
    else { xIn.value = fmt(nx); yIn.value = fmt(ny); zIn.value = fmt(nz); }
    calc();
  });
  container.querySelector('#mnpReset').addEventListener('click', () => {
    mode.value = 'ow'; xIn.value = 800; yIn.value = 64; zIn.value = -400;
    clearStatus(); calc();
  });
  [mode, xIn, yIn, zIn].forEach(el => el.addEventListener('change', calc));

  calc();
}
