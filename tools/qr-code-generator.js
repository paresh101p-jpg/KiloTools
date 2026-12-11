import { encode } from './vendor/uqr.mjs';

const MODES = [
  { id: 'url', label: 'URL / Text' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'email', label: 'Email' },
  { id: 'sms', label: 'SMS' },
  { id: 'vcard', label: 'vCard' },
  { id: 'social', label: 'Social' }
];

const SOCIAL = [
  {
    id: 'instagram',
    name: 'Instagram',
    chip: 'IG',
    fg: '#c13584',
    bg: '#fff5fa',
    cta: 'Follow on Instagram',
    hint: 'username without @',
    actions: [
      { id: 'profile', label: 'Profile link', build: (h) => `https://instagram.com/${h}` },
      { id: 'dm', label: 'Direct message', build: (h) => `https://ig.me/m/${h}` },
      { id: 'post', label: 'Post or reel URL', build: (h) => (/^https?:/i.test(h) ? h : `https://instagram.com/p/${h}`) }
    ]
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    chip: 'WA',
    fg: '#128c7e',
    bg: '#f0fdf9',
    cta: 'Chat on WhatsApp',
    hint: 'phone with country code',
    actions: [
      {
        id: 'chat',
        label: 'Chat link',
        build: (h, msg) => `https://wa.me/${h.replace(/\D/g, '')}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`
      },
      { id: 'channel', label: 'Channel link', build: (h) => `https://whatsapp.com/channel/${h}` },
      {
        id: 'share',
        label: 'Share a message',
        build: (h, msg) => `https://wa.me/?text=${encodeURIComponent(msg || h || 'Scan me')}`
      }
    ]
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    chip: 'TT',
    fg: '#010101',
    bg: '#f6f6f6',
    cta: 'Follow on TikTok',
    hint: 'username without @',
    actions: [
      { id: 'profile', label: 'Profile link', build: (h) => `https://tiktok.com/@${h}` },
      { id: 'video', label: 'Video URL', build: (h) => (/^https?:/i.test(h) ? h : `https://vm.tiktok.com/${h}`) }
    ]
  },
  {
    id: 'youtube',
    name: 'YouTube',
    chip: 'YT',
    fg: '#c4302b',
    bg: '#fff5f4',
    cta: 'Subscribe on YouTube',
    hint: 'handle without @',
    actions: [
      { id: 'channel', label: 'Channel link', build: (h) => `https://youtube.com/@${h}` },
      { id: 'subscribe', label: 'Subscribe link', build: (h) => `https://youtube.com/@${h}?sub_confirmation=1` },
      { id: 'video', label: 'Video URL', build: (h) => (/^https?:/i.test(h) ? h : `https://youtu.be/${h}`) }
    ]
  },
  {
    id: 'facebook',
    name: 'Facebook',
    chip: 'FB',
    fg: '#1877f2',
    bg: '#f3f8ff',
    cta: 'Visit our Facebook page',
    hint: 'page or profile name',
    actions: [
      { id: 'page', label: 'Page link', build: (h) => `https://facebook.com/${h}` },
      { id: 'messenger', label: 'Messenger chat', build: (h) => `https://m.me/${h}` },
      { id: 'group', label: 'Group link', build: (h) => `https://facebook.com/groups/${h}` }
    ]
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    chip: 'X',
    fg: '#0f1419',
    bg: '#f7f9f9',
    cta: 'Follow us on X',
    hint: 'handle without @',
    actions: [
      { id: 'profile', label: 'Profile link', build: (h) => `https://x.com/${h}` },
      { id: 'dm', label: 'Direct message', build: (h) => `https://x.com/messages/compose?recipient_id=${encodeURIComponent(h)}` },
      { id: 'post', label: 'Post URL', build: (h) => (/^https?:/i.test(h) ? h : `https://x.com/i/status/${h}`) }
    ]
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    chip: 'IN',
    fg: '#0a66c2',
    bg: '#f2f8ff',
    cta: 'Connect on LinkedIn',
    hint: 'profile or company slug',
    actions: [
      { id: 'profile', label: 'Personal profile', build: (h) => `https://linkedin.com/in/${h}` },
      { id: 'company', label: 'Company page', build: (h) => `https://linkedin.com/company/${h}` },
      { id: 'post', label: 'Post URL', build: (h) => (/^https?:/i.test(h) ? h : `https://linkedin.com/feed/update/${h}`) }
    ]
  },
  {
    id: 'telegram',
    name: 'Telegram',
    chip: 'TG',
    fg: '#229ed9',
    bg: '#f1fbff',
    cta: 'Join us on Telegram',
    hint: 'channel or username',
    actions: [
      { id: 'channel', label: 'Channel link', build: (h) => `https://t.me/${h}` },
      { id: 'share', label: 'Share a link', build: (h, msg) => `https://t.me/share/url?url=${encodeURIComponent(/^https?:/i.test(h) ? h : 'https://toolsmaya.com')}&text=${encodeURIComponent(msg || '')}` }
    ]
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    chip: 'PT',
    fg: '#b7081b',
    bg: '#fff5f6',
    cta: 'Save us on Pinterest',
    hint: 'username or pin URL',
    actions: [
      { id: 'profile', label: 'Profile link', build: (h) => `https://pinterest.com/${h}` },
      { id: 'pin', label: 'Pin URL', build: (h) => (/^https?:/i.test(h) ? h : `https://pinterest.com/pin/${h}`) }
    ]
  }
];

const VC_ALIASES = {
  first: ['first name', 'firstname', 'first', 'given name', 'givenname', 'fname'],
  last: ['last name', 'lastname', 'last', 'surname', 'family name', 'lname'],
  org: ['company', 'organization', 'organisation', 'org', 'business'],
  title: ['job title', 'title', 'role', 'position', 'designation'],
  phone: ['phone', 'mobile', 'cell', 'telephone', 'phone number', 'whatsapp'],
  email: ['email', 'e-mail', 'mail', 'email address'],
  url: ['website', 'url', 'web', 'site', 'website url', 'link']
};

const PRESETS = [
  { name: 'Classic', fg: '#0f172a', bg: '#ffffff' },
  { name: 'Emerald', fg: '#065f46', bg: '#ecfdf5' },
  { name: 'Navy', fg: '#1e3a8a', bg: '#eff6ff' },
  { name: 'Berry', fg: '#831843', bg: '#fdf2f8' },
  { name: 'Ink', fg: '#000000', bg: '#ffffff' }
];

const FRAME_PRESETS = ['Scan Me', 'Visit Website', 'Free Wi-Fi', 'View Menu', 'Book Now', 'Contact Us'];
const LIB_KEY = 'toolsmaya.qr.library.v1';
const OPT_KEY = 'toolsmaya.qr.options.v1';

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

function diamondD(cx, cy, r) {
  return `M${f(cx)},${f(cy - r)}L${f(cx + r)},${f(cy)}L${f(cx)},${f(cy + r)}L${f(cx - r)},${f(cy)}z`;
}

function moduleD(x, y, cell, style) {
  if (style === 'dots') return circleD(x + cell / 2, y + cell / 2, cell * 0.46);
  if (style === 'diamond') return diamondD(x + cell / 2, y + cell / 2, cell * 0.55);
  if (style === 'smooth') return roundRectD(x, y, cell * 1.02, cell * 1.02, cell * 0.48);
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

function gradientPoints(angle, size) {
  const a = (angle * Math.PI) / 180;
  const c = size / 2;
  const dx = Math.cos(a) * (size / 2);
  const dy = Math.sin(a) * (size / 2);
  return { x1: c - dx, y1: c - dy, x2: c + dx, y2: c + dy, cx: c, cy: c, r: size * 0.62 };
}

function fillShape(ctx, d) {
  // jsdom has no Path2D; real browsers do. Tests only need the call not to throw.
  if (typeof Path2D === 'function') ctx.fill(new Path2D(d));
}

function fgPaint(ctx, px, opts) {
  if (opts.fillType === 'linear') {
    const p = gradientPoints(opts.angle, px);
    const g = ctx.createLinearGradient(p.x1, p.y1, p.x2, p.y2);
    g.addColorStop(0, opts.fg);
    g.addColorStop(1, opts.fg2);
    return g;
  }
  if (opts.fillType === 'radial' && typeof ctx.createRadialGradient === 'function') {
    const p = gradientPoints(opts.angle, px);
    const g = ctx.createRadialGradient(p.cx, p.cy, px * 0.05, p.cx, p.cy, p.r);
    g.addColorStop(0, opts.fg);
    g.addColorStop(1, opts.fg2);
    return g;
  }
  return opts.fg;
}

function drawQR(canvas, px, qr, opts, bgOverride) {
  canvas.width = px;
  canvas.height = px;
  const ctx = canvas.getContext('2d');
  const bg = bgOverride || opts.bg;
  ctx.clearRect(0, 0, px, px);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, px, px);

  const { modules, eyes, cell } = collectShapes(qr, opts, px);

  ctx.fillStyle = fgPaint(ctx, px, opts);
  fillShape(ctx, modules);

  eyes.forEach((shape) => {
    if (shape.fill === 'fg') ctx.fillStyle = fgPaint(ctx, px, opts);
    else ctx.fillStyle = bg;
    fillShape(ctx, shape.d);
  });

  if (opts.logo && opts.logo.naturalWidth) {
    const side = qr.size * cell * opts.logoScale;
    const bx = (px - side) / 2;
    const by = (px - side) / 2;
    const pad = side * 0.1;
    ctx.fillStyle = bg;
    fillShape(ctx, roundRectD(bx - pad, by - pad, side + pad * 2, side + pad * 2, side * 0.16));
    const inner = side;
    const scale = Math.min(inner / opts.logo.naturalWidth, inner / opts.logo.naturalHeight);
    const w = opts.logo.naturalWidth * scale;
    const h = opts.logo.naturalHeight * scale;
    ctx.drawImage(opts.logo, (px - w) / 2, (px - h) / 2, w, h);
  }
}

function buildSVG(qr, opts, px, translate) {
  const { modules, eyes, cell } = collectShapes(qr, opts, px);
  const n = qr.size;
  let defs = '';
  let paint = opts.fg;
  if (opts.fillType === 'linear' || opts.fillType === 'radial') {
    const p = gradientPoints(opts.angle, px);
    if (opts.fillType === 'linear') {
      defs = `<linearGradient id="qrfg" gradientUnits="userSpaceOnUse" x1="${f(p.x1)}" y1="${f(p.y1)}" x2="${f(p.x2)}" y2="${f(p.y2)}"><stop offset="0" stop-color="${opts.fg}"/><stop offset="1" stop-color="${opts.fg2}"/></linearGradient>`;
    } else {
      defs = `<radialGradient id="qrfg" gradientUnits="userSpaceOnUse" cx="${f(p.cx)}" cy="${f(p.cy)}" r="${f(p.r)}"><stop offset="0" stop-color="${opts.fg}"/><stop offset="1" stop-color="${opts.fg2}"/></radialGradient>`;
    }
    paint = 'url(#qrfg)';
  }

  let body = `<rect width="${px}" height="${px}" fill="${opts.bg}"/>`;
  body += `<path d="${modules}" fill="${paint}"/>`;
  eyes.forEach((shape) => {
    body += `<path d="${shape.d}" fill="${shape.fill === 'fg' ? paint : opts.bg}"/>`;
  });
  if (opts.logoDataUrl) {
    const side = n * cell * opts.logoScale;
    const bx = (px - side) / 2;
    const by = (px - side) / 2;
    const pad = side * 0.1;
    body += `<rect x="${f(bx - pad)}" y="${f(by - pad)}" width="${f(side + pad * 2)}" height="${f(side + pad * 2)}" rx="${f(side * 0.16)}" fill="${opts.bg}"/>`;
    body += `<image x="${f(bx)}" y="${f(by)}" width="${f(side)}" height="${f(side)}" preserveAspectRatio="xMidYMid meet" href="${opts.logoDataUrl}"/>`;
  }

  return {
    defs,
    body: translate ? `<g transform="translate(${f(translate.x)},${f(translate.y)})">${body}</g>` : body
  };
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function layoutFrame(qrPx, style) {
  const pad = Math.round(qrPx * 0.06);
  const barH = Math.round(qrPx * 0.16);
  const W = qrPx + pad * 2;
  const H = qrPx + pad * 2 + barH;
  const bar = { x: pad, y: qrPx + pad + barH * 0.12, w: W - pad * 2, h: barH * 0.76 };
  if (style === 'banner') return { W, H, qrX: pad, qrY: pad + barH, barH, pad, bar: { x: pad, y: pad + barH * 0.12, w: W - pad * 2, h: barH * 0.76 } };
  return { W, H, qrX: pad, qrY: pad, barH, pad, bar };
}

function roundRectPath(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBar(ctx, L, frame) {
  const style = frame.style;
  const text = (frame.text || 'SCAN ME').trim() || 'SCAN ME';
  if (style === 'card') {
    ctx.fillStyle = frame.color;
    ctx.fillRect(0, 0, L.W, L.H);
  } else if (style === 'border') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, L.W, L.H);
    const inset = L.pad * 0.35;
    ctx.strokeStyle = frame.color;
    ctx.lineWidth = L.pad * 0.55;
    roundRectPath(ctx, inset, inset, L.W - inset * 2, L.H - inset * 2, L.pad * 1.4);
    ctx.stroke();
  } else if (style === 'badge') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, L.W, L.H);
    ctx.fillStyle = frame.color;
    roundRectPath(ctx, L.bar.x, L.bar.y, L.bar.w, L.bar.h, L.bar.h / 2);
    ctx.fill();
  } else {
    // banner
    ctx.fillStyle = frame.color;
    ctx.fillRect(0, 0, L.W, L.H);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    roundRectPath(ctx, L.bar.x, L.bar.y, L.bar.w, L.bar.h, L.bar.h * 0.35);
    ctx.fill();
  }

  let size = Math.round(L.bar.h * 0.56);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${size}px system-ui, -apple-system, sans-serif`;
  const maxW = L.bar.w * 0.86;
  while (ctx.measureText(text).width > maxW && size > 8) {
    size -= 2;
    ctx.font = `800 ${size}px system-ui, -apple-system, sans-serif`;
  }
  ctx.fillStyle = frame.textColor;
  ctx.fillText(text, L.bar.x + L.bar.w / 2, L.bar.y + L.bar.h / 2);
}

function renderCode(canvas, qrPx, qr, opts, frame) {
  if (!frame || !frame.enabled) {
    drawQR(canvas, qrPx, qr, opts);
    return;
  }
  const L = layoutFrame(qrPx, frame.style);
  canvas.width = L.W;
  canvas.height = L.H;
  const ctx = canvas.getContext('2d');
  const off = document.createElement('canvas');
  drawQR(off, qrPx, qr, opts);
  drawBar(ctx, L, frame);
  ctx.drawImage(off, L.qrX, L.qrY);
}

function buildFramedSVG(qr, opts, qrPx, frame) {
  const L = layoutFrame(qrPx, frame.style);
  const inner = buildSVG(qr, opts, qrPx, { x: L.qrX, y: L.qrY });
  const text = escapeXml((frame.text || 'SCAN ME').trim() || 'SCAN ME');
  let body = '';
  if (frame.style === 'card') {
    body += `<rect width="${L.W}" height="${L.H}" fill="${frame.color}"/>`;
  } else if (frame.style === 'border') {
    const inset = L.pad * 0.35;
    body += `<rect width="${L.W}" height="${L.H}" fill="#ffffff"/>`;
    body += `<rect x="${f(inset)}" y="${f(inset)}" width="${f(L.W - inset * 2)}" height="${f(L.H - inset * 2)}" rx="${f(L.pad * 1.4)}" fill="none" stroke="${frame.color}" stroke-width="${f(L.pad * 0.55)}"/>`;
  } else if (frame.style === 'badge') {
    body += `<rect width="${L.W}" height="${L.H}" fill="#ffffff"/>`;
    body += `<rect x="${f(L.bar.x)}" y="${f(L.bar.y)}" width="${f(L.bar.w)}" height="${f(L.bar.h)}" rx="${f(L.bar.h / 2)}" fill="${frame.color}"/>`;
  } else {
    body += `<rect width="${L.W}" height="${L.H}" fill="${frame.color}"/>`;
  }
  const size = Math.round(L.bar.h * 0.56);
  const fitted = Math.max(8, Math.min(size, Math.floor((L.bar.w * 0.86) / Math.max(1, text.length * 0.58))));
  body += inner.body;
  body += `<text x="${f(L.bar.x + L.bar.w / 2)}" y="${f(L.bar.y + L.bar.h / 2)}" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="${fitted}" font-weight="800" fill="${frame.textColor}" text-anchor="middle" dominant-baseline="central">${text}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${L.W}" height="${L.H}" viewBox="0 0 ${L.W} ${L.H}"><defs>${inner.defs}</defs>${body}</svg>`;
}

function buildExportSVG(qr, opts, qrPx, frame) {
  if (frame && frame.enabled) return buildFramedSVG(qr, opts, qrPx, frame);
  const inner = buildSVG(qr, opts, qrPx);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${qrPx}" height="${qrPx}" viewBox="0 0 ${qrPx} ${qrPx}"><defs>${inner.defs}</defs>${inner.body}</svg>`;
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
  let dataUrl = null;
  try {
    dataUrl = canvas.toDataURL('image/png');
  } catch {
    dataUrl = null;
  }
  if (!dataUrl || typeof dataUrl.split !== 'function' || dataUrl.indexOf(',') === -1) {
    throw new Error('Canvas export is not available in this browser.');
  }
  const binary = atob(dataUrl.split(',')[1]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: 'image/png' });
}

function downloadCanvasPNG(canvas, name) {
  try {
    const blob = canvasToBlob(canvas);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  } catch {
    return false;
  }
}

const field = (id, label, type = 'text', extra = '') =>
  `<label style="font-size:0.82rem;">${label}<input id="${id}" type="${type}" style="${inputStyle}" ${extra} /></label>`;

function loadLibrary() {
  try {
    const list = JSON.parse(localStorage.getItem(LIB_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveLibrary(list) {
  try {
    localStorage.setItem(LIB_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    /* storage full or blocked — library stays session-only */
  }
}

function parseBulk(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/\s*[|,;\t]\s*/).filter((p) => p !== '');
      const text = parts[0];
      const label = parts.slice(1).join(' ').trim();
      return { text, label: label || text };
    })
    .filter((row) => row.text);
}

function cleanHandle(value) {
  return String(value || '')
    .trim()
    .replace(/^@+/, '')
    .replace(/^https?:\/\/[^/]+\/?/i, '')
    .replace(/\/+$/, '');
}

function socialById(id) {
  return SOCIAL.find((p) => p.id === id) || SOCIAL[0];
}

function buildSocialUrl(platformId, actionId, handleRaw, message) {
  const platform = socialById(platformId);
  const action = platform.actions.find((a) => a.id === actionId) || platform.actions[0];
  const handle = /^https?:\/\//i.test(String(handleRaw || '').trim())
    ? String(handleRaw).trim()
    : cleanHandle(handleRaw);
  if (!handle) return '';
  return action.build(handle, String(message || '').trim());
}

function addUtmTags(url, params) {
  const pairs = Object.entries(params).filter(([, v]) => String(v || '').trim() !== '');
  if (!pairs.length || !url) return url;
  try {
    const u = new URL(url, /^[a-z]+:\/\//i.test(url) ? undefined : 'https://example.invalid');
    pairs.forEach(([k, v]) => u.searchParams.set(k, String(v).trim()));
    return /^[a-z]+:\/\//i.test(url) ? u.toString() : u.pathname + u.search;
  } catch {
    const sep = url.includes('?') ? '&' : '?';
    return `${url}${sep}${pairs.map(([k, v]) => `${k}=${encodeURIComponent(String(v).trim())}`).join('&')}`;
  }
}

function compactLink(url, keepUtm) {
  try {
    const u = new URL(url);
    const junk = /^(fbclid|gclid|dclid|msclkid|igshid|mc_cid|mc_eid|_ga|yclid|si|ref|ref_src)$/i;
    const drop = [];
    u.searchParams.forEach((_value, key) => {
      if (junk.test(key)) drop.push(key);
      else if (!keepUtm && /^utm_/i.test(key)) drop.push(key);
    });
    drop.forEach((key) => u.searchParams.delete(key));
    u.hostname = u.hostname.replace(/^www\./i, '');
    let out = u.toString();
    if (u.pathname === '/' && !u.search && !u.hash) out = out.replace(/\/$/, '');
    return out;
  } catch {
    return url;
  }
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const source = String(text || '');
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"' && source[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (ch !== '\r') {
      cell += ch;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

function vcardPayload(record) {
  const first = (record.first || '').trim();
  const last = (record.last || '').trim();
  if (!first && !last) return '';
  const clean = (value) => String(value || '').replace(/\r?\n/g, '\\n').trim();
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${clean(last)};${clean(first)};;;`, `FN:${`${first} ${last}`.trim()}`];
  if (record.org) lines.push(`ORG:${clean(record.org)}`);
  if (record.title) lines.push(`TITLE:${clean(record.title)}`);
  if (record.phone) lines.push(`TEL;TYPE=CELL:${clean(record.phone)}`);
  if (record.email) lines.push(`EMAIL:${clean(record.email)}`);
  if (record.url) lines.push(`URL:${clean(record.url)}`);
  lines.push('END:VCARD');
  return lines.join('\n');
}

function parseContactBulk(text) {
  const rows = parseCsv(text);
  if (!rows.length) return [];
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const mapped = header.map((h) => Object.keys(VC_ALIASES).find((key) => VC_ALIASES[key].includes(h)) || '');
  const hasHeader = mapped.some(Boolean);
  const keys = hasHeader ? mapped : ['first', 'last', 'org', 'title', 'phone', 'email', 'url'];
  const dataRows = hasHeader ? rows.slice(1) : rows;
  return dataRows
    .map((row) => {
      const record = {};
      keys.forEach((key, index) => {
        if (key) record[key] = (row[index] || '').trim();
      });
      const payload = vcardPayload(record);
      if (!payload) return null;
      const label = `${record.first || ''} ${record.last || ''}`.trim() || record.org || record.email || record.phone || 'Contact';
      return { text: payload, label };
    })
    .filter(Boolean);
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:18px;width:100%;">
      <div id="qr-view-tabs" style="display:flex;flex-wrap:wrap;gap:6px;min-width:0;max-width:100%;">
        <button type="button" class="cat-tab active" data-view="single">Single QR</button>
        <button type="button" class="cat-tab" data-view="bulk">Bulk (CSV)</button>
        <button type="button" class="cat-tab" data-view="library">Saved &amp; Editable</button>
      </div>

      <div data-view-panel="single" style="display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));align-items:start;">

        <div style="display:grid;gap:14px;min-width:0;grid-template-columns:minmax(0,1fr);">
          <div id="qr-tabs" style="display:flex;flex-wrap:wrap;gap:6px;min-width:0;max-width:100%;">
            ${MODES.map(
              (m) =>
                `<button type="button" class="cat-tab ${m.id === 'url' ? 'active' : ''}" data-mode="${m.id}">${m.label}</button>`
            ).join('')}
          </div>

          <div id="qr-fields" style="display:grid;gap:10px;min-width:0;max-width:100%;">
            <div data-group="url" style="display:grid;gap:10px;min-width:0;max-width:100%;">
              <label style="font-size:0.82rem;">Website URL or plain text
                <textarea id="qr-url" rows="3" style="${inputStyle}resize:vertical;">https://toolsmaya.com</textarea>
              </label>
              <div style="display:grid;gap:10px;padding:12px;border:1px solid var(--border-outer);border-radius:10px;">
                <label style="font-size:0.82rem;display:flex;align-items:center;gap:8px;font-weight:600;">
                  <input id="qr-utm-on" type="checkbox" /> Add UTM campaign tags
                </label>
                <div id="qr-utm-fields" class="hidden" style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));">
                  ${field('qr-utm-source', 'Source', 'text', 'placeholder="instagram"')}
                  ${field('qr-utm-medium', 'Medium', 'text', 'placeholder="qr"')}
                  ${field('qr-utm-campaign', 'Campaign', 'text', 'placeholder="menu-2026"')}
                  ${field('qr-utm-term', 'Term (optional)')}
                  ${field('qr-utm-content', 'Content (optional)', 'text', 'placeholder="table-tent"')}
                </div>
                <label style="font-size:0.82rem;display:flex;align-items:center;gap:8px;">
                  <input id="qr-compact-on" type="checkbox" /> Compact link (remove fbclid, gclid and other junk)
                </label>
                <div style="display:grid;gap:6px;min-width:0;">
                  <span style="font-size:0.78rem;color:var(--muted);">Final link encoded in the QR</span>
                  <textarea id="qr-final-link" rows="2" readonly style="${inputStyle}resize:vertical;font-family:ui-monospace,monospace;font-size:0.78rem;"></textarea>
                  <div><button id="qr-copy-link" class="btn-ghost btn-sm" type="button">Copy final link</button></div>
                </div>
              </div>
            </div>

            <div data-group="social" class="hidden" style="display:grid;gap:10px;min-width:0;max-width:100%;">
              <div id="qr-soc-chips" style="display:flex;flex-wrap:wrap;gap:6px;min-width:0;">
                ${SOCIAL.map(
                  (p) =>
                    `<button type="button" class="cat-tab ${p.id === 'instagram' ? 'active' : ''}" data-platform="${p.id}" title="${p.name}" style="font-size:0.75rem;">${p.chip} ${p.name}</button>`
                ).join('')}
              </div>
              <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));">
                <label style="font-size:0.82rem;">Action
                  <select id="qr-soc-action" style="${inputStyle}"></select>
                </label>
                <label style="font-size:0.82rem;">Handle or URL
                  <input id="qr-soc-handle" type="text" style="${inputStyle}" placeholder="username without @" autocomplete="off" />
                </label>
              </div>
              <label style="font-size:0.82rem;">Message or caption (optional)
                <textarea id="qr-soc-msg" rows="2" style="${inputStyle}resize:vertical;" maxlength="300"></textarea>
              </label>
              <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                <button id="qr-soc-brand" class="btn-ghost btn-sm" type="button">Apply brand colours + CTA</button>
              </div>
              <div style="display:grid;gap:6px;min-width:0;">
                <span style="font-size:0.78rem;color:var(--muted);">Final link encoded in the QR</span>
                <textarea id="qr-soc-url" rows="2" readonly style="${inputStyle}resize:vertical;font-family:ui-monospace,monospace;font-size:0.78rem;"></textarea>
                <div><button id="qr-soc-copy" class="btn-ghost btn-sm" type="button">Copy social link</button></div>
              </div>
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
              <label style="font-size:0.82rem;display:flex;align-items:center;gap:8px;">Color 1
                <input id="qr-fg" type="color" value="#0f172a" style="width:42px;height:32px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);padding:2px;" />
              </label>
              <label style="font-size:0.82rem;display:flex;align-items:center;gap:8px;">Color 2
                <input id="qr-fg2" type="color" value="#3b82f6" style="width:42px;height:32px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);padding:2px;" />
              </label>
              <label style="font-size:0.82rem;display:flex;align-items:center;gap:8px;">Background
                <input id="qr-bg" type="color" value="#ffffff" style="width:42px;height:32px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);padding:2px;" />
              </label>
            </div>
            <p id="qr-contrast" style="font-size:0.76rem;color:var(--muted);"></p>
          </div>

          <div style="display:grid;gap:10px;">
            <label style="font-size:0.82rem;">Fill style
              <select id="qr-fill" style="${inputStyle}">
                <option value="solid">Solid color</option>
                <option value="linear">Linear gradient</option>
                <option value="radial">Radial gradient</option>
              </select>
            </label>
            <label id="qr-angle-wrap" class="hidden" style="font-size:0.82rem;">Gradient angle: <strong id="qr-angle-val">45°</strong>
              <input id="qr-angle" type="range" min="0" max="360" step="5" value="45" style="width:100%" />
            </label>
            <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));">
              <label style="font-size:0.82rem;">Module style
                <select id="qr-module" style="${inputStyle}">
                  <option value="rounded">Rounded</option>
                  <option value="square">Square</option>
                  <option value="dots">Dots</option>
                  <option value="smooth">Smooth</option>
                  <option value="diamond">Diamond</option>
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

          <div style="display:grid;gap:10px;padding:12px;border:1px solid var(--border-outer);border-radius:10px;">
            <label style="font-size:0.82rem;display:flex;align-items:center;gap:8px;font-weight:600;">
              <input id="qr-frame-on" type="checkbox" /> Add a frame with call-to-action text
            </label>
            <div id="qr-frame-fields" class="hidden" style="display:grid;gap:10px;">
              <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));">
                <label style="font-size:0.82rem;">Frame style
                  <select id="qr-frame-style" style="${inputStyle}">
                    <option value="card">Card with bottom bar</option>
                    <option value="banner">Top banner</option>
                    <option value="badge">Rounded badge</option>
                    <option value="border">Thick border</option>
                  </select>
                </label>
                <label style="font-size:0.82rem;">CTA preset
                  <select id="qr-frame-preset" style="${inputStyle}">
                    ${FRAME_PRESETS.map((t) => `<option value="${t}">${t}</option>`).join('')}
                    <option value="custom">Custom text…</option>
                  </select>
                </label>
              </div>
              <div id="qr-frame-text-wrap" class="hidden">${field('qr-frame-text', 'Custom CTA text', 'text', 'maxlength="24"')}</div>
              <div style="display:flex;flex-wrap:wrap;gap:12px;">
                <label style="font-size:0.82rem;display:flex;align-items:center;gap:8px;">Frame color
                  <input id="qr-frame-color" type="color" value="#0f172a" style="width:42px;height:32px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);padding:2px;" />
                </label>
                <label style="font-size:0.82rem;display:flex;align-items:center;gap:8px;">Text color
                  <input id="qr-frame-text-color" type="color" value="#ffffff" style="width:42px;height:32px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);padding:2px;" />
                </label>
              </div>
            </div>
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
          <div id="qr-downloads" style="display:grid;gap:4px;font-size:0.75rem;min-width:0;overflow-wrap:anywhere;"></div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            <span class="badge-local">No expiry</span>
            <span class="badge-local">Unlimited scans</span>
            <span class="badge-local">100% local</span>
          </div>
          <div id="qr-meta" style="font-size:0.78rem;color:var(--muted);"></div>
          <p id="qr-status" style="font-size:0.8rem;color:#ef4444;min-height:1.1em;margin:0;"></p>
        </div>
      </div>

      <div data-view-panel="bulk" class="hidden" style="display:grid;gap:14px;min-width:0;">
        <p style="margin:0;font-size:0.85rem;color:var(--muted);">Paste one link per line, or CSV rows like <code>https://example.com,Product page</code>. Switch to contacts CSV to turn a spreadsheet of people into vCard QR codes. Your current colours, gradient and shapes are used for every code.</p>
        <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));">
          <label style="font-size:0.82rem;">Input format
            <select id="qr-bulk-format" style="${inputStyle}">
              <option value="links">Links or text (one per line)</option>
              <option value="vcard">Contacts CSV (vCard codes)</option>
            </select>
          </label>
          <label style="font-size:0.82rem;">Batch size
            <select id="qr-bulk-size" style="${inputStyle}">
              <option value="512">512 px</option>
              <option value="1024" selected>1024 px</option>
              <option value="2048">2048 px</option>
            </select>
          </label>
        </div>
        <label style="font-size:0.82rem;">Bulk input
          <textarea id="qr-bulk-input" rows="8" placeholder="https://example.com,Home&#10;https://example.com/menu,Menu" style="${inputStyle}resize:vertical;font-family:ui-monospace,monospace;"></textarea>
        </label>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button id="qr-bulk-generate" class="btn-primary">Generate codes</button>
          <button id="qr-bulk-sheet" class="btn-ghost">Download sheet PNG</button>
          <button id="qr-bulk-all" class="btn-ghost">Download all PNGs</button>
          <button id="qr-bulk-template" class="btn-ghost">Contacts CSV template</button>
          <button id="qr-bulk-clear" class="btn-ghost">Clear</button>
        </div>
        <div id="qr-bulk-progress" style="height:6px;border-radius:999px;background:var(--border-outer);overflow:hidden;"><div id="qr-bulk-bar" style="height:100%;width:0%;background:var(--accent, #2563eb);transition:width 0.2s;"></div></div>
        <p id="qr-bulk-status" style="margin:0;font-size:0.8rem;color:var(--muted);min-height:1.1em;"></p>
        <div id="qr-bulk-grid" style="display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));"></div>
      </div>

      <div data-view-panel="library" class="hidden" style="display:grid;gap:14px;min-width:0;">
        <div style="display:grid;gap:8px;padding:12px;border:1px solid var(--border-outer);border-radius:10px;">
          <p style="margin:0;font-size:0.85rem;color:var(--muted);">Save a finished design, then load it later to change the link and export again — the styling stays the same. Saved only in this browser; nothing uploads.</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:end;">
            <label style="font-size:0.82rem;flex:1 1 180px;min-width:0;">Design name
              <input id="qr-lib-name" type="text" placeholder="Menu table tents" style="${inputStyle}" maxlength="40" />
            </label>
            <button id="qr-lib-save" class="btn-primary">Save current design</button>
          </div>
          <p id="qr-lib-status" style="margin:0;font-size:0.8rem;color:var(--muted);min-height:1.1em;"></p>
        </div>
        <div id="qr-lib-list" style="display:grid;gap:10px;min-width:0;"></div>
      </div>
    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  let mode = 'url';
  let view = 'single';
  let logoImg = null;
  let logoDataUrl = null;
  let debounceTimer = null;
  let bulkItems = [];
  let socialPlatform = 'instagram';
  let socialAction = 'profile';

  const qrTitle = 'QR Code Generator';

  function buildFinalUrl() {
    const raw = (q('#qr-url') ? q('#qr-url').value : '').trim();
    if (!raw) return '';
    const looksLikeUrl = /^https?:\/\//i.test(raw) || /^[\w-]+(\.[\w-]+)+(\/|$|\?)/.test(raw);
    if (!looksLikeUrl) return raw;
    const utmOn = q('#qr-utm-on') ? q('#qr-utm-on').checked : false;
    let out = q('#qr-compact-on') && q('#qr-compact-on').checked ? compactLink(raw, utmOn) : raw;
    if (utmOn) {
      out = addUtmTags(out, {
        utm_source: q('#qr-utm-source').value,
        utm_medium: q('#qr-utm-medium').value,
        utm_campaign: q('#qr-utm-campaign').value,
        utm_term: q('#qr-utm-term').value,
        utm_content: q('#qr-utm-content').value
      });
    }
    return out;
  }

  function buildSocialPayload() {
    return buildSocialUrl(socialPlatform, socialAction, q('#qr-soc-handle').value, q('#qr-soc-msg').value);
  }

  function getPayload() {
    const val = (id) => (q(`#${id}`) ? q(`#${id}`).value : '');
    if (mode === 'url') return buildFinalUrl();

    if (mode === 'social') return buildSocialPayload();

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
      fg2: q('#qr-fg2').value,
      bg: q('#qr-bg').value,
      fillType: q('#qr-fill').value,
      angle: Number(q('#qr-angle').value),
      moduleStyle: q('#qr-module').value,
      eyeStyle: q('#qr-eye').value,
      margin: Number(q('#qr-margin').value),
      logoScale: Number(q('#qr-logo-size').value) / 100,
      logo: logoImg,
      logoDataUrl
    };
  }

  function currentFrame() {
    const preset = q('#qr-frame-preset').value;
    return {
      enabled: q('#qr-frame-on').checked,
      style: q('#qr-frame-style').value,
      text: preset === 'custom' ? q('#qr-frame-text').value : preset,
      color: q('#qr-frame-color').value,
      textColor: q('#qr-frame-text-color').value
    };
  }

  function activeEcc() {
    return logoImg ? 'H' : q('#qr-ecc').value;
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

  function persistOptions() {
    try {
      const o = currentOptions();
      const frame = currentFrame();
      localStorage.setItem(
        OPT_KEY,
        JSON.stringify({
          fg: o.fg,
          fg2: o.fg2,
          bg: o.bg,
          fillType: o.fillType,
          angle: o.angle,
          moduleStyle: o.moduleStyle,
          eyeStyle: o.eyeStyle,
          margin: o.margin,
          frame
        })
      );
    } catch {
      /* ignore storage errors */
    }
  }

  function restoreOptions() {
    try {
      const saved = JSON.parse(localStorage.getItem(OPT_KEY) || 'null');
      if (!saved) return;
      const set = (id, value) => {
        const el = q(`#${id}`);
        if (el && value !== undefined && value !== null) el.value = value;
      };
      ['fg', 'fg2', 'bg', 'fillType', 'angle', 'moduleStyle', 'eyeStyle', 'margin'].forEach((k) => set(`qr-${k}`, saved[k]));
      if (saved.frame) {
        q('#qr-frame-on').checked = !!saved.frame.enabled;
        set('qr-frame-style', saved.frame.style);
        set('qr-frame-color', saved.frame.color);
        set('qr-frame-text-color', saved.frame.textColor);
        const presetSelect = q('#qr-frame-preset');
        if (FRAME_PRESETS.includes(saved.frame.text)) {
          presetSelect.value = saved.frame.text;
        } else if (saved.frame.text) {
          presetSelect.value = 'custom';
          set('qr-frame-text', saved.frame.text);
        }
      }
      q('#qr-angle-val').textContent = `${saved.angle || 45}°`;
      q('#qr-margin-val').textContent = saved.margin ?? 4;
      q('#qr-fill').dispatchEvent(new Event('input', { bubbles: false }));
    } catch {
      /* ignore corrupt preferences */
    }
  }

  function syncFillControls() {
    const gradient = q('#qr-fill').value !== 'solid';
    q('#qr-angle-wrap').classList.toggle('hidden', !gradient);
  }

  function syncFrameControls() {
    q('#qr-frame-fields').classList.toggle('hidden', !q('#qr-frame-on').checked);
    q('#qr-frame-text-wrap').classList.toggle('hidden', q('#qr-frame-preset').value !== 'custom');
  }

  function syncUtmControls() {
    q('#qr-utm-fields').classList.toggle('hidden', !q('#qr-utm-on').checked);
  }

  function renderSocialActions() {
    const platform = socialById(socialPlatform);
    const select = q('#qr-soc-action');
    select.innerHTML = platform.actions.map((a) => `<option value="${a.id}">${a.label}</option>`).join('');
    if (!platform.actions.some((a) => a.id === socialAction)) socialAction = platform.actions[0].id;
    select.value = socialAction;
    q('#qr-soc-handle').placeholder = platform.hint;
    q('#qr-soc-chips')
      .querySelectorAll('button[data-platform]')
      .forEach((btn) => btn.classList.toggle('active', btn.dataset.platform === socialPlatform));
  }

  function syncLinkPreviews() {
    const finalLink = q('#qr-final-link');
    if (finalLink) finalLink.value = buildFinalUrl();
    const socialUrl = q('#qr-soc-url');
    if (socialUrl) socialUrl.value = buildSocialPayload();
  }

  function render() {
    const canvas = q('#qr-canvas');
    const status = q('#qr-status');
    const payload = getPayload();
    updateContrast();
    syncLinkPreviews();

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
    const ecc = activeEcc();
    const frame = currentFrame();

    try {
      const qr = encode(payload, { ecc, border: 0 });
      renderCode(canvas, 600, qr, opts, frame);
      q('#qr-meta').textContent = `${qr.size}×${qr.size} modules · v${qr.version} · ECC ${ecc} · ${payload.length} characters${frame.enabled ? ' · framed' : ''}`;
      status.textContent = opts.margin < 2 ? 'Tip: keep the quiet zone at 2+ modules so scanners can lock on.' : '';
      status.style.color = 'var(--muted)';
      persistOptions();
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
    if (['qr-margin', 'qr-size', 'qr-logo-size', 'qr-angle'].includes(target.id)) {
      if (target.id === 'qr-margin') q('#qr-margin-val').textContent = target.value;
      if (target.id === 'qr-size') q('#qr-size-val').textContent = `${target.value} px`;
      if (target.id === 'qr-logo-size') q('#qr-logo-val').textContent = `${target.value}%`;
      if (target.id === 'qr-angle') q('#qr-angle-val').textContent = `${target.value}°`;
    }
    if (['qr-fg', 'qr-bg'].includes(target.id)) updateContrast();
    if (target.id === 'qr-fill') syncFillControls();
    if (target.id === 'qr-frame-on' || target.id === 'qr-frame-preset') syncFrameControls();
    if (target.id === 'qr-utm-on') syncUtmControls();
    scheduleRender();
  });

  container.addEventListener('change', (e) => {
    const target = e.target;
    if (target && target.id === 'qr-soc-action') socialAction = target.value;
    if (target && target.id === 'qr-bulk-format') updateBulkHint();
    if (target && target.matches('select, input[type="file"], input[type="checkbox"]')) scheduleRender();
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

  q('#qr-view-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-view]');
    if (!btn) return;
    view = btn.dataset.view;
    q('#qr-view-tabs')
      .querySelectorAll('button')
      .forEach((b) => b.classList.toggle('active', b === btn));
    container.querySelectorAll('[data-view-panel]').forEach((panel) => {
      panel.classList.toggle('hidden', panel.dataset.viewPanel !== view);
    });
    if (view === 'library') renderLibrary();
  });

  container.querySelectorAll('button[data-fg]').forEach((swatch) => {
    swatch.addEventListener('click', () => {
      q('#qr-fg').value = swatch.dataset.fg;
      q('#qr-bg').value = swatch.dataset.bg;
      q('#qr-frame-color').value = swatch.dataset.fg;
      updateContrast();
      render();
    });
  });

  q('#qr-soc-chips').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-platform]');
    if (!btn) return;
    socialPlatform = btn.dataset.platform;
    socialAction = socialById(socialPlatform).actions[0].id;
    renderSocialActions();
    render();
  });

  q('#qr-soc-brand').addEventListener('click', () => {
    const platform = socialById(socialPlatform);
    q('#qr-fg').value = platform.fg;
    q('#qr-bg').value = platform.bg;
    q('#qr-fill').value = 'solid';
    q('#qr-frame-on').checked = true;
    q('#qr-frame-style').value = 'badge';
    q('#qr-frame-color').value = platform.fg;
    q('#qr-frame-text-color').value = '#ffffff';
    q('#qr-frame-preset').value = 'custom';
    q('#qr-frame-text').value = platform.cta;
    syncFillControls();
    syncFrameControls();
    updateContrast();
    render();
    q('#qr-status').style.color = 'var(--muted)';
    q('#qr-status').textContent = `${platform.name} colours and “${platform.cta}” frame applied.`;
  });

  function copyPlainText(value, message) {
    const status = q('#qr-status');
    if (!value) {
      status.style.color = '#ef4444';
      status.textContent = 'Add a link first.';
      return;
    }
    const done = () => {
      status.style.color = 'var(--muted)';
      status.textContent = message;
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done).catch(() => done());
      return;
    }
    const helper = document.createElement('textarea');
    helper.value = value;
    helper.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
    document.body.appendChild(helper);
    helper.select();
    try {
      document.execCommand('copy');
    } catch {
      /* clipboard blocked */
    }
    document.body.removeChild(helper);
    done();
  }

  q('#qr-copy-link').addEventListener('click', () => copyPlainText(buildFinalUrl(), 'Final link copied.'));
  q('#qr-soc-copy').addEventListener('click', () => copyPlainText(buildSocialPayload(), 'Social link copied.'));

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

  function offerDownload(canvas, name) {
    const host = q('#qr-downloads');
    if (!host) return;
    host.innerHTML = '';
    const note = document.createElement('span');
    note.textContent = 'PNG ready (100%). ';
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = name;
    a.textContent = `If the download did not start, tap here: ${name}`;
    a.style.cssText = 'color:var(--accent, #2563eb);text-decoration:underline;word-break:break-all;';
    host.appendChild(note);
    host.appendChild(a);
  }

  q('#qr-png').addEventListener('click', () => {
    const payload = getPayload();
    if (!payload) {
      q('#qr-status').textContent = 'Add some content before downloading.';
      return;
    }
    try {
      const size = Number(q('#qr-size').value);
      const opts = currentOptions();
      const qr = encode(payload, { ecc: activeEcc(), border: 0 });
      const canvas = document.createElement('canvas');
      renderCode(canvas, size, qr, opts, currentFrame());
      const name = `toolsmaya-qr-${size}px.png`;
      downloadCanvasPNG(canvas, name);
      offerDownload(canvas, name);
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
      const qr = encode(payload, { ecc: activeEcc(), border: 0 });
      const svg = buildExportSVG(qr, opts, Number(q('#qr-size').value), currentFrame());
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'toolsmaya-qr-code.svg';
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

  // ---- Bulk generation ----

  function updateBulkHint() {
    const isContacts = q('#qr-bulk-format').value === 'vcard';
    q('#qr-bulk-input').placeholder = isContacts
      ? 'First Name,Last Name,Company,Job Title,Phone,Email,Website\nAva,Patel,Northwind,Buyer,+1 555 0100,ava@example.com,https://example.com'
      : 'https://example.com,Home\nhttps://example.com/menu,Menu';
    resetBulkProgress();
  }

  function setBulkProgress(done, total) {
    const pct = total ? Math.round((done / total) * 100) : 0;
    q('#qr-bulk-bar').style.width = `${pct}%`;
  }

  function resetBulkProgress() {
    setBulkProgress(0, 1);
  }

  function bulkRenderQR(item) {
    const opts = currentOptions();
    const qr = encode(item.text, { ecc: activeEcc(), border: 0 });
    const canvas = document.createElement('canvas');
    renderCode(canvas, 360, qr, opts, { enabled: false });
    return canvas;
  }

  function renderBulkGrid() {
    const grid = q('#qr-bulk-grid');
    grid.innerHTML = '';
    bulkItems.forEach((item, index) => {
      const cell = document.createElement('div');
      cell.style.cssText = 'display:grid;gap:6px;padding:8px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;background:var(--bg);';
      const canvas = bulkRenderQR(item);
      canvas.style.cssText = 'width:100%;height:auto;display:block;border-radius:6px;';
      canvas.setAttribute('aria-label', `QR code ${index + 1}`);
      const label = document.createElement('div');
      label.textContent = item.label;
      label.style.cssText = 'font-size:0.72rem;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
      label.title = item.label;
      cell.appendChild(canvas);
      cell.appendChild(label);
      grid.appendChild(cell);
    });
    const isContacts = q('#qr-bulk-format').value === 'vcard';
    q('#qr-bulk-status').textContent = bulkItems.length
      ? `${bulkItems.length} ${isContacts ? 'contact' : 'code'}${bulkItems.length === 1 ? '' : 's'} ready. Download the sheet for one print-ready image.`
      : 'Nothing to show yet.';
  }

  q('#qr-bulk-generate').addEventListener('click', () => {
    const isContacts = q('#qr-bulk-format').value === 'vcard';
    bulkItems = isContacts ? parseContactBulk(q('#qr-bulk-input').value) : parseBulk(q('#qr-bulk-input').value);
    resetBulkProgress();
    if (!bulkItems.length) {
      q('#qr-bulk-status').textContent = isContacts
        ? 'Add a header row such as First Name,Last Name,Phone,Email and then one contact per line.'
        : 'Add at least one link or CSV row.';
      return;
    }
    const tooLong = bulkItems.find((item) => {
      try {
        encode(item.text, { ecc: activeEcc(), border: 0 });
        return false;
      } catch {
        return true;
      }
    });
    if (tooLong) {
      q('#qr-bulk-status').textContent = `Too much data for one code: ${tooLong.label.slice(0, 60)}… Shorten it and try again.`;
      bulkItems = bulkItems.filter((item) => item !== tooLong);
    }
    renderBulkGrid();
  });

  q('#qr-bulk-template').addEventListener('click', () => {
    const csv =
      'First Name,Last Name,Company,Job Title,Phone,Email,Website\n' +
      'Ava,Patel,Northwind Studio,Buyer,+1 555 0100,ava@example.com,https://example.com\n' +
      'Liam,Chen,Bright Labs,Founder,+44 20 7946 0000,liam@example.com,https://example.org\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'toolsmaya-contacts-template.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    q('#qr-bulk-status').textContent = 'Contacts template downloaded. Fill it in, then paste the rows above.';
  });

  q('#qr-bulk-clear').addEventListener('click', () => {
    bulkItems = [];
    q('#qr-bulk-input').value = '';
    q('#qr-bulk-grid').innerHTML = '';
    q('#qr-bulk-status').textContent = '';
    resetBulkProgress();
  });

  q('#qr-bulk-all').addEventListener('click', () => {
    if (!bulkItems.length) {
      q('#qr-bulk-status').textContent = 'Generate codes first.';
      return;
    }
    const opts = currentOptions();
    const size = Number(q('#qr-bulk-size').value) || 1024;
    q('#qr-bulk-status').textContent = 'Starting downloads… allow multiple downloads if your browser asks.';
    resetBulkProgress();
    bulkItems.forEach((item, index) => {
      setTimeout(() => {
        try {
          const qr = encode(item.text, { ecc: activeEcc(), border: 0 });
          const canvas = document.createElement('canvas');
          renderCode(canvas, size, qr, opts, { enabled: false });
          downloadCanvasPNG(canvas, `toolsmaya-qr-${String(index + 1).padStart(2, '0')}.png`);
        } catch {
          q('#qr-bulk-status').textContent = `Skipped code ${index + 1}: content is too long.`;
        }
        const done = index + 1;
        setBulkProgress(done, bulkItems.length);
        const pct = Math.round((done / bulkItems.length) * 100);
        if (done === bulkItems.length) {
          q('#qr-bulk-status').textContent = `All ${bulkItems.length} PNG files downloaded (100%).`;
          offerBulkFallback(opts, size);
        } else {
          q('#qr-bulk-status').textContent = `Downloading ${done}/${bulkItems.length} PNGs (${pct}%)…`;
        }
      }, index * 350);
    });
  });

  function offerBulkFallback(opts, size) {
    const host = q('#qr-bulk-status');
    host.innerHTML = '';
    const note = document.createElement('span');
    note.textContent = 'Downloads blocked? Use the links: ';
    host.appendChild(note);
    bulkItems.slice(0, 5).forEach((item, index) => {
      try {
        const qr = encode(item.text, { ecc: activeEcc(), border: 0 });
        const canvas = document.createElement('canvas');
        renderCode(canvas, size, qr, opts, { enabled: false });
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = `toolsmaya-qr-${String(index + 1).padStart(2, '0')}.png`;
        a.textContent = `${index + 1}`;
        a.style.cssText = 'margin-right:8px;color:var(--accent, #2563eb);text-decoration:underline;';
        host.appendChild(a);
      } catch {
        /* skip unreadable item */
      }
    });
    if (bulkItems.length > 5) {
      const more = document.createElement('span');
      more.textContent = `(+${bulkItems.length - 5} more: the download list also has them)`;
      host.appendChild(more);
    }
  }

  q('#qr-bulk-sheet').addEventListener('click', () => {
    if (!bulkItems.length) {
      q('#qr-bulk-status').textContent = 'Generate codes first.';
      return;
    }
    const cols = Math.min(4, bulkItems.length);
    const cell = 320;
    const gap = 24;
    const labelH = 34;
    const rows = Math.ceil(bulkItems.length / cols);
    const sheet = document.createElement('canvas');
    sheet.width = cols * cell + gap * (cols + 1);
    sheet.height = rows * (cell + labelH) + gap * (rows + 1);
    const ctx = sheet.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    bulkItems.forEach((item, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = gap + col * (cell + gap);
      const y = gap + row * (cell + labelH + gap);
      const qrCanvas = bulkRenderQR(item);
      ctx.drawImage(qrCanvas, x, y, cell, cell);
      ctx.fillStyle = '#334155';
      ctx.font = '600 16px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.label.length > 30 ? `${item.label.slice(0, 29)}…` : item.label, x + cell / 2, y + cell + 22);
    });
    const name = `toolsmaya-qr-sheet-${bulkItems.length}.png`;
    downloadCanvasPNG(sheet, name);
    setBulkProgress(1, 1);
    q('#qr-bulk-status').innerHTML = '';
    const a = document.createElement('a');
    a.href = sheet.toDataURL('image/png');
    a.download = name;
    a.textContent = `Sheet ready. If the download did not start, tap here: ${name}`;
    a.style.cssText = 'color:var(--accent, #2563eb);text-decoration:underline;';
    q('#qr-bulk-status').appendChild(a);
  });

  // ---- Saved / editable library ----

  function renderLibrary() {
    const list = loadLibrary();
    const wrap = q('#qr-lib-list');
    wrap.innerHTML = '';
    if (!list.length) {
      const empty = document.createElement('p');
      empty.textContent = 'No saved designs yet. Style a code, then save it here.';
      empty.style.cssText = 'margin:0;font-size:0.85rem;color:var(--muted);';
      wrap.appendChild(empty);
      return;
    }
    list.forEach((entry) => {
      const row = document.createElement('div');
      row.style.cssText =
        'display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;';
      const info = document.createElement('div');
      info.style.cssText = 'min-width:0;flex:1 1 200px;';
      const name = document.createElement('div');
      name.textContent = entry.name;
      name.style.cssText = 'font-weight:600;font-size:0.9rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
      const payload = document.createElement('div');
      payload.textContent = entry.payload;
      payload.style.cssText = 'font-size:0.75rem;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
      payload.title = entry.payload;
      const meta = document.createElement('div');
      meta.textContent = `${entry.fillType === 'solid' ? 'Solid' : 'Gradient'} · ${entry.moduleStyle} modules · ${entry.frames ? 'framed' : 'plain'}`;
      meta.style.cssText = 'font-size:0.72rem;color:var(--muted);margin-top:2px;';
      info.appendChild(name);
      info.appendChild(payload);
      info.appendChild(meta);

      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;';
      const loadBtn = document.createElement('button');
      loadBtn.className = 'btn-ghost btn-sm';
      loadBtn.textContent = 'Open & edit link';
      loadBtn.addEventListener('click', () => loadEntry(entry));
      const delBtn = document.createElement('button');
      delBtn.className = 'btn-ghost btn-sm';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => {
        saveLibrary(loadLibrary().filter((item) => item.id !== entry.id));
        q('#qr-lib-status').textContent = `Deleted “${entry.name}”.`;
        renderLibrary();
      });
      actions.appendChild(loadBtn);
      actions.appendChild(delBtn);

      row.appendChild(info);
      row.appendChild(actions);
      wrap.appendChild(row);
    });
  }

  function loadEntry(entry) {
    mode = 'url';
    q('#qr-tabs')
      .querySelectorAll('button')
      .forEach((b) => b.classList.toggle('active', b.dataset.mode === 'url'));
    container.querySelectorAll('[data-group]').forEach((group) => {
      group.classList.toggle('hidden', group.dataset.group !== 'url');
    });
    q('#qr-url').value = entry.payload;
    const set = (id, value) => {
      const el = q(`#${id}`);
      if (el && value !== undefined && value !== null) el.value = value;
    };
    set('qr-fg', entry.fg);
    set('qr-fg2', entry.fg2);
    set('qr-bg', entry.bg);
    set('qr-fill', entry.fillType);
    set('qr-angle', entry.angle);
    set('qr-angle-val', `${entry.angle}°`);
    set('qr-module', entry.moduleStyle);
    set('qr-eye', entry.eyeStyle);
    set('qr-margin', entry.margin);
    q('#qr-angle-val').textContent = `${entry.angle}°`;
    q('#qr-margin-val').textContent = entry.margin;
    set('qr-frame-on', entry.frames ? 'on' : '');
    q('#qr-frame-on').checked = !!entry.frames;
    if (entry.frames) {
      set('qr-frame-style', entry.frames.style);
      set('qr-frame-color', entry.frames.color);
      set('qr-frame-text-color', entry.frames.textColor);
      if (FRAME_PRESETS.includes(entry.frames.text)) {
        q('#qr-frame-preset').value = entry.frames.text;
      } else {
        q('#qr-frame-preset').value = 'custom';
        q('#qr-frame-text').value = entry.frames.text;
      }
    }
    syncFillControls();
    syncFrameControls();
    view = 'single';
    q('#qr-view-tabs')
      .querySelectorAll('button')
      .forEach((b) => b.classList.toggle('active', b.dataset.view === 'single'));
    container.querySelectorAll('[data-view-panel]').forEach((panel) => {
      panel.classList.toggle('hidden', panel.dataset.viewPanel !== 'single');
    });
    q('#qr-lib-status').textContent = `Loaded “${entry.name}”. Change the link, then download again.`;
    render();
    container.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  q('#qr-lib-save').addEventListener('click', () => {
    const payload = getPayload();
    if (!payload) {
      q('#qr-lib-status').textContent = 'Add content in the Single QR tab before saving.';
      return;
    }
    const nameInput = q('#qr-lib-name');
    const name = nameInput.value.trim() || payload.replace(/^https?:\/\//, '').slice(0, 32) || 'Untitled design';
    const opts = currentOptions();
    const frame = currentFrame();
    const list = loadLibrary();
    list.unshift({
      id: `qr_${Date.now().toString(36)}`,
      name,
      payload,
      mode,
      fg: opts.fg,
      fg2: opts.fg2,
      bg: opts.bg,
      fillType: opts.fillType,
      angle: opts.angle,
      moduleStyle: opts.moduleStyle,
      eyeStyle: opts.eyeStyle,
      margin: opts.margin,
      frames: frame.enabled ? { style: frame.style, text: frame.text, color: frame.color, textColor: frame.textColor } : null,
      savedAt: new Date().toISOString().slice(0, 10)
    });
    saveLibrary(list);
    nameInput.value = '';
    q('#qr-lib-status').textContent = `Saved “${name}” in this browser.`;
    renderLibrary();
  });

  restoreOptions();
  syncFillControls();
  syncFrameControls();
  syncUtmControls();
  renderSocialActions();
  updateBulkHint();
  render();
}
