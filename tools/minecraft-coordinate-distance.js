/*
 * Minecraft Coordinate Distance — 100% client-side.
 * Calculate distance between two block coordinates, with nether conversion.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .mcd{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .mcd *{box-sizing:border-box}
      .mcd h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .mcd .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .mcd .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .mcd .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .mcd .row{display:flex;flex-wrap:wrap;gap:10px}
      .mcd .field{flex:1 1 140px;min-width:0}
      .mcd label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .mcd input[type=\"number\"],.mcd select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .mcd input:focus,.mcd select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .mcd .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .mcd button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .mcd .primary{background:#2563eb;color:#fff}.mcd .primary:hover{background:#1d4ed8}
      .mcd .secondary{background:#e5e7eb;color:#1f2937}.mcd .secondary:hover{background:#d1d5db}
      .mcd button:disabled{opacity:.55;cursor:not-allowed}
      .mcd .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .mcd .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .mcd .status.show{display:block}.mcd .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .mcd .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .mcd .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .mcd .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .mcd .resultrow:last-child{border-bottom:none}
      .mcd .resultlabel{color:#6b7280;font-size:.9rem}
      .mcd .resultvalue{font-weight:700;color:#111827;word-break:break-all}
      .mcd .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.mcd h2{font-size:1.35rem}.mcd .card{padding:12px}}
    </style>
    <div class=\"mcd\">
      <span class=\"pill\">100% Private · Runs in your browser</span>
      <h2>Minecraft Coordinate Distance</h2>
      <p class=\"sub\">Calculate the distance between two block coordinates. Includes 3D distance, horizontal distance, and nether conversion — no uploads, no sign-up, no watermark.</p>

      <div class=\"card\">
        <div style=\"font-weight:700;margin-bottom:8px\">Point 1</div>
        <div class=\"row\">
          <div class=\"field\"><label for=\"mcdX1\">X1</label><input id=\"mcdX1\" type=\"number\" value=\"0\" /></div>
          <div class=\"field\"><label for=\"mcdY1\">Y1</label><input id=\"mcdY1\" type=\"number\" value=\"64\" /></div>
          <div class=\"field\"><label for=\"mcdZ1\">Z1</label><input id=\"mcdZ1\" type=\"number\" value=\"0\" /></div>
        </div>
        <div style=\"font-weight:700;margin:16px 0 8px\">Point 2</div>
        <div class=\"row\">
          <div class=\"field\"><label for=\"mcdX2\">X2</label><input id=\"mcdX2\" type=\"number\" value=\"100\" /></div>
          <div class=\"field\"><label for=\"mcdY2\">Y2</label><input id=\"mcdY2\" type=\"number\" value=\"64\" /></div>
          <div class=\"field\"><label for=\"mcdZ2\">Z2</label><input id=\"mcdZ2\" type=\"number\" value=\"100\" /></div>
          <div class=\"field\" style=\"flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end\"><label style=\"visibility:hidden\">x</label><button id=\"mcdCalc\" class=\"primary\">Calculate</button></div>
        </div>
        <div id=\"mcdStatus\" class=\"status\" role=\"status\" aria-live=\"polite\"></div>
      </div>

      <div class=\"card result\" id=\"mcdResult\" style=\"display:none\">
        <div class=\"resultrow\"><span class=\"resultlabel\">3D distance</span><span class=\"resultvalue\" id=\"mcdOut3d\">—</span> blocks</div>
        <div class=\"resultrow\"><span class=\"resultlabel\">Horizontal (XZ) distance</span><span class=\"resultvalue\" id=\"mcdOutXz\">—</span> blocks</div>
        <div class=\"resultrow\"><span class=\"resultlabel\">Vertical difference</span><span class=\"resultvalue\" id=\"mcdOutY\">—</span> blocks</div>
        <div class=\"resultrow\"><span class=\"resultlabel\">ΔX / ΔY / ΔZ</span><span class=\"resultvalue\" id=\"mcdOutDelta\">—</span></div>
      </div>

      <div class=\"card\">
        <div style=\"font-weight:700;margin-bottom:8px\">Nether conversion</div>
        <div class=\"row\">
          <div class=\"field\"><label for=\"mcdNether\">Overworld X</label><input id=\"mcdNether\" type=\"number\" value=\"0\" /></div>
          <div class=\"field\" style=\"flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end\"><label style=\"visibility:hidden\">x</label><button id=\"mcdNetherBtn\" class=\"primary\">↔ Nether</button></div>
        </div>
        <div class=\"meta\" id=\"mcdNetherMeta\">Nether X: —</div>
        <div class=\"meta\" style=\"margin-top:6px\">Nether = Overworld ÷ 8 ; Overworld = Nether × 8 (X and Z only).</div>
      </div>

      <div class=\"small\">3D distance = √(ΔX² + ΔY² + ΔZ²). Nether travel divides X/Z by 8, making long-distance overworld travel faster.</div>
    </div>
  `;

  const x1 = document.getElementById('mcdX1');
  const y1 = document.getElementById('mcdY1');
  const z1 = document.getElementById('mcdZ1');
  const x2 = document.getElementById('mcdX2');
  const y2 = document.getElementById('mcdY2');
  const z2 = document.getElementById('mcdZ2');
  const btnCalc = document.getElementById('mcdCalc');
  const status = document.getElementById('mcdStatus');
  const result = document.getElementById('mcdResult');
  const out3d = document.getElementById('mcdOut3d');
  const outXz = document.getElementById('mcdOutXz');
  const outY = document.getElementById('mcdOutY');
  const outDelta = document.getElementById('mcdOutDelta');

  const netherInput = document.getElementById('mcdNether');
  const btnNether = document.getElementById('mcdNetherBtn');
  const netherMeta = document.getElementById('mcdNetherMeta');

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function n(v) { return parseFloat(v) || 0; }
  function calc() {
    const dx = n(x2.value) - n(x1.value);
    const dy = n(y2.value) - n(y1.value);
    const dz = n(z2.value) - n(z1.value);
    const d3d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const dxz = Math.sqrt(dx * dx + dz * dz);
    out3d.textContent = d3d.toFixed(2);
    outXz.textContent = dxz.toFixed(2);
    outY.textContent = dy >= 0 ? '+' + dy : dy.toString();
    outDelta.textContent = dx + ' / ' + dy + ' / ' + dz;
    result.style.display = 'block';
    setStatus('Distance calculated.', 'ok');
  }
  function nether() {
    const ov = n(netherInput.value);
    netherMeta.textContent = 'Nether X/Z: ' + (ov / 8).toFixed(2) + '   |   Overworld from nether: ' + (ov * 8).toFixed(2);
    setStatus('Nether conversion done.', 'ok');
  }

  btnCalc.addEventListener('click', calc);
  [x1, y1, z1, x2, y2, z2].forEach((el) => el.addEventListener('keypress', (e) => { if (e.key === 'Enter') calc(); }));
  btnNether.addEventListener('click', nether);
  netherInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') nether(); });

  calc();
  nether();
}
