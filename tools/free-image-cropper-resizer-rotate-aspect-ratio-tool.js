/*
 * Free Image Cropper, Resizer & Aspect Ratio Tool — 100% client-side.
 * Crop, resize, rotate, flip, and export images locally. No uploads.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .icr{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .icr *{box-sizing:border-box}
      .icr h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .icr .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .icr .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .icr .row{display:flex;flex-wrap:wrap;gap:12px}
      .icr .field{flex:1 1 180px;min-width:0}
      .icr label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .icr input[type="text"],.icr input[type="number"],.icr select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .icr input:focus,.icr select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .icr .drop{border:2px dashed #93c5fd;background:#eff6ff;border-radius:14px;padding:20px 14px;text-align:center;cursor:pointer}
      .icr .drop.drag{background:#dbeafe;border-color:#2563eb}
      .icr .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .icr button{border:0;border-radius:10px;padding:10px 14px;font-weight:700;font-size:.92rem;cursor:pointer}
      .icr .primary{background:#2563eb;color:#fff}.icr .primary:hover{background:#1d4ed8}
      .icr .secondary{background:#e5e7eb;color:#1f2937}.icr .secondary:hover{background:#d1d5db}
      .icr .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .icr button:disabled{opacity:.55;cursor:not-allowed}
      .icr .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .icr .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .icr .status.show{display:block}.icr .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .icr .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .icr .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .icr .workspace{display:grid;grid-template-columns:1.4fr 1fr;gap:14px}
      .icr .canvasWrap{position:relative;background:#111827;border-radius:12px;overflow:hidden;min-height:280px;display:flex;align-items:center;justify-content:center;touch-action:none}
      .icr canvas{max-width:100%;height:auto;display:block}
      .icr #icrCropCanvas{position:absolute;left:0;top:0;cursor:crosshair}
      .icr .previewBox{background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:10px;min-height:280px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start}
      .icr .previewBox img{max-width:100%;height:auto;border-radius:8px;border:1px solid #e5e7eb;background:#fff}
      .icr .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .icr .small{font-size:.8rem;color:#6b7280;line-height:1.5}
      .icr .inline{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
      .icr .inline input[type="checkbox"]{width:18px;height:18px}
      @media (max-width:900px){.icr .workspace{grid-template-columns:1fr}}
      @media (max-width:640px){.icr h2{font-size:1.35rem}.icr .card{padding:12px}}
    </style>
    <div class="icr">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Free Image Cropper, Resizer &amp; Aspect Ratio Tool</h2>
      <p class="sub">Crop, resize, rotate, flip, and export images locally. Choose a preset aspect ratio or free crop — no upload, no watermark, no sign-up.</p>

      <div class="card">
        <div id="icrDrop" class="drop" tabindex="0" role="button" aria-label="Choose an image">
          <div style="font-size:1.05rem;margin-bottom:6px"><strong>Click to choose an image</strong> or drag & drop it here</div>
          <div style="font-size:.85rem;color:#6b7280">JPG, PNG, WebP, GIF, BMP supported · Runs locally</div>
          <input id="icrFile" type="file" accept="image/*" style="display:none" />
        </div>
        <div id="icrMeta" class="meta">No image selected.</div>
        <div id="icrStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card">
        <div class="row">
          <div class="field">
            <label for="icrRatio">Aspect ratio</label>
            <select id="icrRatio">
              <option value="free" selected>Free</option>
              <option value="1:1">1:1 (Square)</option>
              <option value="4:5">4:5 (Portrait)</option>
              <option value="16:9">16:9 (Landscape)</option>
              <option value="9:16">9:16 (Story/Reel)</option>
              <option value="4:3">4:3</option>
              <option value="3:2">3:2</option>
              <option value="2:3">2:3</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          <div class="field">
            <label for="icrCustomW">Custom ratio W</label>
            <input id="icrCustomW" type="number" min="1" value="1" />
          </div>
          <div class="field">
            <label for="icrCustomH">Custom ratio H</label>
            <input id="icrCustomH" type="number" min="1" value="1" />
          </div>
          <div class="field">
            <label for="icrOutW">Resize width (px)</label>
            <input id="icrOutW" type="number" min="1" placeholder="Auto" />
          </div>
          <div class="field">
            <label for="icrOutH">Resize height (px)</label>
            <input id="icrOutH" type="number" min="1" placeholder="Auto" />
          </div>
          <div class="field">
            <label for="icrFormat">Export format</label>
            <select id="icrFormat">
              <option value="image/jpeg" selected>JPG</option>
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
            </select>
          </div>
          <div class="field">
            <label for="icrQuality">Quality (JPG/WebP)</label>
            <select id="icrQuality">
              <option value="0.92" selected>92%</option>
              <option value="0.85">85%</option>
              <option value="0.75">75%</option>
              <option value="0.6">60%</option>
            </select>
          </div>
        </div>
        <div class="btns">
          <button id="icrApply" class="primary">Apply Crop / Resize</button>
          <button id="icrRotateL" class="secondary">Rotate Left</button>
          <button id="icrRotateR" class="secondary">Rotate Right</button>
          <button id="icrFlipH" class="secondary">Flip H</button>
          <button id="icrFlipV" class="secondary">Flip V</button>
          <button id="icrResetCrop" class="secondary">Reset Crop</button>
          <button id="icrDownload" class="primary" disabled>Download Image</button>
          <button id="icrClear" class="ghost">Clear</button>
        </div>
        <div class="inline" style="margin-top:10px">
          <input id="icrCircle" type="checkbox" />
          <label for="icrCircle" style="margin:0;font-weight:600">Circle crop (exports PNG with transparent corners)</label>
        </div>
        <div class="small" style="margin-top:8px">Tip: Drag on the image to select crop area. Use aspect ratio presets for social media sizes. Resize fields apply to the final exported image.</div>
      </div>

      <div class="workspace">
        <div class="card" style="margin:0">
          <div style="font-weight:700;margin-bottom:8px">Crop area</div>
          <div class="canvasWrap" id="icrWrap">
            <canvas id="icrBase" width="800" height="500"></canvas>
            <canvas id="icrCropCanvas" width="800" height="500"></canvas>
          </div>
          <div id="icrCropMeta" class="meta">Crop: full image</div>
        </div>
        <div class="card" style="margin:0">
          <div style="font-weight:700;margin-bottom:8px">Preview / Export</div>
          <div class="previewBox">
            <img id="icrPreview" alt="Cropped preview" style="display:none" />
            <div id="icrPreviewEmpty" class="small">Preview will appear here after applying crop.</div>
          </div>
          <div id="icrOutMeta" class="meta">Output: —</div>
        </div>
      </div>
    </div>
  `;
  const drop = container.querySelector('#icrDrop');
  const fileInput = container.querySelector('#icrFile');
  const meta = container.querySelector('#icrMeta');
  const status = container.querySelector('#icrStatus');
  const ratioSel = container.querySelector('#icrRatio');
  const customW = container.querySelector('#icrCustomW');
  const customH = container.querySelector('#icrCustomH');
  const outW = container.querySelector('#icrOutW');
  const outH = container.querySelector('#icrOutH');
  const formatSel = container.querySelector('#icrFormat');
  const qualitySel = container.querySelector('#icrQuality');
  const btnApply = container.querySelector('#icrApply');
  const btnRL = container.querySelector('#icrRotateL');
  const btnRR = container.querySelector('#icrRotateR');
  const btnFH = container.querySelector('#icrFlipH');
  const btnFV = container.querySelector('#icrFlipV');
  const btnResetCrop = container.querySelector('#icrResetCrop');
  const btnDownload = container.querySelector('#icrDownload');
  const btnClear = container.querySelector('#icrClear');
  const circleChk = container.querySelector('#icrCircle');
  const base = container.querySelector('#icrBase');
  const overlay = container.querySelector('#icrCropCanvas');
  const wrap = container.querySelector('#icrWrap');
  const cropMeta = container.querySelector('#icrCropMeta');
  const preview = container.querySelector('#icrPreview');
  const previewEmpty = container.querySelector('#icrPreviewEmpty');
  const outMeta = container.querySelector('#icrOutMeta');
  const bctx = base.getContext('2d');
  const octx = overlay.getContext('2d');

  let img = null;
  let imgName = 'image';
  let angle = 0; // degrees
  let flipH = false;
  let flipV = false;
  let crop = null; // {x,y,w,h} in base canvas coords
  let dragging = false;
  let dragStart = null;
  let lastBlobUrl = '';

  function setStatus(msg, kind) { status.textContent = msg || ''; status.className = 'status show ' + (kind || 'info'); }
  function clearStatus() { status.textContent = ''; status.className = 'status'; }

  function getRatio() {
    const v = ratioSel.value;
    if (v === 'free') return null;
    if (v === 'custom') {
      const w = Math.max(1, parseFloat(customW.value) || 1);
      const h = Math.max(1, parseFloat(customH.value) || 1);
      return w / h;
    }
    const parts = v.split(':').map(Number);
    if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) return parts[0] / parts[1];
    return null;
  }

  function fitCanvasToImage() {
    if (!img) { base.width = 800; base.height = 500; overlay.width = 800; overlay.height = 500; return; }
    // draw rotated/flipped image into an offscreen then fit to max width
    const rad = angle * Math.PI / 180;
    const s = Math.abs(Math.sin(rad));
    const c = Math.abs(Math.cos(rad));
    const rotW = img.width * c + img.height * s;
    const rotH = img.width * s + img.height * c;
    const maxW = Math.min(1000, Math.max(320, wrap.clientWidth || 800));
    const scale = Math.min(1, maxW / rotW);
    base.width = Math.max(1, Math.round(rotW * scale));
    base.height = Math.max(1, Math.round(rotH * scale));
    overlay.width = base.width;
    overlay.height = base.height;
  }

  function drawBase() {
    bctx.clearRect(0, 0, base.width, base.height);
    bctx.fillStyle = '#0f172a';
    bctx.fillRect(0, 0, base.width, base.height);
    if (!img) {
      bctx.fillStyle = '#94a3b8';
      bctx.font = '16px system-ui';
      bctx.textAlign = 'center';
      bctx.fillText('Choose an image to start', base.width / 2, base.height / 2);
      return;
    }
    const rad = angle * Math.PI / 180;
    bctx.save();
    bctx.translate(base.width / 2, base.height / 2);
    bctx.rotate(rad);
    bctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    // compute draw size matching fit
    const s = Math.abs(Math.sin(rad));
    const c = Math.abs(Math.cos(rad));
    const rotW = img.width * c + img.height * s;
    const rotH = img.width * s + img.height * c;
    const scale = Math.min(base.width / rotW, base.height / rotH);
    const dw = img.width * scale;
    const dh = img.height * scale;
    bctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    bctx.restore();
  }

  function clampCrop(c) {
    if (!c) return null;
    let {x,y,w,h} = c;
    if (w < 0) { x += w; w = Math.abs(w); }
    if (h < 0) { y += h; h = Math.abs(h); }
    w = Math.max(1, w); h = Math.max(1, h);
    x = Math.max(0, Math.min(x, base.width - 1));
    y = Math.max(0, Math.min(y, base.height - 1));
    w = Math.min(w, base.width - x);
    h = Math.min(h, base.height - y);
    return {x,y,w,h};
  }

  function drawOverlay() {
    octx.clearRect(0, 0, overlay.width, overlay.height);
    if (!img) return;
    const c = clampCrop(crop);
    if (!c || c.w < 2 || c.h < 2) {
      cropMeta.textContent = 'Crop: full image';
      return;
    }
    octx.fillStyle = 'rgba(0,0,0,0.45)';
    octx.fillRect(0, 0, overlay.width, overlay.height);
    octx.clearRect(c.x, c.y, c.w, c.h);
    // redraw image area inside crop for clarity
    octx.save();
    octx.beginPath();
    octx.rect(c.x, c.y, c.w, c.h);
    octx.clip();
    // we can't easily redraw base portion; just stroke
    octx.restore();
    octx.strokeStyle = '#22c55e';
    octx.lineWidth = 2;
    octx.strokeRect(c.x + 1, c.y + 1, c.w - 2, c.h - 2);
    // grid
    octx.strokeStyle = 'rgba(255,255,255,0.7)';
    octx.lineWidth = 1;
    octx.beginPath();
    octx.moveTo(c.x + c.w/3, c.y); octx.lineTo(c.x + c.w/3, c.y + c.h);
    octx.moveTo(c.x + 2*c.w/3, c.y); octx.lineTo(c.x + 2*c.w/3, c.y + c.h);
    octx.moveTo(c.x, c.y + c.h/3); octx.lineTo(c.x + c.w, c.y + c.h/3);
    octx.moveTo(c.x, c.y + 2*c.h/3); octx.lineTo(c.x + c.w, c.y + 2*c.h/3);
    octx.stroke();
    cropMeta.textContent = `Crop: ${Math.round(c.w)} × ${Math.round(c.h)} px (from ${Math.round(c.x)}, ${Math.round(c.y)})`;
  }

  function fullCrop() { return {x:0,y:0,w:base.width,h:base.height}; }

  function normalizeCropWithRatio(start, current) {
    let x = start.x, y = start.y, w = current.x - start.x, h = current.y - start.y;
    const ratio = getRatio();
    if (ratio) {
      // adjust h based on w
      const signW = w < 0 ? -1 : 1;
      const signH = h < 0 ? -1 : 1;
      let aw = Math.abs(w), ah = Math.abs(h);
      if (aw / Math.max(1,ah) > ratio) { aw = ah * ratio; } else { ah = aw / ratio; }
      w = aw * signW; h = ah * signH;
    }
    return clampCrop({x,y,w,h});
  }
  function refresh() {
    fitCanvasToImage();
    drawBase();
    crop = clampCrop(crop);
    drawOverlay();
  }

  function loadImage(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setStatus('Please select a valid image file.', 'err'); return; }
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      img = im; imgName = (file.name || 'image').replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9._-]+/g,'-').slice(0,50) || 'image';
      angle = 0; flipH = false; flipV = false; crop = null;
      outW.value = ''; outH.value = '';
      meta.textContent = `Selected: ${file.name} (${im.width}×${im.height}px)`;
      clearStatus();
      refresh();
      crop = fullCrop();
      drawOverlay();
      URL.revokeObjectURL(url);
    };
    im.onerror = () => { URL.revokeObjectURL(url); setStatus('Could not load this image.', 'err'); };
    im.src = url;
  }

  function getSourceCanvas() {
    // render full transformed image at natural fitted resolution
    if (!img) return null;
    const rad = angle * Math.PI / 180;
    const s = Math.abs(Math.sin(rad));
    const c = Math.abs(Math.cos(rad));
    const rotW = Math.round(img.width * c + img.height * s);
    const rotH = Math.round(img.width * s + img.height * c);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, rotW);
    canvas.height = Math.max(1, rotH);
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.translate(canvas.width/2, canvas.height/2);
    ctx.rotate(rad);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(img, -img.width/2, -img.height/2);
    ctx.restore();
    return canvas;
  }

  function applyExport() {
    if (!img) { setStatus('Choose an image first.', 'err'); return; }
    const src = getSourceCanvas();
    if (!src) return;
    // map crop from display(base) coords to source coords
    const scaleX = src.width / base.width;
    const scaleY = src.height / base.height;
    const c = clampCrop(crop) || fullCrop();
    const sx = Math.round(c.x * scaleX);
    const sy = Math.round(c.y * scaleY);
    const sw = Math.max(1, Math.round(c.w * scaleX));
    const sh = Math.max(1, Math.round(c.h * scaleY));

    let targetW = parseInt(outW.value, 10);
    let targetH = parseInt(outH.value, 10);
    if (!targetW && !targetH) { targetW = sw; targetH = sh; }
    else if (targetW && !targetH) { targetH = Math.max(1, Math.round(targetW * (sh / sw))); }
    else if (!targetW && targetH) { targetW = Math.max(1, Math.round(targetH * (sw / sh))); }
    targetW = Math.max(1, Math.min(8000, targetW || sw));
    targetH = Math.max(1, Math.min(8000, targetH || sh));

    const out = document.createElement('canvas');
    out.width = targetW; out.height = targetH;
    const ctx = out.getContext('2d');
    if (circleChk.checked) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(targetW/2, targetH/2, targetW/2, targetH/2, 0, 0, Math.PI*2);
      ctx.closePath();
      ctx.clip();
    }
    ctx.drawImage(src, sx, sy, sw, sh, 0, 0, targetW, targetH);
    if (circleChk.checked) ctx.restore();

    let mime = formatSel.value;
    if (circleChk.checked && mime === 'image/jpeg') {
      mime = 'image/png';
      formatSel.value = 'image/png';
      setStatus('Circle crop uses transparent corners, so export switched to PNG.', 'info');
    } else {
      setStatus('Preview updated. Ready to download.', 'ok');
    }
    const quality = parseFloat(qualitySel.value) || 0.92;
    out.toBlob((blob) => {
      if (!blob) { setStatus('Could not export image.', 'err'); return; }
      if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
      lastBlobUrl = URL.createObjectURL(blob);
      preview.src = lastBlobUrl;
      preview.style.display = 'block';
      previewEmpty.style.display = 'none';
      btnDownload.disabled = false;
      const ext = mime === 'image/png' ? 'png' : (mime === 'image/webp' ? 'webp' : 'jpg');
      outMeta.textContent = `Output: ${targetW} × ${targetH}px · ${ext.toUpperCase()} · ${(blob.size/1024).toFixed(1)} KB`;
      btnDownload.dataset.name = `${imgName}-edited.${ext}`;
      btnDownload.dataset.url = lastBlobUrl;
    }, mime, quality);
  }

  function download() {
    if (!lastBlobUrl) return;
    const a = document.createElement('a');
    a.href = lastBlobUrl;
    a.download = btnDownload.dataset.name || 'image-edited.png';
    document.body.appendChild(a); a.click(); a.remove();
  }

  function resetCrop() {
    crop = fullCrop();
    drawOverlay();
    cropMeta.textContent = 'Crop: full image';
  }

  function clearAll() {
    img = null; imgName='image'; angle=0; flipH=false; flipV=false; crop=null;
    fileInput.value='';
    meta.textContent='No image selected.';
    clearStatus();
    if (lastBlobUrl) { URL.revokeObjectURL(lastBlobUrl); lastBlobUrl=''; }
    preview.removeAttribute('src'); preview.style.display='none'; previewEmpty.style.display='block';
    outMeta.textContent='Output: —'; btnDownload.disabled=true;
    refresh();
  }

  function pointerPos(e) {
    const r = overlay.getBoundingClientRect();
    const x = (e.clientX - r.left) * (overlay.width / r.width);
    const y = (e.clientY - r.top) * (overlay.height / r.height);
    return {x: Math.max(0, Math.min(overlay.width, x)), y: Math.max(0, Math.min(overlay.height, y))};
  }

  overlay.addEventListener('pointerdown', (e) => {
    if (!img) return;
    dragging = true; dragStart = pointerPos(e); crop = {x:dragStart.x, y:dragStart.y, w:1, h:1}; overlay.setPointerCapture(e.pointerId);
  });
  overlay.addEventListener('pointermove', (e) => {
    if (!dragging || !dragStart) return;
    const p = pointerPos(e);
    crop = normalizeCropWithRatio(dragStart, p);
    drawOverlay();
  });
  overlay.addEventListener('pointerup', (e) => { dragging=false; dragStart=null; });
  overlay.addEventListener('pointerleave', () => { if(dragging){ dragging=false; dragStart=null; } });

  drop.addEventListener('click', (e) => { if (e.target.closest('input')) return; fileInput.click(); });
  drop.addEventListener('keydown', (e) => { if (e.key==='Enter'||e.key===' ') { e.preventDefault(); fileInput.click(); } });
  drop.addEventListener('dragover', (e)=>{e.preventDefault(); drop.classList.add('drag');});
  drop.addEventListener('dragleave', ()=>drop.classList.remove('drag'));
  drop.addEventListener('drop', (e)=>{ e.preventDefault(); drop.classList.remove('drag'); const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0]; if(f){ loadImage(f); } });
  fileInput.addEventListener('change', ()=>{ const f=fileInput.files&&fileInput.files[0]; if(f) loadImage(f); });

  btnApply.addEventListener('click', applyExport);
  btnDownload.addEventListener('click', download);
  btnRL.addEventListener('click', ()=>{ if(!img) return; angle=(angle-90)%360; refresh(); });
  btnRR.addEventListener('click', ()=>{ if(!img) return; angle=(angle+90)%360; refresh(); });
  btnFH.addEventListener('click', ()=>{ if(!img) return; flipH=!flipH; refresh(); });
  btnFV.addEventListener('click', ()=>{ if(!img) return; flipV=!flipV; refresh(); });
  btnResetCrop.addEventListener('click', ()=>{ if(!img) return; resetCrop(); });
  btnClear.addEventListener('click', clearAll);
  ratioSel.addEventListener('change', ()=>{ if (crop && dragStart==null) { /* keep current but overlay shows ratio next drag */ } drawOverlay(); });
  window.addEventListener('resize', ()=>{ if(img){ const old= crop; refresh(); if(old) crop=clampCrop(old); drawOverlay(); } });

  refresh();
}
