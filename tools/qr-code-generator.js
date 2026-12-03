import { encode } from './vendor/uqr.mjs';

const MODES = [
  { id: 'url', label: 'URL / Text' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'email', label: 'Email' },
  { id: 'sms', label: 'SMS' },
  { id: 'vcard', label: 'vCard' }
];

const PRESETS = [
  { name: 'Classic', fg: '#0f172a', bg: '#ffffff' },
  { name: 'Emerald', fg: '#065f46', bg: '#ecfdf5' },
  { name: 'Navy', fg: '#1e3a8a', bg: '#eff6ff' },
  { name: 'Berry', fg: '#831843', bg: '#fdf2f8' },
  { name: 'Ink', fg: '#000000', bg: '#ffffff' }
];

const inputStyle =
  'width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;';

const f = (n) => Math.round(n * 100) / 100;

function roundRectD(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  if (r <= 0.01) return `M${f(x)},${f(y)}h${f(w)}v${f(h)}h${f(-w)}z`;
  return (
    `M${f(x + r)},${f(y)}h${f(w - 2 * r)}a${f(r)},${f(r)} 0 0 1 ${f(r)},${f(r)}` +
    `v${f(h - 2 * r)}a${f(r)},${f(r)} 0 0 1 ${f(-r)},${f(r)}` +
    `h${f(-(w - 2 * r))}a${f(r)},${f(r)} 0 0 1 ${f(-r)},${f(-r)}` +
    `v${f(-(h - 2 * r))}a${f(r)},${f(r)} 0 0 1 ${f(r)},${f(-r)}z`
  );
}

function circleD(cx, cy, r) {
  return `M${f(cx - r)},${f(cy)}a${f(r)},${f(r)} 0 1 0 ${f(2 * r)},0a${f(r)},${f(r)} 0 1 0 ${f(-2 * r)},0z`;
}

function moduleD(x, y, cell, style) {
  if (style === 'dots') return circleD(x + cell / 2, y + cell / 2, cell * 0.46);
  if (style === 'rounded') return roundRectD(x, y, cell * 1.02, cell * 1.02, cell * 0.3);
  return roundRectD(x, y, cell * 1.02, cell * 1.02, 0);
}

function eyePaths(x, y, cell, style) {
  const s = cell * 7;
  const outer =
    style === 'circle'
      ? circleD(x + s / 2, y + s / 2, s / 2)
      : roundRectD(x, y, s, s, style === 'rounded' ? cell * 2 : cell * 0.15);

  const hS = cell * 5;
  const hx = x + cell;
  const hy = y + cell;
  const hole =
    style === 'circle'
      ? circleD(hx + hS / 2, hy + hS / 2, hS / 2)
      : roundRectD(hx, hy, hS, hS, style === 'rounded' ? cell * 1.4 : cell * 0.1);

  const pS = cell * 3;
  const px = x + 2 * cell;
  const py = y + 2 * cell;
  const pupil =
    style === 'circle'
      ? circleD(px + pS / 2, py + pS / 2, pS / 2)
      : roundRectD(px, py, pS, pS, style === 'rounded' ? cell * 0.9 : cell * 0.1);

  return [
    { d: outer, fill: 'fg' },
    { d: hole, fill: 'bg' },
    { d: pupil, fill: 'fg' }
  ];
}

function inFinder(x, y, n) {
  return (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
}

function collectShapes(qr, opts, px) {
  const n = qr.size;
  const total = n + opts.margin * 2;
  const cell = px / total;
  const origin = opts.margin * cell;
  let modules = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!qr.data[y][x] || inFinder(x, y, n)) continue;
      modules += moduleD(origin + x * cell, origin + y * cell, cell, opts.moduleStyle);
    }
  }
  const eyes = [];
  [[0, 0], [n - 7, 0], [0, n - 7]].forEach(([ex, ey]) => {
    eyes.push(...eyePaths(origin + ex * cell, origin + ey * cell, cell, opts.eyeStyle));
  });
  return { modules, eyes, cell };
}

function drawQR(canvas, px, qr, opts) {
  canvas.width = px;
  canvas.height = px;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, px, px);
  ctx.fillStyle = opts.bg;
  ctx.fillRect(0, 0, px, px);

  const { modules, eyes, cell } = collectShapes(qr, opts, px);

  ctx.fillStyle = opts.fg;
  ctx.fill(new Path2D(modules));

  eyes.forEach((shape) => {
    ctx.fillStyle = shape.fill === 'fg' ? opts.fg : opts.bg;
    ctx.fill(new Path2D(shape.d));
  });

  if (opts.logo && opts.logo.naturalWidth) {
    const side = qr.size * cell * opts.logoScale;
    const bx = (px - side) / 2;
    const by = (px - side) / 2;
    const pad = side * 0.1;
    ctx.fillStyle = opts.bg;
    ctx.fill(new Path2D(roundRectD(bx - pad, by - pad, side + pad * 2, side + pad * 2, side * 0.16)));
    const inner = side;
    const scale = Math.min(inner / opts.logo.naturalWidth, inner / opts.logo.naturalHeight);
    const w = opts.logo.naturalWidth * scale;
    const h = opts.logo.naturalHeight * scale;
    ctx.drawImage(opts.logo, (px - w) / 2, (px - h) / 2, w, h);
  }
}

function buildSVG(qr, opts, px) {
  const { modules, eyes, cell } = collectShapes(qr, opts, px);
  const n = qr.size;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}">`;
  svg += `<rect width="${px}" height="${px}" fill="${opts.bg}"/>`;
  svg += `<path d="${modules}" fill="${opts.fg}"/>`;
  eyes.forEach((shape) => {
    svg += `<path d="${shape.d}" fill="${shape.fill === 'fg' ? opts.fg : opts.bg}"/>`;
  });
  if (opts.logoDataUrl) {
    const side = n * cell * opts.logoScale;
    const bx = (px - side) / 2;
    const by = (px - side) / 2;
    const pad = side * 0.1;
    svg += `<rect x="${f(bx - pad)}" y="${f(by - pad)}" width="${f(side + pad * 2)}" height="${f(side + pad * 2)}" rx="${f(side * 0.16)}" fill="${opts.bg}"/>`;
    svg += `<image x="${f(bx)}" y="${f(by)}" width="${f(side)}" height="${f(side)}" preserveAspectRatio="xMidYMid meet" href="${opts.logoDataUrl}"/>`;
  }
  svg += '</svg>';
  return svg;
}

function escapeWifi(value) {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

function relLum(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!m) return 0;
  const rgb = [m[1], m[2], m[3]].map((v) => {
    const c = parseInt(v, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrastRatio(a, b) {
  const l1 = relLum(a);
  const l2 = relLum(b);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

// Android WebViews can silently drop canvas.toBlob callbacks, so encode via toDataURL.
function canvasToBlob(canvas) {
  const dataUrl = canvas.toDataURL('image/png');
  const binary = atob(dataUrl.split(',')[1]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: 'image/png' });
}

const field = (id, label, type = 'text', extra = '') =>
  `<label style="font-size:0.82rem;">${label}<input id="${id}" type="${type}" style="${inputStyle}" ${extra} /></label>`;

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:18px;width:100%;">
      <div style="display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));align-items:start;">

        <div style="display:grid;gap:14px;min-width:0;grid-template-columns:minmax(0,1fr);">
          <div id="qr-tabs" style="display:flex;flex-wrap:wrap;gap:6px;min-width:0;max-width:100%;">
            ${MODES.map(
              (m) =>
                `<button type="button" class="cat-tab ${m.id === 'url' ? 'active' : ''}" data-mode="${m.id}">${m.label}</button>`
            ).join('')}
          </div>

          <div id="qr-fields" style="display:grid;gap:10px;min-width:0;max-width:100%;">
            <div data-group="url" style="min-width:0;max-width:100%;">
              <label style="font-size:0.82rem;">Website URL or plain text
                <textarea id="qr-url" rows="4" style="${inputStyle}resize:vertical;">https://kilotools.krishnavibez.in</textarea>
              </label>
            </div>

            <div data-group="wifi" class="hidden" style="display:grid;gap:10px;min-width:0;max-width:100%;">
              ${field('qr-wifi-ssid', 'Network name (SSID)', 'text', 'autocomplete="off"')}
              <label style="font-size:0.82rem;">Password
                <input id="qr-wifi-pass" type="text" style="${inputStyle}" autocomplete="off" />
              </label>
              <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));">
                <label style="font-size:0.82rem;">Security
                  <select id="qr-wifi-enc" style="${inputStyle}">
                    <option value="WPA">WPA / WPA2 / WPA3</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">Open (no password)</option>
                  </select>
                </label>
                <label style="font-size:0.82rem;display:flex;align-items:center;gap:8px;margin-top:18px;">
                  <input id="qr-wifi-hidden" type="checkbox" /> Hidden network
                </label>
              </div>
            </div>

            <div data-group="email" class="hidden" style="display:grid;gap:10px;min-width:0;max-width:100%;">
              ${field('qr-email-to', 'Send to', 'email', 'placeholder="name@example.com"')}
              ${field('qr-email-subject', 'Subject')}
              <label style="font-size:0.82rem;">Message
                <textarea id="qr-email-body" rows="3" style="${inputStyle}resize:vertical;"></textarea>
              </label>
            </div>

            <div data-group="sms" class="hidden" style="display:grid;gap:10px;min-width:0;max-width:100%;">
              ${field('qr-sms-phone', 'Phone number', 'tel', 'placeholder="+1 555 000 1234"')}
              <label style="font-size:0.82rem;">Message
                <textarea id="qr-sms-body" rows="3" style="${inputStyle}resize:vertical;"></textarea>
              </label>
            </div>

            <div data-group="vcard" class="hidden" style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));">
              ${field('qr-vc-first', 'First name')}
              ${field('qr-vc-last', 'Last name')}
              ${field('qr-vc-org', 'Company')}
              ${field('qr-vc-title', 'Job title')}
              ${field('qr-vc-phone', 'Phone', 'tel')}
              ${field('qr-vc-email', 'Email', 'email')}
              <div style="grid-column:1 / -1;">${field('qr-vc-url', 'Website', 'url', 'placeholder="https://"')}</div>
            </div>
          </div>

          <div style="display:grid;gap:10px;padding-top:12px;border-top:1px solid var(--border-outer);">
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              <span style="font-size:0.78rem;color:var(--muted);">Palette:</span>
              ${PRESETS.map(
                (p) =>
                  `<button type="button" title="${p.name}" data-fg="${p.fg}" data-bg="${p.bg}" style="width:34px;height:34px;border-radius:8px;border:1px solid var(--border-outer);cursor:pointer;background:linear-gradient(135deg, ${p.fg} 0 50%, ${p.bg} 50% 100%);"></button>`
              ).join('')}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:12px;">
              <label style="font-size:0.82rem;display:flex;align-items:center;gap:8px;">Foreground
                <input id="qr-fg" type="color" value="#0f172a" style="width:42px;height:32px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);padding:2px;" />
              </label>
              <label style="font-size:0.82rem;display:flex;align-items:center;gap:8px;">Background
                <input id="qr-bg" type="color" value="#ffffff" style="width:42px;height:32px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);padding:2px;" />
              </label>
            </div>
            <p id="qr-contrast" style="font-size:0.76rem;color:var(--muted);"></p>
          </div>

          <div style="display:grid;gap:10px;">
            <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));">
              <label style="font-size:0.82rem;">Module style
                <select id="qr-module" style="${inputStyle}">
                  <option value="rounded">Rounded</option>
                  <option value="square">Square</option>
                  <option value="dots">Dots</option>
                </select>
              </label>
              <label style="font-size:0.82rem;">Eye style
                <select id="qr-eye" style="${inputStyle}">
                  <option value="rounded">Rounded</option>
                  <option value="circle">Circle</option>
                  <option value="square">Square</option>
                </select>
              </label>
            </div>
            <label style="font-size:0.82rem;">Quiet zone: <strong id="qr-margin-val">4</strong> modules
              <input id="qr-margin" type="range" min="0" max="8" value="4" style="width:100%" />
            </label>
            <label style="font-size:0.82rem;">Export size: <strong id="qr-size-val">1024 px</strong>
              <input id="qr-size" type="range" min="256" max="2048" step="64" value="1024" style="width:100%" />
            </label>
            <label style="font-size:0.82rem;">Error correction
              <select id="qr-ecc" style="${inputStyle}">
                <option value="L">L — 7% recovery (smallest code)</option>
                <option value="M" selected>M — 15% recovery (recommended)</option>
                <option value="Q">Q — 25% recovery</option>
                <option value="H">H — 30% recovery (best with logo)</option>
              </select>
            </label>
          </div>

          <div style="display:grid;gap:8px;padding:12px;border:1px dashed var(--border-outer);border-radius:10px;">
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              <input id="qr-logo" type="file" accept="image/*" class="btn-ghost" style="min-width:0;max-width:100%;" />
              <button type="button" id="qr-logo-clear" class="btn-ghost btn-sm">Remove</button>
            </div>
            <label style="font-size:0.82rem;">Logo size: <strong id="qr-logo-val">18%</strong>
              <input id="qr-logo-size" type="range" min="10" max="30" value="18" style="width:100%" />
            </label>
            <small style="color:var(--muted);font-size:0.75rem;">A logo automatically upgrades error correction to H so the code still scans.</small>
          </div>
        </div>

        <div style="display:grid;gap:12px;min-width:0;grid-template-columns:minmax(0,1fr);position:sticky;top:72px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:14px;padding:14px;display:grid;place-items:center;min-width:0;">
            <canvas id="qr-canvas" width="600" height="600" style="display:block;width:100%;max-width:360px;height:auto;border-radius:8px;"></canvas>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button id="qr-png" class="btn-primary">Download PNG</button>
            <button id="qr-svg" class="btn-ghost">Download SVG</button>
            <button id="qr-copy" class="btn-ghost">Copy Image</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            <span class="badge-local">No expiry</span>
            <span class="badge-local">Unlimited scans</span>
            <span class="badge-local">100% local</span>
          </div>
          <div id="qr-meta" style="font-size:0.78rem;color:var(--muted);"></div>
          <p id="qr-status" style="font-size:0.8rem;color:#ef4444;min-height:1.1em;margin:0;"></p>
        </div>
      </div>
    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  let mode = 'url';
  let logoImg = null;
  let logoDataUrl = null;
  let debounceTimer = null;

  const qrTitle = 'QR Code Generator';

  function getPayload() {
    const val = (id) => (q(`#${id}`) ? q(`#${id}`).value : '');
    if (mode === 'url') return val('qr-url').trim();

    if (mode === 'wifi') {
      const enc = val('qr-wifi-enc') || 'WPA';
      const ssid = escapeWifi(val('qr-wifi-ssid').trim());
      const pass = escapeWifi(val('qr-wifi-pass'));
      let out = `WIFI:T:${enc};S:${ssid};`;
      if (enc !== 'nopass' && pass) out += `P:${pass};`;
      if (q('#qr-wifi-hidden').checked) out += 'H:true;';
      return ssid ? `${out};` : '';
    }

    if (mode === 'email') {
      const to = val('qr-email-to').trim();
      if (!to) return '';
      const params = [];
      const subject = val('qr-email-subject').trim();
      const body = val('qr-email-body').trim();
      if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
      if (body) params.push(`body=${encodeURIComponent(body)}`);
      return `mailto:${to}${params.length ? `?${params.join('&')}` : ''}`;
    }

    if (mode === 'sms') {
      const phone = val('qr-sms-phone').trim();
      const body = val('qr-sms-body').trim();
      if (!phone) return '';
      return `SMSTO:${phone}:${body}`;
    }

    if (mode === 'vcard') {
      const first = val('qr-vc-first').trim();
      const last = val('qr-vc-last').trim();
      if (!first && !last) return '';
      const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${last};${first};;;`, `FN:${`${first} ${last}`.trim()}`];
      const org = val('qr-vc-org').trim();
      const title = val('qr-vc-title').trim();
      const phone = val('qr-vc-phone').trim();
      const email = val('qr-vc-email').trim();
      const url = val('qr-vc-url').trim();
      if (org) lines.push(`ORG:${org}`);
      if (title) lines.push(`TITLE:${title}`);
      if (phone) lines.push(`TEL;TYPE=CELL:${phone}`);
      if (email) lines.push(`EMAIL:${email}`);
      if (url) lines.push(`URL:${url}`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }

    return '';
  }

  function currentOptions() {
    return {
      fg: q('#qr-fg').value,
      bg: q('#qr-bg').value,
      moduleStyle: q('#qr-module').value,
      eyeStyle: q('#qr-eye').value,
      margin: Number(q('#qr-margin').value),
      logoScale: Number(q('#qr-logo-size').value) / 100,
      logo: logoImg,
      logoDataUrl
    };
  }

  function updateContrast() {
    const ratio = contrastRatio(q('#qr-fg').value, q('#qr-bg').value);
    const el = q('#qr-contrast');
    if (ratio >= 4.5) {
      el.textContent = `Contrast ${ratio.toFixed(1)}:1 — excellent for scanning.`;
      el.style.color = 'var(--muted)';
    } else if (ratio >= 3) {
      el.textContent = `Contrast ${ratio.toFixed(1)}:1 — okay, but 4.5:1+ scans more reliably.`;
      el.style.color = '#d97706';
    } else {
      el.textContent = `Contrast ${ratio.toFixed(1)}:1 — too low, many scanners will fail. Pick a darker foreground.`;
      el.style.color = '#ef4444';
    }
  }

  function render() {
    const canvas = q('#qr-canvas');
    const status = q('#qr-status');
    const payload = getPayload();
    updateContrast();

    if (!payload) {
      const ctx = canvas.getContext('2d');
      canvas.width = 600;
      canvas.height = 600;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 0, 600, 600);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 22px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Enter content to generate', 300, 300);
      q('#qr-meta').textContent = '';
      status.textContent = '';
      return;
    }

    const opts = currentOptions();
    const ecc = logoImg ? 'H' : q('#qr-ecc').value;

    try {
      const qr = encode(payload, { ecc, border: 0 });
      drawQR(canvas, 600, qr, opts);
      q('#qr-meta').textContent = `${qr.size}×${qr.size} modules · v${qr.version} · ECC ${ecc} · ${payload.length} characters`;
      status.textContent = opts.margin < 2 ? 'Tip: keep the quiet zone at 2+ modules so scanners can lock on.' : '';
      status.style.color = 'var(--muted)';
    } catch (err) {
      status.style.color = '#ef4444';
      status.textContent = 'Too much content for one QR code. Shorten the text or switch to a shorter content type.';
    }
  }

  function scheduleRender() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(render, 90);
  }

  container.addEventListener('input', (e) => {
    const target = e.target;
    if (!target || !target.id) return;
    if (['qr-margin', 'qr-size', 'qr-logo-size', 'qr-fg', 'qr-bg'].includes(target.id)) {
      if (target.id === 'qr-margin') q('#qr-margin-val').textContent = target.value;
      if (target.id === 'qr-size') q('#qr-size-val').textContent = `${target.value} px`;
      if (target.id === 'qr-logo-size') q('#qr-logo-val').textContent = `${target.value}%`;
      if (target.id === 'qr-fg' || target.id === 'qr-bg') updateContrast();
    }
    scheduleRender();
  });

  container.addEventListener('change', (e) => {
    if (e.target && e.target.matches('select, input[type="file"], input[type="checkbox"]')) scheduleRender();
  });

  q('#qr-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-mode]');
    if (!btn) return;
    mode = btn.dataset.mode;
    q('#qr-tabs')
      .querySelectorAll('button')
      .forEach((b) => b.classList.toggle('active', b === btn));
    container.querySelectorAll('[data-group]').forEach((group) => {
      group.classList.toggle('hidden', group.dataset.group !== mode);
    });
    render();
  });

  container.querySelectorAll('button[data-fg]').forEach((swatch) => {
    swatch.addEventListener('click', () => {
      q('#qr-fg').value = swatch.dataset.fg;
      q('#qr-bg').value = swatch.dataset.bg;
      updateContrast();
      render();
    });
  });

  q('#qr-logo').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      logoDataUrl = reader.result;
      const img = new Image();
      img.onload = () => {
        logoImg = img;
        render();
      };
      img.onerror = () => {
        q('#qr-status').textContent = 'That image could not be read. Try a PNG, JPG or SVG file.';
      };
      img.src = logoDataUrl;
    };
    reader.readAsDataURL(file);
  });

  q('#qr-logo-clear').addEventListener('click', () => {
    logoImg = null;
    logoDataUrl = null;
    q('#qr-logo').value = '';
    render();
  });

  q('#qr-png').addEventListener('click', () => {
    const payload = getPayload();
    if (!payload) {
      q('#qr-status').textContent = 'Add some content before downloading.';
      return;
    }
    try {
      const size = Number(q('#qr-size').value);
      const opts = currentOptions();
      const ecc = logoImg ? 'H' : q('#qr-ecc').value;
      const qr = encode(payload, { ecc, border: 0 });
      const canvas = document.createElement('canvas');
      drawQR(canvas, size, qr, opts);
      const blob = canvasToBlob(canvas);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kilotools-${qrTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${size}px.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err) {
      q('#qr-status').textContent = 'Could not export this QR code. Try shorter content.';
    }
  });

  q('#qr-svg').addEventListener('click', () => {
    const payload = getPayload();
    if (!payload) {
      q('#qr-status').textContent = 'Add some content before downloading.';
      return;
    }
    try {
      const opts = currentOptions();
      const ecc = logoImg ? 'H' : q('#qr-ecc').value;
      const qr = encode(payload, { ecc, border: 0 });
      const svg = buildSVG(qr, opts, Number(q('#qr-size').value));
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kilotools-qr-code.svg';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err) {
      q('#qr-status').textContent = 'Could not export SVG for this content.';
    }
  });

  q('#qr-copy').addEventListener('click', async () => {
    const canvas = q('#qr-canvas');
    const status = q('#qr-status');
    if (!getPayload()) {
      status.textContent = 'Add some content before copying.';
      return;
    }
    if (!navigator.clipboard || !window.ClipboardItem) {
      status.textContent = 'Clipboard images are not supported in this browser. Use Download PNG instead.';
      return;
    }
    try {
      const blob = canvasToBlob(canvas);
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Copied to clipboard.';
    } catch (err) {
      status.style.color = '#ef4444';
      status.textContent = 'Copy blocked by the browser. Use Download PNG instead.';
    }
  });

  render();
}
