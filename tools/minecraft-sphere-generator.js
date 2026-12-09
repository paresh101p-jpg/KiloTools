/*
 * Minecraft Sphere Generator — 100% client-side.
 * Generate sphere/dome layer-by-layer block layouts for Minecraft builds.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .msg{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .msg *{box-sizing:border-box}
      .msg h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .msg .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .msg .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .msg .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .msg .row{display:flex;flex-wrap:wrap;gap:12px}
      .msg .field{flex:1 1 200px;min-width:0}
      .msg label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .msg input[type="number"],.msg input[type="range"],.msg select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .msg input:focus,.msg select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .msg input[type="range"]{padding:0;background:none;height:6px;cursor:pointer}
      .msg .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .msg button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .msg .primary{background:#2563eb;color:#fff}.msg .primary:hover{background:#1d4ed8}
      .msg .secondary{background:#e5e7eb;color:#1f2937}.msg .secondary:hover{background:#d1d5db}
      .msg .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .msg button:disabled{opacity:.55;cursor:not-allowed}
      .msg .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .msg .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .msg .status.show{display:block}.msg .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .msg .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .msg .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .msg .layerwrap{border:1px solid #e5e7eb;border-radius:10px;background:#fafafa;margin-bottom:10px;overflow:hidden}
      .msg .layerhead{padding:8px 12px;background:#eef2f7;font-weight:700;color:#111827;border-bottom:1px solid #e5e7eb;display:flex;justify-content:space-between;align-items:center}
      .msg .layergrid{display:grid;gap:3px;background:#1f2937;border-radius:6px;padding:4px;max-width:340px;max-height:340px;overflow:auto;margin:8px auto;touch-action:none}
      .msg .cell{width:16px;height:16px;background:#374151;border:1px solid #4b5563;box-sizing:border-box}
      .msg .cell.filled{background:#10b981;border-color:#34d399}
      .msg .cell.empty{background:#1f2937;border-color:#374151}
      .msg .legend{display:flex;gap:12px;justify-content:center;margin-top:6px;flex-wrap:wrap}
      .msg .leg{display:flex;align-items:center;gap:6px;font-size:.82rem;color:#4b5563}
      .msg .leg .sw{width:14px;height:14px;border-radius:3px;border:1px solid #d1d5db}
      .msg .leg.filled .sw{background:#10b981;border-color:#34d399}
      .msg .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      .msg .layerscroll{max-height:520px;overflow-y:auto;border:1px solid #e5e7eb;border-radius:10px;padding:8px;background:#fff}
      @media (max-width:640px){.msg h2{font-size:1.35rem}.msg .card{padding:12px}.msg .cell{width:12px;height:12px}}
    </style>
    <div class="msg">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Minecraft Sphere Generator</h2>
      <p class="sub">Generate sphere and dome layer-by-layer block layouts for Minecraft. Each layer shows exactly which blocks to place — perfect for domes, towers, and round structures.</p>

      <div class="card">
        <div class="row">
          <div class="field">
            <label for="msgRadius">Radius (blocks)</label>
            <input id="msgRadius" type="number" min="1" max="64" value="15" />
          </div>
          <div class="field" style="flex:0 0 170px;display:flex;flex-direction:column;justify-content:flex-end">
            <label for="msgType">Type</label>
            <select id="msgType">
              <option value="sphere" selected>Full Sphere</option>
              <option value="dome">Dome (half)</option>
            </select>
          </div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end">
            <label for="msgY">Start Y layer</label>
            <input id="msgY" type="number" value="0" />
          </div>
        </div>
        <div class="btns">
          <button id="msgGenerate" class="primary">Generate Sphere</button>
          <button id="msgDownload" class="primary" disabled>Download PNG</button>
          <button id="msgClear" class="ghost">Clear</button>
        </div>
        <div id="msgStatus" class="status" role="status" aria-live="polite"></div>
        <div class="meta" id="msgMeta">Layers: — · Total blocks: —</div>
      </div>

      <div class="card preview">
        <div style="font-weight:700;margin-bottom:6px">Layers (scroll)</div>
        <div class="layerscroll" id="msgLayers"></div>
        <div class="legend">
          <div class="leg filled"><div class="sw filled"></div><span>Place block</span></div>
          <div class="leg empty"><div class="sw empty"></div><span>Empty</span></div>
        </div>
        <div class="meta" id="msgCoords">Click a block for coordinates</div>
      </div>

      <div class="small">Tip: Build from the center layer outward. Each layer is a horizontal slice at a specific Y level. Place green blocks in Minecraft at the shown relative coordinates.</div>
    </div>
  `;

  const radiusInput = document.getElementById('msgRadius');
  const typeSelect = document.getElementById('msgType');
  const yInput = document.getElementById('msgY');
  const btnGenerate = document.getElementById('msgGenerate');
  const btnDownload = document.getElementById('msgDownload');
  const btnClear = document.getElementById('msgClear');
  const layersContainer = document.getElementById('msgLayers');
  const status = document.getElementById('msgStatus');
  const meta = document.getElementById('msgMeta');
  const coords = document.getElementById('msgCoords');

  let lastBlobUrl = '';

  function setStatus(msg, kind) { status.textContent = msg || ''; status.className = 'status show ' + (kind || 'info'); }
  function clearStatus() { status.textContent = ''; status.className = 'status'; }

  function circlePoints(cx, cy, r, filled) {
    const points = new Set();
    if (filled) {
      for (let y = -r; y <= r; y++) {
        const xMax = Math.floor(Math.sqrt(Math.max(0, r * r - y * y)));
        for (let x = -xMax; x <= xMax; x++) {
          points.add(`${cx + x},${cy + y}`);
        }
      }
      return points;
    }
    // midpoint circle outline
    let x = 0, y = r;
    let d = 3 - 2 * r;
    const add = (a, b) => {
      points.add(`${cx + a},${cy + b}`);
      points.add(`${cx - a},${cy + b}`);
      points.add(`${cx + a},${cy - b}`);
      points.add(`${cx - a},${cy - b}`);
      points.add(`${cx + b},${cy + a}`);
      points.add(`${cx - b},${cy + a}`);
      points.add(`${cx + b},${cy - a}`);
      points.add(`${cx - b},${cy - a}`);
    };
    add(x, y);
    while (y >= x) {
      x++;
      if (d > 0) { y--; d = d + 4 * (x - y) + 10; } else { d = d + 4 * x + 6; }
      add(x, y);
    }
    return points;
  }

  function generate() {
    const R = Math.max(1, Math.min(64, parseInt(radiusInput.value, 10) || 1));
    const type = typeSelect.value;
    const startY = parseInt(yInput.value, 10) || 0;

    layersContainer.innerHTML = '';
    let totalBlocks = 0;
    let layerCount = 0;

    const yMin = type === 'dome' ? 0 : -R;
    const yMax = R;

    for (let y = yMin; y <= yMax; y++) {
      const layerY = startY + y;
      const r = Math.floor(Math.sqrt(Math.max(0, R * R - y * y)));
      if (r < 0) continue;
      const pts = circlePoints(0, 0, r, false);
      const w = r * 2 + 1;
      const cx = r;
      const cy = r;

      const wrap = document.createElement('div');
      wrap.className = 'layerwrap';

      const head = document.createElement('div');
      head.className = 'layerhead';
      head.innerHTML = `<span>Y = ${layerY}</span><span>Radius ≈ ${r} · Blocks: ${pts.size}</span>`;
      wrap.appendChild(head);

      const grid = document.createElement('div');
      grid.className = 'layergrid';
      grid.style.gridTemplateColumns = `repeat(${w}, 16px)`;

      let filledCount = 0;
      for (let yy = 0; yy < w; yy++) {
        for (let xx = 0; xx < w; xx++) {
          const cell = document.createElement('div');
          cell.className = 'cell';
          const key = `${xx - cx},${yy - cy}`;
          if (pts.has(key)) {
            cell.classList.add('filled');
            filledCount++;
          } else {
            cell.classList.add('empty');
          }
          cell.dataset.x = xx - cx;
          cell.dataset.y = yy - cy;
          cell.dataset.z = y;
          cell.addEventListener('click', () => {
            coords.textContent = `Block: X=${cell.dataset.x}, Y=${cell.dataset.z}, Z=${cell.dataset.y} (relative)`;
          });
          grid.appendChild(cell);
        }
      }
      wrap.appendChild(grid);
      layersContainer.appendChild(wrap);

      totalBlocks += filledCount;
      layerCount++;
    }

    meta.textContent = `Layers: ${layerCount} · Total blocks: ${totalBlocks}`;
    clearStatus();
    setStatus('Sphere generated. Build each Y layer in Minecraft.', 'ok');
    btnDownload.disabled = false;
    if (lastBlobUrl) { URL.revokeObjectURL(lastBlobUrl); lastBlobUrl = ''; }
  }

  function downloadPNG() {
    const R = Math.max(1, Math.min(64, parseInt(radiusInput.value, 10) || 1));
    const type = typeSelect.value;
    const startY = parseInt(yInput.value, 10) || 0;
    const yMin = type === 'dome' ? 0 : -R;
    const yMax = R;

    // collect all layers to layout vertically
    const layers = [];
    let maxW = 0;
    for (let y = yMin; y <= yMax; y++) {
      const r = Math.floor(Math.sqrt(Math.max(0, R * R - y * y)));
      if (r < 0) continue;
      const pts = circlePoints(0, 0, r, false);
      const w = r * 2 + 1;
      maxW = Math.max(maxW, w);
      layers.push({ y: startY + y, r, w, pts });
    }
    const cell = 14;
    const pad = 10;
    const gap = 18;
    const c = document.createElement('canvas');
    c.width = maxW * cell + pad * 2;
    c.height = layers.length * (maxW * cell + gap) + pad * 2;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#10b981';

    let oy = pad;
    layers.forEach(l => {
      const cx = l.r;
      const cy = l.r;
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(`Y=${l.y}`, pad + maxW * cell / 2, oy + l.r * cell + 8);
      ctx.fillStyle = '#10b981';
      l.pts.forEach(k => {
        const [sx, sy] = k.split(',').map(Number);
        const px = pad + (sx + l.r) * cell;
        const py = oy + (sy + l.r) * cell;
        ctx.fillRect(px, py, cell - 1, cell - 1);
      });
      oy += maxW * cell + gap;
    });

    c.toBlob(blob => {
      if (!blob) { setStatus('Could not export PNG.', 'err'); return; }
      if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
      lastBlobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = lastBlobUrl;
      a.download = `minecraft-sphere-${R}-${type}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setStatus('PNG downloaded.', 'ok');
    }, 'image/png');
  }

  btnGenerate.addEventListener('click', generate);
  btnDownload.addEventListener('click', downloadPNG);
  btnClear.addEventListener('click', () => {
    layersContainer.innerHTML = '';
    meta.textContent = 'Layers: — · Total blocks: —';
    coords.textContent = 'Click a block for coordinates';
    clearStatus();
    btnDownload.disabled = true;
    if (lastBlobUrl) { URL.revokeObjectURL(lastBlobUrl); lastBlobUrl = ''; }
  });

  generate();
}
JS