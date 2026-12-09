/*
 * Free Online Signature Generator — 100% client-side.
 * Draw or type a signature, export as transparent PNG. No uploads, no sign-up.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .sig{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .sig *{box-sizing:border-box}
      .sig h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .sig .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .sig .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .sig .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .sig .row{display:flex;flex-wrap:wrap;gap:12px}
      .sig .field{flex:1 1 200px;min-width:0}
      .sig label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .sig input[type="text"],.sig input[type="color"],.sig select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .sig select{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center;background-size:16px;padding-right:30px}
      .sig input:focus,.sig select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .sig input[type="color"]{height:44px;padding:0;border:none;cursor:pointer}
      .sig .drop{border:2px dashed #93c5fd;background:#eff6ff;border-radius:14px;padding:18px 14px;text-align:center;cursor:pointer}
      .sig .drop.drag{background:#dbeafe;border-color:#2563eb}
      .sig .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .sig button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .sig .primary{background:#2563eb;color:#fff}.sig .primary:hover{background:#1d4ed8}
      .sig .secondary{background:#e5e7eb;color:#1f2937}.sig .secondary:hover{background:#d1d5db}
      .sig .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .sig button:disabled{opacity:.55;cursor:not-allowed}
      .sig .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .sig .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .sig .status.show{display:block}.sig .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .sig .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .sig .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .sig .tabs{display:flex;gap:8px;margin-bottom:12px;overflow-x:auto}
      .sig .tab{padding:8px 12px;border:1px solid #d1d5db;background:#fff;border-radius:10px;font-size:.88rem;font-weight:600;color:#374151;cursor:pointer;white-space:nowrap}
      .sig .tab.active{background:#2563eb;color:#fff;border-color:#2563eb}
      .sig .sigstage{border:1px solid #e5e7eb;border-radius:12px;background:#fff;position:relative;overflow:hidden;min-height:300px;display:flex;align-items:center;justify-content:center}
      .sig .canvaswrap{width:100%;max-width:760px;aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;touch-action:none}
      .sig canvas{max-width:100%;height:auto;display:block;cursor:crosshair}
      .sig .typed{font-size:42px;font-family:'Segoe Script','Comic Sans MS','Brush Script MT',cursive;color:#111827;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;pointer-events:none}
      .sig .typedraw{position:relative;width:100%;max-width:600px;height:120px;overflow:hidden;border-radius:12px}
      .sig .empty{color:#9ca3af;font-size:1rem;text-align:center;padding:40px 0}
      .sig .preview{border:1px solid #e5e7eb;border-radius:12px;padding:10px;min-height:300px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;background:#fafafa}
      .sig .preview img{max-width:100%;height:auto;border-radius:8px;background:#fff}
      .sig .preview .cap{font-size:.85rem;color:#374151;margin-top:8px;text-align:center}
      .sig .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      .sig .undo-wrap{margin-top:10px}
      @media (max-width:900px){.sig h2{font-size:1.35rem}.sig .card{padding:12px}}
    </style>
    <div class="sig">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Free Online Signature Generator</h2>
      <p class="sub">Create a digital signature by drawing or typing. Download as a transparent PNG for documents, emails, and PDFs — no sign-up, no watermark, no upload.</p>

      <div class="card">
        <div class="tabs">
          <button class="tab active" id="sigTabDraw">Draw Signature</button>
          <button class="tab" id="sigTabType">Type Signature</button>
        </div>

        <div id="sigDraw" class="sigstage">
          <div class="canvaswrap">
            <canvas id="sigCanvas" width="760" height="420"></canvas>
          </div>
          <div class="empty" id="sigEmpty">Draw your signature on the canvas above</div>
          <div class="undo-wrap">
            <button id="sigUndo" class="secondary">Undo</button>
            <button id="sigClear" class="ghost">Clear</button>
          </div>
        </div>

        <div id="sigType" class="sigstage" style="display:none">
          <div class="typedraw">
            <div id="sigTyped" class="typed">Signature</div>
          </div>
          <div class="row" style="margin-top:10px">
            <div class="field">
              <label for="sigText">Text</label>
              <input id="sigText" type="text" value="Signature" />
            </div>
            <div class="field" style="flex:0 0 150px">
              <label for="sigColor">Color</label>
              <input id="sigColor" type="color" value="#111827" />
            </div>
          </div>
        </div>

        <div class="meta" id="sigMeta">Mode: Draw</div>
      </div>

      <div class="card">
        <div class="row">
          <div class="field">
            <label for="sigBg">Export background</label>
            <select id="sigBg">
              <option value="transparent" selected>Transparent PNG</option>
              <option value="white">White background</option>
            </select>
          </div>
        </div>
        <div class="btns">
          <button id="sigDownload" class="primary" disabled>Download Signature PNG</button>
        </div>
        <div id="sigStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card preview">
        <div style="font-weight:700;margin-bottom:4px">Preview / Export</div>
        <img id="sigPreview" alt="Signature preview" style="display:none" />
        <div id="sigPreviewEmpty" class="empty" style="padding:20px 0">Preview will appear here.</div>
        <div id="sigOutMeta" class="meta">Output: —</div>
      </div>

      <div class="small">Tip: Draw with mouse or finger on the canvas. For typed signatures, pick your name/initials. Everything stays in your browser — nothing is uploaded.</div>
    </div>
  `;

  const sigDraw = document.getElementById('sigDraw');
  const sigType = document.getElementById('sigType');
  const tabDraw = document.getElementById('sigTabDraw');
  const tabType = document.getElementById('sigTabType');
  const canvas = document.getElementById('sigCanvas');
  const ctx = canvas.getContext('2d');
  const empty = document.getElementById('sigEmpty');
  const undoBtn = document.getElementById('sigUndo');
  const clearBtn = document.getElementById('sigClear');
  const textInput = document.getElementById('sigText');
  const typedDiv = document.getElementById('sigTyped');
  const colorInput = document.getElementById('sigColor');
  const bgSelect = document.getElementById('sigBg');
  const meta = document.getElementById('sigMeta');
  const status = document.getElementById('sigStatus');
  const downloadBtn = document.getElementById('sigDownload');
  const preview = document.getElementById('sigPreview');
  const previewEmpty = document.getElementById('sigPreviewEmpty');
  const outMeta = document.getElementById('sigOutMeta');

  let mode = 'draw';
  let painting = false;
  let strokeColor = '#000000';
  let lineWidth = 4;
  let strokes = []; // array of {points:[{x,y}],color,width}
  let lastBlobUrl = '';

  function setStatus(msg, kind) { status.textContent = msg || ''; status.className = 'status show ' + (kind || 'info'); }
  function clearStatus() { status.textContent = ''; status.className = 'status'; }
  function clearTypeStatus() {}

  function fitCanvasToContainer() {
    const wrap = canvas.parentElement;
    const maxW = Math.min(760, Math.max(260, wrap.clientWidth));
    const scale = maxW / 760;
    canvas.style.width = maxW + 'px';
    canvas.style.height = (420 * scale) + 'px';
  }

  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // transparent bg by default
    if (bgSelect.value === 'white') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const s of strokes) {
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.beginPath();
      const pts = s.points;
      if (pts.length) {
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
      }
    }
    empty.style.display = strokes.length ? 'none' : 'block';
  }

  function startStroke(x, y) {
    painting = true;
    strokes.push({ points: [{x, y}], color: strokeColor, width: lineWidth });
    redraw();
  }
  function addPoint(x, y) {
    if (!painting) return;
    strokes[strokes.length - 1].points.push({x, y});
    redraw();
  }
  function endStroke() { painting = false; }

  function getPos(e) {
    const r = canvas.getBoundingClientRect();
    const sx = e.clientX - r.left;
    const sy = e.clientY - r.top;
    const scaleX = canvas.width / r.width;
    const scaleY = canvas.height / r.height;
    return {x: sx * scaleX, y: sy * scaleY};
  }

  canvas.addEventListener('pointerdown', (e) => { if (!empty.style.display || true) { const p = getPos(e); startStroke(p.x, p.y); } });
  canvas.addEventListener('pointermove', (e) => { if (painting) { const p = getPos(e); addPoint(p.x, p.y); } });
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);
  canvas.addEventListener('pointerleave', endStroke);
  window.addEventListener('resize', fitCanvasToContainer);

  undoBtn.addEventListener('click', () => {
    if (strokes.length) { strokes.pop(); redraw(); setStatus('Last stroke undone.', 'info'); }
  });
  clearBtn.addEventListener('click', () => {
    strokes = []; redraw(); clearStatus();
  });

  tabDraw.addEventListener('click', () => { mode = 'draw'; tabDraw.classList.add('active'); tabType.classList.remove('active'); sigDraw.style.display = 'flex'; sigType.style.display = 'none'; meta.textContent = 'Mode: Draw'; clearStatus(); });
  tabType.addEventListener('click', () => { mode = 'type'; tabType.classList.add('active'); tabDraw.classList.remove('active'); sigDraw.style.display = 'none'; sigType.style.display = 'flex'; meta.textContent = 'Mode: Type'; renderTyped(); clearStatus(); });

  textInput.addEventListener('input', renderTyped);
  colorInput.addEventListener('input', renderTyped);

  function renderTyped() {
    const val = textInput.value.trim() || 'Signature';
    typedDiv.textContent = val;
    typedDiv.style.color = colorInput.value;
    preview.src = '';
    preview.style.display = 'none';
    previewEmpty.style.display = 'block';
    outMeta.textContent = 'Output: —';
    downloadBtn.disabled = true;
    if (lastBlobUrl) { URL.revokeObjectURL(lastBlobUrl); lastBlobUrl = ''; }
  }

  function buildExportCanvas() {
    // export at high res: keep aspect 16:9 but scale up
    const exportW = 1200;
    const exportH = 675;
    const c = document.createElement('canvas');
    c.width = exportW;
    c.height = exportH;
    const cx = c.getContext('2d');
    if (bgSelect.value === 'white') {
      cx.fillStyle = '#ffffff';
      cx.fillRect(0, 0, exportW, exportH);
    } else {
      cx.fillStyle = 'transparent';
      cx.fillRect(0, 0, exportW, exportH);
    }
    cx.lineCap = 'round';
    cx.lineJoin = 'round';
    const scaleX = exportW / canvas.width;
    const scaleY = exportH / canvas.height;
    for (const s of strokes) {
      cx.strokeStyle = s.color;
      cx.lineWidth = s.width * Math.min(scaleX, scaleY);
      cx.beginPath();
      const pts = s.points;
      if (pts.length) {
        cx.moveTo(pts[0].x * scaleX, pts[0].y * scaleY);
        for (let i = 1; i < pts.length; i++) cx.lineTo(pts[i].x * scaleX, pts[i].y * scaleY);
        cx.stroke();
      }
    }
    return c;
  }

  function applyExport() {
    if (mode === 'draw') {
      if (!strokes.length) { setStatus('Draw a signature first.', 'err'); return; }
      const c = buildExportCanvas();
      exportCanvas(c);
    } else {
      const val = textInput.value.trim() || 'Signature';
      const c = document.createElement('canvas');
      c.width = 1000;
      c.height = 200;
      const cx = c.getContext('2d');
      if (bgSelect.value === 'white') { cx.fillStyle = '#ffffff'; cx.fillRect(0,0,c.width,c.height); }
      cx.font = 'bold 72px "Segoe Script", "Comic Sans MS", "Brush Script MT", cursive';
      cx.fillStyle = colorInput.value;
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      cx.fillText(val, c.width/2, c.height/2);
      // measure and crop
      const metrics = cx.measureText(val);
      const cropW = Math.min(c.width, Math.max(200, Math.round(metrics.width) + 40));
      const c2 = document.createElement('canvas');
      c2.width = cropW;
      c2.height = 200;
      const c2x = c2.getContext('2d');
      if (bgSelect.value === 'white') { c2x.fillStyle = '#ffffff'; c2x.fillRect(0,0,c2.width,c2.height); }
      c2x.drawImage(c, 0, 0, metrics.width + 40, 200, 0, 0, cropW, 200);
      exportCanvas(c2);
    }
  }

  function exportCanvas(c) {
    const mime = 'image/png';
    c.toBlob((blob) => {
      if (!blob) { setStatus('Could not export signature.', 'err'); return; }
      if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
      lastBlobUrl = URL.createObjectURL(blob);
      preview.src = lastBlobUrl;
      preview.style.display = 'block';
      previewEmpty.style.display = 'none';
      downloadBtn.disabled = false;
      const name = (textInput.value.trim() || 'signature').replace(/[^a-zA-Z0-9._-]+/g,'-').slice(0,40) || 'signature';
      outMeta.textContent = `Output: PNG (transparent) · ${(blob.size/1024).toFixed(1)} KB`;
      downloadBtn.dataset.name = `${name}-signature.png`;
      downloadBtn.dataset.url = lastBlobUrl;
      setStatus('Signature exported as PNG.', 'ok');
    }, mime);
  }

  downloadBtn.addEventListener('click', () => {
    if (!lastBlobUrl) return;
    const a = document.createElement('a');
    a.href = lastBlobUrl;
    a.download = downloadBtn.dataset.name || 'signature.png';
    document.body.appendChild(a); a.click(); a.remove();
  });

  fitCanvasToContainer();
  redraw();
}
JS
