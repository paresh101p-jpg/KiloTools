/**
 * Favicon Generator — 100% client-side.
 * Generate favicon.ico, Apple Touch Icon (180x180), Android Chrome icons (192x192, 512x512),
 * standard PNGs (16x16, 32x32, 48x48), site.webmanifest, and HTML <link> tags in your browser.
 */

const SIZES = [16, 32, 48, 180, 192, 512];

function createEl(tag, styles, text) {
  const el = document.createElement(tag);
  if (styles) el.style.cssText = styles;
  if (text !== undefined) el.textContent = text;
  return el;
}

function buildIcoFromPngBuffers(pngEntries) {
  // pngEntries: [{ size, buffer: Uint8Array }]
  const count = pngEntries.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  let offset = headerSize + count * dirEntrySize;
  let totalSize = offset;
  for (const e of pngEntries) totalSize += e.buffer.length;

  const out = new Uint8Array(totalSize);
  const view = new DataView(out.buffer);
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type: 1 = ICO
  view.setUint16(4, count, true);

  let dirPos = headerSize;
  for (const e of pngEntries) {
    const dim = e.size >= 256 ? 0 : e.size;
    out[dirPos] = dim;
    out[dirPos + 1] = dim;
    out[dirPos + 2] = 0;
    out[dirPos + 3] = 0;
    view.setUint16(dirPos + 4, 1, true); // color planes
    view.setUint16(dirPos + 6, 32, true); // bits per pixel
    view.setUint32(dirPos + 8, e.buffer.length, true);
    view.setUint32(dirPos + 12, offset, true);
    out.set(e.buffer, offset);
    offset += e.buffer.length;
    dirPos += dirEntrySize;
  }
  return new Blob([out], { type: 'image/x-icon' });
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function mount(root) {
  root.replaceChildren();

  const state = {
    mode: 'text', // 'text' | 'emoji' | 'image'
    text: 'KT',
    emoji: '🚀',
    bgColor: '#2563eb',
    textColor: '#ffffff',
    transparentBg: false,
    radiusPct: 22,
    paddingPct: 12,
    fontSizePct: 58,
    appName: 'My Website',
    uploadedImg: null
  };

  const wrap = createEl('div', 'display:flex;flex-direction:column;gap:16px;width:100%;box-sizing:border-box;');

  // Mode Tabs
  const tabRow = createEl('div', 'display:flex;flex-wrap:wrap;gap:8px;');
  const modes = [
    { id: 'text', label: 'Text / Initials' },
    { id: 'emoji', label: 'Emoji' },
    { id: 'image', label: 'Upload Image' }
  ];
  const tabBtns = {};
  modes.forEach(m => {
    const btn = createEl(
      'button',
      'padding:8px 14px;border-radius:8px;border:1px solid var(--border-outer);cursor:pointer;font-size:0.85rem;font-weight:600;',
      m.label
    );
    btn.type = 'button';
    btn.addEventListener('click', () => {
      state.mode = m.id;
      updateModeUI();
      renderAll();
    });
    tabBtns[m.id] = btn;
    tabRow.appendChild(btn);
  });
  wrap.appendChild(tabRow);

  // Main Grid
  const grid = createEl('div', 'display:flex;flex-wrap:wrap;gap:16px;width:100%;align-items:flex-start;');
  const controls = createEl('div', 'flex:1 1 280px;min-width:0;display:flex;flex-direction:column;gap:12px;padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--card-bg, var(--bg));box-sizing:border-box;');
  const previewCol = createEl('div', 'flex:1 1 280px;min-width:0;display:flex;flex-direction:column;gap:12px;');

  const inputStyle = 'width:100%;padding:9px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
  const labelStyle = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:4px;font-weight:600;';

  // Mode-specific input container
  const modeBox = createEl('div', 'display:flex;flex-direction:column;gap:10px;');

  // Text input
  const textGroup = createEl('div', '');
  textGroup.appendChild(createEl('label', labelStyle, 'Letters / Initials (1-3 chars)'));
  const textInput = createEl('input', inputStyle);
  textInput.type = 'text';
  textInput.maxLength = 4;
  textInput.value = state.text;
  textInput.addEventListener('input', () => {
    state.text = textInput.value || ' ';
    renderAll();
  });
  textGroup.appendChild(textInput);

  // Emoji input
  const emojiGroup = createEl('div', '');
  emojiGroup.appendChild(createEl('label', labelStyle, 'Emoji'));
  const emojiInput = createEl('input', inputStyle);
  emojiInput.type = 'text';
  emojiInput.value = state.emoji;
  emojiInput.addEventListener('input', () => {
    state.emoji = emojiInput.value || '⭐';
    renderAll();
  });
  emojiGroup.appendChild(emojiInput);
  const quickEmojis = ['🚀', '⚡', '🔥', '💎', '🛡️', '🎯', '🌿', '🤖'];
  const emojiBar = createEl('div', 'display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;');
  quickEmojis.forEach(em => {
    const b = createEl('button', 'padding:4px 8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);cursor:pointer;font-size:1rem;', em);
    b.type = 'button';
    b.addEventListener('click', () => {
      state.emoji = em;
      emojiInput.value = em;
      renderAll();
    });
    emojiBar.appendChild(b);
  });
  emojiGroup.appendChild(emojiBar);

  // Image input
  const imageGroup = createEl('div', '');
  imageGroup.appendChild(createEl('label', labelStyle, 'Upload PNG, JPG, SVG, or WebP'));
  const fileInput = createEl('input', inputStyle);
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.addEventListener('change', () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        state.uploadedImg = img;
        renderAll();
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
  imageGroup.appendChild(fileInput);

  modeBox.appendChild(textGroup);
  modeBox.appendChild(emojiGroup);
  modeBox.appendChild(imageGroup);
  controls.appendChild(modeBox);

  // Colors row
  const colorRow = createEl('div', 'display:flex;flex-wrap:wrap;gap:10px;');
  const bgWrap = createEl('div', 'flex:1 1 110px;min-width:0;');
  bgWrap.appendChild(createEl('label', labelStyle, 'Background'));
  const bgInput = createEl('input', 'width:100%;height:38px;border:1px solid var(--border-outer);border-radius:8px;cursor:pointer;padding:2px;background:var(--bg);box-sizing:border-box;');
  bgInput.type = 'color';
  bgInput.value = state.bgColor;
  bgInput.addEventListener('input', () => {
    state.bgColor = bgInput.value;
    renderAll();
  });
  bgWrap.appendChild(bgInput);

  const fgWrap = createEl('div', 'flex:1 1 110px;min-width:0;');
  fgWrap.appendChild(createEl('label', labelStyle, 'Text Color'));
  const fgInput = createEl('input', 'width:100%;height:38px;border:1px solid var(--border-outer);border-radius:8px;cursor:pointer;padding:2px;background:var(--bg);box-sizing:border-box;');
  fgInput.type = 'color';
  fgInput.value = state.textColor;
  fgInput.addEventListener('input', () => {
    state.textColor = fgInput.value;
    renderAll();
  });
  fgWrap.appendChild(fgInput);
  colorRow.appendChild(bgWrap);
  colorRow.appendChild(fgWrap);
  controls.appendChild(colorRow);

  // Transparent BG toggle
  const transLabel = createEl('label', 'display:flex;align-items:center;gap:8px;font-size:0.84rem;cursor:pointer;');
  const transChk = document.createElement('input');
  transChk.type = 'checkbox';
  transChk.checked = state.transparentBg;
  transChk.addEventListener('change', () => {
    state.transparentBg = transChk.checked;
    renderAll();
  });
  transLabel.appendChild(transChk);
  transLabel.appendChild(document.createTextNode('Transparent background'));
  controls.appendChild(transLabel);

  // Sliders
  function addSlider(label, min, max, val, onChange) {
    const box = createEl('div', '');
    const lbl = createEl('label', labelStyle, label + ': ' + val + '%');
    const rng = createEl('input', 'width:100%;cursor:pointer;');
    rng.type = 'range';
    rng.min = String(min);
    rng.max = String(max);
    rng.value = String(val);
    rng.addEventListener('input', () => {
      lbl.textContent = label + ': ' + rng.value + '%';
      onChange(Number(rng.value));
      renderAll();
    });
    box.appendChild(lbl);
    box.appendChild(rng);
    controls.appendChild(box);
  }
  addSlider('Corner Radius', 0, 50, state.radiusPct, v => { state.radiusPct = v; });
  addSlider('Padding', 0, 35, state.paddingPct, v => { state.paddingPct = v; });

  // App name for manifest
  const nameWrap = createEl('div', '');
  nameWrap.appendChild(createEl('label', labelStyle, 'Site / App Name (for manifest)'));
  const nameInput = createEl('input', inputStyle);
  nameInput.type = 'text';
  nameInput.value = state.appName;
  nameInput.addEventListener('input', () => {
    state.appName = nameInput.value || 'My Website';
    updateHtmlSnippet();
  });
  nameWrap.appendChild(nameInput);
  controls.appendChild(nameWrap);

  // Preview Column
  const tabPreviewCard = createEl('div', 'padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--card-bg, var(--bg));display:flex;flex-direction:column;gap:10px;');
  tabPreviewCard.appendChild(createEl('div', 'font-size:0.82rem;font-weight:700;color:var(--muted);', 'Browser Tab & Size Previews'));

  const browserTab = createEl('div', 'display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);max-width:260px;');
  const tabCanvas = document.createElement('canvas');
  tabCanvas.width = 32;
  tabCanvas.height = 32;
  tabCanvas.style.cssText = 'width:18px;height:18px;flex-shrink:0;';
  const tabTitle = createEl('span', 'font-size:0.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;', state.appName);
  browserTab.appendChild(tabCanvas);
  browserTab.appendChild(tabTitle);
  tabPreviewCard.appendChild(browserTab);

  const sizesGrid = createEl('div', 'display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;');
  const sizeCanvases = {};
  SIZES.forEach(sz => {
    const item = createEl('div', 'display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);');
    const c = document.createElement('canvas');
    c.width = sz;
    c.height = sz;
    const disp = Math.min(sz, 64);
    c.style.cssText = 'width:' + disp + 'px;height:' + disp + 'px;image-rendering:auto;';
    const dl = createEl('button', 'font-size:0.72rem;padding:3px 7px;border-radius:5px;border:1px solid var(--border-outer);background:transparent;color:var(--text);cursor:pointer;', sz + '×' + sz);
    dl.type = 'button';
    dl.addEventListener('click', () => {
      c.toBlob(blob => {
        if (blob) downloadBlob(blob, 'favicon-' + sz + 'x' + sz + '.png');
      }, 'image/png');
    });
    item.appendChild(c);
    item.appendChild(dl);
    sizesGrid.appendChild(item);
    sizeCanvases[sz] = c;
  });
  tabPreviewCard.appendChild(sizesGrid);

  // Primary Download Buttons
  const dlRow = createEl('div', 'display:flex;flex-wrap:wrap;gap:8px;');
  const icoBtn = createEl('button', 'flex:1 1 140px;padding:10px 14px;border-radius:8px;border:none;background:var(--accent, #2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.86rem;', 'Download favicon.ico');
  icoBtn.type = 'button';
  icoBtn.addEventListener('click', async () => {
    const entries = [];
    for (const sz of [16, 32]) {
      const c = sizeCanvases[sz];
      const blob = await new Promise(res => c.toBlob(res, 'image/png'));
      if (blob) {
        const buf = new Uint8Array(await blob.arrayBuffer());
        entries.push({ size: sz, buffer: buf });
      }
    }
    if (entries.length) downloadBlob(buildIcoFromPngBuffers(entries), 'favicon.ico');
  });

  const manifestBtn = createEl('button', 'flex:1 1 140px;padding:10px 14px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.86rem;', 'Download site.webmanifest');
  manifestBtn.type = 'button';
  manifestBtn.addEventListener('click', () => {
    const manifest = {
      name: state.appName,
      short_name: state.appName,
      icons: [
        { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' }
      ],
      theme_color: state.bgColor,
      background_color: state.bgColor,
      display: 'standalone'
    };
    downloadBlob(new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/manifest+json' }), 'site.webmanifest');
  });

  dlRow.appendChild(icoBtn);
  dlRow.appendChild(manifestBtn);
  tabPreviewCard.appendChild(dlRow);
  previewCol.appendChild(tabPreviewCard);

  // HTML Snippet Card
  const codeCard = createEl('div', 'padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--card-bg, var(--bg));display:flex;flex-direction:column;gap:8px;');
  const codeHeader = createEl('div', 'display:flex;justify-content:space-between;align-items:center;gap:8px;');
  codeHeader.appendChild(createEl('span', 'font-size:0.82rem;font-weight:700;color:var(--muted);', 'HTML <head> Tags'));
  const copyBtn = createEl('button', 'padding:5px 10px;border-radius:6px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.78rem;cursor:pointer;', 'Copy HTML');
  copyBtn.type = 'button';
  const codePre = createEl('pre', 'margin:0;padding:10px;border-radius:8px;background:var(--bg);border:1px solid var(--border-outer);font-size:0.75rem;overflow-x:auto;white-space:pre-wrap;word-break:break-all;');
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(codePre.textContent).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy HTML'; }, 1500);
    });
  });
  codeHeader.appendChild(copyBtn);
  codeCard.appendChild(codeHeader);
  codeCard.appendChild(codePre);
  previewCol.appendChild(codeCard);

  grid.appendChild(controls);
  grid.appendChild(previewCol);
  wrap.appendChild(grid);
  root.appendChild(wrap);

  function updateModeUI() {
    modes.forEach(m => {
      const active = m.id === state.mode;
      tabBtns[m.id].style.background = active ? 'var(--accent, #2563eb)' : 'var(--bg)';
      tabBtns[m.id].style.color = active ? '#fff' : 'var(--text)';
    });
    textGroup.style.display = state.mode === 'text' ? 'block' : 'none';
    emojiGroup.style.display = state.mode === 'emoji' ? 'block' : 'none';
    imageGroup.style.display = state.mode === 'image' ? 'block' : 'none';
    fgWrap.style.display = state.mode === 'text' ? 'block' : 'none';
  }

  function drawToCanvas(canvas) {
    const sz = canvas.width;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, sz, sz);

    const r = (state.radiusPct / 100) * sz;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(sz - r, 0);
    ctx.quadraticCurveTo(sz, 0, sz, r);
    ctx.lineTo(sz, sz - r);
    ctx.quadraticCurveTo(sz, sz, sz - r, sz);
    ctx.lineTo(r, sz);
    ctx.quadraticCurveTo(0, sz, 0, sz - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.clip();

    if (!state.transparentBg) {
      ctx.fillStyle = state.bgColor;
      ctx.fillRect(0, 0, sz, sz);
    }

    const pad = (state.paddingPct / 100) * sz;
    const inner = sz - pad * 2;

    if (state.mode === 'image' && state.uploadedImg) {
      const img = state.uploadedImg;
      const scale = Math.min(inner / img.width, inner / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, (sz - w) / 2, (sz - h) / 2, w, h);
    } else if (state.mode === 'emoji') {
      ctx.font = Math.round(inner * 0.82) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.emoji, sz / 2, sz / 2 + sz * 0.04);
    } else {
      const txt = state.text.trim() || 'KT';
      const factor = txt.length >= 3 ? 0.45 : txt.length === 2 ? 0.56 : 0.7;
      ctx.fillStyle = state.textColor;
      ctx.font = '800 ' + Math.round(inner * factor) + 'px system-ui,-apple-system,sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, sz / 2, sz / 2 + sz * 0.03);
    }
    ctx.restore();
  }

  function updateHtmlSnippet() {
    tabTitle.textContent = state.appName;
    codePre.textContent = [
      '<link rel="icon" type="image/x-icon" href="/favicon.ico">',
      '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
      '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">',
      '<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">',
      '<link rel="manifest" href="/site.webmanifest">'
    ].join('\n');
  }

  function renderAll() {
    drawToCanvas(tabCanvas);
    SIZES.forEach(sz => drawToCanvas(sizeCanvases[sz]));
    updateHtmlSnippet();
  }

  updateModeUI();
  renderAll();
}
