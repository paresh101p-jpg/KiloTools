/*
 * Image Resizer — 100% client-side.
 * Resize images locally on canvas — dimensions, percentage, quality and
 * output format (PNG/JPG/WEBP). No uploads, no server, no watermark,
 * everything runs in the browser.
 */

const inputStyle = 'width:100%;padding:11px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const selectStyle = 'width:100%;padding:10px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:9px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const bigBtn = 'width:100%;padding:14px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:1rem;font-weight:800;cursor:pointer;';
const toggleRow = 'display:flex;align-items:center;gap:10px;margin-top:8px;font-size:0.88rem;';

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Upload images</h3>
        <label id="ir-drop" style="display:block;border:2px dashed var(--border-outer);border-radius:12px;background:var(--bg);color:var(--text);text-align:center;padding:26px 12px;cursor:pointer;font-size:0.9rem;">
          <div style="font-size:0.8rem;opacity:0.7;margin-bottom:6px;">Choose files or drag them here</div>
          <input type="file" id="ir-files" multiple accept="image/*" style="display:none;"/>
          <div style="margin-top:8px;font-size:0.8rem;opacity:0.6;">PNG · JPG · WEBP · one or more images</div>
        </label>
        <div id="ir-file-list" style="margin-top:10px;font-size:0.8rem;color:var(--muted);"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Resize settings</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px;">
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Width (px)</label>
            <input type="number" id="ir-width" placeholder="Width" style="${inputStyle}"/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Height (px)</label>
            <input type="number" id="ir-height" placeholder="Height" style="${inputStyle}"/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Percentage (%)</label>
            <input type="number" id="ir-pct" value="100" min="1" max="1000" style="${inputStyle}"/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Quality</label>
            <input type="range" id="ir-quality" min="0.1" max="1" step="0.1" value="0.9" style="width:100%;margin-top:8px;accent-color:var(--primary);"/>
            <div style="font-size:0.72rem;opacity:0.6;text-align:right;">90%</div>
          </div>
        </div>
        <div style="${toggleRow}">
          <input type="checkbox" id="ir-aspect" checked style="width:18px;height:18px;accent-color:var(--primary);cursor:pointer;"/>
          <label style="margin:0;cursor:pointer;">Keep aspect ratio</label>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;">
          <select id="ir-format" style="${selectStyle}">
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPG</option>
            <option value="image/webp">WEBP</option>
          </select>
          <button type="button" id="ir-resize" style="${bigBtn}">Resize</button>
        </div>
        <div id="ir-note" style="margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Preview</h3>
        <div id="ir-preview" style="display:flex;flex-wrap:wrap;gap:10px;max-height:260px;overflow-y:auto;padding:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;"></div>
        <div style="margin-top:8px;display:flex;gap:8px;">
          <button type="button" id="ir-download-one" style="${smallBtn}" disabled>Download current</button>
          <button type="button" id="ir-download-all" style="${bigBtn}" disabled>Download all</button>
          <button type="button" id="ir-clear" style="${smallBtn}">Clear</button>
        </div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let files = [];          // {file, url, resizedUrl, name, size, w, h}
  let activeIdx = null;
  let resizing = false;

  function humanSize(bytes) {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B','KB','MB','GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  function loadFile(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ file, img, url: URL.createObjectURL(file), name: file.name, size: file.size, w: img.width, h: img.height });
      img.onerror = () => reject(file);
      img.src = URL.createObjectURL(file);
    });
  }

  function renderFileList() {
    if (files.length === 0) {
      $('ir-file-list').innerHTML = '<div style="font-size:0.8rem;opacity:0.6;">No images selected.</div>';
      return;
    }
    const html = files.map((f, i) => `
      <div data-index="${i}" role="button" tabindex="0" style="display:flex;align-items:center;gap:8px;padding:6px 10px;background:${i===activeIdx?'var(--bg)':'transparent'};border:1px solid ${i===activeIdx?'var(--border-outer)':'transparent'};border-radius:8px;cursor:pointer;">
        <img src="${f.url}" style="width:32px;height:32px;border-radius:6px;object-fit:cover;border:1px solid var(--border-outer);"/>
        <div style="flex:1;min-width:0;overflow:hidden;">
          <div style="font-size:0.8rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${f.name}</div>
          <div style="font-size:0.72rem;opacity:0.6;">${humanSize(f.size)} · ${f.w}×${f.h}</div>
        </div>
      </div>
    `).join('');
    $('ir-file-list').innerHTML = html;
  }

  const selectFile = (i) => {
    activeIdx = i;
    renderFileList();
    updateDownloadButtons();
  };
  $('ir-file-list').addEventListener('click', (e) => {
    const row = e.target.closest('[data-index]');
    if (row) selectFile(Number(row.dataset.index));
  });
  $('ir-file-list').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const row = e.target.closest('[data-index]');
    if (!row) return;
    e.preventDefault();
    selectFile(Number(row.dataset.index));
  });

  $('ir-files').addEventListener('change', async (e) => {
    const flist = Array.from(e.target.files || []);
    if (flist.length === 0) return;
    $('ir-note').textContent = 'Loading images…';
    $('ir-note').style.color = 'var(--muted)';
    const loaded = [];
    for (const f of flist) {
      try { loaded.push(await loadFile(f)); } catch {}
    }
    files = loaded;
    activeIdx = files.length > 0 ? 0 : null;
    renderFileList();
    updateDownloadButtons();
    $('ir-note').textContent = `${files.length} images loaded.`;
    $('ir-note').style.color = 'var(--success)';
  });

  // drag & drop
  const drop = $('ir-drop');
  ['dragenter','dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.style.borderColor = 'var(--primary)'; }));
  ['dragleave','drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.style.borderColor = 'var(--border-outer)'; }));
  drop.addEventListener('drop', (e) => {
    const flist = Array.from(e.dataTransfer.files || []).filter((f) => f.type.startsWith('image/'));
    if (flist.length === 0) return;
    const ev = new Event('change');
    Object.defineProperty(ev, 'target', { value: { files: flist } });
    $('ir-files').dispatchEvent(ev);
  });

  function updateDownloadButtons() {
    const has = activeIdx !== null && files[activeIdx] && files[activeIdx].resizedUrl;
    $('ir-download-one').disabled = !has;
    const any = files.some((f) => f.resizedUrl);
    $('ir-download-all').disabled = !any;
  }

  function computeTarget(f) {
    const width = parseFloat($('ir-width').value) || 0;
    const height = parseFloat($('ir-height').value) || 0;
    const pct = parseFloat($('ir-pct').value) || 100;
    const aspect = $('ir-aspect').checked;

    let tw = f.w, th = f.h;
    if (pct !== 100) {
      tw = f.w * pct / 100;
      th = f.h * pct / 100;
    }
    if (width > 0) {
      tw = width;
      if (aspect && f.w > 0) th = f.h * (tw / f.w);
    }
    if (height > 0 && (!aspect || width === 0)) {
      th = height;
      if (aspect && f.h > 0 && width === 0) tw = f.w * (th / f.h);
    }
    return { w: Math.max(1, Math.round(tw)), h: Math.max(1, Math.round(th)) };
  }

  async function resizeOne(f) {
    const { w, h } = computeTarget(f);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    // draw with smooth scaling
    ctx.drawImage(f.img, 0, 0, f.w, f.h, 0, 0, w, h);

    const format = $('ir-format').value;
    const quality = parseFloat($('ir-quality').value);
    let mime = format;
    let q = quality;
    if (format === 'image/png') q = undefined; // png ignores quality
    const dataUrl = canvas.toDataURL(mime, q);

    const resized = { ...f, resizedUrl: dataUrl, rw: w, rh: h, rformat: format };
    return resized;
  }

  $('ir-resize').addEventListener('click', async () => {
    if (files.length === 0) {
      $('ir-note').textContent = 'Choose images first.';
      $('ir-note').style.color = 'var(--danger)';
      return;
    }
    resizing = true;
    $('ir-resize').disabled = true;
    $('ir-resize').textContent = 'Processing…';
    const preview = $('ir-preview');
    preview.innerHTML = '';
    const results = [];
    for (let i = 0; i < files.length; i++) {
      try {
        const r = await resizeOne(files[i]);
        files[i] = r;
        results.push(r);
        // preview chip
        const wrap = document.createElement('div');
        wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;';
        const img = document.createElement('img');
        img.src = r.resizedUrl;
        img.style.cssText = 'width:96px;height:96px;border-radius:10px;object-fit:cover;background:var(--border-outer);';
        const cap = document.createElement('div');
        cap.style.cssText = 'font-size:0.75rem;text-align:center;width:100px;';
        cap.textContent = `${r.name}\n${r.rw}×${r.h}`;
        wrap.appendChild(img);
        wrap.appendChild(cap);
        preview.appendChild(wrap);
      } catch (err) {
        console.error('resize failed', err);
      }
    }
    activeIdx = results.length > 0 ? 0 : null;
    renderFileList();
    updateDownloadButtons();
    resizing = false;
    $('ir-resize').disabled = false;
    $('ir-resize').textContent = 'Resize';
    $('ir-note').textContent = `${results.length} images resized.`;
    $('ir-note').style.color = 'var(--success)';
  });

  function downloadUrl(url, name) {
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    // revoke object url after a short delay
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 1000);
  }

  $('ir-download-one').addEventListener('click', () => {
    const f = files[activeIdx];
    if (!f || !f.resizedUrl) return;
    const ext = $('ir-format').value === 'image/png' ? 'png' : $('ir-format').value === 'image/jpeg' ? 'jpg' : 'webp';
    downloadUrl(f.resizedUrl, f.name.replace(/\.[^/.]+$/, '') + `_resized_${f.rw}x${f.rh}.${ext}`);
  });

  $('ir-download-all').addEventListener('click', () => {
    const ext = $('ir-format').value === 'image/png' ? 'png' : $('ir-format').value === 'image/jpeg' ? 'jpg' : 'webp';
    files.forEach((f) => {
      if (f.resizedUrl) downloadUrl(f.resizedUrl, f.name.replace(/\.[^/.]+$/, '') + `_resized_${f.rw}x${f.rh}.${ext}`);
    });
  });

  $('ir-clear').addEventListener('click', () => {
    files = [];
    activeIdx = null;
    $('ir-files').value = '';
    renderFileList();
    $('ir-preview').innerHTML = '';
    updateDownloadButtons();
    $('ir-note').textContent = '';
  });

  // live quality label
  $('ir-quality').addEventListener('input', () => {
    $('ir-quality').nextElementSibling.textContent = Math.round(parseFloat($('ir-quality').value) * 100) + '%';
  });

  renderFileList();
}
