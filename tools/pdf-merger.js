/*
 * PDF Merger — Local & Private. 100% client-side.
 * Select multiple PDFs, reorder them, drop any file, and download a single
 * merged PDF. Everything runs in your browser — no uploads, no sign-up, no
 * watermark, no file-size limit. Output pages are rendered as images
 * (flattened PDF), so text cannot be copied or searched. Best for scans,
 * forms, and documents.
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

function triggerDownload(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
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

export function mount(container) {
  let items = []; // { file, name, size, arrayBuffer, pages, thumb }
  let draggedIndex = null;

  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;min-width:0;">
        <input id="pdf-input" type="file" accept="application/pdf,.pdf" multiple class="btn-ghost" style="width:100%;max-width:100%;min-width:0;" />
        <button id="pdf-clear" class="btn-ghost" disabled style="flex-shrink:0;">Clear All</button>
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

  const status = (msg) => { statusEl.textContent = msg; };

  const totalPages = () => items.reduce((s, it) => s + it.pages, 0);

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

  const itemHtml = (it, i) => `
    <div class="pdf-item" draggable="true" data-index="${i}" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);min-width:0;">
      <img class="pdf-thumb" src="${it.thumb}" width="56" height="74" alt="" style="width:56px;height:74px;border:1px solid var(--border-outer);border-radius:4px;background:#fff;flex-shrink:0;display:block;" />
      <div style="display:flex;align-items:center;gap:8px;flex:1;min-width:0;">
        <span role="drag-handle" aria-label="Drag to reorder" style="cursor:grab;user-select:none;color:var(--muted);flex-shrink:0;">⋮</span>
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text);">${escHtml(it.name)}</div>
          <div style="font-size:0.78rem;color:var(--muted);">${it.pages} page${it.pages !== 1 ? 's' : ''} · ${formatSize(it.size)}</div>
        </div>
      </div>
      <div style="display:flex;gap:6px;flex-shrink:0;">
        <button class="btn-ghost btn-sm" data-move="${i > 0 ? -1 : 0}" ${i === 0 ? 'disabled' : ''} style="padding:2px 8px;min-width:28px;">&#9650;</button>
        <button class="btn-ghost btn-sm" data-move="${i < items.length - 1 ? 1 : 0}" ${i === items.length - 1 ? 'disabled' : ''} style="padding:2px 8px;min-width:28px;">&#9660;</button>
        <button class="btn-ghost btn-sm" data-remove="${i}" style="padding:2px 8px;">Remove</button>
      </div>
    </div>
  `;

  const renderList = () => {
    list.innerHTML = items.map((it, i) => itemHtml(it, i)).join('');
    list.querySelectorAll('.pdf-item').forEach((el) => {
      const i = Number(el.dataset.index);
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

  fileInput.addEventListener('change', async (ev) => {
    const files = Array.from(ev.target.files || []).filter((f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name));
    if (!files.length) return;
    status('Loading PDF engine…');
    let lib;
    try { lib = await loadPdfJs(); } catch (err) { status(err.message); return; }
    for (const f of files) {
      status(`Reading ${escHtml(f.name)}…`);
      let doc;
      try {
        const ab = await fileToArrayBuffer(f);
        doc = await lib.getDocument({ data: new Uint8Array(ab) }).promise;
        const thumb = await renderFirstPageThumb(doc);
        items.push({ file: f, name: f.name, size: f.size, arrayBuffer: ab, pages: doc.numPages, thumb });
      } catch (err) {
        status(`Could not open ${escHtml(f.name)} — skipping.`);
      } finally {
        if (doc) { try { doc.destroy(); } catch (_) {} }
      }
    }
    renderList();
    ev.target.value = '';
  });

  dlBtn.addEventListener('click', async () => {
    if (items.length === 0) return;
    dlBtn.disabled = true;
    status('Loading PDF engine…');
    let lib;
    try { lib = await loadPdfJs(); } catch (err) { status(err.message); dlBtn.disabled = false; return; }
    const jpegs = [];
    let done = 0;
    const total = totalPages();
    try {
      for (const item of items) {
        const doc = await lib.getDocument({ data: new Uint8Array(item.arrayBuffer) }).promise;
        for (let i = 0; i < doc.numPages; i += 1) {
          const page = await doc.getPage(i + 1);
          done += 1;
          status(`Merging… page ${done} / ${total}`);
          const vp = page.getViewport({ scale: 1.5 });
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.floor(vp.width));
          c.height = Math.max(1, Math.floor(vp.height));
          const ctx = c.getContext('2d', { alpha: false });
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, c.width, c.height);
          await page.render({ canvasContext: ctx, viewport }).promise;
          jpegs.push(await canvasToJpeg(c));
        }
        try { doc.destroy(); } catch (_) {}
      }
      status('Building merged PDF…');
      triggerDownload(buildMergedPdf(jpegs), 'merged.pdf');
      status(`Merged ${items.length} file(s) into merged.pdf — downloaded to your device.`);
    } catch (err) {
      status(`Merge failed: ${err.message}`);
    } finally {
      dlBtn.disabled = false;
    }
  });

  renderList();
}
