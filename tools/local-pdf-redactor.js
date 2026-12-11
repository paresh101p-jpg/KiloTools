/*
 * Local PDF Redactor — 100% client-side.
 * Renders real PDFs (or images) with pdf.js (vendored same-origin), lets the
 * user draw redaction boxes or auto-detect sensitive text, then exports a
 * FLATTENED PDF where every page is re-encoded as an image. Because the output
 * has no text layer, redacted text cannot be copied, searched or recovered.
 *
 * Upgrade (2026-12-04): regex auto-redaction, search & redact, multi-file
 * batch redaction, undo/redo, reason labels, custom colours, pixelate mode,
 * password-protected PDFs and a downloadable audit log.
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
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 15000);
}

function downloadText(text, name) {
  triggerDownload(new Blob([text], { type: 'text/plain;charset=utf-8' }), name);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function luhnValid(value) {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = Number(digits[i]);
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

function parseCustomRegex(raw) {
  const text = raw.trim();
  if (!text) return null;
  const literal = text.match(/^\/(.+)\/([gimsuy]*)$/);
  try {
    if (literal) {
      const flags = literal[2].includes('g') ? literal[2] : `${literal[2]}g`;
      return new RegExp(literal[1], flags);
    }
    return new RegExp(text, 'gi');
  } catch (_) {
    throw new Error('Custom regex is not valid.');
  }
}

function contrastFor(hex, mode) {
  if (mode === 'pixelate') return '#ffffff';
  const value = String(hex || '#000000').replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value;
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? '#111827' : '#ffffff';
}

function mergeBoxes(boxes) {
  const sorted = [...boxes].sort((a, b) => a.y - b.y || a.x - b.x);
  const out = [];
  for (const box of sorted) {
    const hit = out.find((o) => {
      const overlap = Math.min(o.y + o.h, box.y + box.h) - Math.max(o.y, box.y);
      const minHeight = Math.min(o.h, box.h);
      return overlap > minHeight * 0.5 && box.x <= o.x + o.w + 14 && box.x + box.w >= o.x - 14;
    });
    if (hit) {
      const x1 = Math.min(hit.x, box.x);
      const x2 = Math.max(hit.x + hit.w, box.x + box.w);
      const y1 = Math.min(hit.y, box.y);
      const y2 = Math.max(hit.y + hit.h, box.y + box.h);
      hit.x = x1;
      hit.y = y1;
      hit.w = x2 - x1;
      hit.h = y2 - y1;
    } else {
      out.push({ ...box });
    }
  }
  return out;
}

const inputStyle =
  'width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);' +
  'border-radius:6px;background:var(--bg);color:var(--text);';

const smallInputStyle =
  'padding:8px;border:1px solid var(--border-outer);border-radius:6px;' +
  'background:var(--bg);color:var(--text);font-size:0.86rem;min-width:0;';

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;min-width:0;">
        <button id="red-pick-btn" type="button" class="btn-primary" style="padding:10px 18px;border-radius:12px;font-weight:600;" onclick="document.getElementById('red-file').click()">📄 Choose PDF / Image</button>
        <input id="red-file" type="file" accept="application/pdf,.pdf,image/*" multiple style="display:none;" />
        <button id="red-close" class="btn-ghost btn-sm" disabled>New document</button>
      </div>

      <div id="red-files" class="hidden" style="display:flex;flex-wrap:wrap;gap:8px;min-width:0;"></div>

      <div id="red-pw-row" class="hidden" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);">
        <span style="font-size:0.86rem;font-weight:600;">This PDF needs a password:</span>
        <input id="red-pw" type="password" autocomplete="off" placeholder="PDF password" style="${smallInputStyle}flex:1;min-width:150px;" />
        <button id="red-unlock" class="btn-primary btn-sm">Unlock PDF</button>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(148px,1fr));gap:10px;">
        <label style="display:grid;gap:2px;font-size:0.78rem;color:var(--muted);">Redaction colour
          <span style="display:flex;gap:8px;align-items:center;">
            <input id="red-color" type="color" value="#000000" aria-label="Redaction colour" style="width:44px;height:36px;padding:2px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);" />
            <button id="red-black" class="btn-ghost btn-sm" type="button">Black</button>
            <button id="red-white" class="btn-ghost btn-sm" type="button">White</button>
          </span>
        </label>
        <label style="display:grid;gap:2px;font-size:0.78rem;color:var(--muted);">Mode
          <select id="red-mode" style="${smallInputStyle}">
            <option value="solid">Solid bar</option>
            <option value="pixelate">Pixelate / blur</option>
          </select>
        </label>
        <label style="display:grid;gap:2px;font-size:0.78rem;color:var(--muted);">Reason label
          <select id="red-reason" style="${smallInputStyle}">
            <option value="">No label</option>
            <option value="FOIA (b)(6) — Personal privacy">FOIA (b)(6) — Personal privacy</option>
            <option value="FOIA (b)(7)(C) — Law enforcement">FOIA (b)(7)(C) — Law enforcement</option>
            <option value="GDPR — Personal data">GDPR — Personal data</option>
            <option value="HIPAA — Health information">HIPAA — Health information</option>
            <option value="Confidential">Confidential</option>
            <option value="custom">Custom label…</option>
          </select>
        </label>
        <label id="red-reason-custom-wrap" class="hidden" style="display:grid;gap:2px;font-size:0.78rem;color:var(--muted);">Custom label
          <input id="red-reason-custom" maxlength="40" placeholder="e.g. Client privilege" style="${smallInputStyle}" />
        </label>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <button id="red-undo" class="btn-ghost btn-sm" disabled>Undo</button>
        <button id="red-redo" class="btn-ghost btn-sm" disabled>Redo</button>
        <button id="red-clear" class="btn-ghost btn-sm" disabled>Clear page</button>
        <button id="red-copy-pages" class="btn-ghost btn-sm" disabled>Copy boxes to all pages</button>
        <button id="red-copy-files" class="btn-ghost btn-sm" disabled>Copy boxes to all files</button>
      </div>

      <p id="red-status" style="font-size:0.86rem;color:var(--muted);min-height:1.2em;">
        Choose one or more PDFs or images. Everything runs locally — nothing is uploaded.
      </p>

      <div id="red-pager" class="hidden" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        <button id="red-prev" class="btn-ghost btn-sm">&larr; Prev</button>
        <span id="red-pageno" style="font-size:0.86rem;font-weight:600;">Page 1 / 1</span>
        <button id="red-next" class="btn-ghost btn-sm">Next &rarr;</button>
        <span id="red-page-boxes" style="font-size:0.78rem;color:var(--muted);"></span>
        <button id="red-diff-btn" class="btn-ghost btn-sm" type="button" style="margin-left:auto;">Side-by-Side Diff</button>
      </div>

      <div id="red-diff-view" class="hidden" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;width:100%;min-width:0;">
        <div style="border:1px solid var(--border-outer);border-radius:10px;background:#fff;padding:8px;min-width:0;">
          <div style="font-size:0.78rem;font-weight:600;color:#64748b;margin-bottom:6px;">Original (Before)</div>
          <canvas id="red-diff-orig" style="display:block;width:100%;height:auto;"></canvas>
        </div>
        <div style="border:1px solid var(--border-outer);border-radius:10px;background:#fff;padding:8px;min-width:0;">
          <div style="font-size:0.78rem;font-weight:600;color:#059669;margin-bottom:6px;">Redacted (After)</div>
          <canvas id="red-diff-red" style="display:block;width:100%;height:auto;"></canvas>
        </div>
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

      <div style="display:grid;gap:10px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);">
        <strong style="font-size:0.88rem;">Auto-redact patterns</strong>
        <div style="display:flex;flex-wrap:wrap;gap:12px;font-size:0.84rem;">
          <label style="display:flex;gap:6px;align-items:center;"><input id="red-ssn" type="checkbox" checked /> SSN</label>
          <label style="display:flex;gap:6px;align-items:center;"><input id="red-email" type="checkbox" checked /> Email</label>
          <label style="display:flex;gap:6px;align-items:center;"><input id="red-phone" type="checkbox" checked /> Phone</label>
          <label style="display:flex;gap:6px;align-items:center;"><input id="red-card" type="checkbox" checked /> Credit card (Luhn checked)</label>
          <label style="display:flex;gap:6px;align-items:center;"><input id="red-address" type="checkbox" /> Street Addresses (PII)</label>
          <label style="display:flex;gap:6px;align-items:center;"><input id="red-org-name" type="checkbox" /> Names &amp; Orgs (NLP)</label>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <input id="red-custom-regex" placeholder="Custom regex (optional)" style="${smallInputStyle}flex:1;min-width:160px;" />
          <select id="red-scope" style="${smallInputStyle}">
            <option value="page">This page</option>
            <option value="file" selected>This file (all pages)</option>
            <option value="all">All files</option>
          </select>
          <button id="red-auto" class="btn-primary btn-sm">Auto-Redact</button>
        </div>
        <p style="font-size:0.76rem;color:var(--muted);">Text rules need a PDF with a real text layer. Scanned pages and images have no text to detect — draw boxes instead.</p>
      </div>

      <div style="display:grid;gap:8px;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <input id="red-search" placeholder="Search text to redact…" style="${smallInputStyle}flex:1;min-width:160px;" />
          <select id="red-search-scope" style="${smallInputStyle}">
            <option value="page">This page</option>
            <option value="file" selected>This file (all pages)</option>
            <option value="all">All files</option>
          </select>
          <button id="red-search-btn" class="btn-ghost btn-sm">Search</button>
          <button id="red-search-all" class="btn-primary btn-sm" disabled>Redact all matches</button>
        </div>
        <div id="red-search-results" style="display:grid;gap:6px;max-height:230px;overflow:auto;"></div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        <button id="red-dl" class="btn-primary" disabled>Download Redacted PDF</button>
        <button id="red-dl-all" class="btn-ghost hidden" disabled>Download All Files (1 PDF)</button>
        <button id="red-png" class="btn-ghost" disabled>Download This Page (PNG)</button>
        <button id="red-audit" class="btn-ghost" disabled>Download Audit Log</button>
        <span id="red-count" style="font-size:0.8rem;color:var(--muted);">0 redactions</span>
      </div>
    </div>
  `;

  const fileInput = container.querySelector('#red-file');
  const closeBtn = container.querySelector('#red-close');
  const filesEl = container.querySelector('#red-files');
  const pwRow = container.querySelector('#red-pw-row');
  const pwInput = container.querySelector('#red-pw');
  const unlockBtn = container.querySelector('#red-unlock');
  const colorInput = container.querySelector('#red-color');
  const blackBtn = container.querySelector('#red-black');
  const whiteBtn = container.querySelector('#red-white');
  const modeSel = container.querySelector('#red-mode');
  const reasonSel = container.querySelector('#red-reason');
  const reasonCustomWrap = container.querySelector('#red-reason-custom-wrap');
  const reasonCustom = container.querySelector('#red-reason-custom');
  const undoBtn = container.querySelector('#red-undo');
  const redoBtn = container.querySelector('#red-redo');
  const clearBtn = container.querySelector('#red-clear');
  const copyPagesBtn = container.querySelector('#red-copy-pages');
  const copyFilesBtn = container.querySelector('#red-copy-files');
  const statusEl = container.querySelector('#red-status');
  const pager = container.querySelector('#red-pager');
  const prevBtn = container.querySelector('#red-prev');
  const nextBtn = container.querySelector('#red-next');
  const pageNo = container.querySelector('#red-pageno');
  const pageBoxes = container.querySelector('#red-page-boxes');
  const base = container.querySelector('#red-base');
  const overlay = container.querySelector('#red-overlay');
  const emptyNote = container.querySelector('#red-empty');
  const ssnBox = container.querySelector('#red-ssn');
  const addressBox = container.querySelector('#red-address');
  const orgNameBox = container.querySelector('#red-org-name');
  const diffBtn = container.querySelector('#red-diff-btn');
  const diffView = container.querySelector('#red-diff-view');
  const diffOrig = container.querySelector('#red-diff-orig');
  const diffRed = container.querySelector('#red-diff-red');
  const emailBox = container.querySelector('#red-email');
  const phoneBox = container.querySelector('#red-phone');
  const cardBox = container.querySelector('#red-card');
  const customRegex = container.querySelector('#red-custom-regex');
  const scopeSel = container.querySelector('#red-scope');
  const autoBtn = container.querySelector('#red-auto');
  const searchInput = container.querySelector('#red-search');
  const searchScope = container.querySelector('#red-search-scope');
  const searchBtn = container.querySelector('#red-search-btn');
  const searchAllBtn = container.querySelector('#red-search-all');
  const resultsEl = container.querySelector('#red-search-results');
  const dlBtn = container.querySelector('#red-dl');
  const dlAllBtn = container.querySelector('#red-dl-all');
  const pngBtn = container.querySelector('#red-png');
  const auditBtn = container.querySelector('#red-audit');
  const countEl = container.querySelector('#red-count');

  const files = [];
  let active = -1;
  let renderSeq = 0;
  let drawing = false;
  let start = { x: 0, y: 0 };
  let pendingUnlock = null;
  let lastResults = [];
  const audit = [];

  const status = (msg) => { statusEl.textContent = msg; };
  const activeFile = () => (active >= 0 && active < files.length ? files[active] : null);

  const boxesFor = (file, page) => {
    if (!file.boxesByPage.has(page)) file.boxesByPage.set(page, []);
    return file.boxesByPage.get(page);
  };

  const countBoxes = (file) => {
    let total = 0;
    file.boxesByPage.forEach((list) => { total += list.length; });
    return total;
  };

  const totalBoxes = () => files.reduce((sum, file) => sum + countBoxes(file), 0);

  const log = (action, detail = '', file = null) => {
    audit.push({
      time: new Date().toISOString(),
      action,
      detail,
      file: file ? file.name : ''
    });
    if (audit.length > 2000) audit.shift();
  };

  const snapshot = (file) => [...file.boxesByPage.entries()]
    .map(([page, list]) => [page, list.map((box) => ({ ...box }))]);

  const applySnapshot = (file, snap) => {
    file.boxesByPage = new Map(snap.map(([page, list]) => [page, list.map((box) => ({ ...box }))]));
  };

  const pushHistory = (file) => {
    file.history.push(snapshot(file));
    if (file.history.length > 100) file.history.shift();
    file.future = [];
  };

  const reasonValue = () => {
    if (reasonSel.value === 'custom') return reasonCustom.value.trim().slice(0, 40);
    return reasonSel.value;
  };

  const pageScale = (page) => {
    const vp = page.getViewport({ scale: 1 });
    const longest = Math.max(vp.width, vp.height);
    let scale = 1.6;
    if (longest * scale > 2600) scale = 2600 / longest;
    return scale;
  };

  const renderSourcePage = async (file, index) => {
    if (file.kind === 'image') {
      if (!file.rendered) {
        const img = file.image;
        const longest = Math.max(img.width, img.height);
        const scale = longest > 2400 ? 2400 / longest : 1;
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        const ctx = c.getContext('2d', { alpha: false });
        if (!ctx) throw new Error('Canvas is not supported in this browser.');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        file.rendered = c;
      }
      return file.rendered;
    }

    if (file.pageRender.has(index)) return file.pageRender.get(index);
    const page = await file.doc.getPage(index + 1);
    const viewport = page.getViewport({ scale: pageScale(page) });
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.floor(viewport.width));
    c.height = Math.max(1, Math.floor(viewport.height));
    const ctx = c.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas is not supported in this browser.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    file.pageRender.set(index, c);
    return c;
  };

  const getPageText = async (file, index) => {
    if (file.kind !== 'pdf') return { text: '', items: [] };
    if (file.textCache.has(index)) return file.textCache.get(index);
    const page = await file.doc.getPage(index + 1);
    const viewport = page.getViewport({ scale: pageScale(page) });
    const content = await page.getTextContent();
    let text = '';
    const items = [];
    for (const item of content.items) {
      if (typeof item.str !== 'string' || !item.str) {
        if (item.hasEOL) text += '\n';
        continue;
      }
      const tr = window.pdfjsLib.Util.transform(viewport.transform, item.transform);
      const height = Math.hypot(tr[2], tr[3]) || 10;
      const startIndex = text.length;
      text += item.str;
      items.push({
        start: startIndex,
        end: text.length,
        x: tr[4],
        y: tr[5] - height,
        w: Math.max(0, item.width * viewport.scale),
        h: height
      });
      if (item.hasEOL) text += '\n';
    }
    const data = { text, items };
    file.textCache.set(index, data);
    return data;
  };

  const rangeBoxes = (data, startIndex, endIndex) => {
    const out = [];
    for (const item of data.items) {
      const from = Math.max(startIndex, item.start);
      const to = Math.min(endIndex, item.end);
      if (to <= from) continue;
      const length = (item.end - item.start) || 1;
      const x1 = item.x + item.w * ((from - item.start) / length);
      const x2 = item.x + item.w * ((to - item.start) / length);
      out.push({
        x: Math.max(0, x1 - 2),
        y: Math.max(0, item.y - 2),
        w: Math.max(3, (x2 - x1) + 4),
        h: Math.max(4, item.h + 4)
      });
    }
    return mergeBoxes(out);
  };

  const addBox = (file, page, box) => {
    const list = boxesFor(file, page);
    const duplicate = list.some((b) => Math.abs(b.x - box.x) < 2 && Math.abs(b.y - box.y) < 2
      && Math.abs(b.w - box.w) < 2 && Math.abs(b.h - box.h) < 2);
    if (duplicate) return false;
    list.push(box);
    return true;
  };

  const drawBoxes = () => {
    const file = activeFile();
    if (!file) return;
    const ctx = overlay.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, overlay.width, overlay.height);
    for (const box of boxesFor(file, file.currentPage)) {
      if (box.mode === 'pixelate') {
        ctx.save();
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(box.x, box.y, box.w, box.h);
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        for (let x = box.x; x < box.x + box.w; x += 8) {
          ctx.beginPath();
          ctx.moveTo(x, box.y);
          ctx.lineTo(x + box.h, box.y + box.h);
          ctx.stroke();
        }
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = box.color || '#000000';
        ctx.fillRect(box.x, box.y, box.w, box.h);
        ctx.restore();
      }
    }
  };

  const drawPreview = (box) => {
    drawBoxes();
    if (!box) return;
    const ctx = overlay.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = modeSel.value === 'pixelate' ? '#0f172a' : colorInput.value;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.restore();
  };

  const updateButtons = () => {
    const file = activeFile();
    const has = Boolean(file);
    const pageBoxList = has ? boxesFor(file, file.currentPage) : [];
    dlBtn.disabled = !has;
    pngBtn.disabled = !has;
    dlAllBtn.disabled = files.length < 2;
    dlAllBtn.classList.toggle('hidden', files.length < 2);
    auditBtn.disabled = files.length === 0;
    closeBtn.disabled = files.length === 0;
    pager.classList.toggle('hidden', !has || file.totalPages <= 1);
    pageNo.textContent = has ? `Page ${file.currentPage + 1} / ${file.totalPages}` : 'Page 0 / 0';
    pageBoxes.textContent = has ? `${pageBoxList.length} box${pageBoxList.length === 1 ? '' : 'es'} on this page` : '';
    prevBtn.disabled = !has || file.currentPage <= 0;
    nextBtn.disabled = !has || file.currentPage >= file.totalPages - 1;
    undoBtn.disabled = !has || file.history.length === 0;
    redoBtn.disabled = !has || file.future.length === 0;
    clearBtn.disabled = !has || pageBoxList.length === 0;
    copyPagesBtn.disabled = !has || pageBoxList.length === 0 || file.totalPages <= 1;
    copyFilesBtn.disabled = !has || pageBoxList.length === 0 || files.length <= 1;
    searchAllBtn.disabled = lastResults.length === 0;
    countEl.textContent = `${totalBoxes()} redaction${totalBoxes() === 1 ? '' : 's'}`;
  };

  const renderFileChips = () => {
    filesEl.innerHTML = '';
    filesEl.classList.toggle('hidden', files.length === 0);
    files.forEach((file, index) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = index === active ? 'btn-primary btn-sm' : 'btn-ghost btn-sm';
      chip.style.maxWidth = '100%';
      chip.style.overflow = 'hidden';
      chip.style.textOverflow = 'ellipsis';
      chip.style.whiteSpace = 'nowrap';
      chip.textContent = `${index + 1}. ${file.name} · ${file.totalPages}p · ${countBoxes(file)} box${countBoxes(file) === 1 ? '' : 'es'}`;
      chip.title = file.name;
      chip.addEventListener('click', () => {
        active = index;
        renderFileChips();
        renderCurrent();
      });
      filesEl.appendChild(chip);
    });
  };

  const renderCurrent = async () => {
    const file = activeFile();
    if (!file) return;
    const seq = ++renderSeq;
    status('Rendering page…');
    try {
      const rendered = await renderSourcePage(file, file.currentPage);
      if (seq !== renderSeq) return;
      base.width = rendered.width;
      base.height = rendered.height;
      const baseCtx = base.getContext('2d', { alpha: false });
      if (baseCtx) baseCtx.drawImage(rendered, 0, 0);
      overlay.width = rendered.width;
      overlay.height = rendered.height;
      emptyNote.style.display = 'none';
      drawBoxes();
      status('');
      renderFileChips();
      updateButtons();
    } catch (err) {
      if (seq !== renderSeq) return;
      status(`Could not render this page: ${err.message}`);
    }
  };

  const resetSession = () => {
    renderSeq += 1;
    files.forEach((file) => {
      try { if (file.doc) file.doc.destroy(); } catch (_) { /* ignore */ }
    });
    files.length = 0;
    active = -1;
    pendingUnlock = null;
    lastResults = [];
    audit.length = 0;
    resultsEl.innerHTML = '';
    searchInput.value = '';
    searchAllBtn.disabled = true;
    pwRow.classList.add('hidden');
    pwInput.value = '';
    base.width = 0;
    base.height = 0;
    overlay.width = 0;
    overlay.height = 0;
    emptyNote.style.display = 'flex';
    filesEl.innerHTML = '';
    filesEl.classList.add('hidden');
    status('Choose one or more PDFs or images. Everything runs locally — nothing is uploaded.');
    updateButtons();
  };

  const pixelate = (ctx, box, canvas) => {
    const x = Math.max(0, Math.floor(box.x));
    const y = Math.max(0, Math.floor(box.y));
    const w = Math.min(canvas.width - x, Math.ceil(box.w));
    const h = Math.min(canvas.height - y, Math.ceil(box.h));
    if (w <= 0 || h <= 0) return;
    const block = Math.max(6, Math.round(Math.min(w, h) / 6));
    const tw = Math.max(1, Math.round(w / block));
    const th = Math.max(1, Math.round(h / block));
    const tmp = document.createElement('canvas');
    tmp.width = tw;
    tmp.height = th;
    const tctx = tmp.getContext('2d');
    if (!tctx) return;
    tctx.imageSmoothingEnabled = false;
    tctx.drawImage(canvas, x, y, w, h, 0, 0, tw, th);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tmp, 0, 0, tw, th, x, y, w, h);
    ctx.restore();
  };

  const paintBox = (ctx, box, canvas) => {
    if (box.mode === 'pixelate') {
      pixelate(ctx, box, canvas);
    } else {
      ctx.fillStyle = box.color || '#000000';
      ctx.fillRect(box.x, box.y, box.w, box.h);
    }
    if (box.reason) {
      const fontSize = Math.max(8, Math.min(14, box.h * 0.5));
      const labelWidth = Math.max(10, box.w - 6);
      ctx.save();
      ctx.font = `600 ${fontSize}px sans-serif`;
      ctx.textBaseline = 'top';
      if (box.mode === 'pixelate') {
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.lineWidth = 2.5;
        ctx.strokeText(box.reason, box.x + 3, box.y + 2, labelWidth);
      }
      ctx.fillStyle = contrastFor(box.color, box.mode);
      ctx.fillText(box.reason, box.x + 3, box.y + 2, labelWidth);
      ctx.restore();
    }
  };

  const flattenPage = async (file, index) => {
    const rendered = await renderSourcePage(file, index);
    const c = document.createElement('canvas');
    c.width = rendered.width;
    c.height = rendered.height;
    const ctx = c.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas is not supported in this browser.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(rendered, 0, 0);
    for (const box of boxesFor(file, index)) paintBox(ctx, box, c);
    return c;
  };

  const addFile = async (record) => {
    files.push(record);
    active = files.length - 1;
    renderFileChips();
    updateButtons();
    log('File loaded', `${record.totalPages} page(s)`, record);
    await renderCurrent();
  };

  const openPdfDoc = async (bytes, password) => {
    const lib = await loadPdfJs();
    const task = lib.getDocument({ data: bytes.slice(), password: password || undefined });
    return task.promise;
  };

  const loadFile = async (file) => {
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    const isImage = file.type.startsWith('image/');

    if (isPdf) {
      let bytes;
      try {
        bytes = new Uint8Array(await file.arrayBuffer());
      } catch (_) {
        status(`Could not read ${file.name}.`);
        return false;
      }
      status('Loading PDF engine…');
      try {
        const doc = await openPdfDoc(bytes, '');
        await addFile({
          name: file.name,
          kind: 'pdf',
          bytes,
          doc,
          totalPages: doc.numPages,
          currentPage: 0,
          boxesByPage: new Map(),
          history: [],
          future: [],
          pageRender: new Map(),
          textCache: new Map(),
          encrypted: false
        });
        return true;
      } catch (err) {
        if (err && (err.name === 'PasswordException' || /password/i.test(err.message || ''))) {
          pendingUnlock = { file, bytes };
          pwRow.classList.remove('hidden');
          status(`${file.name} is password-protected. Enter the password and click Unlock PDF.`);
          return false;
        }
        status(`Could not open ${file.name}. It may be corrupted or unsupported.`);
        return false;
      }
    }

    if (isImage) {
      status(`Loading ${file.name}…`);
      try {
        const image = await loadImage(await fileToDataURL(file));
        await addFile({
          name: file.name,
          kind: 'image',
          image,
          totalPages: 1,
          currentPage: 0,
          boxesByPage: new Map(),
          history: [],
          future: [],
          pageRender: new Map(),
          textCache: new Map(),
          encrypted: false
        });
        return true;
      } catch (err) {
        status(err.message);
        return false;
      }
    }

    status(`${file.name} is not a PDF or image.`);
    return false;
  };

  const handleFiles = async (list) => {
    if (!list.length) return;
    for (const file of list) {
      // eslint-disable-next-line no-await-in-loop
      await loadFile(file);
    }
    if (files.length) {
      active = files.length - 1;
      renderFileChips();
      updateButtons();
      await renderCurrent();
    }
    if (pendingUnlock) {
      status(`${pendingUnlock.file.name} is password-protected. Enter the password and click Unlock PDF.`);
    } else {
      status(`${files.length} file${files.length === 1 ? '' : 's'} loaded. Drag to redact or use Auto-Redact.`);
    }
  };

  const getPos = (event) => {
    const rect = overlay.getBoundingClientRect();
    const sx = overlay.width / (rect.width || 1);
    const sy = overlay.height / (rect.height || 1);
    return { x: (event.clientX - rect.left) * sx, y: (event.clientY - rect.top) * sy };
  };

  const normalize = (a, b) => ({
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    w: Math.abs(b.x - a.x),
    h: Math.abs(b.y - a.y)
  });

  const collectPatterns = (customRe) => {
    const patterns = [];
    if (ssnBox.checked) patterns.push(['SSN', /\b\d{3}-\d{2}-\d{4}\b/g]);
    if (addressBox && addressBox.checked) {
      patterns.push(['Address', /\b\d{1,5}\s+(?:[A-Z][a-z]+\s+){1,3}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Court|Ct|Way|Place|Pl)\b\.?/gi]);
    }
    if (orgNameBox && orgNameBox.checked) {
      patterns.push(['Name/Org', /\b(?:Mr\.|Mrs\.|Ms\.|Dr\.|Prof\.)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\b|\b[A-Z][a-zA-Z&]+\s+(?:Inc\.|LLC|Corp\.|Corporation|Ltd\.|LLP|Group|Holdings)\b/g]);
    }
    if (emailBox.checked) patterns.push(['Email', /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi]);
    if (phoneBox.checked) {
      patterns.push(['Phone', /(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g]);
      patterns.push(['Phone', /\+\d{1,3}[\s.-]?\d{2,4}[\s.-]?\d{2,4}[\s.-]?\d{2,4}\b/g]);
    }
    if (cardBox.checked) patterns.push(['Credit card', /\b(?:\d[ -]?){13,19}\b/g]);
    if (customRe) patterns.push(['Custom regex', customRe]);
    return patterns;
  };

  const findMatches = (text, customRe) => {
    const matches = [];
    for (const [label, regex] of collectPatterns(customRe)) {
      regex.lastIndex = 0;
      let match = regex.exec(text);
      while (match) {
        const value = match[0] || '';
        if (value.length === 0) {
          regex.lastIndex += 1;
        } else if (label !== 'Credit card' || luhnValid(value)) {
          matches.push({ start: match.index, end: match.index + value.length, label });
        }
        if (matches.length > 5000) break;
        match = regex.exec(text);
      }
    }
    matches.sort((a, b) => a.start - b.start || a.end - b.end);
    const deduped = [];
    for (const match of matches) {
      const duplicate = deduped.some((m) => m.start === match.start && m.end === match.end);
      if (!duplicate) deduped.push(match);
    }
    return deduped;
  };

  const applyMatches = (file, page, matches, labelForReason) => {
    const data = file.textCache.get(page);
    if (!data) return 0;
    let added = 0;
    for (const match of matches) {
      for (const box of rangeBoxes(data, match.start, match.end)) {
        if (addBox(file, page, {
          ...box,
          color: colorInput.value,
          mode: modeSel.value,
          reason: reasonValue(),
          rule: labelForReason || match.label
        })) added += 1;
      }
    }
    return added;
  };

  const targetFiles = (scope) => {
    if (scope === 'all') return files.filter((file) => file.kind === 'pdf');
    const file = activeFile();
    return file && file.kind === 'pdf' ? [file] : [];
  };

  const runAutoRedact = async () => {
    if (!files.length) { status('Open a PDF first.'); return; }
    let customRe = null;
    try {
      customRe = parseCustomRegex(customRegex.value);
    } catch (err) {
      status(err.message);
      return;
    }
    const targets = targetFiles(scopeSel.value);
    if (!targets.length) {
      status('Auto-redact needs a PDF with a text layer. Images have no text to detect.');
      return;
    }

    autoBtn.disabled = true;
    autoBtn.textContent = 'Scanning…';
    let added = 0;
    let appliedRules = [];
    try {
      for (const file of targets) {
        const pages = scopeSel.value === 'page'
          ? [file.currentPage]
          : Array.from({ length: file.totalPages }, (_, i) => i);
        let pushed = false;
        for (const page of pages) {
          const data = await getPageText(file, page);
          if (!data.text) continue;
          const matches = findMatches(data.text, customRe);
          if (!matches.length) continue;
          if (!pushed) { pushHistory(file); pushed = true; }
          appliedRules = appliedRules.concat(matches.map((m) => m.label));
          added += applyMatches(file, page, matches);
        }
      }
      renderFileChips();
      updateButtons();
      if (added) await renderCurrent();
      const uniqueRules = [...new Set(appliedRules)];
      log('Auto-redact applied', `${added} box(es) using ${uniqueRules.join(', ') || 'no rules'}`);
      status(added
        ? `Auto-redact added ${added} box${added === 1 ? '' : 'es'} (${uniqueRules.join(', ')}). Review them before export.`
        : 'No matching text was found. The page may be a scan without a text layer.');
    } catch (err) {
      status(`Auto-redact failed: ${err.message}`);
    } finally {
      autoBtn.disabled = false;
      autoBtn.textContent = 'Auto-Redact';
    }
  };

  const searchNow = async () => {
    const query = searchInput.value.trim();
    if (!query) { status('Type a word or phrase to search first.'); return; }
    if (!files.length) { status('Open a PDF first.'); return; }
    const targets = targetFiles(searchScope.value);
    if (!targets.length) { status('Search needs a PDF with a text layer.'); return; }

    const regex = new RegExp(escapeRegExp(query), 'gi');
    lastResults = [];
    resultsEl.innerHTML = '';
    try {
      for (let fileIndex = 0; fileIndex < files.length; fileIndex += 1) {
        const file = files[fileIndex];
        if (!targets.includes(file)) continue;
        const pages = searchScope.value === 'page'
          ? [file.currentPage]
          : Array.from({ length: file.totalPages }, (_, i) => i);
        for (const page of pages) {
          const data = await getPageText(file, page);
          if (!data.text) continue;
          regex.lastIndex = 0;
          let match = regex.exec(data.text);
          while (match) {
            const startIndex = match.index;
            const endIndex = startIndex + match[0].length;
            const snippet = data.text.slice(Math.max(0, startIndex - 35), endIndex + 35)
              .replace(/\s+/g, ' ').trim();
            lastResults.push({ fileIndex, page, start: startIndex, end: endIndex, snippet, query });
            if (lastResults.length >= 500) break;
            if (match[0].length === 0) regex.lastIndex += 1;
            match = regex.exec(data.text);
          }
          if (lastResults.length >= 500) break;
        }
        if (lastResults.length >= 500) break;
      }

      if (!lastResults.length) {
        status(`No matches for “${query}”.`);
        updateButtons();
        return;
      }

      status(`${lastResults.length} match${lastResults.length === 1 ? '' : 'es'} found${lastResults.length >= 500 ? ' (showing first 500)' : ''}.`);
      lastResults.slice(0, 200).forEach((result) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px;border:1px solid var(--border-outer);border-radius:6px;';
        const jump = document.createElement('button');
        jump.type = 'button';
        jump.className = 'btn-ghost btn-sm';
        jump.style.cssText = 'flex:1;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis;';
        jump.textContent = `p.${result.page + 1} · ${result.snippet}`;
        jump.addEventListener('click', () => {
          active = result.fileIndex;
          const file = files[result.fileIndex];
          file.currentPage = result.page;
          renderFileChips();
          renderCurrent();
        });
        const redactOne = document.createElement('button');
        redactOne.type = 'button';
        redactOne.className = 'btn-primary btn-sm';
        redactOne.textContent = 'Redact';
        redactOne.addEventListener('click', async () => {
          const file = files[result.fileIndex];
          pushHistory(file);
          const added = applyMatches(file, result.page, [{ start: result.start, end: result.end, label: 'Search' }], 'Search');
          log('Search redaction', `${added} box(es) on page ${result.page + 1}`, file);
          if (added) await renderCurrent();
          updateButtons();
        });
        row.appendChild(jump);
        row.appendChild(redactOne);
        resultsEl.appendChild(row);
      });
      updateButtons();
    } catch (err) {
      status(`Search failed: ${err.message}`);
    }
  };

  const redactAllResults = async () => {
    if (!lastResults.length) return;
    searchAllBtn.disabled = true;
    try {
      for (let fileIndex = 0; fileIndex < files.length; fileIndex += 1) {
        const file = files[fileIndex];
        const pageMatches = new Map();
        lastResults.filter((r) => r.fileIndex === fileIndex).forEach((r) => {
          if (!pageMatches.has(r.page)) pageMatches.set(r.page, []);
          pageMatches.get(r.page).push({ start: r.start, end: r.end, label: 'Search' });
        });
        if (!pageMatches.size) continue;
        pushHistory(file);
        let added = 0;
        pageMatches.forEach((matches, page) => {
          added += applyMatches(file, page, matches, 'Search');
        });
        log('Search redaction', `${added} box(es) across ${pageMatches.size} page(s)`, file);
      }
      lastResults = [];
      resultsEl.innerHTML = '';
      await renderCurrent();
      renderFileChips();
      updateButtons();
      status('All search matches redacted. Review the boxes before export.');
    } catch (err) {
      status(`Could not redact all matches: ${err.message}`);
    }
  };

  const auditText = () => {
    const lines = [];
    lines.push('KILOTOOLS — LOCAL PDF REDACTOR AUDIT LOG');
    lines.push(`Generated: ${new Date().toISOString()}`);
    lines.push('Tool: https://toolsmaya.com/?tool=local-pdf-redactor');
    lines.push('');
    files.forEach((file, index) => {
      lines.push(`FILE ${index + 1}: ${file.name}`);
      lines.push(`  Type: ${file.kind}; Pages: ${file.totalPages}; Redactions: ${countBoxes(file)}; Password-protected: ${file.encrypted ? 'yes' : 'no'}`);
      for (let page = 0; page < file.totalPages; page += 1) {
        const list = boxesFor(file, page);
        if (!list.length) continue;
        const reasons = [...new Set(list.map((b) => b.reason).filter(Boolean))];
        lines.push(`  Page ${page + 1}: ${list.length} box(es)${reasons.length ? ` — labels: ${reasons.join(', ')}` : ''}`);
      }
      lines.push('');
    });
    lines.push('EVENTS');
    audit.forEach((entry) => {
      lines.push(`[${entry.time}] ${entry.file ? `${entry.file}: ` : ''}${entry.action}${entry.detail ? ` — ${entry.detail}` : ''}`);
    });
    lines.push('');
    lines.push('Note: the exported PDF is flattened (image-only), so redacted text is not recoverable from it.');
    return lines.join('\n');
  };

  const safeBaseName = (file) => file.name.replace(/\.[^.]+$/, '').replace(/[^\w.-]+/g, '-').slice(0, 60) || 'document';

  unlockBtn.addEventListener('click', async () => {
    if (!pendingUnlock) return;
    const password = pwInput.value;
    if (!password) { status('Enter the PDF password first.'); return; }
    unlockBtn.disabled = true;
    status('Unlocking PDF…');
    try {
      const doc = await openPdfDoc(pendingUnlock.bytes, password);
      await addFile({
        name: pendingUnlock.file.name,
        kind: 'pdf',
        bytes: pendingUnlock.bytes,
        doc,
        totalPages: doc.numPages,
        currentPage: 0,
        boxesByPage: new Map(),
        history: [],
        future: [],
        pageRender: new Map(),
        textCache: new Map(),
        encrypted: true
      });
      log('Password-protected PDF unlocked', 'Password not stored', files[files.length - 1]);
      pendingUnlock = null;
      pwInput.value = '';
      pwRow.classList.add('hidden');
      status('PDF unlocked locally. The password is not stored.');
    } catch (err) {
      status('That password did not work. Check it and try again.');
    } finally {
      unlockBtn.disabled = false;
    }
  });

  overlay.addEventListener('pointerdown', (event) => {
    const file = activeFile();
    if (!file || overlay.width === 0) return;
    event.preventDefault();
    drawing = true;
    start = getPos(event);
    if (overlay.setPointerCapture) overlay.setPointerCapture(event.pointerId);
  });

  overlay.addEventListener('pointermove', (event) => {
    if (!drawing) return;
    drawPreview(normalize(start, getPos(event)));
  });

  const finishDraw = (event) => {
    if (!drawing) return;
    drawing = false;
    const file = activeFile();
    if (!file) return;
    const rect = normalize(start, getPos(event));
    if (rect.w > 4 && rect.h > 4) {
      pushHistory(file);
      boxesFor(file, file.currentPage).push({
        ...rect,
        color: colorInput.value,
        mode: modeSel.value,
        reason: reasonValue(),
        rule: 'Manual'
      });
      log('Box added', `Page ${file.currentPage + 1}, ${Math.round(rect.w)}×${Math.round(rect.h)} ${modeSel.value}`, file);
    }
    drawBoxes();
    renderFileChips();
    updateButtons();
  };

  overlay.addEventListener('pointerup', finishDraw);
  overlay.addEventListener('pointercancel', () => { drawing = false; drawBoxes(); });

  prevBtn.addEventListener('click', async () => {
    const file = activeFile();
    if (!file || file.currentPage <= 0) return;
    file.currentPage -= 1;
    updateButtons();
    await renderCurrent();
  });

  nextBtn.addEventListener('click', async () => {
    const file = activeFile();
    if (!file || file.currentPage >= file.totalPages - 1) return;
    file.currentPage += 1;
    updateButtons();
    await renderCurrent();
  });

  undoBtn.addEventListener('click', () => {
    const file = activeFile();
    if (!file || !file.history.length) return;
    file.future.push(snapshot(file));
    applySnapshot(file, file.history.pop());
    file.currentPage = Math.min(file.currentPage, file.totalPages - 1);
    drawBoxes();
    renderFileChips();
    updateButtons();
    log('Undo', `Page ${file.currentPage + 1}`, file);
  });

  redoBtn.addEventListener('click', () => {
    const file = activeFile();
    if (!file || !file.future.length) return;
    file.history.push(snapshot(file));
    applySnapshot(file, file.future.pop());
    file.currentPage = Math.min(file.currentPage, file.totalPages - 1);
    drawBoxes();
    renderFileChips();
    updateButtons();
    log('Redo', `Page ${file.currentPage + 1}`, file);
  });

  clearBtn.addEventListener('click', () => {
    const file = activeFile();
    if (!file) return;
    pushHistory(file);
    file.boxesByPage.set(file.currentPage, []);
    drawBoxes();
    renderFileChips();
    updateButtons();
    log('Page cleared', `Page ${file.currentPage + 1}`, file);
  });

  copyPagesBtn.addEventListener('click', () => {
    const file = activeFile();
    if (!file) return;
    const sourceBoxes = boxesFor(file, file.currentPage).map((box) => ({ ...box }));
    if (!sourceBoxes.length) return;
    pushHistory(file);
    for (let page = 0; page < file.totalPages; page += 1) {
      if (page === file.currentPage) continue;
      file.boxesByPage.set(page, sourceBoxes.map((box) => ({ ...box })));
    }
    renderFileChips();
    updateButtons();
    log('Boxes copied to all pages', `${sourceBoxes.length} box(es) × ${file.totalPages} pages`, file);
    status(`Copied ${sourceBoxes.length} box${sourceBoxes.length === 1 ? '' : 'es'} to all ${file.totalPages} pages of this file.`);
  });

  copyFilesBtn.addEventListener('click', () => {
    const file = activeFile();
    if (!file) return;
    const sourceBoxes = boxesFor(file, file.currentPage).map((box) => ({ ...box }));
    if (!sourceBoxes.length) return;
    files.forEach((target) => {
      if (target === file) return;
      pushHistory(target);
      for (let page = 0; page < target.totalPages; page += 1) {
        target.boxesByPage.set(page, sourceBoxes.map((box) => ({ ...box })));
      }
    });
    renderFileChips();
    updateButtons();
    log('Boxes copied to all files', `${sourceBoxes.length} box(es) × ${files.length} files`, file);
    status(`Copied boxes to every page of all ${files.length} files.`);
  });

  dlBtn.addEventListener('click', async () => {
    const file = activeFile();
    if (!file) return;
    dlBtn.disabled = true;
    status('Building flattened PDF…');
    try {
      const pages = [];
      for (let page = 0; page < file.totalPages; page += 1) {
        pages.push(await canvasToJpeg(await flattenPage(file, page)));
      }
      triggerDownload(buildRedactedPdf(pages), `${safeBaseName(file)}-redacted.pdf`);
      log('Redacted PDF exported', `${file.totalPages} page(s), ${countBoxes(file)} box(es)`, file);
      status('Redacted PDF downloaded. The text layer is gone, so redactions are permanent.');
    } catch (err) {
      status(`Export failed: ${err.message}`);
    } finally {
      dlBtn.disabled = false;
      updateButtons();
    }
  });

  dlAllBtn.addEventListener('click', async () => {
    if (files.length < 2) return;
    dlAllBtn.disabled = true;
    status('Building one flattened PDF from all files…');
    try {
      const pages = [];
      for (const file of files) {
        for (let page = 0; page < file.totalPages; page += 1) {
          pages.push(await canvasToJpeg(await flattenPage(file, page)));
        }
      }
      triggerDownload(buildRedactedPdf(pages), 'redacted-batch.pdf');
      log('Batch PDF exported', `${files.length} files, ${pages.length} page(s)`);
      status('Combined redacted PDF downloaded with all files.');
    } catch (err) {
      status(`Batch export failed: ${err.message}`);
    } finally {
      dlAllBtn.disabled = false;
      updateButtons();
    }
  });

  pngBtn.addEventListener('click', async () => {
    const file = activeFile();
    if (!file) return;
    pngBtn.disabled = true;
    status('Rendering PNG…');
    try {
      const flat = await flattenPage(file, file.currentPage);
      const blob = await new Promise((resolve) => flat.toBlob(resolve, 'image/png'));
      if (blob) triggerDownload(blob, `${safeBaseName(file)}-page-${file.currentPage + 1}.png`);
      log('Page PNG exported', `Page ${file.currentPage + 1}`, file);
      status('Page downloaded as PNG.');
    } catch (err) {
      status(`Export failed: ${err.message}`);
    } finally {
      pngBtn.disabled = false;
      updateButtons();
    }
  });

  auditBtn.addEventListener('click', () => {
    if (!files.length) return;
    log('Audit log downloaded', `${totalBoxes()} total box(es)`);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadText(auditText(), `redaction-audit-${stamp}.txt`);
    status('Audit log downloaded.');
    updateButtons();
  });

  autoBtn.addEventListener('click', runAutoRedact);
  searchBtn.addEventListener('click', searchNow);
  searchAllBtn.addEventListener('click', redactAllResults);
  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') searchNow();
  });

  reasonSel.addEventListener('change', () => {
    reasonCustomWrap.classList.toggle('hidden', reasonSel.value !== 'custom');
  });

  blackBtn.addEventListener('click', () => { colorInput.value = '#000000'; });
  whiteBtn.addEventListener('click', () => { colorInput.value = '#ffffff'; });

  fileInput.addEventListener('change', (event) => {
    const list = event.target.files ? Array.from(event.target.files) : [];
    handleFiles(list);
    event.target.value = '';
  });

  closeBtn.addEventListener('click', resetSession);

  if (diffBtn && diffView && diffOrig && diffRed) {
    diffBtn.addEventListener('click', () => {
      const showing = !diffView.classList.contains('hidden');
      if (showing) {
        diffView.classList.add('hidden');
        diffBtn.textContent = 'Side-by-Side Diff';
        return;
      }
      const baseCanvas = container.querySelector('#red-base');
      const overlayCanvas = container.querySelector('#red-overlay');
      if (!baseCanvas || !baseCanvas.width) return;
      diffOrig.width = baseCanvas.width;
      diffOrig.height = baseCanvas.height;
      diffOrig.getContext('2d').drawImage(baseCanvas, 0, 0);
      diffRed.width = baseCanvas.width;
      diffRed.height = baseCanvas.height;
      const rCtx = diffRed.getContext('2d');
      rCtx.drawImage(baseCanvas, 0, 0);
      if (overlayCanvas && overlayCanvas.width) rCtx.drawImage(overlayCanvas, 0, 0);
      diffView.classList.remove('hidden');
      diffBtn.textContent = 'Hide Diff';
    });
  }

  updateButtons();
}
