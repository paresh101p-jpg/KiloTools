/*
 * PDF Merger — Local & Private. 100% client-side.
 * Select multiple PDFs, reorder them, drop any file, and download a single
 * merged PDF. Everything runs in your browser — no uploads, no sign-up, no
 * watermark, no file-size limit.
 *
 * New features (this file only, vendored libs only):
 *   - Per-file page range selection ("1-3,5,8-10"), validated with visible warnings.
 *   - Per-file page rotation (0/90/180/270).
 *   - Encrypted PDF handling: password prompt per file, local unlock attempt.
 *   - Optional table-of-contents page (flat text, rendered to image page).
 *
 * Vendored libraries used:
 *   - tools/vendor/pdfjs/pdf.min.js          (pdfjsLib: getDocument, getPage, getViewport w/ rotation)
 *   - tools/vendor/pdfjs/pdf.worker.min.js   (PDF worker)
 * pdf-lib / StandardFonts are NOT vendored in this repo, so outlines cannot be
 * copied via pdf-lib and the TOC is rendered as a flattened image page instead
 * of a vector text layer (consistent with this tool's existing flatten output).
 */

// pdf.js is vendored under tools/vendor/pdfjs so it loads same-origin and works
// under the site's strict Content-Security-Policy (no third-party CDN needed).
const PDFJS_SOURCES = ['/tools/vendor/pdfjs/pdf.min.js'];
const PDFJS_WORKERS = ['/tools/vendor/pdfjs/pdf.worker.min.js'];

let pdfjsPromise = null;

function loadPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (pdfjsPromise) return pdfjsPromise;

  pdfjsPromise = new Promise((resolve, reject) => {
    let idx = 0;
    const tryNext = () => {
      if (idx >= PDFJS_SOURCES.length) {
        pdfjsPromise = null;
        reject(new Error('Could not load the PDF engine. Check your internet connection and try again.'));
        return;
      }
      const script = document.createElement('script');
      script.src = PDFJS_SOURCES[idx];
      script.onload = () => {
        if (!window.pdfjsLib) { idx += 1; tryNext(); return; }
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKERS[Math.min(idx, PDFJS_WORKERS.length - 1)];
        resolve(window.pdfjsLib);
      };
      script.onerror = () => { idx += 1; tryNext(); };
      document.head.appendChild(script);
    };
    tryNext();
  });
  return pdfjsPromise;
}

function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function fileToArrayBuffer(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error(`Could not read ${escHtml(file.name)}.`));
    r.readAsArrayBuffer(file);
  });
}

function renderFirstPageThumb(doc) {
  return new Promise(async (resolve) => {
    const page = await doc.getPage(1);
    const vp = page.getViewport({ scale: 1 });
    const cw = 112;
    const ch = Math.max(1, Math.round(cw / vp.width * vp.height));
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext('2d', { alpha: false });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cw, ch);
    const scale = Math.min(cw / vp.width, ch / vp.height);
    const v2 = page.getViewport({ scale });
    const c2 = document.createElement('canvas');
    c2.width = Math.max(1, Math.floor(v2.width));
    c2.height = Math.max(1, Math.floor(v2.height));
    const ctx2 = c2.getContext('2d', { alpha: false });
    ctx2.fillStyle = '#ffffff';
    ctx2.fillRect(0, 0, c2.width, c2.height);
    await page.render({ canvasContext: ctx2, viewport: v2 }).promise;
    ctx.drawImage(c2, (cw - v2.width * scale) / 2, (ch - v2.height * scale) / 2, v2.width * scale, v2.height * scale);
    resolve(c.toDataURL('image/jpeg', 0.85));
  });
}

function canvasToJpeg(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(async (blob) => {
      if (!blob) { reject(new Error('Could not encode a page.')); return; }
      resolve({ bytes: new Uint8Array(await blob.arrayBuffer()), w: canvas.width, h: canvas.height });
    }, 'image/jpeg', 0.92);
  });
}

function triggerDownload(blob, name, statusEl) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  if (statusEl) {
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.textContent = `⬇ Save ${name}`;
    link.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin-left:10px;padding:6px 14px;border-radius:8px;background:var(--accent,#2563eb);color:#fff;font-weight:700;font-size:0.85rem;text-decoration:none;box-shadow:0 2px 6px rgba(37,99,235,0.28);';
    statusEl.appendChild(link);
  }
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 60000);
}

// Builds a flattened PDF from rendered page images. Output has no text layer,
// so nothing can be copied or searched out of it.
function buildMergedPdf(jpegs) {
  const enc = new TextEncoder();
  const parts = [];
  let size = 0;
  const pushText = (s) => { const b = enc.encode(s); parts.push(b); size += b.length; };
  const pushBytes = (b) => { parts.push(b); size += b.length; };
  const offsets = {};
  const startObj = (num) => { offsets[num] = size; pushText(`${num} 0 obj\n`); };
  const endObj = () => pushText('endobj\n');

  const count = jpegs.length;
  const pageObj = (i) => 3 + i * 3;
  const contentObj = (i) => 4 + i * 3;
  const imageObj = (i) => 5 + i * 3;

  pushText('%PDF-1.4\n');

  startObj(1);
  pushText('<< /Type /Catalog /Pages 2 0 R >>\n');
  endObj();

  startObj(2);
  const kids = jpegs.map((_, i) => `${pageObj(i)} 0 R`).join(' ');
  pushText(`<< /Type /Pages /Count ${count} /Kids [${kids}] >>\n`);
  endObj();

  for (let i = 0; i < count; i += 1) {
    const { bytes, w, h } = jpegs[i];
    const pw = (w * 0.75).toFixed(2);
    const ph = (h * 0.75).toFixed(2);

    startObj(pageObj(i));
    pushText(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] ` +
      `/Resources << /XObject << /Im0 ${imageObj(i)} 0 R >> /ProcSet [/PDF /ImageC] >> ` +
      `/Contents ${contentObj(i)} 0 R >>\n`
    );
    endObj();

    const content = `q\n${pw} 0 0 ${ph} 0 0 cm\n/Im0 Do\nQ\n`;
    startObj(contentObj(i));
    pushText(`<< /Length ${content.length} >>\nstream\n`);
    pushText(content);
    pushText('endstream\n');
    endObj();

    startObj(imageObj(i));
    pushText(
      `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} ` +
      `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`
    );
    pushBytes(bytes);
    pushText('\nendstream\n');
    endObj();
  }

  const xrefStart = size;
  const totalObjs = 2 + count * 3;
  let xref = `xref\n0 ${totalObjs + 1}\n0000000000 65535 f \n`;
  for (let num = 1; num <= totalObjs; num += 1) {
    xref += `${String(offsets[num]).padStart(10, '0')} 00000 n \n`;
  }
  pushText(xref);
  pushText(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`);

  return new Blob(parts, { type: 'application/pdf' });
}

// Parse a page range string like "1-3,5,8-10" into zero-based page indices.
// Returns { indices: number[], invalid: string[] }.
function parsePageRange(range, totalPages) {
  const indices = [];
  const invalid = [];
  const trimmed = String(range).trim();
  if (!trimmed) return { indices: [], invalid: [] };

  const tokens = trimmed.split(',');
  for (const token of tokens) {
    const t = token.trim();
    if (!t) continue;
    const m = t.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) {
      const a = Number(m[1]);
      const b = Number(m[2]);
      if (a < 1 || b < 1 || a > totalPages || b > totalPages || a > b) {
        invalid.push(t);
        continue;
      }
      for (let p = a; p <= b; p += 1) indices.push(p - 1);
    } else {
      const n = Number(t);
      if (!Number.isInteger(n) || n < 1 || n > totalPages) {
        invalid.push(t);
        continue;
      }
      indices.push(n - 1);
    }
  }
  // Deduplicate while preserving order, keep within bounds.
  const seen = new Set();
  const deduped = [];
  for (const i of indices) {
    if (i >= 0 && i < totalPages && !seen.has(i)) {
      seen.add(i);
      deduped.push(i);
    }
  }
  return { indices: deduped, invalid };
}

// Render a single pdf.js page to a canvas (supports rotation via viewport).
async function renderPageToCanvas(doc, pageNum, scale, rotation) {
  const page = await doc.getPage(pageNum);
  const vp = page.getViewport({ scale, rotation });
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.floor(vp.width));
  c.height = Math.max(1, Math.floor(vp.height));
  const ctx = c.getContext('2d', { alpha: false });
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  return c;
}

// Render an optional TOC page (lines of text) to a canvas JPEG entry.
async function renderTocPage(entries) {
  const W = 792, H = 612; // letter-ish canvas
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d', { alpha: false });
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 26px Helvetica, Arial, sans-serif';
  ctx.fillText('Table of Contents', 40, 60);
  ctx.font = '18px Helvetica, Arial, sans-serif';
  let y = 110;
  for (const e of entries) {
    const line = `${escPlain(e.label)} — ${e.count} page${e.count !== 1 ? 's' : ''}, starts at page ${e.start}`;
    ctx.fillText(line, 40, y);
    y += 34;
    if (y > H - 40) break;
  }
  return { bytes: new Uint8Array(await (await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.92))).arrayBuffer()), w: W, h: H };
}

function escPlain(s) {
  return String(s);
}

export function mount(container) {
  let items = []; // { file, name, size, arrayBuffer, pages, thumb, range, rotation, password, encrypted }
  let draggedIndex = null;

  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;min-width:0;">
        <button id="pdf-pick-btn" type="button" class="btn-primary" style="padding:10px 18px;border-radius:12px;font-weight:600;" onclick="document.getElementById('pdf-input').click()">📄 Choose PDF Files</button>
        <input id="pdf-input" type="file" accept="application/pdf,.pdf" multiple style="display:none;" />
        <button id="pdf-clear" class="btn-ghost" disabled style="flex-shrink:0;color:#b91c1c;border-color:#fecaca;background:#fef2f2;">✕ Clear All</button>
      </div>

      <p id="pdf-status" style="font-size:0.86rem;color:var(--muted);min-height:1.2em;">
        Select one or more PDF files. Everything runs in your browser — nothing is uploaded.
      </p>

      <div id="pdf-list-wrap" class="hidden" style="width:100%;min-width:0;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0;">
          <span style="font-size:0.8rem;font-weight:700;color:var(--muted);flex-shrink:0;">Files (drag to reorder):</span>
          <span id="pdf-count" style="font-size:0.8rem;color:var(--muted);flex-shrink:0;">0</span>
        </div>
        <div id="pdf-list" style="display:flex;flex-direction:column;gap:8px;width:100%;min-width:0;"></div>
        <p id="pdf-total" style="font-size:0.82rem;color:var(--muted);margin-top:6px;">Total pages: <b>0</b></p>
      </div>

      <div id="pdf-options" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;min-width:0;">
        <label style="display:flex;align-items:center;gap:6px;font-size:0.86rem;color:var(--text);cursor:pointer;flex-shrink:0;">
          <input type="checkbox" id="pdf-toc" style="accent-color:var(--accent);" />
          Add table of contents page
        </label>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:10px;min-width:0;">
        <button id="pdf-dl" class="btn-primary" disabled style="flex-shrink:0;">Download Merged PDF</button>
      </div>

      <p style="font-size:0.82rem;color:var(--muted);margin-top:2px;">
        Output is a flattened PDF — each page is rendered as an image, so text cannot be copied or searched. Best for scans, forms, and documents.
      </p>
    </div>
  `;

  const fileInput = container.querySelector('#pdf-input');
  const clearBtn = container.querySelector('#pdf-clear');
  const statusEl = container.querySelector('#pdf-status');
  const listWrap = container.querySelector('#pdf-list-wrap');
  const list = container.querySelector('#pdf-list');
  const countEl = container.querySelector('#pdf-count');
  const totalEl = container.querySelector('#pdf-total');
  const dlBtn = container.querySelector('#pdf-dl');
  const tocChk = container.querySelector('#pdf-toc');

  const status = (msg) => { statusEl.textContent = msg; };
  const showWarn = (el, msg) => { el.textContent = msg; el.classList.remove('hidden'); };
  const hideWarn = (el) => { el.textContent = ''; el.classList.add('hidden'); };

  const totalPages = () => items.reduce((s, it) => s + (it.selectedCount || it.pages), 0);

  const updateControls = () => {
    const n = items.length;
    dlBtn.disabled = n === 0;
    clearBtn.disabled = n === 0;
    listWrap.classList.toggle('hidden', n === 0);
    countEl.textContent = n;
    totalEl.innerHTML = `Total pages: <b>${totalPages()}</b>`;
    status(n
      ? `${n} file(s) ready — ${totalPages()} total page(s). Reorder with drag or arrow buttons, then download.`
      : 'Select one or more PDF files. Everything runs in your browser — nothing is uploaded.');
  };

  const itemHtml = (it, i) => {
    const rotDisabled = it.encrypted ? 'disabled' : '';
    const rangeInvalid = it.rangeInvalid && it.rangeInvalid.length ? it.rangeInvalid.join(', ') : '';
    return `
      <div class="pdf-item" draggable="true" data-index="${i}" style="display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start;padding:10px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);min-width:0;">
        <img class="pdf-thumb" src="${it.thumb}" width="56" height="74" alt="" style="width:56px;height:74px;border:1px solid var(--border-outer);border-radius:4px;background:#fff;flex-shrink:0;display:block;" />
        <div style="display:flex;align-items:flex-start;gap:8px;flex:1;min-width:0;">
          <span role="drag-handle" aria-label="Drag to reorder" style="cursor:grab;user-select:none;color:var(--muted);flex-shrink:0;">⋮</span>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:600;font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text);">${escHtml(it.name)}</div>
            <div style="font-size:0.78rem;color:var(--muted);">${it.pages} page${it.pages !== 1 ? 's' : ''} · ${formatSize(it.size)}${it.encrypted ? ' · encrypted' : ''}</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px;">
              <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                <label style="font-size:0.78rem;color:var(--muted);white-space:nowrap;">Pages:</label>
                <input id="rng-${i}" type="text" value="${escHtml(it.range || '')}" placeholder="e.g. 1-3,5" style="font-size:0.78rem;padding:2px 6px;border:1px solid var(--border);border-radius:4px;background:var(--surface);color:var(--text);min-width:0;flex:1;max-width:170px;" ${it.encrypted ? 'disabled' : ''} />
                <span id="rng-warn-${i}" style="font-size:0.7rem;color:var(--danger,#dc2626);display:${it.rangeInvalid && it.rangeInvalid.length ? 'inline' : 'none'};">Invalid: ${escHtml(rangeInvalid)}</span>
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                <label style="font-size:0.78rem;color:var(--muted);white-space:nowrap;">Rotate:</label>
                <select id="rot-${i}" style="font-size:0.78rem;padding:2px 6px;border:1px solid var(--border);border-radius:4px;background:var(--surface);color:var(--text);min-width:0;" ${rotDisabled}>
                  <option value="0" ${it.rotation === 0 ? 'selected' : ''}>0°</option>
                  <option value="90" ${it.rotation === 90 ? 'selected' : ''}>90°</option>
                  <option value="180" ${it.rotation === 180 ? 'selected' : ''}>180°</option>
                  <option value="270" ${it.rotation === 270 ? 'selected' : ''}>270°</option>
                </select>
              </div>
              ${it.encrypted ? `<div style="font-size:0.74rem;color:var(--danger,#dc2626);white-space:nowrap;">locked — needs password</div>` : ''}
            </div>
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0;">
          <button class="btn-ghost btn-sm" data-move="${i > 0 ? -1 : 0}" ${i === 0 ? 'disabled' : ''} style="padding:2px 8px;min-width:28px;">&#9650;</button>
          <button class="btn-ghost btn-sm" data-move="${i < items.length - 1 ? 1 : 0}" ${i === items.length - 1 ? 'disabled' : ''} style="padding:2px 8px;min-width:28px;">&#9660;</button>
          <button class="btn-ghost btn-sm" data-remove="${i}" style="padding:2px 8px;">Remove</button>
        </div>
      </div>
    `;
  };

  const renderList = () => {
    list.innerHTML = items.map((it, i) => itemHtml(it, i)).join('');
    items.forEach((it, i) => {
      const el = list.querySelector(`.pdf-item[data-index="${i}"]`);
      if (!el) return;
      el.addEventListener('dragstart', (ev) => {
        draggedIndex = i;
        el.classList.add('is-dragging');
        ev.dataTransfer.setData('text/plain', '');
      });
      el.addEventListener('dragend', () => {
        el.classList.remove('is-dragging');
        list.querySelectorAll('.pdf-item').forEach((x) => x.classList.remove('drop-target'));
        draggedIndex = null;
      });
      const rng = el.querySelector(`#rng-${i}`);
      const rot = el.querySelector(`#rot-${i}`);
      const warn = el.querySelector(`#rng-warn-${i}`);
      if (rng) {
        rng.addEventListener('input', () => {
          const { indices, invalid } = parsePageRange(rng.value, it.pages);
          it.range = rng.value;
          it.rangeInvalid = invalid;
          it.selectedIndices = invalid.length ? null : indices;
          it.selectedCount = (indices ? indices.length : it.pages);
          hideWarn(warn);
          if (invalid.length) showWarn(warn, `Invalid: ${invalid.join(', ')}`);
          updateControls();
        });
      }
      if (rot) {
        rot.addEventListener('change', () => { it.rotation = Number(rot.value); });
      }
    });
    updateControls();
  };

  const moveItem = (from, to) => {
    const item = items.splice(from, 1)[0];
    items.splice(to, 0, item);
    renderList();
  };

  list.addEventListener('click', (ev) => {
    const moveBtn = ev.target.closest('[data-move]');
    if (moveBtn) {
      const el = moveBtn.closest('.pdf-item');
      const i = Number(el.dataset.index);
      const d = Number(moveBtn.dataset.move);
      moveItem(i, i + d);
      return;
    }
    const rmBtn = ev.target.closest('[data-remove]');
    if (rmBtn) {
      const el = rmBtn.closest('.pdf-item');
      const i = Number(el.dataset.index);
      items.splice(i, 1);
      renderList();
    }
  });

  list.addEventListener('dragover', (ev) => {
    ev.preventDefault();
    if (draggedIndex === null) return;
    const others = Array.from(list.querySelectorAll('.pdf-item:not(.is-dragging)'));
    const y = ev.clientY;
    let targetIndex = others.length;
    for (const el of others) {
      const r = el.getBoundingClientRect();
      if (y < r.top + r.height / 2) { targetIndex = others.indexOf(el); break; }
    }
    others.forEach((el, idx) => el.classList.toggle('drop-target', idx === targetIndex));
  });

  list.addEventListener('drop', (ev) => {
    ev.preventDefault();
    list.querySelectorAll('.pdf-item').forEach((el) => el.classList.remove('is-dragging', 'drop-target'));
    if (draggedIndex === null) return;
    const others = Array.from(list.querySelectorAll('.pdf-item'));
    const y = ev.clientY;
    let targetIndex = others.length;
    for (const el of others) {
      const r = el.getBoundingClientRect();
      if (y < r.top + r.height / 2) { targetIndex = others.indexOf(el); break; }
    }
    if (targetIndex > draggedIndex) targetIndex -= 1;
    moveItem(draggedIndex, targetIndex);
    draggedIndex = null;
  });

  clearBtn.addEventListener('click', () => {
    items = [];
    renderList();
  });

  // Open a document with optional password; returns {doc, encrypted, needPassword}.
  async function openDoc(ab, password) {
    const lib = await loadPdfJs();
    const loadingTask = lib.getDocument({ data: new Uint8Array(ab.slice(0)), password: password || '' });
    try {
      const doc = await loadingTask.promise;
      return { doc, encrypted: false, needPassword: false };
    } catch (err) {
      const msg = String(err.message || err);
      const isPwd = /password|encrypted|encryption|need password|invalid password/i.test(msg);
      return { doc: null, encrypted: isPwd, needPassword: isPwd, err };
    }
  }

  fileInput.addEventListener('change', async (ev) => {
    const files = Array.from(ev.target.files || []).filter((f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name));
    if (!files.length) return;
    status('Loading PDF engine…');
    let lib;
    try { lib = await loadPdfJs(); } catch (err) { status(err.message); return; }
    for (const f of files) {
      status(`Reading ${escHtml(f.name)}…`);
      try {
        const ab = await fileToArrayBuffer(f);
        const result = await openDoc(ab);
        if (result.encrypted) {
          items.push({ file: f, name: f.name, size: f.size, arrayBuffer: ab, pages: 0, thumb: null, range: '', rotation: 0, encrypted: true, needPassword: true, selectedCount: 0 });
          continue;
        }
        const doc = result.doc;
        const thumb = await renderFirstPageThumb(doc);
        items.push({ file: f, name: f.name, size: f.size, arrayBuffer: ab, pages: doc.numPages, thumb, range: '', rotation: 0, encrypted: false, selectedIndices: null, selectedCount: doc.numPages });
        try { doc.destroy(); } catch (_) {}
      } catch (err) {
        status(`Could not open ${escHtml(f.name)} — skipping.`);
      }
    }
    renderList();
    ev.target.value = '';
  });

  // Password prompt per encrypted file (blocking modal).
  const askPassword = (name) => new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;z-index:10000;';
    const card = document.createElement('div');
    card.style.cssText = 'background:var(--surface,#fff);color:var(--text);padding:18px 22px;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,0.3);min-width:260px;max-width:90vw;display:flex;flex-direction:column;gap:12px;';
    const t = document.createElement('div');
    t.textContent = `Enter password for "${escHtml(name)}"`;
    t.style.cssText = 'font-weight:600;font-size:0.95rem;';
    const inp = document.createElement('input');
    inp.type = 'password';
    inp.style.cssText = 'width:100%;padding:8px;border:1px solid var(--border);border-radius:6px;font-size:0.9rem;';
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'Skip';
    cancel.className = 'btn-ghost';
    cancel.style.cssText = 'flex-shrink:0;';
    const ok = document.createElement('button');
    ok.type = 'button';
    ok.textContent = 'Unlock';
    ok.className = 'btn-primary';
    ok.style.cssText = 'flex-shrink:0;';
    row.appendChild(cancel);
    row.appendChild(ok);
    card.appendChild(t);
    card.appendChild(inp);
    card.appendChild(row);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    inp.focus();
    const finish = (val) => { document.body.removeChild(overlay); resolve(val); };
    ok.addEventListener('click', () => finish(inp.value));
    cancel.addEventListener('click', () => finish(null));
    inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') finish(inp.value); if (ev.key === 'Escape') finish(null); });
  });

  dlBtn.addEventListener('click', async () => {
    if (items.length === 0) return;
    dlBtn.disabled = true;
    status('Loading PDF engine…');
    let lib;
    try { lib = await loadPdfJs(); } catch (err) { status(err.message); dlBtn.disabled = false; return; }

    // Resolve passwords for encrypted files first.
    for (const item of items) {
      if (!item.encrypted) continue;
      // Skip if user already cleared it earlier this session.
      const pwd = await askPassword(item.name);
      if (pwd === null) {
        status(`Skipped encrypted file ${escHtml(item.name)}.`);
        items = items.filter((x) => x !== item);
        continue;
      }
      try {
        const result = await openDoc(item.arrayBuffer, pwd);
        if (result.encrypted || !result.doc) {
          status(`Could not unlock ${escHtml(item.name)} — wrong password or unsupported encryption.`);
          items = items.filter((x) => x !== item);
          continue;
        }
        const doc = result.doc;
        item.pages = doc.numPages;
        item.encrypted = false;
        item.selectedIndices = null;
        item.selectedCount = doc.numPages;
        try { doc.destroy(); } catch (_) {}
      } catch (err) {
        status(`Could not unlock ${escHtml(item.name)} — ${err.message}.`);
        items = items.filter((x) => x !== item);
      }
    }
    renderList();
    if (items.length === 0) { dlBtn.disabled = false; status('No files to merge.'); return; }

    const jpegs = [];
    let done = 0;
    const total = totalPages();
    const toc = tocChk && tocChk.checked;
    const tocEntries = [];
    let offset = 1;

    try {
      if (toc) {
        // Build a flattened TOC page first.
        items.forEach((it, idx) => {
          tocEntries.push({ label: it.name, count: it.selectedCount || it.pages, start: offset + 1 });
          offset += (it.selectedCount || it.pages);
        });
        const tocJpeg = await renderTocPage(tocEntries);
        jpegs.push(tocJpeg);
        done += 1;
        status(`Merging… page ${done} / ${total + (toc ? 1 : 0)}`);
      }

      for (const item of items) {
        const doc = await lib.getDocument({ data: new Uint8Array(item.arrayBuffer.slice(0)) }).promise;
        let indices = item.selectedIndices;
        if (!indices) {
          indices = [];
          for (let p = 0; p < doc.numPages; p += 1) indices.push(p);
        }
        for (const pi of indices) {
          const pageNum = pi + 1;
          const page = await doc.getPage(pageNum);
          done += 1;
          status(`Merging… page ${done} / ${total + (toc ? 1 : 0)}`);
          const c = await renderPageToCanvas(doc, pageNum, 1.5, item.rotation || 0);
          jpegs.push(await canvasToJpeg(c));
        }
        try { doc.destroy(); } catch (_) {}
      }
      status('Building merged PDF…');
      status(`Merged ${items.length} file(s) into merged.pdf — `);
      triggerDownload(buildMergedPdf(jpegs), 'merged.pdf', document.querySelector('#pdf-status'));
    } catch (err) {
      status(`Merge failed: ${err.message}`);
    } finally {
      dlBtn.disabled = false;
    }
  });

  renderList();
}
