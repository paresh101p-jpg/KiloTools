/*
 * Fortnite Build Materials Calculator — 100% client-side.
 * Calculate total wood, brick, and metal needed for walls, ramps, floors, roofs.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  // Material cost per structure piece (Fortnite defaults)
  const COST = {
    wall:   { wood: 10, brick: 10, metal: 10 },
    ramp:   { wood: 10, brick: 10, metal: 10 },
    floor:  { wood: 10, brick: 10, metal: 10 },
    roof:   { wood: 10, brick: 10, metal: 10 }
  };

  const PIECES = [
    { key: 'wall', label: 'Walls' },
    { key: 'ramp', label: 'Ramps' },
    { key: 'floor', label: 'Floors' },
    { key: 'roof', label: 'Roofs' }
  ];

  container.innerHTML = `
    <style>
      .fbm{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .fbm *{box-sizing:border-box}
      .fbm h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .fbm .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .fbm .pill{display:inline-block;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .fbm .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .fbm .row{display:flex;flex-wrap:wrap;gap:12px}
      .fbm .field{flex:1 1 160px;min-width:0}
      .fbm label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .fbm input[type="number"]{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .fbm input:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .fbm .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .fbm button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .fbm .primary{background:#2563eb;color:#fff}.fbm .primary:hover{background:#1d4ed8}
      .fbm .secondary{background:#e5e7eb;color:#1f2937}.fbm .secondary:hover{background:#d1d5db}
      .fbm button:disabled{opacity:.55;cursor:not-allowed}
      .fbm .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .fbm .status.show{display:block}.fbm .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .fbm .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .fbm .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .fbm .result h3{margin:0 0 10px;font-size:1rem;color:#374151;text-transform:uppercase;letter-spacing:.05em}
      .fbm .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
      .fbm .stat{border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;background:#fff}
      .fbm .statlabel{font-size:.78rem;color:#6b7280;margin-bottom:4px;text-transform:uppercase;letter-spacing:.04em}
      .fbm .statvalue{font-weight:700;color:#111827;font-size:1.05rem}
      .fbm .piece{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #f1f5f9;font-size:.9rem}
      .fbm .piece:last-child{border-bottom:none}
      .fbm .piecename{color:#374151}
      .fbm .pieceval{font-weight:700;color:#111827}
      .fbm .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.fbm h2{font-size:1.35rem}.fbm .card{padding:12px}}
    </style>
    <div class="fbm">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Fortnite Build Materials Calculator</h2>
      <p class="sub">Calculate total wood, brick, and metal needed for walls, ramps, floors, and roofs in Fortnite.</p>

      <div class="card">
        <div class="row">
          <div class="field"><label for="fbmWall">Walls</label><input id="fbmWall" type="number" min="0" value="0" /></div>
          <div class="field"><label for="fbmRamp">Ramps</label><input id="fbmRamp" type="number" min="0" value="0" /></div>
          <div class="field"><label for="fbmFloor">Floors</label><input id="fbmFloor" type="number" min="0" value="0" /></div>
          <div class="field"><label for="fbmRoof">Roofs</label><input id="fbmRoof" type="number" min="0" value="0" /></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="fbmCalc" class="primary">Calculate</button></div>
        </div>
        <div id="fbmStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="result" id="fbmResult" style="display:none">
        <h3>Total materials needed</h3>
        <div class="grid">
          <div class="stat"><span class="statlabel">Wood</span><span class="statvalue" id="fbmOutWood">—</span></div>
          <div class="stat"><span class="statlabel">Brick</span><span class="statvalue" id="fbmOutBrick">—</span></div>
          <div class="stat"><span class="statlabel">Metal</span><span class="statvalue" id="fbmOutMetal">—</span></div>
          <div class="stat"><span class="statlabel">Total pieces</span><span class="statvalue" id="fbmOutPieces">—</span></div>
        </div>
        <h3 style="margin-top:12px">Per-piece breakdown</h3>
        <div class="piecegrid" id="fbmPieces"></div>
      </div>

      <div class="small">Each structure piece costs 10 of its material (wood, brick, or metal). Enter the number of each piece you plan to build. Results are estimates for planning only.</div>
    </div>
  `;

  const wallInput = document.getElementById('fbmWall');
  const rampInput = document.getElementById('fbmRamp');
  const floorInput = document.getElementById('fbmFloor');
  const roofInput = document.getElementById('fbmRoof');
  const btnCalc = document.getElementById('fbmCalc');
  const status = document.getElementById('fbmStatus');
  const result = document.getElementById('fbmResult');
  const outWood = document.getElementById('fbmOutWood');
  const outBrick = document.getElementById('fbmOutBrick');
  const outMetal = document.getElementById('fbmOutMetal');
  const outPieces = document.getElementById('fbmOutPieces');
  const pieceGrid = document.getElementById('fbmPieces');

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function fmt(n) { return n.toLocaleString(); }

  function calc() {
    const wall = Math.max(0, Math.floor(parseFloat(wallInput.value) || 0));
    const ramp = Math.max(0, Math.floor(parseFloat(rampInput.value) || 0));
    const floor = Math.max(0, Math.floor(parseFloat(floorInput.value) || 0));
    const roof = Math.max(0, Math.floor(parseFloat(roofInput.value) || 0));

    const totalWood = (wall + ramp + floor + roof) * COST.wall.wood;
    const totalBrick = (wall + ramp + floor + roof) * COST.wall.brick;
    const totalMetal = (wall + ramp + floor + roof) * COST.wall.metal;
    const totalPieces = wall + ramp + floor + roof;

    outWood.textContent = fmt(totalWood);
    outBrick.textContent = fmt(totalBrick);
    outMetal.textContent = fmt(totalMetal);
    outPieces.textContent = fmt(totalPieces);

    pieceGrid.innerHTML = '';
    PIECES.forEach(function(p) {
      const count = p.key === 'wall' ? wall : p.key === 'ramp' ? ramp : p.key === 'floor' ? floor : roof;
      const mat = count * COST[p.key].wood;
      const row = document.createElement('div');
      row.className = 'piece';
      row.innerHTML = '<span class="piecename">' + p.label + '</span><span class="pieceval">' + fmt(count) + ' × 10 = ' + fmt(mat) + '</span>';
      pieceGrid.appendChild(row);
    });

    result.style.display = 'block';
    setStatus('Materials calculated.', 'ok');
  }

  btnCalc.addEventListener('click', calc);
  [wallInput, rampInput, floorInput, roofInput].forEach(function(el) {
    el.addEventListener('keypress', function(e) { if (e.key === 'Enter') calc(); });
  });

  calc();
}