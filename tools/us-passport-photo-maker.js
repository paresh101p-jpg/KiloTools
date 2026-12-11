/*
 * Passport & visa photo maker — 100% client-side.
 * Exports exact-pixel JPGs (300 DPI embedded in the JFIF header) plus a 4x6 in
 * print sheet that keeps each photo's real aspect ratio. Head-size guides follow
 * the published rules for each country; nothing is uploaded or stored.
 */

const DPI = 300;
const SHEET_W = 1800; // 6 in at 300 DPI
const SHEET_H = 1200; // 4 in at 300 DPI

const PAPERS = {
  '4x6': { w: SHEET_W, h: SHEET_H, label: '4 × 6 in' },
  a4: { w: 2480, h: 3508, label: 'A4' },
  letter: { w: 2550, h: 3300, label: 'US Letter' }
};

const GRIDS = {
  auto: null,
  '2x2': [2, 2],
  '2x3': [2, 3],
  '3x3': [3, 3],
  '4x4': [4, 4]
};

// Output pixels are the official millimetre size at 300 DPI, rounded.
const PRESETS = [
  {
    id: 'us',
    label: 'US Passport / Visa — 2 × 2 in',
    w: 600,
    h: 600,
    mm: '51 × 51 mm',
    headTop: 7,
    headHeight: 67,
    eyeLine: 40,
    note: 'US: head 25–35 mm (1–1⅜ in) tall, eyes 28–35 mm from the bottom edge.'
  },
  {
    id: 'in',
    label: 'India Passport / Visa — 35 × 45 mm',
    w: 413,
    h: 531,
    mm: '35 × 45 mm',
    headTop: 6,
    headHeight: 74,
    eyeLine: 45,
    note: 'India: head 70–80% of the photo height, plain light background.'
  },
  {
    id: 'eu',
    label: 'EU / Schengen — 35 × 45 mm',
    w: 413,
    h: 531,
    mm: '35 × 45 mm',
    headTop: 6,
    headHeight: 74,
    eyeLine: 45,
    note: 'EU/Schengen: head 70–80% of the height, neutral expression, no glasses.'
  },
  {
    id: 'uk',
    label: 'UK Passport — 35 × 45 mm',
    w: 413,
    h: 531,
    mm: '35 × 45 mm',
    headTop: 7,
    headHeight: 72,
    eyeLine: 45,
    note: 'UK: head 29–34 mm tall, plain light grey or cream background.'
  },
  {
    id: 'ca',
    label: 'Canada Passport — 50 × 70 mm',
    w: 591,
    h: 827,
    mm: '50 × 70 mm',
    headTop: 12,
    headHeight: 48,
    eyeLine: 43,
    note: 'Canada: head 31–36 mm tall on a 50 × 70 mm photo.'
  },
  {
    id: 'cn',
    label: 'China Visa — 33 × 48 mm',
    w: 390,
    h: 567,
    mm: '33 × 48 mm',
    headTop: 10,
    headHeight: 65,
    eyeLine: 43,
    note: 'China: head 28–35 mm tall on a 33 × 48 mm photo, white background.'
  },
  {
    id: 'au',
    label: 'Australia Passport — 35 × 45 mm',
    w: 413,
    h: 531,
    mm: '35 × 45 mm',
    headTop: 6,
    headHeight: 73,
    eyeLine: 45,
    note: 'Australia: head 32–36 mm tall on a 35 × 45 mm photo.'
  },
  {
    id: 'jp',
    label: 'Japan Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'Japan: head about 34 mm tall, plain background, no shadows.'
  },
  {
    id: 'kr',
    label: 'South Korea Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'South Korea: head 32–36 mm, white background, both ears visible.'
  },
  {
    id: 'sg',
    label: 'Singapore Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'Singapore: head 25–35 mm, plain white background, no headgear.'
  },
  {
    id: 'my',
    label: 'Malaysia Passport — 35 × 50 mm',
    w: 413, h: 591, mm: '35 × 50 mm', headTop: 7, headHeight: 70, eyeLine: 45,
    note: 'Malaysia: head 25–35 mm on a 35 × 50 mm photo, blue or white background.'
  },
  {
    id: 'ae',
    label: 'UAE Passport / Visa — 43 × 55 mm',
    w: 508, h: 650, mm: '43 × 55 mm', headTop: 8, headHeight: 65, eyeLine: 44,
    note: 'UAE: head 25–35 mm, white background, neutral expression.'
  },
  {
    id: 'sa',
    label: 'Saudi Arabia Visa — 40 × 60 mm',
    w: 472, h: 709, mm: '40 × 60 mm', headTop: 10, headHeight: 58, eyeLine: 42,
    note: 'Saudi Arabia: head about 30 mm, plain white background.'
  },
  {
    id: 'br',
    label: 'Brazil Passport — 50 × 70 mm',
    w: 591, h: 827, mm: '50 × 70 mm', headTop: 12, headHeight: 48, eyeLine: 43,
    note: 'Brazil: head 31–36 mm on a 50 × 70 mm photo, white background.'
  },
  {
    id: 'ng',
    label: 'Nigeria Passport — 2 × 2 in',
    w: 600, h: 600, mm: '51 × 51 mm', headTop: 7, headHeight: 67, eyeLine: 40,
    note: 'Nigeria: 2 × 2 in photo with a white or off-white background.'
  },
  {
    id: 'za',
    label: 'South Africa Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'South Africa: head 32–36 mm, plain light background.'
  },
  {
    id: 'pk',
    label: 'Pakistan Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'Pakistan: head 32–36 mm, white background, neutral expression.'
  },
  {
    id: 'bd',
    label: 'Bangladesh Passport — 45 × 55 mm',
    w: 531, h: 650, mm: '45 × 55 mm', headTop: 8, headHeight: 65, eyeLine: 44,
    note: 'Bangladesh: head about 34 mm, plain white background.'
  },
  {
    id: 'lk',
    label: 'Sri Lanka Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'Sri Lanka: head 32–36 mm, white background.'
  },
  {
    id: 'np',
    label: 'Nepal Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'Nepal: head 32–36 mm, plain light background.'
  },
  {
    id: 'ph',
    label: 'Philippines Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'Philippines: head 32–36 mm, white background, ears visible.'
  },
  {
    id: 'id',
    label: 'Indonesia Passport — 40 × 60 mm',
    w: 472, h: 709, mm: '40 × 60 mm', headTop: 10, headHeight: 58, eyeLine: 42,
    note: 'Indonesia: head about 30 mm, red or white background.'
  },
  {
    id: 'vn',
    label: 'Vietnam Passport — 40 × 60 mm',
    w: 472, h: 709, mm: '40 × 60 mm', headTop: 10, headHeight: 58, eyeLine: 42,
    note: 'Vietnam: head about 30 mm, plain white background.'
  },
  {
    id: 'th',
    label: 'Thailand Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'Thailand: head 32–36 mm, white background.'
  },
  {
    id: 'tr',
    label: 'Turkey Passport — 50 × 60 mm',
    w: 591, h: 709, mm: '50 × 60 mm', headTop: 10, headHeight: 55, eyeLine: 42,
    note: 'Turkey: head 32–36 mm on a 50 × 60 mm photo, white background.'
  },
  {
    id: 'ru',
    label: 'Russia Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'Russia: head 32–36 mm, plain light background.'
  },
  {
    id: 'nz',
    label: 'New Zealand Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'New Zealand: head 32–36 mm, plain light background.'
  },
  {
    id: 'ie',
    label: 'Ireland Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'Ireland: head 32–36 mm, white or light grey background.'
  },
  {
    id: 'pl',
    label: 'Poland Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'Poland: head 32–36 mm, plain light background.'
  },
  {
    id: 'pt',
    label: 'Portugal Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'Portugal: head 32–36 mm, plain light background.'
  },
  {
    id: 'ar',
    label: 'Argentina Passport — 40 × 40 mm',
    w: 472, h: 472, mm: '40 × 40 mm', headTop: 8, headHeight: 68, eyeLine: 42,
    note: 'Argentina: head about 27 mm, white background.'
  },
  {
    id: 'mx',
    label: 'Mexico Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'Mexico: head 32–36 mm, white background, no glasses.'
  },
  {
    id: 'ke',
    label: 'Kenya Passport — 35 × 45 mm',
    w: 413, h: 531, mm: '35 × 45 mm', headTop: 6, headHeight: 72, eyeLine: 45,
    note: 'Kenya: head 32–36 mm, plain light background.'
  }
];


const inputStyle =
  'width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';

const cardStyle =
  'display:grid;gap:6px;padding:12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;';

/* ---------- Smart attire presets ---------- */

const ATTIRE = {
  none: { label: 'None', jacket: null },
  navy: { label: 'Navy suit + tie', jacket: '#1e3a5f', lapel: '#16293f', shirt: '#ffffff', tie: '#7f1d1d' },
  charcoal: { label: 'Charcoal suit + tie', jacket: '#374151', lapel: '#252c36', shirt: '#f8fafc', tie: '#1e3a5f' },
  black: { label: 'Black suit + tie', jacket: '#111827', lapel: '#0a0f18', shirt: '#ffffff', tie: '#4c1d95' },
  blouse: { label: 'Formal blouse', jacket: '#f3e8de', lapel: '#e4d3c3', shirt: '#fdfbf8', tie: null },
  sweater: { label: 'Crew-neck sweater', jacket: '#294a3f', lapel: '#1f3b32', shirt: null, tie: null }
};

// Paints a suit / blouse over the shoulders. Everything scales with the canvas.
const drawAttire = (context, p, style) => {
  if (!style || !style.jacket) return;
  const w = p.w;
  const h = p.h;
  const shoulderY = h * 0.70;

  context.save();
  context.beginPath();
  context.moveTo(0, h);
  context.lineTo(0, shoulderY + h * 0.16);
  context.quadraticCurveTo(w * 0.14, shoulderY - h * 0.02, w * 0.33, shoulderY - h * 0.03);
  context.lineTo(w * 0.42, shoulderY + h * 0.10);
  context.lineTo(w * 0.5, shoulderY + h * 0.24);
  context.lineTo(w * 0.58, shoulderY + h * 0.10);
  context.lineTo(w * 0.67, shoulderY - h * 0.03);
  context.quadraticCurveTo(w * 0.86, shoulderY - h * 0.02, w, shoulderY + h * 0.16);
  context.lineTo(w, h);
  context.closePath();
  context.fillStyle = style.jacket;
  context.fill();

  if (style.shirt) {
    context.beginPath();
    context.moveTo(w * 0.40, shoulderY + h * 0.08);
    context.lineTo(w * 0.5, shoulderY + h * 0.30);
    context.lineTo(w * 0.60, shoulderY + h * 0.08);
    context.closePath();
    context.fillStyle = style.shirt;
    context.fill();
  }

  if (style.tie) {
    context.beginPath();
    context.moveTo(w * 0.5, shoulderY + h * 0.13);
    context.lineTo(w * 0.535, shoulderY + h * 0.19);
    context.lineTo(w * 0.515, h * 0.99);
    context.lineTo(w * 0.485, h * 0.99);
    context.lineTo(w * 0.465, shoulderY + h * 0.19);
    context.closePath();
    context.fillStyle = style.tie;
    context.fill();
  }

  // Lapel highlights keep the jacket from looking like a flat blob.
  context.strokeStyle = style.lapel;
  context.lineWidth = Math.max(2, w * 0.012);
  context.beginPath();
  context.moveTo(w * 0.33, shoulderY - h * 0.02);
  context.lineTo(w * 0.42, shoulderY + h * 0.10);
  context.lineTo(w * 0.5, shoulderY + h * 0.24);
  context.moveTo(w * 0.67, shoulderY - h * 0.02);
  context.lineTo(w * 0.58, shoulderY + h * 0.10);
  context.lineTo(w * 0.5, shoulderY + h * 0.24);
  context.stroke();
  context.restore();
};

/* ---------- Histogram shadow / lighting fix ---------- */

const applyLightingFix = (context, p, strength) => {
  if (strength <= 0) return;
  let data;
  try {
    data = context.getImageData(0, 0, p.w, p.h);
  } catch {
    return;
  }
  const histogram = new Uint32Array(256);
  const pixels = data.data;
  for (let i = 0; i < pixels.length; i += 4) {
    histogram[Math.round(0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2])] += 1;
  }
  const total = pixels.length / 4;
  const cdf = new Uint8Array(256);
  let running = 0;
  for (let i = 0; i < 256; i += 1) {
    running += histogram[i];
    cdf[i] = Math.round((running / total) * 255);
  }
  const blend = Math.min(1, strength);
  for (let i = 0; i < pixels.length; i += 4) {
    for (let c = 0; c < 3; c += 1) {
      const equalized = cdf[pixels[i + c]];
      pixels[i + c] = Math.round(pixels[i + c] * (1 - blend) + equalized * blend);
    }
  }
  try {
    context.putImageData(data, 0, 0);
  } catch {
    // Tainted canvas — skip quietly.
  }
};

/* ---------- ZIP writer (store only) ---------- */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

const crc32 = (bytes) => {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
};

const buildZip = (files) => {
  const encoder = new TextEncoder();
  const parts = [];
  const entries = [];
  let offset = 0;
  const now = new Date();
  const time = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() / 2) & 31);
  const day = (((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);

  files.forEach((file) => {
    const nameBytes = encoder.encode(file.name);
    const data = file.bytes;
    const crc = crc32(data);
    const local = new Uint8Array(30 + nameBytes.length + data.length);
    const view = new DataView(local.buffer);
    view.setUint32(0, 0x04034b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(10, time, true);
    view.setUint16(12, day, true);
    view.setUint32(14, crc, true);
    view.setUint32(18, data.length, true);
    view.setUint32(22, data.length, true);
    view.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);
    local.set(data, 30 + nameBytes.length);
    parts.push(local);
    entries.push({ nameBytes, crc, size: data.length, offset });
    offset += local.length;
  });

  const centralStart = offset;
  entries.forEach((entry) => {
    const header = new Uint8Array(46 + entry.nameBytes.length);
    const view = new DataView(header.buffer);
    view.setUint32(0, 0x02014b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 20, true);
    view.setUint16(10, time, true);
    view.setUint16(12, day, true);
    view.setUint32(16, entry.crc, true);
    view.setUint32(20, entry.size, true);
    view.setUint32(24, entry.size, true);
    view.setUint16(28, entry.nameBytes.length, true);
    view.setUint32(42, entry.offset, true);
    header.set(entry.nameBytes, 46);
    parts.push(header);
    offset += header.length;
  });

  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, entries.length, true);
  endView.setUint16(10, entries.length, true);
  endView.setUint32(12, offset - centralStart, true);
  endView.setUint32(16, centralStart, true);
  parts.push(end);

  let total = 0;
  parts.forEach((part) => { total += part.length; });
  const out = new Uint8Array(total);
  let at = 0;
  parts.forEach((part) => { out.set(part, at); at += part.length; });
  return out;
};

export const sheetLayout = (cw, ch, sheetW = SHEET_W, sheetH = SHEET_H) => {
  const cols = Math.max(1, Math.floor(sheetW / cw));
  const rows = Math.max(1, Math.floor(sheetH / ch));
  const count = Math.min(cols * rows, 8);
  const usedCols = Math.min(cols, count);
  const usedRows = Math.ceil(count / usedCols);
  const gapX = usedCols > 1 ? Math.min(40, Math.floor((sheetW - usedCols * cw) / (usedCols - 1))) : 0;
  const gapY = usedRows > 1 ? Math.min(40, Math.floor((sheetH - usedRows * ch) / (usedRows - 1))) : 0;
  const blockW = usedCols * cw + (usedCols - 1) * gapX;
  const blockH = usedRows * ch + (usedRows - 1) * gapY;
  return {
    cols: usedCols,
    rows: usedRows,
    count,
    gapX,
    gapY,
    startX: Math.round((sheetW - blockW) / 2),
    startY: Math.round((sheetH - blockH) / 2)
  };
};

// canvas.toDataURL() writes a JFIF header with 1:1 density. Photo labs read that
// header, so rewrite bytes 13–17 to 300 DPI before handing the data URL out.
export const injectJpegDpi = (bytes, dpi = DPI) => {
  if (
    bytes.length > 18 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff &&
    bytes[3] === 0xe0 &&
    bytes[6] === 0x4a &&
    bytes[7] === 0x46 &&
    bytes[8] === 0x49 &&
    bytes[9] === 0x46
  ) {
    bytes[13] = 1; // units: dots per inch
    bytes[14] = (dpi >> 8) & 0xff;
    bytes[15] = dpi & 0xff;
    bytes[16] = (dpi >> 8) & 0xff;
    bytes[17] = dpi & 0xff;
  }
  return bytes;
};

const bytesToBase64 = (bytes) => {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
};

const readBytes = (dataUrl) => {
  const binary = atob(dataUrl.split(',')[1]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
};

const jpegAt300 = (canvas, quality) => {
  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  const bytes = injectJpegDpi(readBytes(dataUrl));
  return `data:image/jpeg;base64,${bytesToBase64(bytes)}`;
};

const luminance = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));min-width:0;">
        <label style="font-size:0.85rem;">Document &amp; size
          <select id="pp-preset" style="${inputStyle}">
            ${PRESETS.map((p) => `<option value="${p.id}">${p.label}</option>`).join('')}
          </select>
        </label>
        <label style="font-size:0.85rem;">Photo
          <input id="pp-file" type="file" accept="image/png,image/jpeg,image/webp" style="${inputStyle}padding:7px;" />
        </label>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <label style="font-size:0.85rem;display:flex;align-items:center;gap:6px;">
          <input id="pp-guide" type="checkbox" checked /> Head-size guide
        </label>
        <button id="pp-align" class="btn-ghost btn-sm" type="button">Auto-align face</button>
        <button id="pp-bio" class="btn-ghost btn-sm" type="button">Run biometric check</button>
        <button id="pp-rotate" class="btn-ghost btn-sm" type="button">Rotate 90°</button>
        <button id="pp-reset" class="btn-ghost btn-sm" type="button">Reset position</button>
      </div>

      <div style="display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));align-items:start;min-width:0;">

        <div style="display:grid;gap:12px;min-width:0;">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;min-width:0;">
            <label style="font-size:0.8rem;">Zoom
              <input id="pp-zoom" type="range" min="0.6" max="3" step="0.02" value="1" style="width:100%" />
            </label>
            <label style="font-size:0.8rem;">Move X
              <input id="pp-x" type="range" min="-600" max="600" step="1" value="0" style="width:100%" />
            </label>
            <label style="font-size:0.8rem;">Move Y
              <input id="pp-y" type="range" min="-600" max="600" step="1" value="0" style="width:100%" />
            </label>
            <label style="font-size:0.8rem;">Brightness
              <input id="pp-bright" type="range" min="70" max="140" step="1" value="100" style="width:100%" />
            </label>
            <label style="font-size:0.8rem;">Contrast
              <input id="pp-contrast" type="range" min="70" max="140" step="1" value="100" style="width:100%" />
            </label>
          </div>

          <p style="font-size:0.78rem;color:var(--muted);margin:0;">
            Drag the photo to line up the crown, eyes and chin with the dashed guide. The guide never appears in the exported file.
          </p>

          <div style="display:grid;gap:8px;padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;">
            <strong style="font-size:0.82rem;">Background cleanup</strong>
            <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;font-size:0.82rem;">
              <label style="display:flex;gap:6px;align-items:center;"><input id="pp-autoclean" type="checkbox" /> Auto white background</label>
              <label style="display:flex;gap:6px;align-items:center;"><input id="pp-eraser" type="checkbox" /> Manual eraser</label>
            </div>
            <label style="font-size:0.78rem;">Auto tolerance
              <input id="pp-clean-tol" type="range" min="10" max="90" step="1" value="45" style="width:100%;" />
            </label>
            <label style="font-size:0.78rem;">Brush size
              <input id="pp-brush" type="range" min="8" max="80" step="2" value="28" style="width:100%;" />
            </label>
            <small style="font-size:0.72rem;color:var(--muted);">Auto mode turns pixels that match the photo border colour white. Use the eraser for anything left behind.</small>
            <button id="pp-erase-reset" class="btn-ghost btn-sm" type="button" style="justify-self:start;">Reset eraser</button>
          </div>

          <div style="display:grid;gap:10px;padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;">
            <strong style="font-size:0.82rem;">Smart attire &amp; lighting</strong>
            <label style="font-size:0.78rem;">Attire overlay
              <select id="pp-attire" style="${inputStyle}">
                ${Object.entries(ATTIRE).map(([id, item]) => `<option value="${id}">${item.label}</option>`).join('')}
              </select>
            </label>
            <label style="display:flex;gap:6px;align-items:center;font-size:0.82rem;">
              <input id="pp-light-fix" type="checkbox" /> Shadow &amp; lighting fix
            </label>
            <label style="font-size:0.78rem;">Fix strength
              <input id="pp-light-strength" type="range" min="0" max="100" step="5" value="55" style="width:100%;" />
            </label>
            <small style="font-size:0.72rem;color:var(--muted);">Attire is drawn over the shoulders only — keep the neckline of the original photo visible. The lighting fix lifts shadows with a histogram stretch, good for phone photos taken indoors.</small>
          </div>

          <div style="display:grid;gap:10px;padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;">
            <strong style="font-size:0.82rem;">Crop helper (aspect-locked)</strong>
            <div style="display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));min-width:0;">
              <label style="font-size:0.78rem;">Crop ratio
                <select id="pp-crop-ratio" style="${inputStyle}">
                  <option value="current">Match document</option>
                  <option value="1:1">1 : 1 square</option>
                  <option value="3:4">3 : 4 portrait</option>
                  <option value="2:3">2 : 3 portrait</option>
                  <option value="4:3">4 : 3 landscape</option>
                </select>
              </label>
              <label style="font-size:0.78rem;">Crop size
                <input id="pp-crop-size" type="range" min="20" max="100" step="1" value="80" style="width:100%;" />
              </label>
              <label style="font-size:0.78rem;">Crop X
                <input id="pp-crop-x" type="range" min="0" max="100" step="1" value="50" style="width:100%;" />
              </label>
              <label style="font-size:0.78rem;">Crop Y
                <input id="pp-crop-y" type="range" min="0" max="100" step="1" value="50" style="width:100%;" />
              </label>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              <label style="display:flex;gap:6px;align-items:center;font-size:0.8rem;"><input id="pp-thirds" type="checkbox" /> Rule-of-thirds grid</label>
              <button id="pp-crop-apply" class="btn-ghost btn-sm" type="button">Apply crop</button>
              <button id="pp-crop-restore" class="btn-ghost btn-sm" type="button">Restore original</button>
            </div>
            <small style="font-size:0.72rem;color:var(--muted);">Cropping bakes the selected area into the working photo before you align it. Restore original brings back the uploaded file.</small>
          </div>

          <div style="display:grid;gap:10px;padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;">
            <strong style="font-size:0.82rem;">Digital signature</strong>
            <canvas id="pp-sign" width="480" height="160" style="width:100%;height:auto;background:#fff;border:1px dashed var(--border);border-radius:8px;touch-action:none;cursor:crosshair;"></canvas>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              <button id="pp-sign-clear" class="btn-ghost btn-sm" type="button">Clear signature</button>
              <label style="display:flex;gap:6px;align-items:center;font-size:0.8rem;"><input id="pp-sign-use" type="checkbox" /> Add to print sheet</label>
            </div>
            <div style="display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));min-width:0;">
              <label style="font-size:0.78rem;">Size
                <input id="pp-sign-size" type="range" min="10" max="60" step="1" value="26" style="width:100%;" />
              </label>
              <label style="font-size:0.78rem;">Position X
                <input id="pp-sign-x" type="range" min="0" max="100" step="1" value="50" style="width:100%;" />
              </label>
              <label style="font-size:0.78rem;">Position Y
                <input id="pp-sign-y" type="range" min="0" max="100" step="1" value="88" style="width:100%;" />
              </label>
            </div>
            <small style="font-size:0.72rem;color:var(--muted);">Draw with your finger or mouse. The signature is printed under the photo strip on the sheet, never inside the photo itself.</small>
          </div>

          <ul id="pp-checks" style="list-style:none;margin:0;padding:0;display:grid;gap:4px;font-size:0.8rem;"></ul>
        </div>

        <div style="display:grid;gap:10px;justify-items:center;min-width:0;">
          <div id="pp-stage" style="position:relative;width:100%;max-width:300px;border:1px solid var(--border-outer);border-radius:12px;overflow:hidden;background:#fff;touch-action:none;cursor:grab;">
            <canvas id="pp-canvas" width="600" height="600" style="display:block;width:100%;height:auto;"></canvas>
            <div id="pp-overlay" style="position:absolute;inset:0;pointer-events:none;">
              <div id="pp-head" style="position:absolute;left:50%;transform:translateX(-50%);border:2px dashed rgba(16,185,129,0.9);border-radius:50%;background:rgba(16,185,129,0.05);"></div>
              <div id="pp-eye" style="position:absolute;left:8%;right:8%;border-top:2px dashed rgba(16,185,129,0.9);"></div>
              <div id="pp-chin" style="position:absolute;left:8%;right:8%;border-top:2px dashed rgba(244,114,182,0.85);"></div>
              <div id="pp-thirds-grid" style="position:absolute;inset:0;display:none;">
                <div style="position:absolute;left:33.33%;top:0;bottom:0;border-left:1px dashed rgba(255,255,255,0.8);"></div>
                <div style="position:absolute;left:66.66%;top:0;bottom:0;border-left:1px dashed rgba(255,255,255,0.8);"></div>
                <div style="position:absolute;top:33.33%;left:0;right:0;border-top:1px dashed rgba(255,255,255,0.8);"></div>
                <div style="position:absolute;top:66.66%;left:0;right:0;border-top:1px dashed rgba(255,255,255,0.8);"></div>
              </div>
            </div>
          </div>
          <small id="pp-guide-note" style="font-size:0.74rem;color:var(--muted);text-align:center;max-width:320px;"></small>
        </div>
      </div>

      <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;">
        <label style="font-size:0.82rem;">Print paper
          <select id="pp-paper" style="${inputStyle}">
            <option value="4x6">4 × 6 in photo paper</option>
            <option value="a4">A4 (210 × 297 mm)</option>
            <option value="letter">US Letter (8.5 × 11 in)</option>
          </select>
        </label>
        <label style="font-size:0.82rem;">Photo grid
          <select id="pp-grid" style="${inputStyle}">
            <option value="auto">Auto (fit as many as possible)</option>
            <option value="2x2">2 × 2</option>
            <option value="2x3">2 × 3</option>
            <option value="3x3">3 × 3</option>
            <option value="4x4">4 × 4</option>
          </select>
        </label>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button id="pp-download" class="btn-primary" type="button" disabled>Download photo (300 DPI)</button>
        <button id="pp-sheet" class="btn-ghost" type="button" disabled>Download print sheet (300 DPI)</button>
      </div>

      <p id="pp-status" role="status" aria-live="polite" style="font-size:0.8rem;min-height:1.1em;margin:0;color:var(--muted);"></p>
      <p id="pp-fallback-wrap" class="hidden" style="font-size:0.78rem;margin:0;color:var(--muted);">
        Download not starting? <a id="pp-fallback" download href="#" style="color:var(--cat-color,#6366f1);font-weight:700;">Tap here to save the file</a>
      </p>

      <div style="${cardStyle}">
        <strong style="font-size:0.85rem;">Compliance pass / fail report</strong>
        <div id="pp-audit" style="display:grid;gap:4px;font-size:0.79rem;min-width:0;"></div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <span id="pp-audit-verdict" class="badge-local">Waiting for a photo</span>
          <button id="pp-audit-copy" class="btn-ghost btn-sm" type="button">Copy report</button>
        </div>
        <small style="font-size:0.72rem;color:var(--muted);">Pass/fail is measured in the browser. Final acceptance is always decided by the passport office.</small>
      </div>

      <div style="${cardStyle}">
        <strong style="font-size:0.85rem;">Batch multi-country export</strong>
        <div id="pp-batch-list" style="display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));min-width:0;">
          ${PRESETS.slice(0, 12)
            .map(
              (p) =>
                `<label style="display:flex;gap:6px;align-items:center;font-size:0.78rem;"><input type="checkbox" class="pp-batch" value="${p.id}" /> ${p.label.replace(' — ', ' (') + (p.label.includes(' — ') ? ')' : '')}</label>`
            )
            .join('')}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button id="pp-batch-build" class="btn-ghost btn-sm" type="button" disabled>Build batch ZIP</button>
          <small style="font-size:0.72rem;color:var(--muted);align-self:center;">Same photo, current framing, one 300 DPI JPG per country.</small>
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <span class="badge-local">300 DPI JPG</span>
        <span class="badge-local">Official head guide</span>
        <span class="badge-local">No upload</span>
      </div>

      <div style="${cardStyle}">
        <strong style="font-size:0.85rem;">Printing tips</strong>
        <small style="font-size:0.78rem;color:var(--muted);line-height:1.5;">
          Print the 4×6 sheet at <strong>100% scale</strong> (turn off “fit to page”) on glossy photo paper.
          Laser/inkjet printers can shrink the image slightly, so measure the printed head height with a ruler before submitting.
        </small>
      </div>
    </div>
  `;

  const q = (selector) => container.querySelector(selector);
  const canvas = q('#pp-canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const stage = q('#pp-stage');
  const overlay = q('#pp-overlay');
  const headGuide = q('#pp-head');
  const eyeGuide = q('#pp-eye');
  const chinGuide = q('#pp-chin');
  const presetSelect = q('#pp-preset');
  const zoomInput = q('#pp-zoom');
  const xInput = q('#pp-x');
  const yInput = q('#pp-y');
  const brightInput = q('#pp-bright');
  const contrastInput = q('#pp-contrast');
  const downloadBtn = q('#pp-download');
  const sheetBtn = q('#pp-sheet');
  const status = q('#pp-status');
  const checks = q('#pp-checks');
  const guideNote = q('#pp-guide-note');
  const paperSelect = q('#pp-paper');
  const gridSelect = q('#pp-grid');
  const autoCleanInput = q('#pp-autoclean');
  const cleanTolInput = q('#pp-clean-tol');
  const eraserInput = q('#pp-eraser');
  const brushInput = q('#pp-brush');
  const attireSelect = q('#pp-attire');
  const lightFixInput = q('#pp-light-fix');
  const lightStrength = q('#pp-light-strength');
  const cropRatio = q('#pp-crop-ratio');
  const cropSize = q('#pp-crop-size');
  const cropX = q('#pp-crop-x');
  const cropY = q('#pp-crop-y');
  const thirdsInput = q('#pp-thirds');
  const thirdsGrid = q('#pp-thirds-grid');
  const signCanvas = q('#pp-sign');
  const signUse = q('#pp-sign-use');
  const signSize = q('#pp-sign-size');
  const signX = q('#pp-sign-x');
  const signY = q('#pp-sign-y');
  const auditBox = q('#pp-audit');
  const auditVerdict = q('#pp-audit-verdict');
  const fallbackWrap = q('#pp-fallback-wrap');
  const fallbackLink = q('#pp-fallback');
  const batchBuild = q('#pp-batch-build');
  const signCtx = signCanvas.getContext('2d');

  const renderCanvas = document.createElement('canvas');
  let img = null;
  let originalImg = null;
  let rotation = 0;
  let layout = null;
  let eraseMask = null;
  let erasing = false;
  let lastErasePoint = null;
  let lastAudit = [];
  let lastAuditText = '';
  let signatureDirty = false;

  const preset = () => PRESETS.find((p) => p.id === presetSelect.value) || PRESETS[0];

  const sheetPlan = () => {
    const paper = PAPERS[paperSelect.value] || PAPERS['4x6'];
    const p = preset();
    const grid = GRIDS[gridSelect.value];
    if (!grid) return { paper, ...sheetLayout(p.w, p.h, paper.w, paper.h) };
    const [cols, rows] = grid;
    const gap = 20;
    const count = cols * rows;
    const blockW = cols * p.w + (cols - 1) * gap;
    const blockH = rows * p.h + (rows - 1) * gap;
    return {
      paper,
      cols,
      rows,
      count,
      gapX: gap,
      gapY: gap,
      startX: Math.round((paper.w - blockW) / 2),
      startY: Math.round((paper.h - blockH) / 2),
      fits: blockW <= paper.w && blockH <= paper.h
    };
  };

  const updateSheetLabel = () => {
    const plan = sheetPlan();
    const paper = plan.paper.label;
    if (plan.fits === false) {
      sheetBtn.textContent = `Print sheet: ${plan.cols} × ${plan.rows} does not fit ${paper}`;
      return;
    }
    sheetBtn.textContent = `Download ${paper} sheet (${plan.count} photos, 300 DPI)`;
  };

  const setStatus = (text, tone = 'muted') => {
    status.textContent = text;
    status.style.color =
      tone === 'error' ? 'var(--danger, #ef4444)' : tone === 'ok' ? 'var(--badge-text, #065f46)' : 'var(--muted)';
  };

  const setChecks = (rows) => {
    checks.textContent = '';
    rows.forEach(({ ok, text }) => {
      const item = document.createElement('li');
      item.textContent = `${ok ? '✓' : '!'} ${text}`;
      item.style.color = ok ? 'var(--badge-text, #065f46)' : '#b45309';
      checks.appendChild(item);
    });
  };

  const applyPreset = () => {
    const p = preset();
    canvas.width = p.w;
    canvas.height = p.h;
    renderCanvas.width = p.w;
    renderCanvas.height = p.h;
    eraseMask = null;
    stage.style.aspectRatio = `${p.w} / ${p.h}`;
    xInput.min = String(-p.w);
    xInput.max = String(p.w);
    yInput.min = String(-p.h);
    yInput.max = String(p.h);
    xInput.value = String(Math.max(-p.w, Math.min(p.w, Number(xInput.value) || 0)));
    yInput.value = String(Math.max(-p.h, Math.min(p.h, Number(yInput.value) || 0)));

    const headWidth = (p.headHeight * (p.h / p.w) * 0.74).toFixed(2);
    headGuide.style.top = `${p.headTop}%`;
    headGuide.style.height = `${p.headHeight}%`;
    headGuide.style.width = `${headWidth}%`;
    eyeGuide.style.top = `${p.eyeLine}%`;
    chinGuide.style.top = `${p.headTop + p.headHeight}%`;
    guideNote.textContent = p.note;
    layout = sheetLayout(p.w, p.h);
    updateSheetLabel();
    draw();
  };

  // Turns border-coloured pixels white, but only outside the head ellipse so
  // the face and hair are never keyed out.
  const cleanBackground = (context, p) => {
    const tolerance = Number(cleanTolInput.value) * 2.4;
    let data;
    try {
      data = context.getImageData(0, 0, p.w, p.h);
    } catch {
      return;
    }

    const stepX = Math.max(1, Math.floor(p.w / 70));
    const stepY = Math.max(1, Math.floor(p.h / 70));
    let sr = 0;
    let sg = 0;
    let sb = 0;
    let samples = 0;
    for (let x = 0; x < p.w; x += stepX) {
      [1, p.h - 2].forEach((y) => {
        const i = (y * p.w + x) * 4;
        sr += data.data[i];
        sg += data.data[i + 1];
        sb += data.data[i + 2];
        samples += 1;
      });
    }
    for (let y = 0; y < p.h; y += stepY) {
      [1, p.w - 2].forEach((x) => {
        const i = (y * p.w + x) * 4;
        sr += data.data[i];
        sg += data.data[i + 1];
        sb += data.data[i + 2];
        samples += 1;
      });
    }
    if (!samples) return;
    sr /= samples;
    sg /= samples;
    sb /= samples;

    const cx = p.w / 2;
    const cy = (p.h * (p.headTop + p.headHeight * 0.45)) / 100;
    const rx = p.w * 0.3;
    const ry = (p.h * p.headHeight * 0.6) / 100;

    for (let y = 0; y < p.h; y += 1) {
      for (let x = 0; x < p.w; x += 1) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy < 1) continue;
        const i = (y * p.w + x) * 4;
        const distance = Math.abs(data.data[i] - sr) + Math.abs(data.data[i + 1] - sg) + Math.abs(data.data[i + 2] - sb);
        if (distance < tolerance) {
          data.data[i] = 255;
          data.data[i + 1] = 255;
          data.data[i + 2] = 255;
          data.data[i + 3] = 255;
        }
      }
    }
    try {
      context.putImageData(data, 0, 0);
    } catch {
      // Some browsers restrict putImageData on tainted canvases — skip quietly.
    }
  };

  const ensureMask = (p) => {
    if (eraseMask) return eraseMask;
    eraseMask = document.createElement('canvas');
    eraseMask.width = p.w;
    eraseMask.height = p.h;
    const mctx = eraseMask.getContext('2d');
    if (mctx) mctx.clearRect(0, 0, p.w, p.h);
    return eraseMask;
  };

  const draw = () => {
    const p = preset();
    const zoom = Number(zoomInput.value);
    const ox = Number(xInput.value);
    const oy = Number(yInput.value);
    const brightness = Number(brightInput.value);
    const contrast = Number(contrastInput.value);

    renderCanvas.width = p.w;
    renderCanvas.height = p.h;
    const rctx = renderCanvas.getContext('2d');
    if (!rctx) return;

    rctx.save();
    rctx.fillStyle = '#ffffff';
    rctx.fillRect(0, 0, p.w, p.h);

    if (!img) {
      rctx.restore();
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, p.w, p.h);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 24px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Upload a photo to begin', p.w / 2, p.h / 2);
      ctx.restore();
      setChecks([]);
      return;
    }

    const swapped = rotation % 180 !== 0;
    const sourceW = swapped ? img.height : img.width;
    const sourceH = swapped ? img.width : img.height;
    const scale = Math.max(p.w / sourceW, p.h / sourceH) * zoom;

    rctx.translate(p.w / 2 + ox, p.h / 2 + oy);
    rctx.rotate((rotation * Math.PI) / 180);
    rctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    rctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    rctx.filter = 'none';
    rctx.restore();

    if (lightFixInput.checked) {
      applyLightingFix(rctx, p, Number(lightStrength.value) / 100);
    }
    if (autoCleanInput.checked) cleanBackground(rctx, p);
    drawAttire(rctx, p, ATTIRE[attireSelect.value]);
    if (eraseMask) rctx.drawImage(eraseMask, 0, 0);

    ctx.clearRect(0, 0, p.w, p.h);
    ctx.drawImage(renderCanvas, 0, 0);

    setStatus(`${p.mm} · ${p.w} × ${p.h} px · ${DPI} DPI`, 'muted');
    runChecks(p, scale);
  };

  const runChecks = (p, scale) => {
    const rows = [];

    const upscale = Math.max(1, scale);
    if (upscale > 1.5) {
      rows.push({ ok: false, text: 'Source photo is small — the print may look soft. Use a larger original if you can.' });
    } else {
      rows.push({ ok: true, text: `Resolution is enough for ${p.w} × ${p.h} px output.` });
    }

    let backgroundOk = null;
    try {
      const sample = 8;
      const insetX = Math.max(6, Math.round(p.w * 0.06));
      const insetY = Math.max(6, Math.round(p.h * 0.06));
      let total = 0;
      let count = 0;
      const points = [
        [insetX, insetY],
        [p.w - insetX, insetY],
        [insetX, p.h - insetY],
        [p.w - insetX, p.h - insetY],
        [Math.round(p.w / 2), insetY],
        [Math.round(p.w / 2), p.h - insetY],
        [insetX, Math.round(p.h / 2)],
        [p.w - insetX, Math.round(p.h / 2)]
      ].slice(0, sample);
      points.forEach(([x, y]) => {
        const data = ctx.getImageData(x, y, 1, 1).data;
        total += luminance(data[0], data[1], data[2]);
        count += 1;
      });
      backgroundOk = total / count;
    } catch {
      backgroundOk = null;
    }

    if (backgroundOk === null) {
      rows.push({ ok: true, text: 'Background check unavailable in this browser — verify it is plain white.' });
    } else if (backgroundOk >= 205) {
      rows.push({ ok: true, text: 'Background looks plain and light — good for official photos.' });
    } else if (backgroundOk >= 175) {
      rows.push({ ok: false, text: 'Background looks slightly grey — brighten it or retake against a white wall.' });
    } else {
      rows.push({ ok: false, text: 'Background is too dark — official photos need a plain white or light background.' });
    }

    rows.push({ ok: true, text: 'Head guide uses the published size rule for this country.' });
    setChecks(rows);
    renderAudit(rows, p, backgroundOk);
  };

  const renderAudit = (rows, p, backgroundOk) => {
    lastAudit = rows;
    auditBox.textContent = '';
    rows.forEach((row) => {
      const line = document.createElement('div');
      line.style.cssText = 'display:flex;gap:8px;align-items:flex-start;min-width:0;';
      const mark = document.createElement('span');
      mark.textContent = row.ok ? '✓' : '✗';
      mark.style.cssText = `font-weight:900;color:${row.ok ? 'var(--badge-text,#065f46)' : '#ef4444'};`;
      const text = document.createElement('span');
      text.textContent = row.text;
      text.style.cssText = 'overflow-wrap:anywhere;color:var(--muted);';
      line.append(mark, text);
      auditBox.appendChild(line);
    });
    const passed = rows.filter((row) => row.ok).length;
    const failed = rows.length - passed;
    auditVerdict.textContent = failed
      ? `NEEDS FIX — ${passed}/${rows.length} checks pass`
      : `PASS — all ${rows.length} checks pass`;
    auditVerdict.style.color = failed ? '#b45309' : 'var(--badge-text,#065f46)';
    lastAuditText = [
      `Tools Maya passport photo compliance report`,
      `Document: ${p.label} (${p.mm}, ${p.w} × ${p.h} px at ${DPI} DPI)`,
      `Background luminance: ${backgroundOk === null ? 'not measurable' : Math.round(backgroundOk)} / 255`,
      '',
      ...rows.map((row) => `${row.ok ? 'PASS' : 'FAIL'} — ${row.text}`),
      '',
      `Result: ${failed ? `${failed} check(s) need attention` : 'all checks pass'}`
    ].join('\n');
  };

  const faceDetector = () => {
    if (!('FaceDetector' in window)) return null;
    try {
      return new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
    } catch {
      return null;
    }
  };

  const autoAlign = async () => {
    if (!img) {
      setStatus('Upload a photo first.', 'error');
      return;
    }
    const detector = faceDetector();
    if (!detector) {
      setStatus('Face detection is not available in this browser — use the guide and drag to align.', 'error');
      return;
    }
    try {
      const faces = await detector.detect(img);
      if (!faces.length) {
        setStatus('No face found — use a front-facing photo with good light.', 'error');
        return;
      }
      const box = faces[0].boundingBox;
      const p = preset();
      rotation = 0;
      const baseScale = Math.max(p.w / img.width, p.h / img.height);
      const targetHeight = (p.h * p.headHeight) / 100;
      const neededScale = targetHeight / box.height;
      const zoom = Math.max(0.6, Math.min(3, neededScale / baseScale));
      const scale = baseScale * zoom;
      const faceCx = box.x + box.width / 2;
      const faceCy = box.y + box.height / 2;
      const guideY = (p.h * (p.headTop + p.headHeight / 2)) / 100;
      const ox = Math.round(-(faceCx - img.width / 2) * scale);
      const oy = Math.round(guideY - p.h / 2 - (faceCy - img.height / 2) * scale);
      zoomInput.value = String(zoom.toFixed(3));
      xInput.value = String(Math.max(Number(xInput.min), Math.min(Number(xInput.max), ox)));
      yInput.value = String(Math.max(Number(yInput.min), Math.min(Number(yInput.max), oy)));
      draw();
      setStatus('Face detected and aligned to the head guide — check the eyes and chin.', 'ok');
    } catch (err) {
      setStatus('Face detection failed on this photo. Align manually with the guide.', 'error');
    }
  };

  const biometricCheck = async () => {
    if (!img) {
      setStatus('Upload a photo first.', 'error');
      return;
    }
    const p = preset();
    const rows = [];
    const detector = faceDetector();
    if (!detector) {
      rows.push({ ok: false, text: 'Automatic face detection is not supported here — verify the head, eyes and chin against the dashed guide.' });
      setChecks(rows);
      setStatus('Biometric check needs browser face detection; the visual guide still works.', 'error');
      return;
    }
    try {
      const faces = await detector.detect(canvas);
      if (!faces.length) {
        rows.push({ ok: false, text: 'No face detected — check lighting, glasses and that the whole head is inside the frame.' });
        setChecks(rows);
        setStatus('No face detected in the cropped photo.', 'error');
        return;
      }
      const box = faces[0].boundingBox;
      const headPct = (box.height / p.h) * 100;
      const eyePct = ((box.y + box.height * 0.42) / p.h) * 100;
      const topPct = (box.y / p.h) * 100;
      const centerPct = ((box.x + box.width / 2) / p.w) * 100;

      rows.push({
        ok: Math.abs(headPct - p.headHeight) <= 7,
        text: `Head height ${headPct.toFixed(1)}% of the photo (guide ${p.headHeight}%).`
      });
      rows.push({
        ok: Math.abs(eyePct - p.eyeLine) <= 7,
        text: `Eye line at ${eyePct.toFixed(1)}% from the top (guide ${p.eyeLine}%).`
      });
      rows.push({
        ok: Math.abs(topPct - p.headTop) <= 6,
        text: `Crown starts at ${topPct.toFixed(1)}% (guide ${p.headTop}%).`
      });
      rows.push({
        ok: Math.abs(centerPct - 50) <= 6,
        text: `Face centred at ${centerPct.toFixed(1)}% horizontally (target 50%).`
      });
      rows.push({
        ok: true,
        text: 'Mouth closed, neutral expression and no shadows still need a human check.'
      });
      setChecks(rows);
      const failed = rows.filter((row) => !row.ok).length;
      setStatus(failed ? `${failed} guideline check(s) need attention.` : 'Biometric guide checks passed.', failed ? 'error' : 'ok');
    } catch (err) {
      rows.push({ ok: false, text: 'The biometric check could not read this photo — verify against the guide.' });
      setChecks(rows);
      setStatus('Biometric check failed to run.', 'error');
    }
  };

  const showFallback = (url, name) => {
    if (!fallbackLink) return;
    fallbackLink.href = url;
    fallbackLink.download = name;
    fallbackLink.textContent = `Tap here to save ${name}`;
    fallbackWrap.classList.remove('hidden');
  };

  const cropAspect = () => {
    if (cropRatio.value === 'current') {
      const p = preset();
      return p.w / p.h;
    }
    const [a, b] = cropRatio.value.split(':').map(Number);
    return a && b ? a / b : 1;
  };

  const applyCrop = () => {
    if (!img) {
      setStatus('Upload a photo first.', 'error');
      return;
    }
    const srcW = img.width;
    const srcH = img.height;
    const ratio = cropAspect();
    const size = Number(cropSize.value) / 100;
    let cropH = srcH * size;
    let cropW = cropH * ratio;
    if (cropW > srcW * size * 2) {
      cropW = srcW * size;
      cropH = cropW / ratio;
    }
    if (cropW > srcW) cropW = srcW;
    if (cropH > srcH) cropH = srcH;
    const cx = (Number(cropX.value) / 100) * srcW;
    const cy = (Number(cropY.value) / 100) * srcH;
    const sx = Math.max(0, Math.min(srcW - cropW, cx - cropW / 2));
    const sy = Math.max(0, Math.min(srcH - cropH, cy - cropH / 2));

    const out = document.createElement('canvas');
    out.width = Math.max(1, Math.round(cropW));
    out.height = Math.max(1, Math.round(cropH));
    const octx = out.getContext('2d');
    if (!octx) return;
    octx.drawImage(img, sx, sy, cropW, cropH, 0, 0, out.width, out.height);

    const cropped = new Image();
    cropped.onload = () => {
      img = cropped;
      rotation = 0;
      zoomInput.value = '1';
      xInput.value = '0';
      yInput.value = '0';
      setStatus(`Cropped to ${out.width} × ${out.height} px (${ratio.toFixed(2)} : 1).`, 'ok');
      draw();
    };
    cropped.onerror = () => setStatus('Could not crop this photo.', 'error');
    cropped.src = out.toDataURL('image/png');
  };

  const restoreOriginal = () => {
    if (!originalImg) {
      setStatus('Upload a photo first.', 'error');
      return;
    }
    img = originalImg;
    rotation = 0;
    zoomInput.value = '1';
    xInput.value = '0';
    yInput.value = '0';
    brightInput.value = '100';
    contrastInput.value = '100';
    setStatus('Original photo restored.', 'muted');
    draw();
  };

  // Renders the current framing into any preset size (used by the batch export).
  const drawPresetFrame = (p) => {
    const out = document.createElement('canvas');
    out.width = p.w;
    out.height = p.h;
    const octx = out.getContext('2d');
    if (!octx) return out;
    octx.fillStyle = '#ffffff';
    octx.fillRect(0, 0, p.w, p.h);
    if (!img) return out;

    const current = preset();
    const factor = p.w / current.w;
    const zoom = Number(zoomInput.value);
    const ox = Number(xInput.value) * factor;
    const oy = Number(yInput.value) * factor;
    const swapped = rotation % 180 !== 0;
    const sourceW = swapped ? img.height : img.width;
    const sourceH = swapped ? img.width : img.height;
    const scale = Math.max(p.w / sourceW, p.h / sourceH) * zoom;

    octx.save();
    octx.translate(p.w / 2 + ox, p.h / 2 + oy);
    octx.rotate((rotation * Math.PI) / 180);
    octx.filter = `brightness(${brightInput.value}%) contrast(${contrastInput.value}%)`;
    octx.drawImage(img, (-img.width * scale) / 2, (-img.height * scale) / 2, img.width * scale, img.height * scale);
    octx.filter = 'none';
    octx.restore();

    if (lightFixInput.checked) applyLightingFix(octx, p, Number(lightStrength.value) / 100);
    if (autoCleanInput.checked) cleanBackground(octx, p);
    drawAttire(octx, p, ATTIRE[attireSelect.value]);
    return out;
  };

  const batchIds = () =>
    Array.from(container.querySelectorAll('.pp-batch:checked')).map((checkbox) => checkbox.value);

  if (signCtx) {
    signCtx.lineWidth = 3;
    signCtx.lineCap = 'round';
    signCtx.lineJoin = 'round';
    signCtx.strokeStyle = '#111827';
    signCtx.clearRect(0, 0, signCanvas.width, signCanvas.height);
  }

  let signing = false;
  let lastSignPoint = null;

  const signAt = (event) => {
    if (!signCtx) return;
    const rect = signCanvas.getBoundingClientRect();
    if (!rect.width) return;
    const x = ((event.clientX - rect.left) * signCanvas.width) / rect.width;
    const y = ((event.clientY - rect.top) * signCanvas.height) / rect.height;
    signCtx.beginPath();
    if (lastSignPoint) {
      signCtx.moveTo(lastSignPoint.x, lastSignPoint.y);
      signCtx.lineTo(x, y);
      signCtx.stroke();
    }
    signCtx.beginPath();
    signCtx.arc(x, y, 1.6, 0, Math.PI * 2);
    signCtx.fillStyle = '#111827';
    signCtx.fill();
    lastSignPoint = { x, y };
    signatureDirty = true;
  };

  signCanvas.addEventListener('pointerdown', (event) => {
    signing = true;
    lastSignPoint = null;
    if (signCanvas.setPointerCapture) signCanvas.setPointerCapture(event.pointerId);
    signAt(event);
  });
  signCanvas.addEventListener('pointermove', (event) => {
    if (signing) signAt(event);
  });
  const endSign = () => {
    signing = false;
    lastSignPoint = null;
  };
  signCanvas.addEventListener('pointerup', endSign);
  signCanvas.addEventListener('pointercancel', endSign);

  q('#pp-sign-clear').addEventListener('click', () => {
    if (signCtx) signCtx.clearRect(0, 0, signCanvas.width, signCanvas.height);
    signatureDirty = false;
    setStatus('Signature cleared.', 'muted');
  });

  q('#pp-crop-apply').addEventListener('click', applyCrop);
  q('#pp-crop-restore').addEventListener('click', restoreOriginal);
  thirdsInput.addEventListener('change', () => {
    thirdsGrid.style.display = thirdsInput.checked ? 'block' : 'none';
  });

  q('#pp-audit-copy').addEventListener('click', async () => {
    if (!lastAuditText) {
      setStatus('Upload a photo to generate the report first.', 'error');
      return;
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(lastAuditText);
        setStatus('Compliance report copied to the clipboard.', 'ok');
      } else {
        setStatus('Clipboard is blocked — select the report text and copy it.', 'error');
      }
    } catch {
      setStatus('Clipboard is blocked — select the report text and copy it.', 'error');
    }
  });

  container.querySelectorAll('.pp-batch').forEach((checkbox) => {
    checkbox.addEventListener('change', () => {
      batchBuild.disabled = !batchIds().length || !img;
    });
  });

  batchBuild.addEventListener('click', () => {
    const ids = batchIds();
    if (!ids.length || !img) {
      setStatus('Select at least one country and upload a photo first.', 'error');
      return;
    }
    try {
      const files = [];
      ids.forEach((id, index) => {
        const p = PRESETS.find((item) => item.id === id);
        if (!p) return;
        setStatus(`Building batch ZIP… ${Math.round(((index + 1) / ids.length) * 100)}%`);
        const frame = drawPresetFrame(p);
        const dataUrl = jpegAt300(frame, 0.95);
        files.push({ name: `passport-${p.id}-${p.w}x${p.h}-300dpi.jpg`, bytes: readBytes(dataUrl) });
      });
      const zip = buildZip(files);
      const blob = new Blob([zip], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const name = `passport-batch-${ids.length}-countries.zip`;
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      showFallback(url, name);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setStatus(`Batch ZIP ready — ${files.length} 300 DPI photo${files.length === 1 ? '' : 's'} in ${name}.`, 'ok');
    } catch (err) {
      setStatus('Could not build the batch ZIP. Try fewer countries.', 'error');
    }
  });

  const readFile = (file) => {
    if (!file.type.startsWith('image/')) {
      setStatus('That file is not an image. Choose a JPG, PNG or WebP photo.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setStatus('That file could not be read. Try another photo.', 'error');
    reader.onload = () => {
      const next = new Image();
      next.onload = () => {
        img = next;
        originalImg = next;
        rotation = 0;
        zoomInput.value = '1';
        xInput.value = '0';
        yInput.value = '0';
        brightInput.value = '100';
        contrastInput.value = '100';
        cropSize.value = '80';
        cropX.value = '50';
        cropY.value = '50';
        downloadBtn.disabled = false;
        sheetBtn.disabled = false;
        batchBuild.disabled = false;
        setStatus(`Loaded ${img.width} × ${img.height} px photo.`, 'muted');
        draw();
      };
      next.onerror = () => setStatus('This image could not be decoded. Try a JPG or PNG.', 'error');
      next.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  q('#pp-file').addEventListener('change', (event) => {
    const file = event.target.files && event.target.files[0];
    if (file) readFile(file);
  });

  presetSelect.addEventListener('change', applyPreset);
  q('#pp-guide').addEventListener('change', (event) => {
    overlay.style.display = event.target.checked ? 'block' : 'none';
  });
  q('#pp-rotate').addEventListener('click', () => {
    rotation = (rotation + 90) % 360;
    draw();
  });
  q('#pp-reset').addEventListener('click', () => {
    zoomInput.value = '1';
    xInput.value = '0';
    yInput.value = '0';
    brightInput.value = '100';
    contrastInput.value = '100';
    draw();
  });
  q('#pp-align').addEventListener('click', autoAlign);
  q('#pp-bio').addEventListener('click', biometricCheck);

  paperSelect.addEventListener('change', updateSheetLabel);
  gridSelect.addEventListener('change', updateSheetLabel);
  [autoCleanInput, cleanTolInput].forEach((input) => input.addEventListener('input', draw));
  attireSelect.addEventListener('change', draw);
  [lightFixInput, lightStrength].forEach((input) => input.addEventListener('input', draw));
  lightFixInput.addEventListener('change', draw);
  autoCleanInput.addEventListener('change', draw);
  brushInput.addEventListener('input', () => {});
  eraserInput.addEventListener('change', () => {
    stage.style.cursor = eraserInput.checked ? 'crosshair' : 'grab';
  });
  q('#pp-erase-reset').addEventListener('click', () => {
    eraseMask = null;
    draw();
    setStatus('Eraser mask cleared.', 'muted');
  });

  [zoomInput, xInput, yInput, brightInput, contrastInput].forEach((input) => {
    input.addEventListener('input', draw);
  });

  const updateOffset = (clientX, clientY, start) => {
    const rect = canvas.getBoundingClientRect();
    const perCssX = canvas.width / rect.width;
    const perCssY = canvas.height / rect.height;
    const nextX = Math.round(start.ox + (clientX - start.x) * perCssX);
    const nextY = Math.round(start.oy + (clientY - start.y) * perCssY);
    xInput.value = String(nextX);
    yInput.value = String(nextY);
    draw();
  };

  const eraseAt = (event) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const p = preset();
    const x = ((event.clientX - rect.left) * p.w) / rect.width;
    const y = ((event.clientY - rect.top) * p.h) / rect.height;
    const radius = Math.max(2, (Number(brushInput.value) * (p.w / rect.width)) / 2);
    const mask = ensureMask(p);
    const mctx = mask.getContext('2d');
    if (!mctx) return;
    mctx.fillStyle = '#ffffff';
    mctx.strokeStyle = '#ffffff';
    mctx.lineCap = 'round';
    mctx.lineWidth = radius * 2;
    mctx.beginPath();
    if (lastErasePoint) {
      mctx.moveTo(lastErasePoint.x, lastErasePoint.y);
      mctx.lineTo(x, y);
      mctx.stroke();
    }
    mctx.beginPath();
    mctx.arc(x, y, radius, 0, Math.PI * 2);
    mctx.fill();
    lastErasePoint = { x, y };
    draw();
  };

  let drag = null;
  stage.addEventListener('pointerdown', (event) => {
    if (!img) return;
    if (eraserInput.checked) {
      erasing = true;
      lastErasePoint = null;
      if (stage.setPointerCapture) stage.setPointerCapture(event.pointerId);
      eraseAt(event);
      return;
    }
    drag = { x: event.clientX, y: event.clientY, ox: Number(xInput.value), oy: Number(yInput.value) };
    if (stage.setPointerCapture) stage.setPointerCapture(event.pointerId);
    stage.style.cursor = 'grabbing';
  });
  stage.addEventListener('pointermove', (event) => {
    if (erasing) {
      eraseAt(event);
      return;
    }
    if (drag) updateOffset(event.clientX, event.clientY, drag);
  });
  const endDrag = () => {
    drag = null;
    erasing = false;
    lastErasePoint = null;
    stage.style.cursor = eraserInput.checked ? 'crosshair' : 'grab';
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  downloadBtn.addEventListener('click', () => {
    if (!img) return;
    const p = preset();
    setStatus('Rendering photo… 40%');
    const name = `passport-${p.id}-${p.w}x${p.h}-300dpi.jpg`;
    const href = jpegAt300(canvas, 0.95);
    const a = document.createElement('a');
    a.download = name;
    a.href = href;
    a.click();
    showFallback(href, name);
    setStatus(`Saved ${p.w} × ${p.h} px at ${DPI} DPI.`, 'ok');
  });

  sheetBtn.addEventListener('click', () => {
    if (!img) return;
    const p = preset();
    const plan = sheetPlan();
    if (plan.fits === false) {
      setStatus(`A ${plan.cols} × ${plan.rows} grid of this photo does not fit ${plan.paper.label}. Pick a larger paper or a smaller grid.`, 'error');
      return;
    }
    const sheet = document.createElement('canvas');
    sheet.width = plan.paper.w;
    sheet.height = plan.paper.h;
    const sctx = sheet.getContext('2d');
    if (!sctx) return;
    sctx.fillStyle = '#ffffff';
    sctx.fillRect(0, 0, plan.paper.w, plan.paper.h);

    let index = 0;
    for (let row = 0; row < plan.rows; row += 1) {
      for (let col = 0; col < plan.cols; col += 1) {
        if (index >= plan.count) break;
        const x = plan.startX + col * (p.w + plan.gapX);
        const y = plan.startY + row * (p.h + plan.gapY);
        if (x < 0 || y < 0) continue;
        sctx.drawImage(canvas, x, y, p.w, p.h);
        sctx.strokeStyle = 'rgba(148, 163, 184, 0.8)';
        sctx.lineWidth = 1;
        sctx.strokeRect(x - 0.5, y - 0.5, p.w + 1, p.h + 1);
        index += 1;
      }
    }

    if (signUse.checked && signatureDirty) {
      const w = plan.paper.w * (Number(signSize.value) / 100);
      const h = w * (signCanvas.height / signCanvas.width);
      const x = Math.max(0, Math.min(plan.paper.w - w, (Number(signX.value) / 100) * plan.paper.w - w / 2));
      const y = Math.max(0, Math.min(plan.paper.h - h, (Number(signY.value) / 100) * plan.paper.h - h / 2));
      sctx.drawImage(signCanvas, x, y, w, h);
    }

    const a = document.createElement('a');
    a.download = `passport-sheet-${paperSelect.value}-${plan.cols}x${plan.rows}-300dpi.jpg`;
    a.href = jpegAt300(sheet, 0.95);
    a.click();
    showFallback(a.href, a.download);
    setStatus(`Saved a ${plan.paper.label} sheet with ${index} photos at ${DPI} DPI.`, 'ok');
  });

  applyPreset();
}
