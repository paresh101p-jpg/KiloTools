/**
 * SVG Wave Generator — 100% client-side.
 * Create smooth, sharp, or layered SVG waves with gradient fills, flip, and instant SVG/PNG export.
 */

function createEl(tag, styles, text) {
  const el = document.createElement(tag);
  if (styles) el.style.cssText = styles;
  if (text !== undefined) el.textContent = text;
  return el;
}

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildWavePath(width, height, peaks, amplitude, style, flip, rand) {
  const pts = [];
  const step = width / peaks;
  const baseY = flip ? height * 0.35 : height * 0.65;
  for (let i = 0; i <= peaks; i++) {
    const x = Math.round(i * step);
    const offset = (rand() - 0.5) * 2 * amplitude;
    const y = Math.max(10, Math.min(height - 10, Math.round(baseY + offset)));
    pts.push({ x, y });
  }

  let d = `M 0 ${pts[0].y}`;
  if (style === 'sharp') {
    for (let i = 1; i < pts.length; i++) {
      d += ` L ${pts[i].x} ${pts[i].y}`;
    }
  } else {
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = Math.round((p0.x + p1.x) / 2);
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
  }

  if (flip) {
    d += ` L ${width} 0 L 0 0 Z`;
  } else {
    d += ` L ${width} ${height} L 0 ${height} Z`;
  }
  return d;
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
    style: 'smooth', // 'smooth' | 'sharp'
    layers: 2,
    peaks: 5,
    amplitude: 55,
    flip: false,
    useGradient: true,
    color1: '#2563eb',
    color2: '#7c3aed',
    opacity: 0.85,
    seed: 42
  };

  const wrap = createEl('div', 'display:flex;flex-direction:column;gap:16px;width:100%;box-sizing:border-box;');
  const grid = createEl('div', 'display:flex;flex-wrap:wrap;gap:16px;width:100%;align-items:flex-start;');
  const controls = createEl('div', 'flex:1 1 260px;min-width:0;display:flex;flex-direction:column;gap:12px;padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--card-bg, var(--bg));box-sizing:border-box;');
  const previewCol = createEl('div', 'flex:1 1 320px;min-width:0;display:flex;flex-direction:column;gap:12px;');

  const labelStyle = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:4px;font-weight:600;';

  // Wave Style Tabs
  const styleRow = createEl('div', 'display:flex;gap:8px;');
  const styleBtns = {};
  ['smooth', 'sharp'].forEach(st => {
    const b = createEl('button', 'flex:1;padding:8px 12px;border-radius:8px;border:1px solid var(--border-outer);cursor:pointer;font-size:0.85rem;font-weight:600;text-transform:capitalize;', st + ' Wave');
    b.type = 'button';
    b.addEventListener('click', () => {
      state.style = st;
      updateStyleBtns();
      render();
    });
    styleBtns[st] = b;
    styleRow.appendChild(b);
  });
  controls.appendChild(styleRow);

  function addSlider(label, min, max, step, val, onChange) {
    const box = createEl('div', '');
    const lbl = createEl('label', labelStyle, label + ': ' + val);
    const rng = createEl('input', 'width:100%;cursor:pointer;');
    rng.type = 'range';
    rng.min = String(min);
    rng.max = String(max);
    rng.step = String(step);
    rng.value = String(val);
    rng.addEventListener('input', () => {
      lbl.textContent = label + ': ' + rng.value;
      onChange(Number(rng.value));
      render();
    });
    box.appendChild(lbl);
    box.appendChild(rng);
    controls.appendChild(box);
  }

  addSlider('Layers', 1, 4, 1, state.layers, v => { state.layers = v; });
  addSlider('Peaks (Complexity)', 2, 12, 1, state.peaks, v => { state.peaks = v; });
  addSlider('Wave Height', 15, 110, 5, state.amplitude, v => { state.amplitude = v; });
  addSlider('Opacity', 0.2, 1, 0.05, state.opacity, v => { state.opacity = v; });

  // Colors
  const colorRow = createEl('div', 'display:flex;flex-wrap:wrap;gap:10px;');
  const c1Wrap = createEl('div', 'flex:1 1 100px;min-width:0;');
  c1Wrap.appendChild(createEl('label', labelStyle, 'Primary Color'));
  const c1In = createEl('input', 'width:100%;height:36px;border:1px solid var(--border-outer);border-radius:8px;cursor:pointer;padding:2px;background:var(--bg);box-sizing:border-box;');
  c1In.type = 'color';
  c1In.value = state.color1;
  c1In.addEventListener('input', () => { state.color1 = c1In.value; render(); });
  c1Wrap.appendChild(c1In);

  const c2Wrap = createEl('div', 'flex:1 1 100px;min-width:0;');
  c2Wrap.appendChild(createEl('label', labelStyle, 'Gradient End'));
  const c2In = createEl('input', 'width:100%;height:36px;border:1px solid var(--border-outer);border-radius:8px;cursor:pointer;padding:2px;background:var(--bg);box-sizing:border-box;');
  c2In.type = 'color';
  c2In.value = state.color2;
  c2In.addEventListener('input', () => { state.color2 = c2In.value; render(); });
  c2Wrap.appendChild(c2In);

  colorRow.appendChild(c1Wrap);
  colorRow.appendChild(c2Wrap);
  controls.appendChild(colorRow);

  // Toggles
  const toggleRow = createEl('div', 'display:flex;flex-wrap:wrap;gap:14px;');
  function addToggle(label, checked, onChange) {
    const lbl = createEl('label', 'display:flex;align-items:center;gap:6px;font-size:0.84rem;cursor:pointer;');
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = checked;
    chk.addEventListener('change', () => { onChange(chk.checked); render(); });
    lbl.appendChild(chk);
    lbl.appendChild(document.createTextNode(label));
    toggleRow.appendChild(lbl);
  }
  addToggle('Gradient Fill', state.useGradient, v => { state.useGradient = v; });
  addToggle('Flip Vertical', state.flip, v => { state.flip = v; });
  controls.appendChild(toggleRow);

  // Randomize button
  const randBtn = createEl('button', 'padding:10px 14px;border-radius:8px;border:none;background:var(--accent, #2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.86rem;', 'Randomize Wave');
  randBtn.type = 'button';
  randBtn.addEventListener('click', () => {
    state.seed = Math.floor(Math.random() * 100000) + 1;
    render();
  });
  controls.appendChild(randBtn);

  // Preview Card
  const previewCard = createEl('div', 'padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--card-bg, var(--bg));display:flex;flex-direction:column;gap:12px;');
  const svgWrap = createEl('div', 'width:100%;border:1px solid var(--border-outer);border-radius:10px;overflow:hidden;background:var(--bg);');

  // Export buttons
  const expRow = createEl('div', 'display:flex;flex-wrap:wrap;gap:8px;');
  const copySvgBtn = createEl('button', 'flex:1 1 120px;padding:9px 12px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.84rem;', 'Copy SVG');
  copySvgBtn.type = 'button';
  const dlSvgBtn = createEl('button', 'flex:1 1 120px;padding:9px 12px;border-radius:8px;border:none;background:var(--accent, #2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.84rem;', 'Download SVG');
  dlSvgBtn.type = 'button';
  const dlPngBtn = createEl('button', 'flex:1 1 120px;padding:9px 12px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.84rem;', 'Download PNG');
  dlPngBtn.type = 'button';

  expRow.appendChild(copySvgBtn);
  expRow.appendChild(dlSvgBtn);
  expRow.appendChild(dlPngBtn);
  previewCard.appendChild(svgWrap);
  previewCard.appendChild(expRow);

  // Code box
  const codePre = createEl('pre', 'margin:0;padding:10px;border-radius:8px;background:var(--bg);border:1px solid var(--border-outer);font-size:0.74rem;overflow-x:auto;white-space:pre-wrap;word-break:break-all;max-height:180px;');
  previewCard.appendChild(codePre);
  previewCol.appendChild(previewCard);

  grid.appendChild(controls);
  grid.appendChild(previewCol);
  wrap.appendChild(grid);
  root.appendChild(wrap);

  let currentSvgString = '';

  function updateStyleBtns() {
    ['smooth', 'sharp'].forEach(st => {
      const active = state.style === st;
      styleBtns[st].style.background = active ? 'var(--accent, #2563eb)' : 'var(--bg)';
      styleBtns[st].style.color = active ? '#fff' : 'var(--text)';
    });
  }

  function render() {
    const W = 1440;
    const H = 320;
    const rand = seededRand(state.seed);
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('xmlns', svgNS);
    svg.style.cssText = 'display:block;width:100%;height:auto;';

    let defsStr = '';
    if (state.useGradient) {
      const defs = document.createElementNS(svgNS, 'defs');
      const grad = document.createElementNS(svgNS, 'linearGradient');
      grad.setAttribute('id', 'waveGrad');
      grad.setAttribute('x1', '0%');
      grad.setAttribute('y1', '0%');
      grad.setAttribute('x2', '100%');
      grad.setAttribute('y2', '0%');
      const s1 = document.createElementNS(svgNS, 'stop');
      s1.setAttribute('offset', '0%');
      s1.setAttribute('stop-color', state.color1);
      const s2 = document.createElementNS(svgNS, 'stop');
      s2.setAttribute('offset', '100%');
      s2.setAttribute('stop-color', state.color2);
      grad.appendChild(s1);
      grad.appendChild(s2);
      defs.appendChild(grad);
      svg.appendChild(defs);
      defsStr = `<defs><linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="${state.color1}"/><stop offset="100%" stop-color="${state.color2}"/></linearGradient></defs>`;
    }

    const pathsStr = [];
    for (let i = 0; i < state.layers; i++) {
      const d = buildWavePath(W, H, state.peaks, state.amplitude, state.style, state.flip, rand);
      const layerOpacity = Number((state.opacity * (1 - i * 0.18)).toFixed(2));
      const fill = state.useGradient ? 'url(#waveGrad)' : state.color1;
      const p = document.createElementNS(svgNS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', fill);
      p.setAttribute('fill-opacity', String(layerOpacity));
      svg.appendChild(p);
      pathsStr.push(`  <path d="${d}" fill="${fill}" fill-opacity="${layerOpacity}"/>`);
    }

    svgWrap.replaceChildren(svg);
    currentSvgString = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">\n${defsStr ? '  ' + defsStr + '\n' : ''}${pathsStr.join('\n')}\n</svg>`;
    codePre.textContent = currentSvgString;
  }

  copySvgBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(currentSvgString).then(() => {
      copySvgBtn.textContent = 'Copied!';
      setTimeout(() => { copySvgBtn.textContent = 'Copy SVG'; }, 1500);
    });
  });

  dlSvgBtn.addEventListener('click', () => {
    downloadBlob(new Blob([currentSvgString], { type: 'image/svg+xml' }), 'wave.svg');
  });

  dlPngBtn.addEventListener('click', () => {
    const img = new Image();
    const svgBlob = new Blob([currentSvgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 1440;
      c.height = 320;
      c.getContext('2d').drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      c.toBlob(b => { if (b) downloadBlob(b, 'wave.png'); }, 'image/png');
    };
    img.src = url;
  });

  updateStyleBtns();
  render();
}
