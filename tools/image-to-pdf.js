/*
 * Image to PDF Converter — 100% local. JPG, PNG, WebP, BMP and GIF frames are
 * decoded in the browser, laid out on PDF pages and written with a tiny PDF
 * writer (JPEG /DCTDecode image objects). Nothing is uploaded, there is no
 * watermark, no sign-up and no daily limit. Pages are flattened images, which
 * is exactly what a photo PDF needs.
 */

const PAGE_SIZES = {
  fit: { label: 'Fit to image (no crop)', w: 0, h: 0 },
  a4: { label: 'A4 — 210 × 297 mm', w: 595.28, h: 841.89 },
  letter: { label: 'US Letter — 8.5 × 11 in', w: 612, h: 792 },
  legal: { label: 'US Legal — 8.5 × 14 in', w: 612, h: 1008 },
  square: { label: 'Square — 8 × 8 in', w: 576, h: 576 }
};

const BG_PRESETS = [
  { name: 'White', value: '#ffffff' },
  { name: 'Light grey', value: '#f1f5f9' },
  { name: 'Cream', value: '#fdf6e3' },
  { name: 'Black', value: '#0f172a' }
];

const inputStyle =
  'width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;';

function fmtBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function effDims(item) {
  return item.rotate % 180 ? { w: item.h, h: item.w } : { w: item.w, h: item.h };
}

function escHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

function buildPages(items, settings) {
  if (!items.length) return [];
  const perPage = settings.pageSize === 'fit' ? 1 : settings.layout;
  const pages = [];
  chunk(items, perPage).forEach((group) => {
    let pw;
    let ph;
    if (settings.pageSize === 'fit') {
      const dims = effDims(group[0]);
      const long = 842;
      const ratio = dims.w / dims.h;
      if (ratio >= 1) {
        pw = long;
        ph = long / ratio;
      } else {
        ph = long;
        pw = long * ratio;
      }
    } else {
      const base = PAGE_SIZES[settings.pageSize] || PAGE_SIZES.a4;
      const first = effDims(group[0]);
      const wantLandscape = settings.orientation === 'landscape' || (settings.orientation === 'auto' && first.w > first.h);
      pw = wantLandscape ? base.h : base.w;
      ph = wantLandscape ? base.w : base.h;
    }

    const m = settings.margin;
    const innerW = Math.max(1, pw - m * 2);
    const innerH = Math.max(1, ph - m * 2);
    let cols = 1;
    let rows = 1;
    if (perPage === 2) {
      if (pw >= ph) cols = 2;
      else rows = 2;
    } else if (perPage === 4) {
      cols = 2;
      rows = 2;
    }
    const gap = cols > 1 || rows > 1 ? m : 0;
    const cellW = (innerW - gap * (cols - 1)) / cols;
    const cellH = (innerH - gap * (rows - 1)) / rows;

    const placements = group.map((item, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const dims = effDims(item);
      const scale = Math.min(cellW / dims.w, cellH / dims.h);
      const w = dims.w * scale;
      const h = dims.h * scale;
      const x = m + col * (cellW + gap) + (cellW - w) / 2;
      const top = m + row * (cellH + gap) + (cellH - h) / 2;
      return { item, x, top, w, h };
    });

    pages.push({ w: pw, h: ph, bg: settings.bg, placements });
  });
  return pages;
}

function paintPage(canvas, page, scale) {
  canvas.width = Math.max(1, Math.round(page.w * scale));
  canvas.height = Math.max(1, Math.round(page.h * scale));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = page.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  page.placements.forEach((pl) => {
    const item = pl.item;
    if (!item.img) return;
    const rotate = (item.rotate * Math.PI) / 180;
    const swapped = item.rotate % 180 !== 0;
    const drawW = (swapped ? pl.h : pl.w) * scale;
    const drawH = (swapped ? pl.w : pl.h) * scale;
    ctx.save();
    ctx.translate((pl.x + pl.w / 2) * scale, (pl.top + pl.h / 2) * scale);
    ctx.rotate(rotate);
    ctx.drawImage(item.img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  });
}

function prepareImage(item, maxSide, quality) {
  return new Promise((resolve, reject) => {
    try {
      const dims = effDims(item);
      let scale = 1;
      const longest = Math.max(dims.w, dims.h);
      if (maxSide && longest > maxSide) scale = maxSide / longest;
      const cw = Math.max(1, Math.round(dims.w * scale));
      const ch = Math.max(1, Math.round(dims.h * scale));
      const canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, cw, ch);
      ctx.save();
      ctx.translate(cw / 2, ch / 2);
      ctx.rotate((item.rotate * Math.PI) / 180);
      const swapped = item.rotate % 180 !== 0;
      const drawW = swapped ? ch : cw;
      const drawH = swapped ? cw : ch;
      ctx.drawImage(item.img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (!dataUrl || typeof dataUrl.split !== 'function' || dataUrl.indexOf(',') === -1) {
        reject(new Error('This browser cannot encode images for PDF export.'));
        return;
      }
      const binary = atob(dataUrl.split(',')[1]);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      resolve({ bytes, pxW: cw, pxH: ch });
    } catch (err) {
      reject(err);
    }
  });
}

function buildPdf(pages) {
  const enc = new TextEncoder();
  const parts = [];
  let size = 0;
  const pushText = (s) => {
    const b = enc.encode(s);
    parts.push(b);
    size += b.length;
  };
  const pushBytes = (b) => {
    parts.push(b);
    size += b.length;
  };
  const offsets = {};
  const pageCount = pages.length;
  let imageTotal = 0;
  pages.forEach((page) => {
    imageTotal += page.placements.length;
  });
  const pageId = (i) => 3 + i * 2;
  const contentId = (i) => 4 + i * 2;
  const imageBase = 3 + pageCount * 2;

  pushText('%PDF-1.4\n');

  offsets[1] = size;
  pushText('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets[2] = size;
  const kids = pages.map((_, i) => `${pageId(i)} 0 R`).join(' ');
  pushText(`2 0 obj\n<< /Type /Pages /Count ${pageCount} /Kids [${kids}] >>\nendobj\n`);

  let imageIndex = 0;
  pages.forEach((page, i) => {
    const xobjects = page.placements.map((_, j) => `/Im${j} ${imageBase + imageIndex + j} 0 R`).join(' ');
    offsets[pageId(i)] = size;
    pushText(
      `${pageId(i)} 0 obj\n<< /Type /Page /Parent 2 0 R ` +
        `/MediaBox [0 0 ${page.w.toFixed(2)} ${page.h.toFixed(2)}] ` +
        `/Resources << /XObject << ${xobjects} >> /ProcSet [/PDF /ImageC] >> ` +
        `/Contents ${contentId(i)} 0 R >>\nendobj\n`
    );

    let content = '';
    page.placements.forEach((pl, j) => {
      const y = page.h - pl.top - pl.h;
      content += `q\n${pl.w.toFixed(2)} 0 0 ${pl.h.toFixed(2)} ${pl.x.toFixed(2)} ${y.toFixed(2)} cm\n/Im${j} Do\nQ\n`;
    });
    offsets[contentId(i)] = size;
    pushText(`${contentId(i)} 0 obj\n<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`);

    page.placements.forEach((pl) => {
      const prepared = pl.prepared;
      const id = imageBase + imageIndex;
      offsets[id] = size;
      pushText(
        `${id} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${prepared.pxW} /Height ${prepared.pxH} ` +
          `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${prepared.bytes.length} >>\nstream\n`
      );
      pushBytes(prepared.bytes);
      pushText('\nendstream\nendobj\n');
      imageIndex += 1;
    });
  });

  const xrefStart = size;
  const totalObjs = 2 + pageCount * 2 + imageTotal;
  let xref = `xref\n0 ${totalObjs + 1}\n0000000000 65535 f \n`;
  for (let num = 1; num <= totalObjs; num += 1) {
    xref += `${String(offsets[num]).padStart(10, '0')} 00000 n \n`;
  }
  pushText(xref);
  pushText(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`);

  return new Blob(parts, { type: 'application/pdf' });
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));align-items:start;width:100%;">
      <div style="display:grid;gap:14px;min-width:0;">
        <div style="display:grid;gap:8px;min-width:0;">
          <input id="itp-input" type="file" accept="image/*" multiple class="hidden" />
          <div id="itp-drop" role="button" tabindex="0" style="display:grid;place-items:center;gap:6px;padding:26px 14px;border:2px dashed var(--border-outer);border-radius:12px;text-align:center;cursor:pointer;min-width:0;background:var(--bg);">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="color:var(--muted);"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5-5 5 5"/><path d="M12 5v12"/></svg>
            <strong style="font-size:0.95rem;">Drop images here or tap to choose</strong>
            <span style="font-size:0.78rem;color:var(--muted);">JPG, PNG, WebP, BMP, GIF · unlimited files · nothing uploads</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button id="itp-add" class="btn-ghost">Add images</button>
            <button id="itp-clear" class="btn-ghost" disabled>Clear all</button>
          </div>
        </div>

        <div id="itp-list-wrap" class="hidden" style="display:grid;gap:8px;min-width:0;">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
            <strong style="font-size:0.86rem;">Images <span id="itp-count" style="color:var(--muted);font-weight:500;"></span></strong>
            <span style="font-size:0.75rem;color:var(--muted);">First image is page 1</span>
          </div>
          <div id="itp-list" style="display:grid;gap:8px;max-height:340px;overflow-y:auto;min-width:0;padding-right:2px;"></div>
        </div>

        <div style="display:grid;gap:10px;padding-top:12px;border-top:1px solid var(--border-outer);">
          <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));">
            <label style="font-size:0.82rem;">Page size
              <select id="itp-size" style="${inputStyle}">
                <option value="fit">Fit to image</option>
                <option value="a4" selected>A4</option>
                <option value="letter">US Letter</option>
                <option value="legal">US Legal</option>
                <option value="square">Square</option>
              </select>
            </label>
            <label style="font-size:0.82rem;">Orientation
              <select id="itp-orient" style="${inputStyle}">
                <option value="auto" selected>Auto (per image)</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </label>
            <label style="font-size:0.82rem;">Images per page
              <select id="itp-layout" style="${inputStyle}">
                <option value="1" selected>1 per page</option>
                <option value="2">2 per page</option>
                <option value="4">4 per page (2 × 2)</option>
              </select>
            </label>
            <label id="itp-quality-wrap" style="font-size:0.82rem;">JPEG quality: <strong id="itp-quality-val">82</strong>
              <input id="itp-quality" type="range" min="55" max="95" step="1" value="82" style="width:100%" />
            </label>
            <label style="font-size:0.82rem;">Image resolution
              <select id="itp-resize" style="${inputStyle}">
                <option value="0">Keep original pixels</option>
                <option value="2400" selected>Max 2400 px (balanced)</option>
                <option value="1600">Max 1600 px (small file)</option>
              </select>
            </label>
            <label style="font-size:0.82rem;">Margin: <strong id="itp-margin-val">24 pt</strong>
              <input id="itp-margin" type="range" min="0" max="72" step="4" value="24" style="width:100%" />
            </label>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
            <span style="font-size:0.82rem;">Page background:</span>
            ${BG_PRESETS.map(
              (b) =>
                `<button type="button" title="${b.name}" data-bg="${b.value}" style="width:28px;height:28px;border-radius:50%;border:1px solid var(--border-outer);cursor:pointer;background:${b.value};"></button>`
            ).join('')}
            <input id="itp-bg" type="color" value="#ffffff" title="Custom background" style="width:36px;height:30px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);padding:2px;" />
          </div>

          <label style="font-size:0.82rem;">File name
            <input id="itp-name" type="text" value="toolsmaya-images" maxlength="60" style="${inputStyle}" />
          </label>

          <p style="margin:0;font-size:0.76rem;color:var(--muted);">Pages are flattened images inside the PDF — perfect for photos, scans and portfolios. Text stays non-selectable by design.</p>
        </div>
      </div>

      <div style="display:grid;gap:12px;min-width:0;position:sticky;top:72px;">
        <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:14px;padding:14px;display:grid;place-items:center;min-width:0;min-height:200px;">
          <canvas id="itp-preview" width="420" height="560" style="display:block;width:100%;max-width:300px;height:auto;border-radius:8px;box-shadow:0 6px 18px rgba(15,23,42,0.12);"></canvas>
        </div>
        <div id="itp-meta" style="font-size:0.8rem;color:var(--muted);min-height:1.1em;"></div>
        <button id="itp-download" class="btn-primary" disabled>Download PDF</button>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <span class="badge-local">No upload</span>
          <span class="badge-local">No watermark</span>
          <span class="badge-local">Unlimited pages</span>
        </div>
        <p id="itp-status" style="font-size:0.8rem;color:var(--muted);min-height:2.2em;margin:0;"></p>
      </div>
    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  let items = [];
  let uid = 0;
  let settings = {
    pageSize: 'a4',
    orientation: 'auto',
    layout: 1,
    margin: 24,
    bg: '#ffffff',
    quality: 0.82,
    maxSide: 2400
  };
  let previewTimer = null;
  let busy = false;

  function readSettings() {
    settings = {
      pageSize: q('#itp-size').value,
      orientation: q('#itp-orient').value,
      layout: Number(q('#itp-layout').value) || 1,
      margin: Number(q('#itp-margin').value),
      bg: q('#itp-bg').value,
      quality: Number(q('#itp-quality').value) / 100,
      maxSide: Number(q('#itp-resize').value)
    };
  }

  function syncLayoutAvailability() {
    const fit = q('#itp-size').value === 'fit';
    const layout = q('#itp-layout');
    layout.disabled = fit;
    if (fit) layout.value = '1';
    q('#itp-orient').disabled = fit;
    q('#itp-quality').disabled = false;
    q('#itp-quality-wrap').style.opacity = '1';
  }

  function pagesNow() {
    return buildPages(items, settings);
  }

  function renderList() {
    const wrap = q('#itp-list');
    wrap.innerHTML = '';
    q('#itp-list-wrap').classList.toggle('hidden', items.length === 0);
    q('#itp-clear').disabled = items.length === 0;
    q('#itp-count').textContent = items.length ? `(${items.length})` : '';
    q('#itp-download').disabled = items.length === 0 || busy;
    items.forEach((item, index) => {
      const row = document.createElement('div');
      row.style.cssText =
        'display:flex;gap:8px;align-items:center;padding:6px;border:1px solid var(--border-outer);border-radius:9px;min-width:0;background:var(--bg);';
      const thumb = document.createElement('img');
      thumb.src = item.url;
      thumb.alt = '';
      thumb.style.cssText = 'width:40px;height:40px;object-fit:cover;border-radius:6px;flex:0 0 auto;background:#e2e8f0;';
      const info = document.createElement('div');
      info.style.cssText = 'flex:1 1 auto;min-width:0;';
      const name = document.createElement('div');
      name.textContent = `${index + 1}. ${item.name}`;
      name.title = item.name;
      name.style.cssText = 'font-size:0.8rem;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
      const dims = document.createElement('div');
      const d = effDims(item);
      dims.textContent = `${d.w}×${d.h} px · ${fmtBytes(item.size)}${item.rotate ? ` · ${item.rotate}°` : ''}`;
      dims.style.cssText = 'font-size:0.72rem;color:var(--muted);';
      info.appendChild(name);
      info.appendChild(dims);

      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex;gap:3px;flex:0 0 auto;';
      const mk = (label, title, fn, disabled) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn-ghost btn-sm';
        b.textContent = label;
        b.title = title;
        b.style.cssText = 'padding:4px 7px;font-size:0.75rem;';
        b.disabled = !!disabled;
        b.addEventListener('click', fn);
        return b;
      };
      actions.appendChild(
        mk('↑', 'Move up', () => {
          if (index === 0) return;
          [items[index - 1], items[index]] = [items[index], items[index - 1]];
          refresh();
        }, index === 0)
      );
      actions.appendChild(
        mk('↓', 'Move down', () => {
          if (index === items.length - 1) return;
          [items[index + 1], items[index]] = [items[index], items[index + 1]];
          refresh();
        }, index === items.length - 1)
      );
      actions.appendChild(
        mk('↻', 'Rotate 90°', () => {
          item.rotate = (item.rotate + 90) % 360;
          refresh();
        })
      );
      actions.appendChild(
        mk('✕', 'Remove', () => {
          items = items.filter((it) => it.id !== item.id);
          refresh();
        })
      );

      row.appendChild(thumb);
      row.appendChild(info);
      row.appendChild(actions);
      wrap.appendChild(row);
    });
  }

  function paintPreview() {
    const canvas = q('#itp-preview');
    const pages = pagesNow();
    const meta = q('#itp-meta');
    if (!pages.length) {
      const ctx = canvas.getContext('2d');
      canvas.width = 420;
      canvas.height = 560;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 0, 420, 560);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 18px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Add images to preview', 210, 280);
      meta.textContent = '';
      return;
    }
    const scale = 560 / Math.max(pages[0].w, pages[0].h);
    try {
      paintPage(canvas, pages[0], scale);
    } catch (err) {
      meta.textContent = 'Preview unavailable in this browser — the PDF will still export.';
    }
    const perPage = settings.pageSize === 'fit' ? 1 : settings.layout;
    meta.textContent = `${items.length} image${items.length === 1 ? '' : 's'} · ${pages.length} page${pages.length === 1 ? '' : 's'} · ${perPage} per page · ${settings.pageSize === 'fit' ? 'page matches photo' : `${Math.round(pages[0].w)} × ${Math.round(pages[0].h)} pt`}`;
  }

  function refresh() {
    readSettings();
    syncLayoutAvailability();
    renderList();
    clearTimeout(previewTimer);
    previewTimer = setTimeout(paintPreview, 40);
  }

  function loadFile(file) {
    return new Promise((resolve) => {
      if (!file.type || !file.type.startsWith('image/')) {
        resolve({ error: `${file.name} is not an image.` });
        return;
      }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        resolve({
          item: {
            id: `img_${(uid += 1)}`,
            name: file.name,
            size: file.size,
            url,
            img,
            w: img.naturalWidth || img.width,
            h: img.naturalHeight || img.height,
            rotate: 0
          }
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({ error: `${file.name} could not be decoded. Try JPG, PNG or WebP.` });
      };
      img.src = url;
    });
  }

  async function addFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const skipped = [];
    for (const file of files) {
      const duplicate = items.some((it) => it.name === file.name && it.size === file.size);
      if (duplicate) {
        skipped.push(file.name);
        continue;
      }
      const result = await loadFile(file);
      if (result.error) skipped.push(result.error);
      else items.push(result.item);
      refresh();
    }
    const status = q('#itp-status');
    if (skipped.length) {
      status.style.color = '#d97706';
      status.textContent = `Skipped: ${skipped.slice(0, 2).join(', ')}${skipped.length > 2 ? ` +${skipped.length - 2} more` : ''}`;
    } else {
      status.style.color = 'var(--muted)';
      status.textContent = `${items.length} image${items.length === 1 ? '' : 's'} ready. Nothing leaves your device.`;
    }
  }

  q('#itp-add').addEventListener('click', () => q('#itp-input').click());
  q('#itp-drop').addEventListener('click', () => q('#itp-input').click());
  q('#itp-drop').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      q('#itp-input').click();
    }
  });
  q('#itp-input').addEventListener('change', (e) => {
    addFiles(e.target.files);
    e.target.value = '';
  });

  ['dragenter', 'dragover'].forEach((type) => {
    q('#itp-drop').addEventListener(type, (e) => {
      e.preventDefault();
      e.stopPropagation();
      q('#itp-drop').style.borderColor = 'var(--accent, #6366f1)';
      q('#itp-drop').style.background = 'rgba(99,102,241,0.06)';
    });
  });
  ['dragleave', 'drop'].forEach((type) => {
    q('#itp-drop').addEventListener(type, (e) => {
      e.preventDefault();
      e.stopPropagation();
      q('#itp-drop').style.borderColor = 'var(--border-outer)';
      q('#itp-drop').style.background = 'var(--bg)';
    });
  });
  q('#itp-drop').addEventListener('drop', (e) => {
    if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
  });

  q('#itp-clear').addEventListener('click', () => {
    items.forEach((it) => URL.revokeObjectURL(it.url));
    items = [];
    q('#itp-status').textContent = '';
    q('#itp-status').style.color = 'var(--muted)';
    refresh();
  });

  container.addEventListener('input', (e) => {
    const t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'itp-margin') q('#itp-margin-val').textContent = `${t.value} pt`;
    if (t.id === 'itp-quality') q('#itp-quality-val').textContent = t.value;
    if (['itp-size', 'itp-orient', 'itp-layout', 'itp-margin', 'itp-quality', 'itp-resize', 'itp-bg'].includes(t.id)) refresh();
  });
  container.addEventListener('change', (e) => {
    const t = e.target;
    if (t && ['itp-size', 'itp-orient', 'itp-layout', 'itp-resize'].includes(t.id)) refresh();
  });

  container.querySelectorAll('button[data-bg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      q('#itp-bg').value = btn.dataset.bg;
      refresh();
    });
  });

  q('#itp-download').addEventListener('click', async () => {
    if (busy || !items.length) return;
    const status = q('#itp-status');
    const button = q('#itp-download');
    busy = true;
    button.disabled = true;
    button.textContent = 'Building PDF…';
    status.style.color = 'var(--muted)';
    status.textContent = `Encoding ${items.length} image${items.length === 1 ? '' : 's'} locally…`;
    try {
      readSettings();
      const pages = buildPages(items, settings);
      for (const page of pages) {
        for (const pl of page.placements) {
          pl.prepared = await prepareImage(pl.item, settings.maxSide, settings.quality);
        }
      }
      const blob = buildPdf(pages);
      const nameRaw = q('#itp-name').value.trim() || 'toolsmaya-images';
      const safe = nameRaw.replace(/[^a-z0-9\-_ ]/gi, '').replace(/\s+/g, '-').slice(0, 50) || 'toolsmaya-images';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safe}.pdf`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        a.remove();
        URL.revokeObjectURL(url);
      }, 15000);
      status.style.color = '#059669';
      status.textContent = `Done — ${pages.length} page${pages.length === 1 ? '' : 's'} · ${fmtBytes(blob.size)} · saved as ${safe}.pdf`;
    } catch (err) {
      status.style.color = '#ef4444';
      status.textContent = 'Could not build the PDF in this browser. Try fewer or smaller images.';
    } finally {
      busy = false;
      button.disabled = items.length === 0;
      button.textContent = 'Download PDF';
    }
  });

  refresh();
  paintPreview();
}
