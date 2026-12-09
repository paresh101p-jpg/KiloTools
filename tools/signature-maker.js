/**
 * Signature Maker — 100% client-side.
 * Draw, type or upload a signature and export a transparent PNG or SVG.
 * No uploads, no account, no watermark.
 */

const SIZES = [
  { id: 'small', label: 'Small (600 × 240)', w: 600, h: 240 },
  { id: 'medium', label: 'Medium (1200 × 480)', w: 1200, h: 480 },
  { id: 'large', label: 'Large (2400 × 960)', w: 2400, h: 960 }
];

const CURSIVE_FONTS = [
  { label: 'Brush Script', stack: '"Brush Script MT","Segoe Script","Bradley Hand",cursive' },
  { label: 'Segoe Script', stack: '"Segoe Script","Brush Script MT",cursive' },
  { label: 'Bradley Hand', stack: '"Bradley Hand","Segoe Script",cursive' },
  { label: 'Snell Roundhand', stack: '"Snell Roundhand","Segoe Script",cursive' },
  { label: 'Italic Serif', stack: 'Georgia,"Times New Roman",serif' }
];

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

function safeBlob(canvas, type) {
  return new Promise((resolve) => {
    try {
      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob((blob) => resolve(blob || null), type || 'image/png');
        return;
      }
    } catch (_) { /* fall through */ }
    resolve(null);
  });
}

function download(url, filename) {
  if (!url) return;
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function mount(container) {
  container.replaceChildren();

  const state = {
    mode: 'draw',
    color: '#111827',
    width: 4,
    size: 'medium',
    typeText: 'Your Name',
    fontIndex: 0,
    fontScale: 1,
    slant: 8,
    letterSpacing: 0,
    strokes: [],
    drawing: false,
    current: null,
    uploaded: null,
    removeBg: true
  };
  try {
    const saved = JSON.parse(localStorage.getItem('kt-sig-settings') || '{}');
    Object.assign(state, saved, { strokes: [], drawing: false, current: null, uploaded: null });
  } catch (_) { /* ignore bad storage */ }

  const wrap = el('div', 'display:flex;flex-direction:column;gap:16px;width:100%;min-width:0;box-sizing:border-box;');

  const head = el('div', 'display:flex;flex-direction:column;gap:6px;');
  head.appendChild(el('h3', 'margin:0;font-size:1.1rem;', 'Create your signature'));
  head.appendChild(el('p', 'margin:0;font-size:0.86rem;color:var(--muted);', 'Draw with a mouse or finger, type in a script font, or clean up an uploaded photo. Everything stays in this browser tab — nothing is uploaded.'));

  // Mode tabs
  const tabs = el('div', 'display:flex;flex-wrap:wrap;gap:8px;');
  const tabBtns = {};
  [['draw', 'Draw'], ['type', 'Type'], ['upload', 'Upload']].forEach(([id, label]) => {
    const b = el('button', 'padding:8px 14px;border-radius:8px;border:1px solid var(--border-outer);cursor:pointer;font-size:0.86rem;font-weight:600;background:var(--bg);color:var(--text);', label);
    b.type = 'button';
    b.addEventListener('click', () => { state.mode = id; syncTabs(); render(); });
    tabBtns[id] = b;
    tabs.appendChild(b);
  });

  // Canvas stage
  const stage = el('div', 'position:relative;width:100%;border:1px dashed var(--border-outer);border-radius:12px;background:repeating-conic-gradient(#f8fafc 0% 25%, #e2e8f0 0% 50%) 50% / 18px 18px;overflow:hidden;box-sizing:border-box;');
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;width:100%;height:auto;touch-action:none;cursor:crosshair;';
  stage.appendChild(canvas);
  const hint = el('div', 'position:absolute;left:10px;bottom:8px;font-size:0.72rem;color:#475569;background:rgba(255,255,255,0.85);padding:2px 8px;border-radius:6px;pointer-events:none;', 'Sign inside the box');
  stage.appendChild(hint);

  // Controls
  const controls = el('div', 'display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;');
  const labelStyle = 'display:block;font-size:0.76rem;font-weight:600;color:var(--muted);margin-bottom:4px;';
  const inputStyle = 'padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.86rem;box-sizing:border-box;width:100%;';

  const colorGroup = el('div', 'flex:0 1 120px;min-width:0;');
  colorGroup.appendChild(el('label', labelStyle, 'Ink colour'));
  const colorInput = el('input', inputStyle + 'height:36px;padding:2px;cursor:pointer;');
  colorInput.type = 'color';
  colorInput.value = state.color;
  colorInput.addEventListener('input', () => { state.color = colorInput.value; render(); save(); });
  colorGroup.appendChild(colorInput);

  const widthGroup = el('div', 'flex:1 1 160px;min-width:0;');
  widthGroup.appendChild(el('label', labelStyle, 'Pen width: ' + state.width + 'px'));
  const widthInput = el('input', 'width:100%;');
  widthInput.type = 'range';
  widthInput.min = '1';
  widthInput.max = '14';
  widthInput.value = String(state.width);
  widthInput.addEventListener('input', () => {
    state.width = Number(widthInput.value) || 4;
    widthGroup.firstChild.textContent = 'Pen width: ' + state.width + 'px';
    save();
  });
  widthGroup.appendChild(widthInput);

  const sizeGroup = el('div', 'flex:1 1 180px;min-width:0;');
  sizeGroup.appendChild(el('label', labelStyle, 'Export size'));
  const sizeSelect = el('select', inputStyle);
  SIZES.forEach((s) => {
    const o = document.createElement('option');
    o.value = s.id;
    o.textContent = s.label;
    sizeSelect.appendChild(o);
  });
  sizeSelect.value = state.size;
  sizeSelect.addEventListener('change', () => { state.size = sizeSelect.value; save(); });
  sizeGroup.appendChild(sizeSelect);

  controls.appendChild(colorGroup);
  controls.appendChild(widthGroup);
  controls.appendChild(sizeGroup);

  // Type controls
  const typeBox = el('div', 'display:flex;flex-direction:column;gap:10px;padding:12px;border:1px solid var(--border);border-radius:12px;background:var(--surface);box-sizing:border-box;width:100%;');
  const typeRow = el('div', 'display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;width:100%;');
  const textGroup = el('div', 'flex:2 1 220px;min-width:0;');
  textGroup.appendChild(el('label', labelStyle, 'Signature text'));
  const textInput = el('input', inputStyle);
  textInput.type = 'text';
  textInput.value = state.typeText;
  textInput.maxLength = 40;
  textInput.addEventListener('input', () => { state.typeText = textInput.value; render(); save(); });
  textGroup.appendChild(textInput);

  const fontGroup = el('div', 'flex:1 1 160px;min-width:0;');
  fontGroup.appendChild(el('label', labelStyle, 'Script font'));
  const fontSelect = el('select', inputStyle);
  CURSIVE_FONTS.forEach((f, i) => {
    const o = document.createElement('option');
    o.value = String(i);
    o.textContent = f.label;
    o.style.fontFamily = f.stack;
    fontSelect.appendChild(o);
  });
  fontSelect.value = String(state.fontIndex);
  fontSelect.addEventListener('change', () => { state.fontIndex = Number(fontSelect.value) || 0; render(); save(); });
  fontGroup.appendChild(fontSelect);

  const slantGroup = el('div', 'flex:0 1 130px;min-width:0;');
  slantGroup.appendChild(el('label', labelStyle, 'Slant: ' + state.slant + '°'));
  const slantInput = el('input', 'width:100%;');
  slantInput.type = 'range';
  slantInput.min = '-20';
  slantInput.max = '30';
  slantInput.value = String(state.slant);
  slantInput.addEventListener('input', () => {
    state.slant = Number(slantInput.value) || 0;
    slantGroup.firstChild.textContent = 'Slant: ' + state.slant + '°';
    render(); save();
  });
  slantGroup.appendChild(slantInput);

  typeRow.appendChild(textGroup);
  typeRow.appendChild(fontGroup);
  typeRow.appendChild(slantGroup);
  typeBox.appendChild(typeRow);

  // Upload controls
  const uploadBox = el('div', 'display:flex;flex-direction:column;gap:10px;padding:12px;border:1px solid var(--border);border-radius:12px;background:var(--surface);box-sizing:border-box;width:100%;');
  const fileInput = el('input', inputStyle);
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.addEventListener('change', () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        state.uploaded = img;
        render();
        status.textContent = 'Image loaded. Use the background threshold if the background is not white.';
      };
      img.onerror = () => { status.textContent = 'That image could not be read. Try a PNG or JPG.'; };
      img.src = String(reader.result);
    };
    reader.onerror = () => { status.textContent = 'Could not read that file.'; };
    reader.readAsDataURL(file);
  });
  uploadBox.appendChild(fileInput);

  const bgRow = el('div', 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;');
  const bgToggle = el('label', 'display:flex;align-items:center;gap:6px;font-size:0.84rem;color:var(--text);');
  const bgCheck = el('input', '');
  bgCheck.type = 'checkbox';
  bgCheck.checked = state.removeBg;
  bgCheck.addEventListener('change', () => { state.removeBg = bgCheck.checked; render(); });
  bgToggle.appendChild(bgCheck);
  bgToggle.appendChild(el('span', '', 'Remove white background'));
  bgRow.appendChild(bgToggle);

  const threshGroup = el('div', 'flex:1 1 150px;min-width:0;');
  const threshLabel = el('label', labelStyle, 'Threshold: 235');
  let threshold = 235;
  const threshInput = el('input', 'width:100%;');
  threshInput.type = 'range';
  threshInput.min = '150';
  threshInput.max = '254';
  threshInput.value = String(threshold);
  threshInput.addEventListener('input', () => {
    threshold = Number(threshInput.value) || 235;
    threshLabel.textContent = 'Threshold: ' + threshold;
    render();
  });
  threshGroup.appendChild(threshLabel);
  threshGroup.appendChild(threshInput);
  bgRow.appendChild(threshGroup);
  uploadBox.appendChild(bgRow);

  // Action buttons
  const actions = el('div', 'display:flex;flex-wrap:wrap;gap:8px;');
  const btnStyle = 'padding:9px 14px;border-radius:9px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:600;cursor:pointer;';

  const undoBtn = el('button', btnStyle, 'Undo');
  undoBtn.type = 'button';
  undoBtn.addEventListener('click', () => { state.strokes.pop(); render(); });

  const clearBtn = el('button', btnStyle, 'Clear');
  clearBtn.type = 'button';
  clearBtn.addEventListener('click', () => { state.strokes = []; state.uploaded = null; render(); });

  const pngBtn = el('button', 'padding:9px 16px;border-radius:9px;border:none;background:var(--accent);color:#fff;font-size:0.85rem;font-weight:700;cursor:pointer;', 'Download PNG');
  pngBtn.type = 'button';
  pngBtn.addEventListener('click', async () => {
    const exportCanvas = buildExportCanvas();
    const blob = await safeBlob(exportCanvas, 'image/png');
    if (!blob) {
      try {
        const url = exportCanvas.toDataURL('image/png');
        if (url && url.indexOf('data:image') === 0) download(url, 'signature.png');
        else status.textContent = 'PNG export is not available in this browser. Try SVG instead.';
      } catch (_) {
        status.textContent = 'PNG export is not available in this browser. Try SVG instead.';
      }
      return;
    }
    const url = URL.createObjectURL(blob);
    download(url, 'signature.png');
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
    status.textContent = 'PNG downloaded — transparent background included.';
  });

  const svgBtn = el('button', btnStyle, 'Download SVG');
  svgBtn.type = 'button';
  svgBtn.addEventListener('click', () => {
    const svg = buildSvg();
    if (!svg) { status.textContent = 'Switch to Draw or Type mode to export a vector SVG.'; return; }
    try {
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      download(url, 'signature.svg');
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
      status.textContent = 'SVG downloaded — scales without blurring.';
    } catch (_) {
      status.textContent = 'SVG export failed in this browser.';
    }
  });

  const copyBtn = el('button', btnStyle, 'Copy image');
  copyBtn.type = 'button';
  copyBtn.addEventListener('click', async () => {
    try {
      const exportCanvas = buildExportCanvas();
      const blob = await safeBlob(exportCanvas, 'image/png');
      if (!blob || !navigator.clipboard || typeof navigator.clipboard.write !== 'function' || typeof ClipboardItem === 'undefined') {
        status.textContent = 'Copy is not available in this browser — download the PNG instead.';
        return;
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      status.textContent = 'Signature copied to the clipboard.';
    } catch (_) {
      status.textContent = 'Copy is not available in this browser — download the PNG instead.';
    }
  });

  actions.appendChild(undoBtn);
  actions.appendChild(clearBtn);
  actions.appendChild(pngBtn);
  actions.appendChild(svgBtn);
  actions.appendChild(copyBtn);

  const status = el('p', 'margin:0;font-size:0.82rem;color:var(--muted);min-height:1.2em;', 'Draw with a mouse or finger, or switch to Type / Upload.');
  const privacy = el('p', 'margin:0;font-size:0.78rem;color:var(--muted);', '100% local: your signature never leaves this device. No account, no watermark.');

  wrap.appendChild(head);
  wrap.appendChild(tabs);
  wrap.appendChild(stage);
  wrap.appendChild(controls);
  wrap.appendChild(typeBox);
  wrap.appendChild(uploadBox);
  wrap.appendChild(actions);
  wrap.appendChild(status);
  wrap.appendChild(privacy);
  container.appendChild(wrap);

  function save() {
    try {
      const { mode, color, width, size, typeText, fontIndex, slant } = state;
      localStorage.setItem('kt-sig-settings', JSON.stringify({ mode, color, width, size, typeText, fontIndex, slant }));
    } catch (_) { /* storage may be blocked */ }
  }

  function syncTabs() {
    Object.keys(tabBtns).forEach((id) => {
      const active = id === state.mode;
      tabBtns[id].style.background = active ? 'var(--accent)' : 'var(--bg)';
      tabBtns[id].style.color = active ? '#fff' : 'var(--text)';
    });
    typeBox.style.display = state.mode === 'type' ? 'flex' : 'none';
    uploadBox.style.display = state.mode === 'upload' ? 'flex' : 'none';
    hint.textContent = state.mode === 'draw' ? 'Sign inside the box' : state.mode === 'type' ? 'Preview updates as you type' : 'Upload a photo of your signature';
    canvas.style.cursor = state.mode === 'draw' ? 'crosshair' : 'default';
  }

  function stageSize() {
    const w = Math.max(280, Math.round(stage.clientWidth || 560));
    return { w, h: Math.round(w * 0.4) };
  }

  function drawStroke(ctx, stroke, w, h) {
    if (!stroke.points.length) return;
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width * (w / 600);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const pts = stroke.points;
    if (pts.length === 1) {
      ctx.arc(pts[0][0] * w, pts[0][1] * h, Math.max(1, ctx.lineWidth / 2), 0, Math.PI * 2);
      ctx.fillStyle = stroke.color;
      ctx.fill();
      return;
    }
    ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = ((pts[i][0] + pts[i + 1][0]) / 2) * w;
      const my = ((pts[i][1] + pts[i + 1][1]) / 2) * h;
      ctx.quadraticCurveTo(pts[i][0] * w, pts[i][1] * h, mx, my);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0] * w, last[1] * h);
    ctx.stroke();
  }

  function drawTyped(ctx, w, h) {
    const text = (state.typeText || '').trim() || 'Your Name';
    const font = CURSIVE_FONTS[state.fontIndex] || CURSIVE_FONTS[0];
    const fontPx = Math.round(h * 0.42 * (state.fontScale || 1));
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate((-state.slant * Math.PI) / 180);
    ctx.fillStyle = state.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = fontPx + 'px ' + font.stack;
    let measured = 0;
    try {
      measured = ctx.measureText(text).width || 0;
    } catch (_) { measured = 0; }
    const maxW = w * 0.9;
    if (measured > maxW && measured > 0) ctx.scale(maxW / measured, maxW / measured);
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  function drawUploaded(ctx, w, h) {
    const img = state.uploaded;
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;

    // Optionally knock out a near-white background before scaling.
    let source = img;
    if (state.removeBg) {
      try {
        const tmp = document.createElement('canvas');
        tmp.width = iw;
        tmp.height = ih;
        const tctx = tmp.getContext('2d');
        tctx.drawImage(img, 0, 0, iw, ih);
        const data = tctx.getImageData(0, 0, iw, ih);
        const px = data.data;
        for (let i = 0; i < px.length; i += 4) {
          if (px[i] >= threshold && px[i + 1] >= threshold && px[i + 2] >= threshold) px[i + 3] = 0;
        }
        tctx.putImageData(data, 0, 0);
        source = tmp;
      } catch (_) { source = img; }
    }

    const scale = Math.min((w * 0.9) / iw, (h * 0.9) / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(source, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }

  function render() {
    const { w, h } = stageSize();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Baseline guide (screen only, not exported)
    ctx.save();
    ctx.strokeStyle = 'rgba(100,116,139,0.35)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(w * 0.06, h * 0.72);
    ctx.lineTo(w * 0.94, h * 0.72);
    ctx.stroke();
    ctx.restore();

    if (state.mode === 'draw') {
      state.strokes.forEach((s) => drawStroke(ctx, s, w, h));
      if (state.current) drawStroke(ctx, state.current, w, h);
    } else if (state.mode === 'type') {
      drawTyped(ctx, w, h);
    } else {
      if (state.uploaded) drawUploaded(ctx, w, h);
      else {
        ctx.fillStyle = 'var(--muted)';
        ctx.font = '16px system-ui,sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Upload a photo of your signature', w / 2, h / 2);
      }
    }
  }

  function buildExportCanvas() {
    const spec = SIZES.find((s) => s.id === state.size) || SIZES[1];
    const out = document.createElement('canvas');
    out.width = spec.w;
    out.height = spec.h;
    const ctx = out.getContext('2d');
    if (ctx) {
      if (state.mode === 'draw') {
        state.strokes.forEach((s) => drawStroke(ctx, s, spec.w, spec.h));
      } else if (state.mode === 'type') {
        drawTyped(ctx, spec.w, spec.h);
      } else if (state.uploaded) {
        drawUploaded(ctx, spec.w, spec.h);
      }
    }
    return out;
  }

  function buildSvg() {
    if (state.mode === 'draw') {
      if (!state.strokes.length) return null;
      const spec = SIZES.find((s) => s.id === state.size) || SIZES[1];
      const parts = state.strokes.map((s) => {
        if (!s.points.length) return '';
        const pts = s.points.map((p) => [p[0] * spec.w, p[1] * spec.h]);
        const d = pts.length === 1
          ? 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1) + 'l0.1 0'
          : 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1) + ' ' +
            pts.slice(1).map((p) => 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
        return '<path d="' + d + '" fill="none" stroke="' + s.color + '" stroke-width="' +
          (s.width * (spec.w / 600)).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round"/>';
      }).filter(Boolean).join('');
      return '<svg xmlns="http://www.w3.org/2000/svg" width="' + spec.w + '" height="' + spec.h +
        '" viewBox="0 0 ' + spec.w + ' ' + spec.h + '">' + parts + '</svg>';
    }
    if (state.mode === 'type') {
      const spec = SIZES.find((s) => s.id === state.size) || SIZES[1];
      const text = (state.typeText || '').trim() || 'Your Name';
      const font = CURSIVE_FONTS[state.fontIndex] || CURSIVE_FONTS[0];
      const size = Math.round(spec.h * 0.42 * (state.fontScale || 1));
      const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      return '<svg xmlns="http://www.w3.org/2000/svg" width="' + spec.w + '" height="' + spec.h +
        '" viewBox="0 0 ' + spec.w + ' ' + spec.h + '">' +
        '<text x="' + (spec.w / 2) + '" y="' + (spec.h / 2) + '" fill="' + state.color +
        '" font-family="Brush Script MT, Segoe Script, cursive" font-size="' + size +
        '" text-anchor="middle" dominant-baseline="middle" transform="rotate(' + (-state.slant) + ' ' +
        (spec.w / 2) + ' ' + (spec.h / 2) + ')">' + escaped + '</text></svg>';
    }
    return null;
  }

  // Pointer drawing
  function pointFromEvent(evt) {
    const rect = canvas.getBoundingClientRect();
    const x = (evt.clientX - rect.left) / Math.max(1, rect.width);
    const y = (evt.clientY - rect.top) / Math.max(1, rect.height);
    return [Math.min(1, Math.max(0, x)), Math.min(1, Math.max(0, y))];
  }

  canvas.addEventListener('pointerdown', (evt) => {
    if (state.mode !== 'draw') return;
    try { if (canvas.setPointerCapture) canvas.setPointerCapture(evt.pointerId); } catch (_) {}
    state.drawing = true;
    state.current = { color: state.color, width: state.width, points: [pointFromEvent(evt)] };
    render();
  });
  canvas.addEventListener('pointermove', (evt) => {
    if (!state.drawing || !state.current) return;
    state.current.points.push(pointFromEvent(evt));
    render();
  });
  function endStroke() {
    if (state.drawing && state.current && state.current.points.length) state.strokes.push(state.current);
    state.drawing = false;
    state.current = null;
    render();
  }
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointerleave', endStroke);
  canvas.addEventListener('pointercancel', endStroke);

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(render, 150);
  });

  syncTabs();
  render();
}
