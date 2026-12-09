/*
 * Placeholder Image Generator — 100% client-side.
 * Generates a custom placeholder image (size, background/text color, text)
 * using an HTML canvas and lets you download it as PNG.
 * DOM APIs / canvas only; no innerHTML with user input.
 */

function escHtml(text) {
  const div = document.createElement('div');
  div.textContent ? (div.textContent = text) : null;
  return div.innerHTML;
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const bigint = parseInt(h, 16);
  return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
}

function luminance(r, g, b) {
  // Relative luminance for picking contrasting text color
  const sR = r / 255, sG = g / 255, sB = b / 255;
  const lin = (c) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * lin(sR) + 0.7152 * lin(sG) + 0.0722 * lin(sB);
}

function contrastColor(bgHex) {
  const [r, g, b] = hexToRgb(bgHex);
  return luminance(r, g, b) > 0.5 ? '#000000' : '#ffffff';
}

export function mount(container) {
  const saved = localStorage.getItem('phimg:state');
  let state = {
    width: 300, height: 200, text: '300x200', bg: '#e2e8f0', fg: '#64748b',
    font: 'sans-serif', version: 1
  };
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.version === 1) state = { ...state, ...parsed };
    } catch (_) { /* ignore bad saved state */ }
  }

  const MAX = 2000;

  container.innerHTML = `
    <style>
      .ph-wrap{display:grid;gap:14px;width:100%;min-width:0}
      .ph-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;box-sizing:border-box}
      .ph-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0}
      .ph-col{flex:1 1 160px;min-width:0}
      label{font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;}
      input,select{width:100%;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;}
      input[type="color"]{padding:2px;height:36px;border:none;cursor:pointer;}
      .ph-btn{padding:8px 14px;font-size:0.86rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;min-width:0}
      .ph-btn.primary{background:var(--accent);color:#fff;border-color:transparent}
      .ph-btn.secondary{background:var(--bg);border-color:var(--border-outer)}
      .ph-btn.download{background:var(--success,#10b981);color:#fff;border-color:transparent}
      .ph-preview{border:1px solid var(--border-outer);border-radius:10px;background:#0b1120;min-width:0;overflow:hidden;position:relative;text-align:center;line-height:1.4}
      .ph-preview img{max-width:100%;height:auto;display:block;margin:0 auto;}
      .ph-empty{color:var(--muted);font-size:0.86rem;text-align:center;padding:40px 0;}
      .ph-hint{font-size:0.78rem;color:var(--muted);margin-top:6px}
      .ph-stats{font-size:0.78rem;color:var(--muted);margin-top:8px;display:flex;gap:16px;flex-wrap:wrap}
      .ph-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
      .ph-dim{font-family:ui-monospace,monospace;}
      .err{color:#dc2626;font-size:0.8rem;margin-top:6px;display:none;}
      @media (max-width:480px){.ph-card{padding:12px}}
    </style>
    <div class="ph-wrap">
      <section class="ph-card">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.55;">
          <strong>Placeholder Image Generator</strong> — create custom placeholder images for design mockups and development. Set size, text, background and text colors, then download as PNG. Live preview. 100% local, nothing uploads.
        </p>
      </section>

      <section class="ph-card">
        <div class="ph-row">
          <div class="ph-col">
            <label>Width (px)</label>
            <input type="number" id="ph-width" min="1" max="${MAX}" value="${state.width}" />
          </div>
          <div class="ph-col">
            <label>Height (px)</label>
            <input type="number" id="ph-height" min="1" max="${MAX}" value="${state.height}" />
          </div>
          <div class="ph-col">
            <label>Background color</label>
            <input type="color" id="ph-bg" value="${state.bg}" />
          </div>
          <div class="ph-col">
            <label>Text color</label>
            <input type="color" id="ph-fg" value="${state.fg}" />
          </div>
        </div>
        <div class="ph-row" style="margin-top:8px;">
          <div class="ph-col" style="flex:1 1 100%;">
            <label>Placeholder text</label>
            <input type="text" id="ph-text" value="${escHtml(state.text)}" placeholder="e.g. 300x200" />
          </div>
        </div>
        <div class="ph-actions">
          <button id="ph-download" class="ph-btn download">Download PNG</button>
        </div>
        <p id="ph-stats" class="ph-stats"></p>
        <p id="ph-err" class="err"></p>
        <p class="ph-hint">Tip: Choose contrasting background and text colors so the placeholder text stays readable.</p>
      </section>

      <section class="ph-card" style="position:relative;">
        <div class="ph-preview" id="ph-preview">
          <div id="ph-empty" class="ph-empty">Set your options to generate a preview.</div>
        </div>
      </section>

      <section class="ph-card">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.86rem;">Share this exact configuration via link:</p>
        <div class="ph-link" style="font-family:ui-monospace,monospace;font-size:0.8rem;word-break:break-all;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:8px 10px;min-width:0;" id="ph-link-out">${location.origin}${location.pathname}</div>
        <div class="ph-row" style="margin-top:10px;">
          <button id="ph-link-copy" class="ph-btn secondary">Copy link</button>
        </div>
        <p class="ph-hint">Configuration is encoded in the URL hash — nothing is sent to a server.</p>
      </section>

      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> 100% client-side. Images are drawn on a canvas in your browser — nothing is uploaded or stored on a server.
        </p>
      </section>
    </div>`;

  const q = (s) => container.querySelector(s);
  const widthIn = q('#ph-width');
  const heightIn = q('#ph-height');
  const bgIn = q('#ph-bg');
  const fgIn = q('#ph-fg');
  const textIn = q('#ph-text');
  const preview = q('#ph-preview');
  const emptyOut = q('#ph-empty');
  const errOut = q('#ph-err');
  const statsOut = q('#ph-stats');
  const linkOut = q('#ph-link-out');

  widthIn.value = state.width;
  heightIn.value = state.height;
  bgIn.value = state.bg;
  fgIn.value = state.fg;
  textIn.value = state.text;

  const saveState = () => {
    localStorage.setItem('phimg:state', JSON.stringify({
      width: widthIn.value, height: heightIn.value, text: textIn.value,
      bg: bgIn.value, fg: fgIn.value, version: 1
    }));
  };

  const draw = () => {
    const w = Math.min(MAX, Math.max(1, parseInt(widthIn.value, 10) || 1));
    const h = Math.min(MAX, Math.max(1, parseInt(heightIn.value, 10) || 1));
    const text = textIn.value || `${w}x${h}`;
    const bg = bgIn.value || '#e2e8f0';
    const fg = fgIn.value || '#64748b';

    widthIn.value = w;
    heightIn.value = h;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Border
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

    // Text
    const fontSize = Math.max(12, Math.min(w / (text.length + 1), h / 2, 48));
    ctx.font = `${fontSize}px ${state.font}`;
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2);

    const dataUrl = canvas.toDataURL('image/png');

    preview.innerHTML = '';
    const img = document.createElement('img');
    img.src = dataUrl;
    img.alt = 'Placeholder image';
    preview.appendChild(img);
    emptyOut.style.display = 'none';

    widthIn.value = w;
    heightIn.value = h;

    saveState();

    statsOut.textContent = `${w} × ${h} px · ${((canvas.toDataURL('image/png') || '').length / 1024).toFixed(1)} KB`;

    const hash = '#w=' + w + '&h=' + h + '&text=' + encodeURIComponent(text) + '&bg=' + encodeURIComponent(bg) + '&fg=' + encodeURIComponent(fg);
    linkOut.textContent = location.origin + location.pathname + hash;
  };

  const applyHash = () => {
    const hash = location.hash || '';
    const params = {};
    hash.slice(1).split('&').forEach((part) => {
      const eq = part.indexOf('=');
      if (eq > 0) params[part.slice(0, eq)] = decodeURIComponent(part.slice(eq + 1));
    });
    if (params.w) widthIn.value = params.w;
    if (params.h) heightIn.value = params.h;
    if (params.text !== undefined) textIn.value = params.text;
    if (params.bg) bgIn.value = params.bg;
    if (params.fg) fgIn.value = params.fg;
  };

  const wire = () => {
    [widthIn, heightIn, textIn].forEach((el) => el.addEventListener('input', draw));
    [bgIn, fgIn].forEach((el) => el.addEventListener('input', draw));
    q('#ph-download').onclick = () => {
      const img = preview.querySelector('img');
      if (img) {
        const a = document.createElement('a');
        a.href = img.src;
        a.download = `${widthIn.value}x${heightIn.value}.png`;
        a.click();
      }
    };
    q('#ph-link-copy').onclick = () => copyText(linkOut.textContent, q('#ph-link-copy'));
  };

  function copyText(text, btn) {
    const old = btn.textContent;
    try {
      navigator.clipboard.writeText(text).then(() => {
        btn.textContent = 'Copied!';
        setTimeout(() => { btn.textContent = old; }, 900);
      }).catch(() => {});
    } catch (_) { /* fall through */ }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 900);
    } catch (_) { /* clipboard blocked */ }
  }

  applyHash();
  wire();
  draw();
}
