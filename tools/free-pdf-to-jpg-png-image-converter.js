/*
 * PDF to JPG/PNG Image Converter — 100% client-side.
 * Renders PDF pages locally with vendored pdf.js and exports as JPG or PNG.
 * No uploads, no sign-up, no watermark.
 */
const PDFJS_SOURCES = ['/tools/vendor/pdfjs/pdf.min.js'];
const PDFJS_WORKERS = ['/tools/vendor/pdfjs/pdf.worker.min.js'];
let pdfjsPromise = null;

function loadPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (pdfjsPromise) return pdfjsPromise;
  pdfjsPromise = new Promise((resolve, reject) => {
    let idx = 0;
    const tryNext = () => {
      if (idx >= PDFJS_SOURCES.length) { pdfjsPromise = null; reject(new Error('Could not load the PDF engine. Please refresh and try again.')); return; }
      const s = document.createElement('script');
      s.src = PDFJS_SOURCES[idx];
      s.onload = () => {
        if (!window.pdfjsLib) { idx++; tryNext(); return; }
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKERS[Math.min(idx, PDFJS_WORKERS.length - 1)];
        resolve(window.pdfjsLib);
      };
      s.onerror = () => { idx++; tryNext(); };
      document.head.appendChild(s);
    };
    tryNext();
  });
  return pdfjsPromise;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function fmtBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  const kb = bytes / 1024;
  if (kb < 1024) return Math.round(kb) + ' KB';
  return (kb / 1024).toFixed(2) + ' MB';
}
function parseRanges(input, max) {
  const out = new Set();
  const raw = String(input || '').trim();
  if (!raw) { for (let i = 1; i <= max; i++) out.add(i); return Array.from(out); }
  for (const part of raw.split(',')) {
    const p = part.trim();
    if (!p) continue;
    const m = p.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) {
      let a = parseInt(m[1], 10), b = parseInt(m[2], 10);
      if (a > b) { const t = a; a = b; b = t; }
      for (let i = Math.max(1, a); i <= Math.min(max, b); i++) out.add(i);
    } else if (/^\d+$/.test(p)) {
      const n = parseInt(p, 10);
      if (n >= 1 && n <= max) out.add(n);
    }
  }
  return Array.from(out).sort((a, b) => a - b);
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => { if (!b) reject(new Error('Could not encode image.')); else resolve(b); }, type, quality);
  });
}

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 15000);
}

// Minimal store-only ZIP builder (no compression) for bundling images.
function makeZip(files) {
  // files: [{name, data: Uint8Array}]
  const enc = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  const crcTable = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[i] = c >>> 0; }
    return t;
  })();
  function crc32(buf) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function u16(n) { return [n & 255, (n >> 8) & 255]; }
  function u32(n) { return [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >> 24) & 255]; }
  function dosTime() { const d = new Date(); const t = ((d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds()/2)) & 0xFFFF; const da = (((d.getFullYear()-1980) << 9) | ((d.getMonth()+1) << 5) | d.getDate()) & 0xFFFF; return {t, da}; }
  const {t:time, da:date} = dosTime();
  for (const f of files) {
    const nameBytes = enc.encode(f.name);
    const data = f.data;
    const crc = crc32(data);
    const local = new Uint8Array(30 + nameBytes.length);
    local.set([0x50,0x4b,0x03,0x04, 20,0, 0,0, 0,0], 0);
    local.set(u16(time), 10); local.set(u16(date), 12);
    local.set(u32(crc), 14); local.set(u32(data.length), 18); local.set(u32(data.length), 22);
    local.set(u16(nameBytes.length), 26); local.set(u16(0), 28);
    local.set(nameBytes, 30);
    localParts.push(local, data);

    const central = new Uint8Array(46 + nameBytes.length);
    central.set([0x50,0x4b,0x01,0x02, 20,0, 20,0, 0,0, 0,0], 0);
    central.set(u16(time), 12); central.set(u16(date), 14);
    central.set(u32(crc), 16); central.set(u32(data.length), 20); central.set(u32(data.length), 24);
    central.set(u16(nameBytes.length), 28); central.set(u16(0), 30); central.set(u16(0), 32); central.set(u16(0), 34); central.set(u16(0), 36);
    central.set(u32(0), 38); central.set(u32(offset), 42);
    central.set(nameBytes, 46);
    centralParts.push(central);

    offset += local.length + data.length;
  }
  let centralSize = 0; for (const p of centralParts) centralSize += p.length;
  const end = new Uint8Array(22);
  end.set([0x50,0x4b,0x05,0x06, 0,0, 0,0], 0);
  end.set(u16(files.length), 8); end.set(u16(files.length), 10);
  end.set(u32(centralSize), 12); end.set(u32(offset), 16);
  return new Blob([...localParts, ...centralParts, end], { type: 'application/zip' });
}
export function mount(container) {
  container.innerHTML = `
    <style>
      .p2i{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .p2i *{box-sizing:border-box}
      .p2i h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .p2i .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .p2i .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .p2i .row{display:flex;flex-wrap:wrap;gap:12px}
      .p2i .field{flex:1 1 180px;min-width:0}
      .p2i label{display:block;font-weight:600;font-size:.9rem;margin-bottom:6px;color:#374151}
      .p2i input[type="text"],.p2i input[type="number"],.p2i select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .p2i input:focus,.p2i select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .p2i .drop{border:2px dashed #93c5fd;background:#eff6ff;border-radius:14px;padding:22px 14px;text-align:center;cursor:pointer;transition:.15s}
      .p2i .drop.drag{background:#dbeafe;border-color:#2563eb}
      .p2i .drop strong{color:#1d4ed8}
      .p2i .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}
      .p2i button{border:0;border-radius:10px;padding:11px 16px;font-weight:700;font-size:.95rem;cursor:pointer}
      .p2i .primary{background:#2563eb;color:#fff}
      .p2i .primary:hover{background:#1d4ed8}
      .p2i .secondary{background:#e5e7eb;color:#1f2937}
      .p2i .secondary:hover{background:#d1d5db}
      .p2i .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .p2i button:disabled{opacity:.55;cursor:not-allowed}
      .p2i .meta{font-size:.9rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .p2i .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.92rem;display:none}
      .p2i .status.show{display:block}
      .p2i .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .p2i .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .p2i .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .p2i .progress{height:10px;background:#e5e7eb;border-radius:999px;overflow:hidden;margin-top:10px;display:none}
      .p2i .progress.show{display:block}
      .p2i .bar{height:100%;width:0%;background:linear-gradient(90deg,#2563eb,#60a5fa);transition:width .2s}
      .p2i .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-top:14px}
      .p2i .thumb{border:1px solid #e5e7eb;border-radius:12px;padding:8px;background:#fafafa}
      .p2i .thumb canvas,.p2i .thumb img{width:100%;height:auto;display:block;border-radius:6px;background:#fff;border:1px solid #e5e7eb}
      .p2i .thumb .cap{font-size:.8rem;color:#374151;margin-top:6px;display:flex;justify-content:space-between;gap:6px;align-items:center}
      .p2i .thumb .cap span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .p2i .thumb .dl{font-size:.78rem;padding:6px 8px;border-radius:8px;background:#2563eb;color:#fff;text-decoration:none;white-space:nowrap}
      .p2i .note{font-size:.82rem;color:#6b7280;margin-top:8px;line-height:1.5}
      .p2i .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      @media (max-width:640px){.p2i h2{font-size:1.35rem}.p2i .card{padding:12px}.p2i .grid{grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}}
    </style>
    <div class="p2i">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>PDF to JPG/PNG Image Converter</h2>
      <p class="sub">Convert PDF pages to high-quality JPG or PNG images locally on your device. No upload, no sign-up, no watermark — your file never leaves your browser.</p>

      <div class="card">
        <div id="p2iDrop" class="drop" tabindex="0" role="button" aria-label="Choose a PDF file">
          <div style="font-size:1.05rem;margin-bottom:6px"><strong>Click to choose a PDF</strong> or drag & drop it here</div>
          <div style="font-size:.85rem;color:#6b7280">Supports multi-page PDFs · Works offline after load</div>
          <input id="p2iFile" type="file" accept="application/pdf,.pdf" style="display:none" />
        </div>
        <div id="p2iMeta" class="meta">No file selected.</div>

        <div class="row" style="margin-top:14px">
          <div class="field">
            <label for="p2iFormat">Output format</label>
            <select id="p2iFormat">
              <option value="jpeg" selected>JPG (smaller size)</option>
              <option value="png">PNG (lossless, sharp text)</option>
            </select>
          </div>
          <div class="field">
            <label for="p2iQuality">JPG quality</label>
            <select id="p2iQuality">
              <option value="0.92" selected>High (92%)</option>
              <option value="0.85">Good (85%)</option>
              <option value="0.75">Medium (75%)</option>
              <option value="0.6">Small file (60%)</option>
            </select>
          </div>
          <div class="field">
            <label for="p2iScale">Resolution (scale)</label>
            <select id="p2iScale">
              <option value="1">1x (fast)</option>
              <option value="1.5">1.5x</option>
              <option value="2" selected>2x (recommended)</option>
              <option value="3">3x (print quality)</option>
            </select>
          </div>
          <div class="field">
            <label for="p2iPages">Pages (e.g. 1-3,5)</label>
            <input id="p2iPages" type="text" placeholder="All pages" />
          </div>
        </div>

        <div class="btns">
          <button id="p2iConvert" class="primary">Convert to Images</button>
          <button id="p2iZip" class="secondary" disabled>Download All as ZIP</button>
          <button id="p2iClear" class="ghost">Clear</button>
        </div>

        <div id="p2iProgress" class="progress" aria-hidden="true"><div id="p2iBar" class="bar"></div></div>
        <div id="p2iStatus" class="status" role="status" aria-live="polite"></div>
        <div class="note">Tip: Use PNG for documents/screenshots with text. Use JPG for photos. Higher scale gives sharper images but larger files.</div>
      </div>

      <div class="card">
        <div style="font-weight:700;margin-bottom:4px">Converted images</div>
        <div id="p2iOutMeta" class="meta">Nothing converted yet.</div>
        <div id="p2iGrid" class="grid"></div>
      </div>
    </div>
  `;

  const drop = container.querySelector('#p2iDrop');
  const fileInput = container.querySelector('#p2iFile');
  const meta = container.querySelector('#p2iMeta');
  const formatSel = container.querySelector('#p2iFormat');
  const qualitySel = container.querySelector('#p2iQuality');
  const scaleSel = container.querySelector('#p2iScale');
  const pagesInput = container.querySelector('#p2iPages');
  const convertBtn = container.querySelector('#p2iConvert');
  const zipBtn = container.querySelector('#p2iZip');
  const clearBtn = container.querySelector('#p2iClear');
  const progress = container.querySelector('#p2iProgress');
  const bar = container.querySelector('#p2iBar');
  const status = container.querySelector('#p2iStatus');
  const grid = container.querySelector('#p2iGrid');
  const outMeta = container.querySelector('#p2iOutMeta');

  let pdfDoc = null;
  let pdfName = '';
  let pdfBytes = null;
  let outputs = []; // {name, blob, url, page}
  let busy = false;
  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() { status.textContent = ''; status.className = 'status'; }
  function setProgress(done, total) {
    if (!total) { progress.classList.remove('show'); bar.style.width = '0%'; return; }
    progress.classList.add('show');
    const pct = Math.max(0, Math.min(100, Math.round((done / total) * 100)));
    bar.style.width = pct + '%';
  }
  function revokeOutputs() {
    for (const o of outputs) { try { URL.revokeObjectURL(o.url); } catch {} }
    outputs = [];
  }
  function resetOutputs() {
    revokeOutputs();
    grid.innerHTML = '';
    outMeta.textContent = 'Nothing converted yet.';
    zipBtn.disabled = true;
  }

  async function loadPdf(file) {
    resetOutputs();
    clearStatus();
    pdfDoc = null; pdfBytes = null; pdfName = file ? file.name : '';
    if (!file) { meta.textContent = 'No file selected.'; return; }
    if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') {
      meta.textContent = 'Please select a valid PDF file.';
      setStatus('The selected file is not a PDF.', 'err');
      return;
    }
    meta.textContent = `Selected: ${file.name} (${fmtBytes(file.size)}) — loading…`;
    convertBtn.disabled = true;
    try {
      const pdfjsLib = await loadPdfJs();
      pdfBytes = new Uint8Array(await file.arrayBuffer());
      const loadingTask = pdfjsLib.getDocument({ data: pdfBytes.slice(0) });
      pdfDoc = await loadingTask.promise;
      const pages = pdfDoc.numPages || 0;
      meta.textContent = `Selected: ${file.name} (${fmtBytes(file.size)}) · ${pages} page${pages === 1 ? '' : 's'}`;
      setStatus('PDF loaded. Choose options and click “Convert to Images”.', 'ok');
    } catch (e) {
      console.error(e);
      pdfDoc = null;
      meta.textContent = `Selected: ${file.name} (${fmtBytes(file.size)}) — could not read PDF.`;
      setStatus('Could not read this PDF. It may be corrupted or password-protected.', 'err');
    } finally {
      convertBtn.disabled = false;
    }
  }

  function renderThumb(blobUrl, label, pageNum, blob) {
    const div = document.createElement('div');
    div.className = 'thumb';
    const img = document.createElement('img');
    img.src = blobUrl;
    img.alt = `Page ${pageNum} preview`;
    img.loading = 'lazy';
    const cap = document.createElement('div');
    cap.className = 'cap';
    const span = document.createElement('span');
    span.textContent = label;
    const a = document.createElement('a');
    a.className = 'dl';
    a.href = blobUrl;
    a.download = label;
    a.textContent = 'Download';
    cap.appendChild(span);
    cap.appendChild(a);
    div.appendChild(img);
    div.appendChild(cap);
    // also allow click on image to download on mobile convenience? no, keep explicit
    return div;
  }

  async function convert() {
    if (busy) return;
    if (!pdfDoc) { setStatus('Please choose a PDF file first.', 'err'); return; }
    const totalPages = pdfDoc.numPages || 0;
    const pages = parseRanges(pagesInput.value, totalPages);
    if (!pages.length) { setStatus('No valid pages selected. Use format like 1-3,5.', 'err'); return; }

    const format = formatSel.value === 'png' ? 'png' : 'jpeg';
    const mime = format === 'png' ? 'image/png' : 'image/jpeg';
    const ext = format === 'png' ? 'png' : 'jpg';
    const quality = parseFloat(qualitySel.value) || 0.92;
    const scale = Math.min(4, Math.max(0.5, parseFloat(scaleSel.value) || 2));
    const base = (pdfName || 'pdf').replace(/\.pdf$/i, '').replace(/[^a-zA-Z0-9._-]+/g, '-').slice(0, 60) || 'page';

    busy = true;
    convertBtn.disabled = true;
    zipBtn.disabled = true;
    clearStatus();
    resetOutputs();
    setStatus(`Converting ${pages.length} page${pages.length === 1 ? '' : 's'}…`, 'info');
    setProgress(0, pages.length);

    try {
      for (let i = 0; i < pages.length; i++) {
        const pageNum = pages[i];
        setStatus(`Rendering page ${pageNum} (${i + 1}/${pages.length})…`, 'info');
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        const ctx = canvas.getContext('2d', { alpha: format === 'png' });
        if (format === 'jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        await page.render({ canvasContext: ctx, viewport }).promise;
        const blob = await canvasToBlob(canvas, mime, quality);
        const name = `${base}-page-${String(pageNum).padStart(3, '0')}.${ext}`;
        const url = URL.createObjectURL(blob);
        outputs.push({ name, blob, url, page: pageNum });
        grid.appendChild(renderThumb(url, name, pageNum, blob));
        outMeta.textContent = `${outputs.length} image${outputs.length === 1 ? '' : 's'} ready · ${format.toUpperCase()} · ${scale}x`;
        setProgress(i + 1, pages.length);
        // yield to UI
        await new Promise(r => setTimeout(r, 0));
      }
      setStatus(`Done! Converted ${outputs.length} page${outputs.length === 1 ? '' : 's'} to ${format.toUpperCase()}.`, 'ok');
      zipBtn.disabled = outputs.length === 0;
    } catch (e) {
      console.error(e);
      setStatus('Conversion failed: ' + (e && e.message ? e.message : 'Unknown error'), 'err');
      if (outputs.length) zipBtn.disabled = false;
    } finally {
      busy = false;
      convertBtn.disabled = false;
      setProgress(0, 0);
    }
  }

  async function downloadZip() {
    if (!outputs.length || busy) return;
    busy = true; zipBtn.disabled = true; convertBtn.disabled = true;
    setStatus('Preparing ZIP…', 'info');
    try {
      const files = [];
      for (const o of outputs) {
        const buf = new Uint8Array(await o.blob.arrayBuffer());
        files.push({ name: o.name, data: buf });
      }
      const zip = makeZip(files);
      const base = (pdfName || 'pdf').replace(/\.pdf$/i, '').replace(/[^a-zA-Z0-9._-]+/g, '-').slice(0, 50) || 'pdf-images';
      downloadBlob(zip, base + '-images.zip');
      setStatus('ZIP downloaded.', 'ok');
    } catch (e) {
      console.error(e);
      setStatus('Could not build ZIP: ' + (e && e.message ? e.message : 'Unknown error'), 'err');
    } finally {
      busy = false; zipBtn.disabled = outputs.length === 0; convertBtn.disabled = false;
    }
  }

  function clearAll() {
    if (busy) return;
    fileInput.value = '';
    pdfDoc = null; pdfBytes = null; pdfName = '';
    meta.textContent = 'No file selected.';
    resetOutputs();
    clearStatus();
    setProgress(0, 0);
  }

  drop.addEventListener('click', (e) => { if (e.target.closest('input')) return; fileInput.click(); });
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); } });
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('drag'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('drag'));
  drop.addEventListener('drop', (e) => {
    e.preventDefault(); drop.classList.remove('drag');
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) { fileInput.files = e.dataTransfer.files; loadPdf(f); }
  });
  fileInput.addEventListener('change', () => { const f = fileInput.files && fileInput.files[0]; loadPdf(f || null); });
  convertBtn.addEventListener('click', convert);
  zipBtn.addEventListener('click', downloadZip);
  clearBtn.addEventListener('click', clearAll);
}
