/**
 * QR Code Scanner — 100% client-side.
 * Scan QR codes and barcodes from uploaded images or live camera using the browser BarcodeDetector API.
 */

function createEl(tag, styles, text) {
  const el = document.createElement(tag);
  if (styles) el.style.cssText = styles;
  if (text !== undefined) el.textContent = text;
  return el;
}

export function mount(root) {
  root.replaceChildren();

  let stream = null;
  let scanning = false;
  let rafId = null;
  const history = [];

  const wrap = createEl('div', 'display:flex;flex-direction:column;gap:14px;width:100%;box-sizing:border-box;');

  // Support check banner
  const hasBarcodeDetector = typeof window !== 'undefined' && 'BarcodeDetector' in window;
  if (!hasBarcodeDetector) {
    const warn = createEl('div', 'padding:10px 14px;border-radius:8px;border:1px solid #f59e0b;background:rgba(245,158,11,0.1);font-size:0.84rem;', 'Note: Your browser does not support the native BarcodeDetector API. Please use Chrome, Edge, or Android Chrome for QR scanning.');
    wrap.appendChild(warn);
  }

  const grid = createEl('div', 'display:flex;flex-wrap:wrap;gap:16px;width:100%;align-items:flex-start;');
  const leftCol = createEl('div', 'flex:1 1 280px;min-width:0;display:flex;flex-direction:column;gap:12px;padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--card-bg, var(--bg));box-sizing:border-box;');
  const rightCol = createEl('div', 'flex:1 1 280px;min-width:0;display:flex;flex-direction:column;gap:12px;padding:14px;border:1px solid var(--border-outer);border-radius:12px;background:var(--card-bg, var(--bg));box-sizing:border-box;');

  // Upload Image Section
  leftCol.appendChild(createEl('div', 'font-size:0.85rem;font-weight:700;', '1. Scan from Image'));
  const fileInput = createEl('input', 'width:100%;padding:9px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.86rem;box-sizing:border-box;');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  leftCol.appendChild(fileInput);

  // Camera Section
  leftCol.appendChild(createEl('div', 'font-size:0.85rem;font-weight:700;margin-top:6px;', '2. Scan with Camera'));
  const camBtns = createEl('div', 'display:flex;flex-wrap:wrap;gap:8px;');
  const startCamBtn = createEl('button', 'flex:1 1 120px;padding:9px 12px;border-radius:8px;border:none;background:var(--accent, #2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.85rem;', 'Start Camera');
  startCamBtn.type = 'button';
  const stopCamBtn = createEl('button', 'flex:1 1 120px;padding:9px 12px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.85rem;display:none;', 'Stop Camera');
  stopCamBtn.type = 'button';
  camBtns.appendChild(startCamBtn);
  camBtns.appendChild(stopCamBtn);
  leftCol.appendChild(camBtns);

  const video = document.createElement('video');
  video.setAttribute('playsinline', '');
  video.muted = true;
  video.style.cssText = 'width:100%;border-radius:8px;border:1px solid var(--border-outer);display:none;background:#000;max-height:260px;object-fit:cover;';
  leftCol.appendChild(video);

  const statusText = createEl('div', 'font-size:0.8rem;color:var(--muted);', 'Ready to scan QR codes or barcodes.');
  leftCol.appendChild(statusText);

  // Right Column: Result + History
  rightCol.appendChild(createEl('div', 'font-size:0.85rem;font-weight:700;', 'Decoded Result'));
  const resultBox = createEl('pre', 'margin:0;padding:12px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);font-size:0.86rem;min-height:72px;white-space:pre-wrap;word-break:break-all;', 'No QR code scanned yet.');
  rightCol.appendChild(resultBox);

  const actionRow = createEl('div', 'display:flex;flex-wrap:wrap;gap:8px;');
  const copyBtn = createEl('button', 'flex:1 1 110px;padding:8px 12px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.84rem;', 'Copy Result');
  copyBtn.type = 'button';
  const openLinkBtn = createEl('a', 'flex:1 1 110px;padding:8px 12px;border-radius:8px;border:none;background:var(--accent, #2563eb);color:#fff;font-weight:700;text-align:center;text-decoration:none;font-size:0.84rem;display:none;', 'Open Link');
  openLinkBtn.target = '_blank';
  openLinkBtn.rel = 'noopener noreferrer';
  actionRow.appendChild(copyBtn);
  actionRow.appendChild(openLinkBtn);
  rightCol.appendChild(actionRow);

  const histHeader = createEl('div', 'display:flex;justify-content:space-between;align-items:center;margin-top:6px;');
  histHeader.appendChild(createEl('span', 'font-size:0.8rem;font-weight:700;color:var(--muted);', 'Recent Scans'));
  const clearHistBtn = createEl('button', 'font-size:0.75rem;padding:3px 8px;border-radius:5px;border:1px solid var(--border-outer);background:transparent;color:var(--muted);cursor:pointer;', 'Clear');
  clearHistBtn.type = 'button';
  histHeader.appendChild(clearHistBtn);
  rightCol.appendChild(histHeader);

  const histList = createEl('div', 'display:flex;flex-direction:column;gap:6px;max-height:160px;overflow-y:auto;');
  rightCol.appendChild(histList);

  grid.appendChild(leftCol);
  grid.appendChild(rightCol);
  wrap.appendChild(grid);
  root.appendChild(wrap);

  function showResult(val, format) {
    resultBox.textContent = val;
    statusText.textContent = 'Decoded (' + (format || 'qr_code') + ')';
    const isUrl = /^https?:\/\/\S+/i.test(val.trim());
    if (isUrl) {
      openLinkBtn.href = val.trim();
      openLinkBtn.style.display = 'inline-block';
    } else {
      openLinkBtn.style.display = 'none';
    }
    if (history[0] !== val) {
      history.unshift(val);
      if (history.length > 10) history.pop();
      renderHistory();
    }
  }

  function renderHistory() {
    histList.replaceChildren();
    history.forEach(item => {
      const row = createEl('div', 'padding:6px 8px;border-radius:6px;border:1px solid var(--border-outer);background:var(--bg);font-size:0.78rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;', item);
      row.addEventListener('click', () => showResult(item, 'history'));
      histList.appendChild(row);
    });
  }

  clearHistBtn.addEventListener('click', () => {
    history.length = 0;
    renderHistory();
  });

  copyBtn.addEventListener('click', () => {
    if (!resultBox.textContent || resultBox.textContent === 'No QR code scanned yet.') return;
    navigator.clipboard.writeText(resultBox.textContent).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Result'; }, 1500);
    });
  });

  async function detectFromSource(source) {
    if (!hasBarcodeDetector) {
      statusText.textContent = 'BarcodeDetector API not supported in this browser.';
      return null;
    }
    const detector = new window.BarcodeDetector({ formats: ['qr_code', 'ean_13', 'ean_8', 'code_128', 'upc_a', 'upc_e'] });
    const codes = await detector.detect(source);
    return codes && codes.length ? codes[0] : null;
  }

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    statusText.textContent = 'Scanning image...';
    try {
      const bmp = await createImageBitmap(file);
      const hit = await detectFromSource(bmp);
      if (hit) {
        showResult(hit.rawValue, hit.format);
      } else {
        statusText.textContent = 'No QR code or barcode found in image.';
      }
    } catch (err) {
      statusText.textContent = 'Could not scan image: ' + (err && err.message ? err.message : 'Error');
    }
  });

  function stopCamera() {
    scanning = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      stream = null;
    }
    video.style.display = 'none';
    startCamBtn.style.display = 'inline-block';
    stopCamBtn.style.display = 'none';
  }

  async function scanLoop() {
    if (!scanning || video.readyState < 2) {
      if (scanning) rafId = requestAnimationFrame(scanLoop);
      return;
    }
    try {
      const hit = await detectFromSource(video);
      if (hit) {
        showResult(hit.rawValue, hit.format);
        stopCamera();
        return;
      }
    } catch (_) {
      // ignore frame errors
    }
    if (scanning) rafId = requestAnimationFrame(scanLoop);
  }

  startCamBtn.addEventListener('click', async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      statusText.textContent = 'Camera access not available in this browser.';
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      video.srcObject = stream;
      await video.play();
      video.style.display = 'block';
      startCamBtn.style.display = 'none';
      stopCamBtn.style.display = 'inline-block';
      scanning = true;
      statusText.textContent = 'Point camera at a QR code...';
      rafId = requestAnimationFrame(scanLoop);
    } catch (err) {
      statusText.textContent = 'Camera permission denied or unavailable.';
    }
  });

  stopCamBtn.addEventListener('click', stopCamera);
}
