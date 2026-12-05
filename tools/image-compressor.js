/*
 * Image Compressor — 100% client-side.
 * Compress images locally on canvas — quality control, optional max
 * dimensions and output format (PNG/JPG/WEBP). No uploads, no server,
 * no watermark, everything runs in the browser.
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
        <label id="ic-drop" style="display:block;border:2px dashed var(--border-outer);border-radius:12px;background:var(--bg);color:var(--text);text-align:center;padding:26px 12px;cursor:pointer;font-size:0.9rem;">
          <div style="font-size:0.8rem;opacity:0.7;margin-bottom:6px;">Choose files or drag them here</div>
          <input type="file" id="ic-files" multiple accept="image/*" style="display:none;"/>
          <div style="margin-top:8px;font-size:0.8rem;opacity:0.6;">PNG · JPG · WEBP · one or more images</div>
        </label>
        <div id="ic-file-list" style="margin-top:10px;font-size:0.8rem;color:var(--muted);"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Compression settings</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px;">
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Max width (px)</label>
            <input type="number" id="ic-maxw" placeholder="Optional" style="${inputStyle}"/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Max height (px)</label>
            <input type="number" id="ic-maxh" placeholder="Optional" style="${inputStyle}"/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Quality</label>
            <input type="range" id="ic-quality" min="0.1" max="1" step="0.1" value="0.7" style="width:100%;margin-top:8px;accent-color:var(--primary);"/>
            <div style="font-size:0.72rem;opacity:0.6;text-align:right;">70%</div>
          </div>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;">
          <select id="ic-format" style="${selectStyle}">
            <option value="image/jpeg">JPG</option>
            <option value="image/webp">WEBP</option>
            <option value="image/png">PNG</option>
          </select>
          <button type="button" id="ic-compress" style="${bigBtn}">Compress</button>
        </div>
        <div id="ic-note" style="margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Preview</h3>
        <div id="ic-preview" style="display:flex;flex-wrap:wrap;gap:10px;max-height:260px;overflow-y:auto;padding:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;"></div>
        <div style="margin-top:8px;display:flex;gap:8px;">
          <button type="button" id="ic-download-one" style="${smallBtn}" disabled>Download current</button>
          <button type="button" id="ic-download-all" style="${bigBtn}" disabled>Download all</button>
          <button type="button" id="ic-clear" style="${smallBtn}">Clear</button>
        </div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let files = [];   // {file, url, compressedUrl, name, size, w, h, csize}
  let activeIdx = null;
  let compressing = false;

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
      $('ic-file-list').innerHTML = '<div style="font-size:0.8rem;opacity:0.6;">No images selected.</div>';
      return;
    }
    const html = files.map((f, i) => {
      const saved = f.csize ? Math.max(0, ((f.size - f.csize) / f.size) * 100).toFixed(0) : 0;
      return `
        <div data-index="${i}" role="button" tabindex="0" style="display:flex;align-items:center;gap:8px;padding:6px 10px;background:${i===activeIdx?'var(--bg)':'transparent'};border:1px solid ${i===activeIdx?'var(--border-outer)':'transparent'};border-radius:8px;cursor:pointer;">
          <img src="${f.url}" style="width:32px;height:32px;border-radius:6px;object-fit:cover;border:1px solid var(--border-outer);"/>
          <div style="flex:1;min-width:0;overflow:hidden;">
            <div style="font-size:0.8rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${f.name}</div>
            <div style="font-size:0.72rem;opacity:0.6;">${humanSize(f.size)} · ${f.w}×${f.h}</div>
          </div>
        </div>
      `;
    }).join('');
    $('ic-file-list').innerHTML = html;
  }

  const selectFile = (i) => {
    activeIdx = i;
    renderFileList();
    updateDownloadButtons();
  };
  $('ic-file-list').addEventListener('click', (e) => {
    const row = e.target.closest('[data-index]');
    if (row) selectFile(Number(row.dataset.index));
  });
  $('ic-file-list').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const row = e.target.closest('[data-index]');
    if (!row) return;
    e.preventDefault();
    selectFile(Number(row.dataset.index));
  });

  $('ic-files').addEventListener('change', async (e) => {
    const flist = Array.from(e.target.files || []);
    if (flist.length === 0) return;
    $('ic-note').textContent = 'Loading images…';
    $('ic-note').style.color = 'var(--muted)';
    const loaded = [];
    for (const f of flist) {
      try { loaded.push(await loadFile(f)); } catch {}
    }
    files = loaded;
    activeIdx = files.length > 0 ? 0 : null;
    renderFileList();
    updateDownloadButtons();
    $('ic-note').textContent = `${files.length} images loaded.`;
    $('ic-note').style.color = 'var(--success)';
  });

  const drop = $('ic-drop');
  ['dragenter','dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.style.borderColor = 'var(--primary)'; }));
  ['dragleave','drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.style.borderColor = 'var(--border-outer)'; }));
  drop.addEventListener('drop', (e) => {
    const flist = Array.from(e.dataTransfer.files || []).filter((f) => f.type.startsWith('image/'));
    if (flist.length === 0) return;
    const ev = new Event('change');
    Object.defineProperty(ev, 'target', { value: { files: flist } });
    $('ic-files').dispatchEvent(ev);
  });

  function updateDownloadButtons() {
    const has = activeIdx !== null && files[activeIdx] && files[activeIdx].compressedUrl;
    $('ic-download-one').disabled = !has;
    const any = files.some((f) => f.compressedUrl);
    $('ic-download-all').disabled = !any;
  }

  function computeTarget(f) {
    const maxw = parseFloat($('ic-maxw').value) || 0;
    const maxh = parseFloat($('ic-maxh').value) || 0;
    let tw = f.w, th = f.h;
    if (maxw > 0 && f.w > maxw) { th = f.h * (maxw / f.w); tw = maxw; }
    if (maxh > 0 && th > maxh) { tw = f.w * (maxh / th); th = maxh; }
    return { w: Math.max(1, Math.round(tw)), h: Math.max(1, Math.round(th)) };
  }

  async function compressOne(f) {
    const { w, h } = computeTarget(f);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(f.img, 0, 0, f.w, f.h, 0, 0, w, h);

    const format = $('ic-format').value;
    const quality = parseFloat($('ic-quality').value);
    let q = quality;
    if (format === 'image/png') q = undefined;
    const dataUrl = canvas.toDataURL(format, q);

    // estimate compressed byte size from data URL
    const b64 = dataUrl.split(',')[1];
    const csize = Math.ceil((b64.length * 3) / 4);

    return { ...f, compressedUrl: dataUrl, cw: w, ch: h, cformat: format, csize };
  }

  $('ic-compress').addEventListener('click', async () => {
    if (files.length === 0) {
      $('ic-note').textContent = 'Choose images first.';
      $('ic-note').style.color = 'var(--danger)';
      return;
    }
    compressing = true;
    $('ic-compress').disabled = true;
    $('ic-compress').textContent = 'Processing…';
    const preview = $('ic-preview');
    preview.innerHTML = '';
    const results = [];
    for (let i = 0; i < files.length; i++) {
      try {
        const r = await compressOne(files[i]);
        files[i] = r;
        results.push(r);
        const saved = Math.max(0, ((r.size - r.csize) / r.size) * 100).toFixed(0);
        const wrap = document.createElement('div');
        wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;';
        const img = document.createElement('img');
        img.src = r.compressedUrl;
        img.style.cssText = 'width:96px;height:96px;border-radius:10px;object-fit:cover;background:var(--border-outer);';
        const cap = document.createElement('div');
        cap.style.cssText = 'font-size:0.75rem;text-align:center;width:100px;';
        cap.textContent = `${r.name}\\n${humanSize(r.csize)} (−${saved}%)`;
        wrap.appendChild(img);
        wrap.appendChild(cap);
        preview.appendChild(wrap);
      } catch (err) {
        console.error('compress failed', err);
      }
    }
    activeIdx = results.length > 0 ? 0 : null;
    renderFileList();
    updateDownloadButtons();
    compressing = false;
    $('ic-compress').disabled = false;
    $('ic-compress').textContent = 'Compress';
    $('ic-note').textContent = `${results.length} images compressed.`;
    $('ic-note').style.color = 'var(--success)';
  });

  function downloadUrl(url, name) {
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch {} }, 1000);
  }

  $('ic-download-one').addEventListener('click', () => {
    const f = files[activeIdx];
    if (!f || !f.compressedUrl) return;
    const ext = f.cformat === 'image/png' ? 'png' : f.cformat === 'image/jpeg' ? 'jpg' : 'webp';
    downloadUrl(f.compressedUrl, f.name.replace(/\.[^/.]+$/, '') + `_compressed_${f.cw}x${f.ch}.${ext}`);
  });

  $('ic-download-all').addEventListener('click', () => {
    const ext = $('ic-format').value === 'image/png' ? 'png' : $('ic-format').value === 'image/jpeg' ? 'jpg' : 'webp';
    files.forEach((f) => {
      if (f.compressedUrl) downloadUrl(f.compressedUrl, f.name.replace(/\.[^/.]+$/, '') + `_compressed_${f.cw}x${f.ch}.${ext}`);
    });
  });

  $('ic-clear').addEventListener('click', () => {
    files = [];
    activeIdx = null;
    $('ic-files').value = '';
    renderFileList();
    $('ic-preview').innerHTML = '';
    updateDownloadButtons();
    $('ic-note').textContent = '';
  });

  $('ic-quality').addEventListener('input', () => {
    $('ic-quality').nextElementSibling.textContent = Math.round(parseFloat($('ic-quality').value) * 100) + '%';
  });

  renderFileList();
}
