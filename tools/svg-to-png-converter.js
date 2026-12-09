export function mount(container) {
  container.textContent = '';

  const wrap = document.createElement('div');
  wrap.className = 'tm-tool-wrap';
  wrap.style.cssText = 'width:100%;max-width:960px;margin:0 auto;display:flex;flex-direction:column;gap:16px;min-width:0;';

  const dropZone = document.createElement('div');
  dropZone.style.cssText = 'border:2px dashed var(--border, #334155);border-radius:14px;padding:24px 16px;text-align:center;cursor:pointer;background:var(--card, rgba(255,255,255,0.03));transition:border-color .2s;';
  const dropTitle = document.createElement('div');
  dropTitle.textContent = 'Drop an .svg file here or click to browse';
  dropTitle.style.cssText = 'font-weight:700;font-size:1.05rem;margin-bottom:6px;';
  const dropSub = document.createElement('div');
  dropSub.textContent = '100% local in your browser — zero server uploads';
  dropSub.style.cssText = 'font-size:0.85rem;opacity:0.75;';
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = '.svg,image/svg+xml';
  fileInput.style.display = 'none';
  dropZone.append(dropTitle, dropSub, fileInput);

  const svgLabel = document.createElement('label');
  svgLabel.textContent = 'Or paste raw SVG markup:';
  svgLabel.style.cssText = 'font-weight:600;font-size:0.9rem;';
  const svgInput = document.createElement('textarea');
  svgInput.rows = 5;
  svgInput.placeholder = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">...</svg>';
  svgInput.style.cssText = 'width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid var(--border,#334155);background:var(--input-bg,rgba(0,0,0,0.2));color:inherit;font-family:monospace;font-size:0.85rem;resize:vertical;min-width:0;';

  const controls = document.createElement('div');
  controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;';

  function makeField(labelText, el) {
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;flex-direction:column;gap:4px;flex:1 1 130px;min-width:0;';
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = 'font-size:0.82rem;font-weight:600;opacity:0.85;';
    box.append(lbl, el);
    return box;
  }

  const inputStyle = 'width:100%;box-sizing:border-box;padding:9px 10px;border-radius:8px;border:1px solid var(--border,#334155);background:var(--input-bg,rgba(0,0,0,0.2));color:inherit;font-size:0.9rem;';

  const formatSel = document.createElement('select');
  formatSel.style.cssText = inputStyle;
  [['image/png', 'PNG (Transparent)'], ['image/webp', 'WebP'], ['image/jpeg', 'JPG']].forEach(([v, t]) => {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = t;
    formatSel.appendChild(o);
  });

  const scaleSel = document.createElement('select');
  scaleSel.style.cssText = inputStyle;
  [['1', '1x (Original)'], ['2', '2x (Retina)'], ['4', '4x (Ultra HD)'], ['8', '8x (Print)']].forEach(([v, t]) => {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = t;
    if (v === '2') o.selected = true;
    scaleSel.appendChild(o);
  });

  const bgSel = document.createElement('select');
  bgSel.style.cssText = inputStyle;
  [['transparent', 'Transparent'], ['#ffffff', 'White (#FFFFFF)'], ['#000000', 'Black (#000000)']].forEach(([v, t]) => {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = t;
    bgSel.appendChild(o);
  });

  const qualityInput = document.createElement('input');
  qualityInput.type = 'number';
  qualityInput.min = '10';
  qualityInput.max = '100';
  qualityInput.value = '92';
  qualityInput.style.cssText = inputStyle;

  controls.append(
    makeField('Output Format', formatSel),
    makeField('Scale Factor', scaleSel),
    makeField('Background', bgSel),
    makeField('Quality (10-100)', qualityInput)
  );

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;';

  const convertBtn = document.createElement('button');
  convertBtn.type = 'button';
  convertBtn.textContent = 'Convert & Preview';
  convertBtn.style.cssText = 'padding:10px 18px;border:none;border-radius:10px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;';

  const sampleBtn = document.createElement('button');
  sampleBtn.type = 'button';
  sampleBtn.textContent = 'Load Sample SVG';
  sampleBtn.style.cssText = 'padding:10px 16px;border:1px solid var(--border,#334155);border-radius:10px;background:transparent;color:inherit;font-weight:600;cursor:pointer;';

  const downloadBtn = document.createElement('button');
  downloadBtn.type = 'button';
  downloadBtn.textContent = 'Download Image';
  downloadBtn.disabled = true;
  downloadBtn.style.cssText = 'padding:10px 18px;border:none;border-radius:10px;background:#16a34a;color:#fff;font-weight:700;cursor:pointer;opacity:0.5;';

  btnRow.append(convertBtn, sampleBtn, downloadBtn);

  const statusMsg = document.createElement('div');
  statusMsg.style.cssText = 'font-size:0.88rem;min-height:20px;opacity:0.9;';

  const previewBox = document.createElement('div');
  previewBox.style.cssText = 'display:none;flex-direction:column;align-items:center;gap:10px;padding:16px;border-radius:12px;border:1px solid var(--border,#334155);background:repeating-conic-gradient(#80808022 0% 25%, transparent 0% 50%) 50% / 16px 16px;';
  const previewImg = document.createElement('img');
  previewImg.alt = 'Converted raster preview';
  previewImg.style.cssText = 'max-width:100%;max-height:360px;object-fit:contain;border-radius:6px;';
  previewBox.appendChild(previewImg);

  let lastDataUrl = '';
  let lastExt = 'png';

  function renderSvg() {
    const raw = svgInput.value.trim();
    if (!raw || !raw.includes('<svg')) {
      statusMsg.textContent = 'Please upload an .svg file or paste valid <svg> markup.';
      return;
    }
    const blob = new Blob([raw], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const scale = parseFloat(scaleSel.value) || 2;
      const baseW = img.naturalWidth || 512;
      const baseH = img.naturalHeight || 512;
      const w = Math.max(1, Math.round(baseW * scale));
      const h = Math.max(1, Math.round(baseH * scale));

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');

      const mime = formatSel.value;
      const bg = bgSel.value;
      if (mime === 'image/jpeg' && bg === 'transparent') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      } else if (bg !== 'transparent') {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);

      const q = Math.min(1, Math.max(0.1, (parseFloat(qualityInput.value) || 92) / 100));
      lastDataUrl = canvas.toDataURL(mime, q);
      lastExt = mime === 'image/webp' ? 'webp' : mime === 'image/jpeg' ? 'jpg' : 'png';

      previewImg.src = lastDataUrl;
      previewBox.style.display = 'flex';
      downloadBtn.disabled = false;
      downloadBtn.style.opacity = '1';
      statusMsg.textContent = `Converted ${w} × ${h} px (${lastExt.toUpperCase()}) locally.`;
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      statusMsg.textContent = 'Could not parse SVG. Ensure it has valid XML and xmlns="http://www.w3.org/2000/svg".';
    };
    img.src = url;
  }

  function handleFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      svgInput.value = String(reader.result || '');
      renderSvg();
    };
    reader.readAsText(file);
  }

  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = '#2563eb';
  });
  dropZone.addEventListener('dragleave', () => {
    dropZone.style.borderColor = '';
  });
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = '';
    if (e.dataTransfer?.files?.[0]) handleFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', () => {
    if (fileInput.files?.[0]) handleFile(fileInput.files[0]);
  });

  convertBtn.addEventListener('click', renderSvg);
  sampleBtn.addEventListener('click', () => {
    svgInput.value = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#8b5cf6"/></linearGradient></defs><rect width="240" height="240" rx="48" fill="url(#g)"/><circle cx="120" cy="120" r="64" fill="none" stroke="#fff" stroke-width="14"/><path d="M95 120l18 18 34-36" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    renderSvg();
  });

  downloadBtn.addEventListener('click', () => {
    if (!lastDataUrl) return;
    const a = document.createElement('a');
    a.href = lastDataUrl;
    a.download = `converted-svg.${lastExt}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  });

  wrap.append(dropZone, svgLabel, svgInput, controls, btnRow, statusMsg, previewBox);
  container.appendChild(wrap);
}
