/*
 * Minecraft Circle Generator — 100% client-side.
 * Generate perfect circles / ovals for Minecraft builds. Export as PNG.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .mcg{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .mcg *{box-sizing:border-box}
      .mcg h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .mcg .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .mcg .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .mcg .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .mcg .row{display:flex;flex-wrap:wrap;gap:12px}
      .mcg .field{flex:1 1 200px;min-width:0}
      .mcg label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .mcg input[type="number"],.mcg input[type="range"],.mcg select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .mcg input:focus,.mcg select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .mcg input[type="range"]{padding:0;background:none;height:6px;cursor:pointer}
      .mcg .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .mcg button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .mcg .primary{background:#2563eb;color:#fff}.mcg .primary:hover{background:#1d4ed8}
      .mcg .secondary{background:#e5e7eb;color:#1f2937}.mcg .secondary:hover{background:#d1d5db}
      .mcg .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .mcg button:disabled{opacity:.55;cursor:not-allowed}
      .mcg .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .mcg .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .mcg .status.show{display:block}.mcg .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .mcg .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .mcg .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .mcg .grid{display:grid;gap:4px;background:#1f2937;border-radius:10px;padding:4px;max-width:600px;max-height:600px;overflow:auto;margin:12px auto;touch-action:none}
      .mcg .cell{width:24px;height:24px;background:#374151;border:1px solid #4b5563;box-sizing:border-box}
      .mcg .cell.filled{background:#10b981;border-color:#34d399}
      .mcg .cell.empty{background:#1f2937;border-color:#374151}
      .mcg .legend{display:flex;gap:12px;justify-content:center;margin-top:8px;flex-wrap:wrap}
      .mcg .leg{display:flex;align-items:center;gap:6px;font-size:.85rem;color:#4b5563}
      .mcg .leg .sw{width:16px;height:16px;border-radius:4px;border:1px solid #d1d5db}
      .mcg .leg.filled .sw{background:#10b981;border-color:#34d399}
      .mcg .preview{border:1px solid #e5e7eb;border-radius:12px;padding:12px;min-height:300px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;background:#fafafa}
      .mcg .preview canvas{background:#fff;border-radius:8px;border:1px solid #e5e7eb}
      .mcg .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.mcg h2{font-size:1.35rem}.mcg .card{padding:12px}.mcg .cell{width:18px;height:18px}}
    </style>
    <div class="mcg">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Minecraft Circle Generator</h2>
      <p class="sub">Generate perfect circles and ovals for your Minecraft builds. Get block coordinates you can place in-game — no upload, no watermark, no sign-up.</p>

      <div class="card">
        <div class="row">
          <div class="field">
            <label for="mcgWidth">Width (blocks)</label>
            <input id="mcgWidth" type="number" min="1" max="500" value="31" />
          </div>
          <div class="field">
            <label for="mcgHeight">Height (blocks)</label>
            <input id="mcgHeight" type="number" min="1" max="500" value="31" />
          </div>
          <div class="field" style="flex:0 0 140px;display:flex;flex-direction:column;justify-content:flex-end">
            <label for="mcgThickness">Thickness</label>
            <input id="mcgThickness" type="range" min="1" max="10" value="1" />
          </div>
          <div class="field">
            <label for="mcgFill">Fill style</label>
            <select id="mcgFill">
              <option value="outline" selected>Outline only</option>
              <option value="filled">Filled</option>
            </select>
          </div>
        </div>
        <div class="btns">
          <button id="mcgGenerate" class="primary">Generate Circle</button>
          <button id="mcgDownload" class="primary" disabled>Download PNG</button>
          <button id="mcgClear" class="ghost">Clear</button>
        </div>
        <div id="mcgStatus" class="status" role="status" aria-live="polite"></div>
        <div class="meta" id="mcgMeta">Blocks needed: —</div>
      </div>

      <div class="card preview">
        <div style="font-weight:700;margin-bottom:4px">Circle / Oval Grid</div>
        <div id="mcgGrid" class="grid"></div>
        <div class="legend">
          <div class="leg filled"><div class="sw filled"></div><span>Filled block</span></div>
          <div class="leg empty"><div class="sw empty"></div><span>Empty</span></div>
        </div>
        <div class="meta" id="mcgCoords">Click a block for coordinates</div>
      </div>

      <div class="small">Tip: Enter width & height in blocks, click Generate, then place blocks in Minecraft matching the green cells. For a perfect circle, keep width = height.</div>
    </div>
  `;

  const widthInput = document.getElementById('mcgWidth');
  const heightInput = document.getElementById('mcgHeight');
  const thicknessInput = document.getElementById('mcgThickness');
  const fillSelect = document.getElementById('mcgFill');
  const btnGenerate = document.getElementById('mcgGenerate');
  const btnDownload = document.getElementById('mcgDownload');
  const btnClear = document.getElementById('mcgClear');
  const grid = document.getElementById('mcgGrid');
  const status = document.getElementById('mcgStatus');
  const meta = document.getElementById('mcgMeta');
  const coords = document.getElementById('mcgCoords');

  let cells = [];
  let lastBlobUrl = '';

  function setStatus(msg, kind) { status.textContent = msg || ''; status.className = 'status show ' + (kind || 'info'); }
  function clearStatus() { status.textContent = ''; status.className = 'status'; }

  function ellipsePoints(cx, cy, rx, ry, thickness, filled) {
    // Midpoint ellipse algorithm, returns set of {x,y} block coords
    const points = new Set();
    const add = (x, y) => {
      if (filled) {
        // for filled, we add horizontal scanlines later
        return;
      }
      for (let t = 0; t < thickness; t++) {
        points.add(`${cx + x},${cy + y}`);
        points.add(`${cx - x},${cy + y}`);
        points.add(`${cx + x},${cy - y}`);
        points.add(`${cx - x},${cy - y}`);
      }
    };

    if (filled) {
      // filled ellipse: scanline approach
      for (let y = -ry; y <= ry; y++) {
        // x radius at this y
        const xMax = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry)));
        for (let x = -xMax; x <= xMax; x++) {
          points.add(`${cx + x},${cy + y}`);
        }
      }
      return points;
    }

    // outline using midpoint ellipse
    let x = 0;
    let y = ry;
    let rx2 = rx * rx;
    let ry2 = ry * ry;
    let tworx2 = 2 * rx2;
    let twory2 = 2 * ry2;
    let p;

    // Region 1
    p = Math.round(ry2 - rx2 * ry + 0.25 * rx2);
    let dx = twory2 * x;
    let dy = tworx2 * y;
    while (dx < dy) {
      add(x, y);
      if (p < 0) {
        x++;
        dx += twory2;
        p += ry2 + dx;
      } else {
        x++;
        y--;
        dx += twory2;
        dy -= tworx2;
        p += ry2 + dx - dy;
      }
    }
    // Region 2
    p = Math.round(ry2 * (x + 0.5) * (x + 0.5) + rx2 * (y - 1) * (y - 1) - rx2 * ry2);
    while (y >= 0) {
      add(x, y);
      if (p > 0) {
        y--;
        dy -= tworx2;
        p += rx2 - dy;
      } else {
        y--;
        x++;
        dx += twory2;
        dy -= tworx2;
        p += rx2 + dx - dy;
      }
    }
    return points;
  }

  function generate() {
    const w = Math.max(1, Math.min(500, parseInt(widthInput.value, 10) || 1));
    const h = Math.max(1, Math.min(500, parseInt(heightInput.value, 10) || 1));
    const thickness = Math.max(1, Math.min(10, parseInt(thicknessInput.value, 10) || 1));
    const filled = fillSelect.value === 'filled';

    const rx = w / 2;
    const ry = h / 2;
    const cx = Math.floor(rx);
    const cy = Math.floor(ry);

    const pts = ellipsePoints(cx, cy, rx, ry, thickness, filled);

    // build grid
    grid.innerHTML = '';
    grid.style.gridTemplateColumns = `repeat(${w}, 24px)`;
    cells = [];
    let filledCount = 0;

    for (let yy = 0; yy < h; yy++) {
      for (let xx = 0; xx < w; xx++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        const key = `${cx + (xx - Math.floor((w - 1) / 2))},${cy + (yy - Math.floor((h - 1) / 2))}`;
        if (pts.has(key)) {
          cell.classList.add('filled');
          filledCount++;
        } else {
          cell.classList.add('empty');
        }
        cell.dataset.x = cx + (xx - Math.floor((w - 1) / 2));
        cell.dataset.y = cy + (yy - Math.floor((h - 1) / 2));
        cell.addEventListener('click', () => {
          coords.textContent = `Block: X=${cell.dataset.x}, Y=${cell.dataset.y}, Z=0 (relative center)`;
        });
        grid.appendChild(cell);
        cells.push(cell);
      }
    }

    meta.textContent = `Blocks needed: ${filledCount}`;
    clearStatus();
    setStatus('Circle generated. Click a block for its coordinates.', 'ok');
    btnDownload.disabled = false;
    if (lastBlobUrl) { URL.revokeObjectURL(lastBlobUrl); lastBlobUrl = ''; }
  }

  function downloadPNG() {
    if (cells.length === 0) return;
    const w = Math.max(1, Math.min(500, parseInt(widthInput.value, 10) || 1));
    const h = Math.max(1, Math.min(500, parseInt(heightInput.value, 10) || 1));
    const cellSize = 24;
    const pad = 10;
    const c = document.createElement('canvas');
    c.width = w * cellSize + pad * 2;
    c.height = h * cellSize + pad * 2;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(0, 0, c.width, c.height);
    let count = 0;
    cells.forEach(cell => {
      if (cell.classList.contains('filled')) {
        const xx = parseInt(cell.dataset.x, 10);
        const yy = parseInt(cell.dataset.y, 10);
        // map relative coords to canvas
        const cx0 = Math.floor((w - 1) / 2);
        const cy0 = Math.floor((h - 1) / 2);
        const px = pad + (xx - (cx0 - Math.floor((w - 1) / 2))) * cellSize;
        const py = pad + (yy - (cy0 - Math.floor((h - 1) / 2))) * cellSize;
        ctx.fillStyle = '#10b981';
        ctx.fillRect(px, py, cellSize - 1, cellSize - 1);
        count++;
      }
    });
    c.toBlob(blob => {
      if (!blob) { setStatus('Could not export PNG.', 'err'); return; }
      if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
      lastBlobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = lastBlobUrl;
      a.download = `minecraft-circle-${w}x${h}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setStatus('PNG downloaded.', 'ok');
    }, 'image/png');
  }

  btnGenerate.addEventListener('click', generate);
  btnDownload.addEventListener('click', downloadPNG);
  btnClear.addEventListener('click', () => {
    grid.innerHTML = '';
    cells = [];
    meta.textContent = 'Blocks needed: —';
    coords.textContent = 'Click a block for coordinates';
    clearStatus();
    btnDownload.disabled = true;
    if (lastBlobUrl) { URL.revokeObjectURL(lastBlobUrl); lastBlobUrl = ''; }
  });

  // initial generate
  generate();
}
JS