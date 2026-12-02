/*
 * Local PDF Redactor — 100% client-side.
 * Renders real PDFs (or images) with pdf.js (lazy-loaded from CDN only when a
 * PDF is chosen), lets the user draw redaction boxes, then exports a FLATTENED
 * PDF where every page is re-encoded as an image. Because the output has no
 * text layer, redacted text cannot be copied, searched or recovered.
 */

const PDFJS_SOURCES = [
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',
  'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js'
];
const PDFJS_WORKERS = [
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js',
  'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js'
];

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

function buildRedactedPdf(jpegs) {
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

function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not open this image.'));
    img.src = src;
  });
}

function canvasToJpeg(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(async (blob) => {
      if (!blob) { reject(new Error('Could not encode a page.')); return; }
      resolve({ bytes: new Uint8Array(await blob.arrayBuffer()), w: canvas.width, h: canvas.height });
    }, 'image/jpeg', 0.94);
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

const inputStyle =
  'width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);' +
  'border-radius:6px;background:var(--bg);color:var(--text);';

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;min-width:0;">
        <input id="red-file" type="file" accept="application/pdf,.pdf,image/*" class="btn-ghost" style="max-width:100%;" />
        <select id="red-color" class="btn-ghost" aria-label="Redaction color">
          <option value="#000000">Black bar</option>
          <option value="#ffffff">Whiteout</option>
        </select>
        <button id="red-undo" class="btn-ghost" disabled>Undo</button>
        <button id="red-clear" class="btn-ghost" disabled>Clear</button>
      </div>

      <p id="red-status" style="font-size:0.86rem;color:var(--muted);min-height:1.2em;">
        Choose a PDF or an image. Everything runs locally — nothing is uploaded.
      </p>

      <div id="red-pager" class="hidden" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        <button id="red-prev" class="btn-ghost btn-sm">&larr; Prev</button>
        <span id="red-pageno" style="font-size:0.86rem;font-weight:600;">Page 1 / 1</span>
        <button id="red-next" class="btn-ghost btn-sm">Next &rarr;</button>
      </div>

      <div id="red-stage" style="position:relative;width:100%;border:1px solid var(--border-outer);border-radius:10px;background:#ffffff;overflow:hidden;">
        <canvas id="red-base" style="display:block;width:100%;height:auto;"></canvas>
        <canvas id="red-overlay" style="position:absolute;inset:0;width:100%;height:100%;cursor:crosshair;touch-action:none;"></canvas>
        <div id="red-empty" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;color:#64748b;font-size:0.9rem;">
          Your document preview appears here.
        </div>
      </div>

      <p style="font-size:0.82rem;color:var(--muted);">
        Drag on the page to draw a box over SSNs, account numbers or any private text. The downloaded PDF is
        flattened, so redacted text is permanently removed and cannot be copied or searched.
      </p>

      <div style="display:flex;flex-wrap:wrap;gap:10px;">
        <button id="red-dl" class="btn-primary" disabled>Download Redacted PDF</button>
        <button id="red-png" class="btn-ghost" disabled>Download This Page (PNG)</button>
      </div>
    </div>
  `;

  const fileInput = container.querySelector('#red-file');
  const colorSel = container.querySelector('#red-color');
  const undoBtn = container.querySelector('#red-undo');
  const clearBtn = container.querySelector('#red-clear');
  const statusEl = container.querySelector('#red-status');
  const pager = container.querySelector('#red-pager');
  const prevBtn = container.querySelector('#red-prev');
  const nextBtn = container.querySelector('#red-next');
  const pageNo = container.querySelector('#red-pageno');
  const stage = container.querySelector('#red-stage');
  const base = container.querySelector('#red-base');
  const overlay = container.querySelector('#red-overlay');
  const emptyNote = container.querySelector('#red-empty');
  const dlBtn = container.querySelector('#red-dl');
  const pngBtn = container.querySelector('#red-png');

  let source = null;            // { kind:'pdf', doc } | { kind:'image', image, rendered }
  let totalPages = 0;
  let currentPage = 0;
  let boxesByPage = new Map();
  let drawing = false;
  let start = { x: 0, y: 0 };
  let renderSeq = 0;

  const status = (msg) => { statusEl.textContent = msg; };

  const boxesFor = (i) => {
    if (!boxesByPage.has(i)) boxesByPage.set(i, []);
    return boxesByPage.get(i);
  };

  const updateButtons = () => {
    const has = Boolean(source);
    dlBtn.disabled = !has;
    pngBtn.disabled = !has;
    pager.classList.toggle('hidden', totalPages <= 1);
    pageNo.textContent = `Page ${currentPage + 1} / ${totalPages || 1}`;
    prevBtn.disabled = currentPage <= 0;
    nextBtn.disabled = currentPage >= totalPages - 1;
    undoBtn.disabled = boxesFor(currentPage).length === 0;
    clearBtn.disabled = boxesFor(currentPage).length === 0;
  };

  const pageScale = (page) => {
    const vp = page.getViewport({ scale: 1 });
    const longest = Math.max(vp.width, vp.height);
    let scale = 1.6;
    if (longest * scale > 2600) scale = 2600 / longest;
    return scale;
  };

  const renderSourcePage = async (i) => {
    if (source.kind === 'image') {
      if (!source.rendered) {
        const img = source.image;
        const longest = Math.max(img.width, img.height);
        const scale = longest > 2400 ? 2400 / longest : 1;
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        const ctx = c.getContext('2d', { alpha: false });
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        source.rendered = c;
      }
      return source.rendered;
    }

    const page = await source.doc.getPage(i + 1);
    const viewport = page.getViewport({ scale: pageScale(page) });
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.floor(viewport.width));
    c.height = Math.max(1, Math.floor(viewport.height));
    const ctx = c.getContext('2d', { alpha: false });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    return c;
  };

  const drawBoxes = () => {
    const ctx = overlay.getContext('2d');
    ctx.clearRect(0, 0, overlay.width, overlay.height);
    for (const b of boxesFor(currentPage)) {
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
  };

  const drawPreview = (box) => {
    drawBoxes();
    if (!box) return;
    const ctx = overlay.getContext('2d');
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = colorSel.value;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.restore();
  };

  const renderCurrent = async () => {
    if (!source) return;
    const seq = ++renderSeq;
    status('Rendering page…');
    try {
      const rendered = await renderSourcePage(currentPage);
      if (seq !== renderSeq) return;
      base.width = rendered.width;
      base.height = rendered.height;
      base.getContext('2d', { alpha: false }).drawImage(rendered, 0, 0);
      overlay.width = rendered.width;
      overlay.height = rendered.height;
      emptyNote.style.display = 'none';
      drawBoxes();
      status('');
      updateButtons();
    } catch (err) {
      if (seq !== renderSeq) return;
      status(`Could not render this page: ${err.message}`);
    }
  };

  const reset = () => {
    renderSeq += 1;
    if (source && source.kind === 'pdf' && source.doc) {
      try { source.doc.destroy(); } catch (_) { /* ignore */ }
    }
    source = null;
    totalPages = 0;
    currentPage = 0;
    boxesByPage = new Map();
    base.width = 0;
    base.height = 0;
    overlay.width = 0;
    overlay.height = 0;
    emptyNote.style.display = 'flex';
    dlBtn.disabled = true;
    pngBtn.disabled = true;
    pager.classList.add('hidden');
  };

  const flattenPage = async (i) => {
    const rendered = await renderSourcePage(i);
    const c = document.createElement('canvas');
    c.width = rendered.width;
    c.height = rendered.height;
    const ctx = c.getContext('2d', { alpha: false });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(rendered, 0, 0);
    for (const b of boxesFor(i)) {
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    return c;
  };

  const handleFile = async (file) => {
    if (!file) return;
    reset();
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    const isImage = file.type.startsWith('image/');

    if (isPdf) {
      status('Loading PDF engine…');
      let lib;
      try {
        lib = await loadPdfJs();
      } catch (err) {
        status(err.message);
        return;
      }
      status('Reading PDF…');
      try {
        const data = new Uint8Array(await file.arrayBuffer());
        const doc = await lib.getDocument({ data }).promise;
        source = { kind: 'pdf', doc };
        totalPages = doc.numPages;
      } catch (err) {
        status('Could not open this PDF. It may be password-protected or corrupted.');
        source = null;
        return;
      }
    } else if (isImage) {
      status('Loading image…');
      try {
        const image = await loadImage(await fileToDataURL(file));
        source = { kind: 'image', image };
        totalPages = 1;
      } catch (err) {
        status(err.message);
        return;
      }
    } else {
      status('Please choose a PDF file or an image.');
      return;
    }

    currentPage = 0;
    updateButtons();
    await renderCurrent();
    status(`${file.name} loaded — ${totalPages} page${totalPages > 1 ? 's' : ''}. Drag to redact.`);
  };

  const getPos = (e) => {
    const rect = overlay.getBoundingClientRect();
    const sx = overlay.width / (rect.width || 1);
    const sy = overlay.height / (rect.height || 1);
    return { x: (e.clientX - rect.left) * sx, y: (e.clientY - rect.top) * sy };
  };

  const normalize = (a, b) => ({
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    w: Math.abs(b.x - a.x),
    h: Math.abs(b.y - a.y)
  });

  overlay.addEventListener('pointerdown', (e) => {
    if (!source || overlay.width === 0) return;
    e.preventDefault();
    drawing = true;
    start = getPos(e);
    if (overlay.setPointerCapture) overlay.setPointerCapture(e.pointerId);
  });

  overlay.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const rect = normalize(start, getPos(e));
    drawPreview(rect);
  });

  const finishDraw = (e) => {
    if (!drawing) return;
    drawing = false;
    const rect = normalize(start, getPos(e));
    if (rect.w > 4 && rect.h > 4) {
      boxesFor(currentPage).push({ ...rect, color: colorSel.value });
    }
    drawBoxes();
    updateButtons();
  };

  overlay.addEventListener('pointerup', finishDraw);
  overlay.addEventListener('pointercancel', () => { drawing = false; drawBoxes(); });

  prevBtn.addEventListener('click', async () => {
    if (currentPage <= 0) return;
    currentPage -= 1;
    updateButtons();
    await renderCurrent();
  });
  nextBtn.addEventListener('click', async () => {
    if (currentPage >= totalPages - 1) return;
    currentPage += 1;
    updateButtons();
    await renderCurrent();
  });

  undoBtn.addEventListener('click', () => {
    boxesFor(currentPage).pop();
    drawBoxes();
    updateButtons();
  });
  clearBtn.addEventListener('click', () => {
    boxesByPage.set(currentPage, []);
    drawBoxes();
    updateButtons();
  });

  dlBtn.addEventListener('click', async () => {
    if (!source) return;
    dlBtn.disabled = true;
    status('Building flattened PDF…');
    try {
      const pages = [];
      for (let i = 0; i < totalPages; i += 1) {
        pages.push(await canvasToJpeg(await flattenPage(i)));
      }
      triggerDownload(buildRedactedPdf(pages), 'redacted-document.pdf');
      status('Redacted PDF downloaded. The text layer is gone, so redactions are permanent.');
    } catch (err) {
      status(`Export failed: ${err.message}`);
    } finally {
      dlBtn.disabled = false;
      updateButtons();
    }
  });

  pngBtn.addEventListener('click', async () => {
    if (!source) return;
    pngBtn.disabled = true;
    status('Rendering PNG…');
    try {
      const flat = await flattenPage(currentPage);
      const blob = await new Promise((resolve) => flat.toBlob(resolve, 'image/png'));
      if (blob) triggerDownload(blob, `redacted-page-${currentPage + 1}.png`);
      status('Page downloaded as PNG.');
    } catch (err) {
      status(`Export failed: ${err.message}`);
    } finally {
      pngBtn.disabled = false;
    }
  });

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    handleFile(file);
  });

  updateButtons();
}
