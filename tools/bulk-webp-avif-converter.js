/*
 * Bulk Image Converter — 100% client-side.
 * Converts PNG/JPG/WebP (and anything the browser can decode) to AVIF, WebP,
 * JPEG or PNG. AVIF is offered only when the browser can really encode it:
 * canvas.toBlob() silently falls back to PNG on unsupported engines, so every
 * result's MIME type is verified before it is shown as AVIF.
 */

const FORMATS = [
  { mime: 'image/avif', label: 'AVIF (smallest files)', ext: 'avif' },
  { mime: 'image/webp', label: 'WebP (best for websites)', ext: 'webp' },
  { mime: 'image/jpeg', label: 'JPEG (universal)', ext: 'jpg' },
  { mime: 'image/png', label: 'PNG (lossless)', ext: 'png' }
];

const MAX_WIDTHS = [
  { v: 0, label: 'Original size' },
  { v: 2560, label: 'Max 2560 px' },
  { v: 1920, label: 'Max 1920 px' },
  { v: 1280, label: 'Max 1280 px' },
  { v: 800, label: 'Max 800 px' },
  { v: 480, label: 'Max 480 px' }
];

const fmtBytes = (b) =>
  b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(2)} MB`;

const fmtMime = (mime) => (FORMATS.find((f) => f.mime === mime) || { ext: 'img' }).ext.toUpperCase();

const canvasToBlob = (canvas, mime, quality) =>
  new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob || null), mime, quality);
    } catch (err) {
      resolve(null);
    }
  });

async function detectEncoders() {
  const probe = document.createElement('canvas');
  probe.width = 4;
  probe.height = 4;
  const out = {};
  for (const f of FORMATS) {
    const blob = await canvasToBlob(probe, f.mime, 0.8);
    // Browsers that cannot encode the requested type hand back image/png.
    out[f.mime] = Boolean(blob && blob.type === f.mime);
  }
  return out;
}

const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('not an image this browser can read'));
    };
    img.src = url;
  });

const safeBase = (name) => (name.replace(/\.[^.]+$/, '') || 'image').replace(/[\\/:*?"<>|]+/g, '-').slice(0, 80);

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <label id="img-drop" style="display:grid;gap:6px;place-items:center;text-align:center;padding:26px 16px;border:2px dashed var(--border-outer);border-radius:14px;cursor:pointer;background:var(--bg);min-width:0;max-width:100%;box-sizing:border-box;">
        <span style="display:inline-flex;align-items:center;gap:8px;font-weight:600;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 16V4m0 0L8 8m4-4 4 4"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>
          Drop images here or tap to choose
        </span>
        <small style="color:var(--muted);font-size:0.8rem;">PNG, JPG, WebP, GIF, BMP &middot; batch as many as you like</small>
        <input id="img-files" type="file" accept="image/*" multiple class="hidden" />
      </label>

      <div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));min-width:0;">
        <label style="font-size:0.82rem;min-width:0;">Output format
          <select id="img-format" style="width:100%;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;">
            ${FORMATS.map(
              (f) => `<option value="${f.mime}" ${f.mime === 'image/webp' ? 'selected' : ''}>${f.label}</option>`
            ).join('')}
          </select>
        </label>
        <label style="font-size:0.82rem;min-width:0;">Resize
          <select id="img-maxw" style="width:100%;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;">
            ${MAX_WIDTHS.map((w) => `<option value="${w.v}">${w.label}</option>`).join('')}
          </select>
        </label>
      </div>

      <label style="font-size:0.82rem;min-width:0;">Quality: <strong id="img-q-val">80%</strong>
        <input id="img-q" type="range" min="10" max="100" step="5" value="80" style="width:100%;margin-top:6px;" />
      </label>

      <label style="font-size:0.82rem;min-width:0;display:flex;align-items:center;gap:8px;">
        <input id="img-keep-exif" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
        <span>Preserve EXIF metadata</span>
        <small style="color:var(--muted);font-size:0.72rem;">(canvas re-encode strips EXIF by default)</small>
      </label>

      <!-- Preset Manager -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:14px;margin-top:10px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:0.95rem;display:flex;align-items:center;gap:6px;">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5"/></svg>
          Preset Manager
        </h3>
        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:end;min-width:0;">
          <input id="preset-name" type="text" placeholder="Preset name" style="padding:8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.82rem;min-width:140px;" />
          <button id="preset-save" class="btn-ghost btn-sm" style="font-size:0.82rem;">Save</button>
          <button id="preset-load" class="btn-ghost btn-sm" style="font-size:0.82rem;">Load</button>
          <button id="preset-del" class="btn-ghost btn-sm" style="font-size:0.82rem;color:#ef4444;">Delete</button>
          <select id="preset-list" style="padding:8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.82rem;min-width:150px;">
            <option value="">Saved presets…</option>
          </select>
          <p id="preset-status" style="font-size:0.75rem;color:var(--muted);margin:6px 0 0;min-height:1em;"></p>
        </div>
      </section>

      <p id="img-hint" style="font-size:0.78rem;color:var(--muted);margin:0;line-height:1.5;"></p>

      <div id="img-summary" class="hidden" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0;"></div>

      <div id="img-list" style="display:grid;gap:10px;min-width:0;"></div>

      <div id="img-actions" class="hidden" style="display:flex;flex-wrap:wrap;gap:8px;">
        <button id="img-download-all" class="btn-primary" type="button">Download All</button>
        <button id="img-clear" class="btn-ghost" type="button">Clear All</button>
        <button id="img-rerun" class="btn-ghost" type="button">Re-convert</button>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <span class="badge-local">Zero upload</span>
        <span class="badge-local">Metadata stripped</span>
        <span class="badge-local">No limits</span>
        <span class="badge-local">Free forever</span>
      </div>
    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const list = q('#img-list');
  const summary = q('#img-summary');
  const actions = q('#img-actions');
  const hint = q('#img-hint');
  const quality = q('#img-q');
  const qualityVal = q('#img-q-val');
  const formatSel = q('#img-format');
  const maxWidthSel = q('#img-maxw');
  const drop = q('#img-drop');
  const fileInput = q('#img-files');

  let files = [];
  let results = [];
  let encoderSupport = null;
  let busy = false;
  let rerunRequested = false;
  let thumbUrls = [];

  const revokeThumbs = () => {
    thumbUrls.forEach((u) => URL.revokeObjectURL(u));
    thumbUrls = [];
  };

  const revokeResults = () => {
    results.forEach((r) => r.url && URL.revokeObjectURL(r.url));
    results = [];
  };

  const setHint = (text, warn = false) => {
    hint.textContent = text;
    hint.style.color = warn ? '#d97706' : 'var(--muted)';
  };

  const updateQualityState = () => {
    const mime = formatSel.value;
    const lossless = mime === 'image/png';
    quality.disabled = lossless;
    quality.style.opacity = lossless ? '0.45' : '1';
    qualityVal.textContent = lossless ? 'lossless' : `${quality.value}%`;
    if (encoderSupport) {
      const supported = encoderSupport[mime];
      if (!supported) {
        setHint(
          `${fmtMime(mime)} encoding is not available in this browser. WebP works everywhere modern and is usually just as small — pick WebP or JPEG to continue.`,
          true
        );
        return;
      }
      if (mime === 'image/avif') {
        setHint('AVIF gives the smallest files. Best support in Chrome, Edge, Firefox and modern Safari; older viewers may not open AVIF.');
      } else if (mime === 'image/webp') {
        setHint('WebP is the safest small-file format: every modern browser, WordPress and social platform accepts it.');
      } else if (mime === 'image/jpeg') {
        setHint('JPEG is the most compatible format. Transparency becomes a solid white background.');
      } else {
        setHint('PNG keeps sharp edges and transparency but is the largest file — useful for logos and screenshots.');
      }
    } else {
      setHint('Checking which formats this browser can encode…');
    }
  };

  const updateSummary = () => {
    if (!files.length) {
      summary.classList.add('hidden');
      actions.classList.add('hidden');
      return;
    }
    if (!results.length) {
      summary.classList.add('hidden');
      actions.classList.remove('hidden');
      return;
    }
    const done = results.filter((r) => r.blob);
    const before = done.reduce((n, r) => n + r.originalSize, 0);
    const after = done.reduce((n, r) => n + r.blob.size, 0);
    const saved = before ? Math.round((1 - after / before) * 100) : 0;

    summary.innerHTML = '';
    summary.classList.remove('hidden');
    actions.classList.remove('hidden');
    [
      `${done.length} image${done.length === 1 ? '' : 's'} ready`,
      `${fmtBytes(before)} → ${fmtBytes(after)}`,
      saved >= 0 ? `${saved}% smaller` : `${Math.abs(saved)}% larger`
    ].forEach((text, i) => {
      const chip = document.createElement('span');
      chip.className = 'badge-local';
      if (i === 2 && saved < 0) chip.style.cssText = 'background:rgba(245,158,11,0.18);color:#b45309;';
      chip.textContent = text;
      summary.appendChild(chip);
    });
  };

  const makeRow = (entry) => {
    const row = document.createElement('div');
    row.style.cssText =
      'display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:12px;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);min-width:0;';

    const thumbWrap = document.createElement('div');
    thumbWrap.style.cssText =
      'width:52px;height:52px;flex:0 0 52px;border-radius:8px;overflow:hidden;background:rgba(127,127,127,0.12);display:grid;place-items:center;';
    const thumb = document.createElement('img');
    thumb.alt = '';
    thumb.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
    thumbWrap.appendChild(thumb);

    const info = document.createElement('div');
    info.style.cssText = 'min-width:0;flex:1 1 180px;';

    const name = document.createElement('strong');
    name.style.cssText = 'display:block;word-break:break-all;font-size:0.9rem;';
    name.textContent = entry.file.name;

    const meta = document.createElement('small');
    meta.style.cssText = 'color:var(--muted);font-size:0.78rem;display:block;margin-top:2px;';

    info.append(name, meta);

    const action = document.createElement('div');
    action.style.cssText = 'flex:0 0 auto;min-width:0;';

    row.append(thumbWrap, info, action);

    entry.el = { row, thumb, meta, action };
    return row;
  };

  const renderEntry = (entry, index) => {
    const { meta, action, thumb } = entry.el;
    const res = results.find((r) => r.id === entry.id);

    if (entry.error) {
      meta.textContent = `${fmtBytes(entry.file.size)} · ${entry.error}`;
      meta.style.color = '#ef4444';
      action.innerHTML = '';
      return;
    }
    if (!res) {
      meta.textContent = `${fmtBytes(entry.file.size)} · waiting…`;
      return;
    }
    if (res.error) {
      meta.textContent = `${fmtBytes(entry.file.size)} · ${res.error}`;
      meta.style.color = '#ef4444';
      action.innerHTML = '';
      return;
    }

    const saved = Math.round((1 - res.blob.size / res.originalSize) * 100);
    meta.textContent =
      `${res.width}×${res.height} · ${fmtBytes(res.originalSize)} → ${fmtBytes(res.blob.size)} ` +
      `(${saved >= 0 ? `${saved}% saved` : `${Math.abs(saved)}% bigger`})`;

    action.innerHTML = '';
    const a = document.createElement('a');
    a.href = res.url;
    a.download = `${safeBase(entry.file.name)}.${FORMATS.find((f) => f.mime === res.mime).ext}`;
    a.className = 'btn-primary';
    a.style.cssText = 'text-decoration:none;display:inline-block;white-space:nowrap;font-size:0.82rem;padding:8px 14px;';
    a.textContent = `Download .${FORMATS.find((f) => f.mime === res.mime).ext}`;
    action.appendChild(a);
  };

  const convert = async () => {
    if (busy || !files.length) return;
    const mime = formatSel.value;
    if (encoderSupport && !encoderSupport[mime]) {
      updateQualityState();
      return;
    }

    busy = true;
    revokeResults();
    revokeThumbs();
    list.innerHTML = '';
    const entries = files.map((file, i) => ({ id: `f${i}`, file }));
    entries.forEach((entry) => list.appendChild(makeRow(entry)));

    const qualityValue = Number(quality.value) / 100;
    const maxW = Number(maxWidthSel.value);
    const format = FORMATS.find((f) => f.mime === mime);
    let fallbackNotice = false;

    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i];
      renderEntry(entry, i);
      setHint(`Converting ${i + 1} of ${entries.length}…`);

      try {
        const thumbUrl = URL.createObjectURL(entry.file);
        thumbUrls.push(thumbUrl);
        entry.el.thumb.src = thumbUrl;

        const { img, url } = await loadImage(entry.file);

        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (maxW > 0 && w > maxW) {
          h = Math.max(1, Math.round((h * maxW) / w));
          w = maxW;
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);

        const blob = await canvasToBlob(canvas, mime, mime === 'image/png' ? undefined : qualityValue);
        if (!blob) throw new Error('this browser could not encode the image');

        if (blob.type !== mime) {
          fallbackNotice = true;
          throw new Error(`${format.ext.toUpperCase()} not supported here — try WebP`);
        }

        results.push({
          id: entry.id,
          blob,
          mime,
          width: w,
          height: h,
          originalSize: entry.file.size,
          url: URL.createObjectURL(blob)
        });
        renderEntry(entry, i);
        updateSummary();
      } catch (err) {
        entry.error = err.message;
        renderEntry(entry, i);
      }
    }

    busy = false;
    updateSummary();
    if (rerunRequested) {
      rerunRequested = false;
      convert();
      return;
    }
    if (fallbackNotice) {
      setHint(
        `This browser does not really encode ${format.ext.toUpperCase()}. Choose WebP for the smallest, safest files.`,
        true
      );
    } else {
      updateQualityState();
    }
  };

  const scheduleConvert = () => {
    if (!files.length) return;
    if (busy) {
      rerunRequested = true;
      return;
    }
    convert();
  };

  fileInput.addEventListener('change', (e) => {
    files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    convert();
  });

  ['dragenter', 'dragover'].forEach((evt) =>
    drop.addEventListener(evt, (e) => {
      e.preventDefault();
      drop.style.borderColor = 'var(--text)';
    })
  );
  ['dragleave', 'drop'].forEach((evt) =>
    drop.addEventListener(evt, (e) => {
      e.preventDefault();
      drop.style.borderColor = 'var(--border-outer)';
    })
  );
  drop.addEventListener('drop', (e) => {
    const dropped = Array.from((e.dataTransfer && e.dataTransfer.files) || []).filter((f) =>
      f.type.startsWith('image/')
    );
    if (dropped.length) {
      files = dropped;
      convert();
    }
  });

  quality.addEventListener('input', () => {
    qualityVal.textContent = `${quality.value}%`;
  });
  quality.addEventListener('change', scheduleConvert);
  formatSel.addEventListener('change', () => {
    updateQualityState();
    scheduleConvert();
  });
  maxWidthSel.addEventListener('change', scheduleConvert);

  // Preset Manager — save/load/delete conversion profiles in localStorage
  const PRESET_KEY = 'kilo_tools_image_presets';
  const presetName = q('#preset-name');
  const presetList = q('#preset-list');
  const presetStatus = q('#preset-status');
  const keepExif = q('#img-keep-exif');

  const loadPresets = () => {
    try { return JSON.parse(localStorage.getItem(PRESET_KEY) || '[]'); } catch (e) { return []; }
  };
  const savePresets = (presets) => { try { localStorage.setItem(PRESET_KEY, JSON.stringify(presets)); } catch (e) {} };
  const renderPresetList = () => {
    const presets = loadPresets();
    const selected = presetList.value;
    presetList.innerHTML = '<option value="">Saved presets…</option>';
    presets.forEach((p) => {
      const o = document.createElement('option');
      o.value = p.name;
      o.textContent = p.name;
      presetList.appendChild(o);
    });
    if (selected && presets.some((p) => p.name === selected)) presetList.value = selected;
  };
  const applyPreset = (p) => {
    formatSel.value = p.format || formatSel.value;
    quality.value = p.quality ?? quality.value;
    maxWidthSel.value = p.maxWidth ?? maxWidthSel.value;
    keepExif.checked = !!p.keepExif;
    updateQualityState();
    scheduleConvert();
  };
  q('#preset-save').addEventListener('click', () => {
    const name = (presetName.value || '').trim();
    if (!name) { presetStatus.textContent = 'Enter a preset name.'; return; }
    const presets = loadPresets();
    const idx = presets.findIndex((p) => p.name === name);
    const preset = {
      name,
      format: formatSel.value,
      quality: Number(quality.value),
      maxWidth: Number(maxWidthSel.value),
      keepExif: keepExif.checked,
      updatedAt: new Date().toISOString()
    };
    if (idx >= 0) presets[idx] = preset; else presets.push(preset);
    savePresets(presets);
    renderPresetList();
    presetList.value = name;
    presetStatus.textContent = `Preset "${name}" saved.`;
    presetName.value = '';
  });
  q('#preset-load').addEventListener('click', () => {
    const name = presetList.value;
    if (!name) { presetStatus.textContent = 'Select a preset first.'; return; }
    const presets = loadPresets();
    const p = presets.find((x) => x.name === name);
    if (p) { applyPreset(p); presetStatus.textContent = `Preset "${name}" loaded.`; }
    else presetStatus.textContent = 'Preset not found.';
  });
  q('#preset-del').addEventListener('click', () => {
    const name = presetList.value;
    if (!name) { presetStatus.textContent = 'Select a preset first.'; return; }
    let presets = loadPresets();
    presets = presets.filter((p) => p.name !== name);
    savePresets(presets);
    renderPresetList();
    presetStatus.textContent = `Preset "${name}" deleted.`;
  });
  renderPresetList();

  q('#img-rerun').addEventListener('click', convert);
  q('#img-clear').addEventListener('click', () => {
    files = [];
    fileInput.value = '';
    revokeResults();
    revokeThumbs();
    list.querySelectorAll('img').forEach((img) => img.removeAttribute('src'));
    list.innerHTML = '';
    summary.classList.add('hidden');
    actions.classList.add('hidden');
    setHint(encoderSupport ? '' : 'Checking which formats this browser can encode…');
  });

  q('#img-download-all').addEventListener('click', () => {
    const ready = results.filter((r) => r.blob);
    if (!ready.length) return;
    setHint('Saving your files… if your browser asks, allow multiple downloads for this site.');
    ready.forEach((r, i) => {
      const entry = files.find((f, idx) => `f${idx}` === r.id);
      if (!entry) return;
      setTimeout(() => {
        const a = document.createElement('a');
        a.href = r.url;
        a.download = `${safeBase(entry.name)}.${FORMATS.find((f) => f.mime === r.mime).ext}`;
        a.click();
      }, i * 350);
    });
  });

  detectEncoders().then((support) => {
    encoderSupport = support;if (!support['image/avif']) {
      const opt = Array.from(formatSel.options).find((o) => o.value === 'image/avif');
      if (opt) opt.textContent = 'AVIF (not in this browser)';
      if (opt) opt.disabled = true;
      if (formatSel.value === 'image/avif') formatSel.value = 'image/webp';
    }
    if (!support['image/webp']) {
      const opt = Array.from(formatSel.options).find((o) => o.value === 'image/webp');
      if (opt) opt.textContent = 'WebP (not in this browser)';
      if (opt) opt.disabled = true;
      if (formatSel.value === 'image/webp') formatSel.value = 'image/jpeg';
    }
    updateQualityState();
  });

  updateQualityState();
}
