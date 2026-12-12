/*
 * Social Media Safe Zone & Crop Previewer
 * Preview Instagram Reels, YouTube Shorts, TikTok, Stories & Thumbnails with UI safe zones.
 * 100% client-side, no upload, no signup.
 */
export function mount(container) {
  const PRESETS = {
    reels: { name: 'Instagram Reels (9:16)', w: 1080, h: 1920, top: 0.11, bottom: 0.24, right: 0.15, left: 0.04 },
    shorts: { name: 'YouTube Shorts (9:16)', w: 1080, h: 1920, top: 0.10, bottom: 0.22, right: 0.16, left: 0.04 },
    tiktok: { name: 'TikTok (9:16)', w: 1080, h: 1920, top: 0.11, bottom: 0.26, right: 0.16, left: 0.04 },
    story: { name: 'Instagram Story (9:16)', w: 1080, h: 1920, top: 0.13, bottom: 0.14, right: 0.04, left: 0.04 },
    portrait: { name: 'Instagram Post (4:5)', w: 1080, h: 1350, top: 0.04, bottom: 0.04, right: 0.04, left: 0.04 },
    ytthumb: { name: 'YouTube Thumbnail (16:9)', w: 1280, h: 720, top: 0.05, bottom: 0.12, right: 0.12, left: 0.04 }
  };

  container.innerHTML = `
    <style>
      .sz-wrap { display: grid; grid-template-columns: 320px 1fr; gap: 16px; align-items: start; }
      @media (max-width: 820px) { .sz-wrap { grid-template-columns: 1fr; } }
      .sz-panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 12px; }
      .sz-field { display: flex; flex-direction: column; gap: 5px; }
      .sz-field label { font-size: .8rem; font-weight: 700; color: #334155; }
      .sz-field select, .sz-field input[type="range"] { width: 100%; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 10px; font: inherit; background: #fff; }
      .sz-btns { display: flex; gap: 8px; flex-wrap: wrap; }
      .sz-btn { padding: 9px 14px; border-radius: 10px; border: 1px solid #cbd5e1; background: #f8fafc; font: inherit; font-size: .85rem; font-weight: 700; cursor: pointer; }
      .sz-btn.primary { background: #0f172a; color: #fff; border-color: #0f172a; }
      .sz-btn:disabled { opacity: .5; cursor: not-allowed; }
      .sz-stage { background: #0f172a; border-radius: 14px; padding: 16px; display: flex; flex-direction: column; align-items: center; gap: 10px; min-height: 380px; justify-content: center; }
      .sz-stage canvas { max-width: 100%; max-height: 540px; border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,.4); background: #1e293b; }
      .sz-prog { display: none; width: 100%; background: #e2e8f0; border-radius: 999px; height: 8px; overflow: hidden; }
      .sz-prog.show { display: block; }
      .sz-prog i { display: block; height: 100%; width: 0%; background: #10b981; transition: width .15s; }
      .sz-status { font-size: .82rem; color: #475569; min-height: 18px; }
    </style>
    <div class="sz-wrap">
      <div class="sz-panel">
        <div class="sz-btns">
          <button type="button" class="sz-btn primary" id="szPick">Choose Image</button>
          <button type="button" class="sz-btn" id="szSample">Load Sample</button>
          <button type="button" class="sz-btn" id="szClear" style="display:none;color:#b91c1c;border-color:#fecaca;background:#fef2f2">✕ Clear</button>
          <input type="file" id="szFile" accept="image/*" style="display:none" />
        </div>
        <div class="sz-field">
          <label for="szPreset">Platform &amp; Aspect Ratio</label>
          <select id="szPreset">
            ${Object.entries(PRESETS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}
          </select>
        </div>
        <div class="sz-field">
          <label for="szZoom">Zoom (<span id="szZoomVal">100%</span>)</label>
          <input type="range" id="szZoom" min="50" max="250" value="100" />
        </div>
        <div class="sz-field">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
            <input type="checkbox" id="szOverlay" checked /> Show Safe Zone Overlay
          </label>
        </div>
        <div class="sz-btns">
          <button type="button" class="sz-btn primary" id="szExport" disabled>Download Cropped PNG</button>
        </div>
        <div class="sz-prog" id="szProg"><i id="szBar"></i></div>
        <div class="sz-status" id="szStatus">Upload an image or click Load Sample to preview safe zones.</div>
      </div>
      <div class="sz-stage">
        <canvas id="szCanvas" width="540" height="960"></canvas>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const canvas = $('szCanvas');
  const ctx = canvas.getContext('2d');
  let img = null;

  function setProgress(pct, msg) {
    $('szProg').classList.toggle('show', pct !== null);
    if (pct !== null) $('szBar').style.width = `${pct}%`;
    if (msg !== undefined) $('szStatus').textContent = msg;
  }

  function draw(withOverlay = $('szOverlay').checked, targetCanvas = canvas, scaleOut = 0.5) {
    const p = PRESETS[$('szPreset').value];
    targetCanvas.width = Math.round(p.w * scaleOut);
    targetCanvas.height = Math.round(p.h * scaleOut);
    const c = targetCanvas.getContext('2d');
    const W = targetCanvas.width, H = targetCanvas.height;
    c.fillStyle = '#0f172a';
    c.fillRect(0, 0, W, H);

    if (img) {
      const zoom = Number($('szZoom').value) / 100;
      const baseScale = Math.max(W / img.width, H / img.height) * zoom;
      const dw = img.width * baseScale;
      const dh = img.height * baseScale;
      c.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
    } else {
      c.fillStyle = '#94a3b8';
      c.font = `600 ${Math.round(W * 0.04)}px system-ui, sans-serif`;
      c.textAlign = 'center';
      c.fillText('Upload an image to preview', W / 2, H / 2);
    }

    if (withOverlay) {
      c.fillStyle = 'rgba(239, 68, 68, 0.28)';
      c.fillRect(0, 0, W, H * p.top);
      c.fillRect(0, H * (1 - p.bottom), W, H * p.bottom);
      c.fillRect(W * (1 - p.right), H * p.top, W * p.right, H * (1 - p.top - p.bottom));
      c.fillRect(0, H * p.top, W * p.left, H * (1 - p.top - p.bottom));

      c.strokeStyle = '#22c55e';
      c.lineWidth = Math.max(2, Math.round(W * 0.005));
      c.setLineDash([8, 6]);
      c.strokeRect(
        W * p.left,
        H * p.top,
        W * (1 - p.left - p.right),
        H * (1 - p.top - p.bottom)
      );
      c.setLineDash([]);
    }
  }

  $('szPick').onclick = () => $('szFile').click();
  $('szFile').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const im = new Image();
      im.onload = () => {
        img = im;
        $('szExport').disabled = false;
        $('szClear').style.display = '';
        setProgress(null, `Loaded ${im.width}×${im.height}px image.`);
        draw();
      };
      im.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  $('szSample').onclick = () => {
    const tmp = document.createElement('canvas');
    tmp.width = 1080;
    tmp.height = 1920;
    const tc = tmp.getContext('2d');
    const g = tc.createLinearGradient(0, 0, 1080, 1920);
    g.addColorStop(0, '#4f46e5');
    g.addColorStop(1, '#ec4899');
    tc.fillStyle = g;
    tc.fillRect(0, 0, 1080, 1920);
    tc.fillStyle = '#fff';
    tc.font = 'bold 72px system-ui, sans-serif';
    tc.textAlign = 'center';
    tc.fillText('SAFE ZONE', 540, 880);
    tc.font = '40px system-ui, sans-serif';
    tc.fillText('Keep text inside green box', 540, 960);
    const im = new Image();
    im.onload = () => {
      img = im;
      $('szExport').disabled = false;
      $('szClear').style.display = '';
      setProgress(null, 'Sample loaded.');
      draw();
    };
    im.src = tmp.toDataURL('image/png');
  };

  $('szClear').onclick = () => {
    img = null;
    $('szFile').value = '';
    $('szExport').disabled = true;
    $('szClear').style.display = 'none';
    setProgress(null, 'Cleared.');
    draw();
  };

  $('szPreset').onchange = () => draw();
  $('szOverlay').onchange = () => draw();
  $('szZoom').oninput = () => {
    $('szZoomVal').textContent = `${$('szZoom').value}%`;
    draw();
  };

  $('szExport').onclick = () => {
    if (!img) return;
    $('szExport').disabled = true;
    setProgress(25, 'Processing… 25%');
    setTimeout(() => {
      setProgress(65, 'Rendering full-res PNG… 65%');
      const out = document.createElement('canvas');
      draw(false, out, 1);
      out.toBlob((blob) => {
        setProgress(100, 'Done — 100%');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `safe-zone-${$('szPreset').value}.png`;
        a.click();
        $('szExport').disabled = false;
      }, 'image/png');
    }, 80);
  };

  draw();
}
