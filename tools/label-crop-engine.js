/*
 * Shipping-label cropper engine — shared by the Flipkart and Meesho tools.
 * 100% client-side: the PDF never leaves the browser, nothing is uploaded,
 * no account, no watermark, no limits.
 *
 * How the crop is found (this is the part that matters):
 *  1. pdf.js gives us the text layer. Each marketplace prints one strong
 *     "label anchor" line per shipping label ("Shipping/Customer Address"
 *     for Flipkart, "Customer Address" for Meesho). Those anchors tell us how
 *     many labels a page holds and roughly where each one sits.
 *  2. The rendered page is turned into an ink map. Crops are snapped to real
 *     white gaps between ink, never to guessed heights, so text and barcodes
 *     are not cut in half.
 *  3. A label block is separated from the tax-invoice block below it by
 *     finding the empty band above the first invoice heading.
 *  4. Every box is shown as a preview and can be dragged, so if a marketplace
 *     changes its template the user still gets an exact crop.
 *
 * Output: cropped PDF (vector, sharp), A4 sheet PDF, or PNG images in a ZIP.
 */

const PDFJS_SRC = '/tools/vendor/pdfjs/pdf.min.js';
const PDFJS_WORKER = '/tools/vendor/pdfjs/pdf.worker.min.js';
const PDFLIB_SRC = '/tools/vendor/pdf-lib.min.js';

let pdfjsPromise = null;
let pdfLibPromise = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === '1') return resolve();
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Could not load ' + src)));
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => { s.dataset.loaded = '1'; resolve(); };
    s.onerror = () => reject(new Error('Could not load ' + src));
    document.head.appendChild(s);
  });
}

export function loadPdfJs() {
  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
    return Promise.resolve(window.pdfjsLib);
  }
  if (!pdfjsPromise) {
    pdfjsPromise = loadScript(PDFJS_SRC).then(() => {
      if (!window.pdfjsLib) throw new Error('PDF engine unavailable');
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
      return window.pdfjsLib;
    }).catch((e) => { pdfjsPromise = null; throw e; });
  }
  return pdfjsPromise;
}

function loadPdfLib() {
  if (window.PDFLib) return Promise.resolve(window.PDFLib);
  if (!pdfLibPromise) {
    pdfLibPromise = loadScript(PDFLIB_SRC).then(() => {
      if (!window.PDFLib) throw new Error('PDF writer unavailable');
      return window.PDFLib;
    }).catch((e) => { pdfLibPromise = null; throw e; });
  }
  return pdfLibPromise;
}

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

function fmtBytes(n) {
  if (!n) return '0 KB';
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(0) + ' KB';
  return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    if (canvas.toBlob) canvas.toBlob((b) => resolve(b), type, quality);
    else {
      const data = atob(canvas.toDataURL(type, quality).split(',')[1]);
      const buf = new Uint8Array(data.length);
      for (let i = 0; i < data.length; i++) buf[i] = data.charCodeAt(i);
      resolve(new Blob([buf], { type }));
    }
  });
}

function release(canvas) {
  if (!canvas) return;
  canvas.width = 1;
  canvas.height = 1;
}

/* ------------------------------------------------------------------ */
/* ZIP (store only) — no external library                              */
/* ------------------------------------------------------------------ */

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(u8) {
  let c = 0xffffffff;
  for (let i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function makeZip(files) {
  const enc = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const data = f.data;
    const crc = crc32(data);
    const local = new Uint8Array(30 + name.length);
    const dv = new DataView(local.buffer);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 0, true);
    dv.setUint16(8, 0, true);
    dv.setUint16(10, 0, true);
    dv.setUint16(12, 0, true);
    dv.setUint32(14, crc, true);
    dv.setUint32(18, data.length, true);
    dv.setUint32(22, data.length, true);
    dv.setUint16(26, name.length, true);
    dv.setUint16(28, 0, true);
    local.set(name, 30);
    parts.push(local, data);
    const cd = new Uint8Array(46 + name.length);
    const cdv = new DataView(cd.buffer);
    cdv.setUint32(0, 0x02014b50, true);
    cdv.setUint16(4, 20, true);
    cdv.setUint16(6, 20, true);
    cdv.setUint16(8, 0, true);
    cdv.setUint16(10, 0, true);
    cdv.setUint16(12, 0, true);
    cdv.setUint16(14, 0, true);
    cdv.setUint32(16, crc, true);
    cdv.setUint32(20, data.length, true);
    cdv.setUint32(24, data.length, true);
    cdv.setUint16(28, name.length, true);
    cdv.setUint16(30, 0, true);
    cdv.setUint16(32, 0, true);
    cdv.setUint16(34, 0, true);
    cdv.setUint16(36, 0, true);
    cdv.setUint32(38, 0, true);
    cdv.setUint32(42, offset, true);
    cd.set(name, 46);
    central.push(cd);
    offset += local.length + data.length;
  }
  const cdSize = central.reduce((n, c) => n + c.length, 0);
  const end = new Uint8Array(22);
  const edv = new DataView(end.buffer);
  edv.setUint32(0, 0x06054b50, true);
  edv.setUint16(8, files.length, true);
  edv.setUint16(10, files.length, true);
  edv.setUint32(12, cdSize, true);
  edv.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end], { type: 'application/zip' });
}

/* ------------------------------------------------------------------ */
/* Marketplace rules                                                   */
/* ------------------------------------------------------------------ */

export const MARKETS = {
  flipkart: {
    slug: 'flipkart-shipping-label-crop-tool',
    name: 'Flipkart Shipping Label Crop Tool',
    short: 'Flipkart',
    accent: '#2874f0',
    accentDark: '#1a5bbf',
    soft: '#eaf1fe',
    strongAnchors: [/shipping\s*\/\s*customer\s*address/i],
    fallbackAnchors: [/awb\s*(?:no|number)/i, /ship\s*to/i],
    invoiceAnchors: [/tax\s*invoice/i, /total\s*price/i, /total\s*qty/i, /authorized\s*signature/i, /sold\s*by/i],
    carriers: [],
    fileHint: 'Flipkart label PDF (one label per page or a sheet of labels)',
    tips: [
      'Download the label PDF from Seller Hub, then drop it here — nothing is uploaded.',
      'Labels only gives you one cropped page per order. Labels + invoices appends the invoice blocks to the same PDF.',
      'If a preview looks off, tap Adjust crop and drag the box; the tool shows the exact order it will export.'
    ]
  },
  meesho: {
    slug: 'meesho-shipping-label-crop-tool',
    name: 'Meesho Shipping Label Crop Tool',
    short: 'Meesho',
    accent: '#9f2089',
    accentDark: '#7d196b',
    soft: '#fdeefb',
    strongAnchors: [/customer\s*address/i],
    fallbackAnchors: [/order\s*no/i, /awb/i],
    invoiceAnchors: [/tax\s*invoice/i, /invoice\s*no/i, /total\s*amount/i, /hsn/i, /authorized\s*signature/i],
    carriers: ['Delhivery', 'Shadowfax', 'Valmo', 'Xpressbees', 'Ekart', 'DTDC', 'Ecom Express', 'Blue Dart'],
    fileHint: 'Meesho label PDF (label + tax invoice per order)',
    tips: [
      'Meesho label PDFs usually carry the label on top and the tax invoice below it — the tool cuts exactly on the gap between them.',
      'Labels + invoices keeps the invoice blocks in the same PDF, so nothing is thrown away.',
      'Sort by SKU or courier to match your packing table before printing.'
    ]
  }
};

/* ------------------------------------------------------------------ */
/* Page analysis                                                       */
/* ------------------------------------------------------------------ */

const RENDER_TARGET = 1400;   // longest side of the analysis render, in px
const INK_LEVEL = 238;        // anything darker than this counts as ink
const STRIDE = 2;             // ink sampling step

function detectInk(ctx, w, h) {
  const { data } = ctx.getImageData(0, 0, w, h);
  const rowInk = new Uint32Array(h);
  const colInk = new Uint32Array(w);
  let left = w, right = -1, top = h, bottom = -1;
  // every row is scanned (columns are sampled) so rowInk[0] means a truly
  // empty line — empty bands are what the crop snaps to
  for (let y = 0; y < h; y++) {
    const off = y * w * 4;
    for (let x = 0; x < w; x += STRIDE) {
      const i = off + x * 4;
      const lum = (data[i] * 299 + data[i + 1] * 587 + data[i + 2] * 114) / 1000;
      if (lum < INK_LEVEL) {
        rowInk[y]++;
        for (let dx = 0; dx < STRIDE && x + dx < w; dx++) colInk[x + dx]++;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  }
  if (right < 0) return { rowInk, colInk, ink: null };
  return { rowInk, colInk, ink: { left, top, right, bottom } };
}

function clusterPoints(points, w, h) {
  const clusters = [];
  const dx = Math.max(30, w * 0.35);
  const dy = Math.max(12, h * 0.035);
  for (const p of points) {
    const hit = clusters.find((c) => Math.abs(c.cy - p.y) <= dy && Math.abs(c.cx - p.x) <= dx);
    if (hit) {
      hit.items.push(p);
      hit.cx = (hit.cx * (hit.items.length - 1) + p.x) / hit.items.length;
      hit.cy = (hit.cy * (hit.items.length - 1) + p.y) / hit.items.length;
    } else {
      clusters.push({ cx: p.x, cy: p.y, items: [p] });
    }
  }
  return clusters;
}

function gridBands(values, min, max) {
  const sorted = values.slice().sort((a, b) => a - b);
  const xs = [];
  for (const v of sorted) if (!xs.length || Math.abs(xs[xs.length - 1] - v) > 1) xs.push(v);
  const bands = [];
  for (let i = 0; i < xs.length; i++) {
    const start = i === 0 ? min : (xs[i - 1] + xs[i]) / 2;
    const end = i === xs.length - 1 ? max : (xs[i] + xs[i + 1]) / 2;
    bands.push([Math.min(start, end), Math.max(start, end)]);
  }
  return bands;
}

// Find the nearest completely empty line to a guessed boundary. Crops must
// land on white space, so a midpoint between two anchors is only used when
// there is no inked row/column anywhere near it.
function snapToGutter(profile, pos, radius) {
  const lo = Math.max(1, Math.round(pos - radius));
  const hi = Math.min(profile.length - 2, Math.round(pos + radius));
  let best = -1, bestD = Infinity;
  for (let i = lo; i <= hi; i++) {
    if (profile[i] !== 0) continue;
    const d = Math.abs(i - pos);
    if (d < bestD) { bestD = d; best = i; }
  }
  return best < 0 ? pos : best;
}

function snapBands(bands, profile, radius) {
  const out = bands.map((b) => b.slice());
  for (let i = 0; i < out.length - 1; i++) {
    const mid = (out[i][1] + out[i + 1][0]) / 2;
    const cut = snapToGutter(profile, mid, radius);
    out[i][1] = cut;
    out[i + 1][0] = cut;
  }
  return out;
}

// Tighten a box to the ink inside it, then add a small white margin.
function tightenToInk(ctx, box, pageW, pageH, pad) {
  const x0 = clamp(Math.floor(box.x), 0, pageW - 1);
  const y0 = clamp(Math.floor(box.y), 0, pageH - 1);
  const x1 = clamp(Math.ceil(box.x + box.w), x0 + 1, pageW);
  const y1 = clamp(Math.ceil(box.y + box.h), y0 + 1, pageH);
  const w = x1 - x0, h = y1 - y0;
  const { data } = ctx.getImageData(x0, y0, w, h);
  let left = w, right = -1, top = h, bottom = -1;
  for (let y = 0; y < h; y += STRIDE) {
    for (let x = 0; x < w; x += STRIDE) {
      const i = (y * w + x) * 4;
      const lum = (data[i] * 299 + data[i + 1] * 587 + data[i + 2] * 114) / 1000;
      if (lum < INK_LEVEL) {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  }
  if (right < 0) return null;
  return {
    x: clamp(x0 + left - pad, 0, pageW),
    y: clamp(y0 + top - pad, 0, pageH),
    w: clamp(right - left + 1 + pad * 2, 1, pageW),
    h: clamp(bottom - top + 1 + pad * 2, 1, pageH)
  };
}

function emptyRunAbove(rowInk, y, minLen) {
  let end = Math.floor(y);
  let start = end;
  let guard = 0;
  // walk up to the next inked row
  while (start > 0 && rowInk[start] === 0 && guard++ < 4000) start--;
  // now start is an inked row (or 0); measure the empty band below it
  let bandStart = start + 1;
  let bandEnd = bandStart;
  while (bandEnd < rowInk.length && rowInk[bandEnd] === 0) bandEnd++;
  if (bandEnd - bandStart < minLen) return null;
  const centre = Math.round((bandStart + bandEnd) / 2);
  return centre < y ? centre : bandStart;
}

/*
 * A tax-invoice block is often separated from the label by a thin horizontal
 * rule. That rule is not label content: drop an isolated, hairline bottom run
 * so the crop ends on the last real text/barcode line instead.
 */
function trimTrailingRule(ctx, box, pageW, pageH) {
  const x0 = clamp(Math.floor(box.x), 0, pageW - 1);
  const y0 = clamp(Math.floor(box.y), 0, pageH - 1);
  const x1 = clamp(Math.ceil(box.x + box.w), x0 + 1, pageW);
  const y1 = clamp(Math.ceil(box.y + box.h), y0 + 1, pageH);
  const h = y1 - y0, w = x1 - x0;
  const { data } = ctx.getImageData(x0, y0, w, h);
  const rowHasInk = new Uint8Array(h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x += STRIDE) {
      const i = (y * w + x) * 4;
      if ((data[i] * 299 + data[i + 1] * 587 + data[i + 2] * 114) / 1000 < INK_LEVEL) { rowHasInk[y] = 1; break; }
    }
  }
  let limit = h - 1;
  let removed = false;
  const hairline = Math.max(4, Math.round(pageH * 0.006));
  for (let pass = 0; pass < 3; pass++) {
    let last = limit;
    while (last >= 0 && !rowHasInk[last]) last--;
    if (last < 0) break;
    let start = last;
    while (start > 0 && rowHasInk[start - 1]) start--;
    const runH = last - start + 1;
    if (runH > hairline) break;
    let gap = start - 1;
    while (gap >= 0 && !rowHasInk[gap]) gap--;
    const gapH = start - 1 - gap;
    if (gapH < Math.max(2, runH)) break;
    limit = start - 1;
    removed = true;
  }
  if (!removed || limit <= 0) return box;
  return { x: box.x, y: box.y, w: box.w, h: Math.max(1, limit + 1) };
}

function findCarrier(text, list) {
  const low = text.toLowerCase();
  for (const c of list) if (low.includes(c.toLowerCase())) return c;
  return '';
}

function firstMatch(text, patterns) {
  for (const re of patterns) {
    const m = text.match(re);
    if (m && m[1]) return m[1].replace(/\s+/g, ' ').trim();
  }
  return '';
}

function extractSku(items) {
  const text = items.map((i) => i.str).join(' ');
  // Only trust an explicit label, never the hyphen inside "SKU-ABC-123"
  const direct = firstMatch(text, [
    /\bSKU\s*(?:code|id|no\.?)?\s*:\s*([A-Za-z0-9][A-Za-z0-9_\-\/.]{1,30})/i,
    /\bProduct\s*(?:code|id)\s*:\s*([A-Za-z0-9][A-Za-z0-9_\-\/.]{1,30})/i
  ]);
  if (direct) return direct.replace(/[,;].*$/, '').trim();
  // Meesho prints a "SKU | Size | Qty" header with the value on the next line
  const lines = [];
  for (const it of items) {
    const line = lines.find((l) => Math.abs(l.y - it.y) <= 3);
    if (line) line.items.push(it);
    else lines.push({ y: it.y, items: [it] });
  }
  lines.sort((a, b) => a.y - b.y);
  for (const l of lines) l.items.sort((a, b) => a.x - b.x);
  const hi = lines.findIndex((l) => {
    const t = l.items.map((i) => i.str.trim());
    return t.includes('SKU') && (t.includes('Size') || t.includes('Qty'));
  });
  if (hi >= 0 && lines[hi + 1]) {
    const sizeItem = lines[hi].items.find((i) => i.str.trim() === 'Size' || i.str.trim() === 'Qty');
    const cell = lines[hi + 1].items.filter((i) => !sizeItem || i.x < sizeItem.x - 1).map((i) => i.str.trim()).filter(Boolean);
    if (cell.length) return cell.join(' ').slice(0, 40);
  }
  return '';
}

function extractAwb(text) {
  return firstMatch(text, [
    /AWB\s*(?:NO\.?|NUMBER|#)?\s*[:\-]?\s*([0-9][0-9A-Z]{6,20})/i,
    /\b(\d{10,16})\b/
  ]);
}

async function analysePage(doc, pageNo, cfg, onStep) {
  const page = await doc.getPage(pageNo);
  const base = page.getViewport({ scale: 1 });
  const scale = Math.min(2.6, Math.max(0.9, RENDER_TARGET / Math.max(base.width, base.height)));
  const vp = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(vp.width);
  canvas.height = Math.round(vp.height);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  await page.render({ canvasContext: ctx, viewport: vp, intent: 'print' }).promise;

  const W = canvas.width, H = canvas.height;
  const { rowInk, colInk, ink } = detectInk(ctx, W, H);
  const pad = Math.max(6, Math.round(Math.max(W, H) * 0.006));

  // ---- text layer in canvas coordinates (top-left origin) ----
  const tc = await page.getTextContent();
  const items = [];
  for (const raw of tc.items) {
    if (!raw.str || !raw.str.trim()) continue;
    const tr = window.pdfjsLib.Util.transform(vp.transform, raw.transform);
    const fontH = Math.hypot(tr[2], tr[3]) || 8;
    items.push({
      str: raw.str,
      x: tr[4],
      y: tr[5] - fontH,           // approximate top of the glyph run
      w: Math.max(1, (raw.width || 0) * scale),
      h: fontH,
      cy: tr[5] - fontH / 2
    });
  }

  const text = items.map((i) => i.str).join(' ');
  const meta = {
    pageNo,
    pageW: W,
    pageH: H,
    ptW: base.width,
    ptH: base.height,
    scale,
    rotation: page.rotate || 0,
    sku: extractSku(items),
    awb: extractAwb(text),
    carrier: findCarrier(text, cfg.carriers),
    boxes: [],
    hasLabel: false,
    hasInvoice: false
  };

  if (!ink) {
    release(canvas);
    return meta;
  }

  const anchorItems = items.filter((it) => cfg.strongAnchors.some((re) => re.test(it.str)));
  const fallbackItems = items.filter((it) => cfg.fallbackAnchors.some((re) => re.test(it.str)));
  const useAnchors = anchorItems.length ? anchorItems : fallbackItems;
  const allClusters = clusterPoints(useAnchors.map((it) => ({ x: it.x, y: it.y, it })), W, H)
    .filter((c) => c.items.length > 0);

  // A "Tax invoice" heading marks where the label block ends. Anchors that
  // repeat inside the invoice (a billing address, for example) must not be
  // mistaken for a second label.
  const invoiceHeadingTops = items.filter((it) => /tax\s*invoice/i.test(it.str)).map((it) => it.y);
  const labelLimit = invoiceHeadingTops.length ? Math.min(...invoiceHeadingTops) - 4 : Infinity;
  const aboveInvoice = allClusters.filter((c) => c.cy < labelLimit);
  const clusters = aboveInvoice.length ? aboveInvoice : allClusters;

  meta.hasLabel = clusters.length > 0;
  meta.hasInvoice = items.some((it) => cfg.invoiceAnchors.some((re) => re.test(it.str)));

  if (!clusters.length) {
    // Unknown page: keep the whole printed area as one adjustable block so the
    // user can still crop it by hand instead of being told "unsupported".
    const box = {
      x: clamp(ink.left - pad, 0, W),
      y: clamp(ink.top - pad, 0, H),
      w: clamp(ink.right - ink.left + pad * 2, 1, W),
      h: clamp(ink.bottom - ink.top + pad * 2, 1, H)
    };
    meta.boxes.push({ ...box, kind: 'unknown', pageNo, excluded: true, auto: { ...box } });
    meta.thumb = makeThumb(canvas, W, H);
    release(canvas);
    return meta;
  }

  // ---- grid of labels on the page (1 per page, or 2x2 sheets) ----
  const rowBands = snapBands(
    gridBands(clusters.map((c) => c.cy), ink.top, ink.bottom + 1),
    rowInk,
    Math.max(8, Math.min(H * 0.06, 90))
  );
  const colBands = snapBands(
    gridBands(clusters.map((c) => c.cx), ink.left, ink.right + 1),
    colInk,
    Math.max(8, Math.min(W * 0.08, 90))
  );

  const boxes = [];
  for (const c of clusters) {
    const rowBand = rowBands[Math.max(0, rowBands.findIndex(([a, b]) => c.cy >= a && c.cy <= b))];
    const colBand = colBands[Math.max(0, colBands.findIndex(([a, b]) => c.cx >= a && c.cx <= b))];
    const region = { x: colBand[0], y: rowBand[0], w: colBand[1] - colBand[0], h: rowBand[1] - rowBand[0] };
    const lessRule = trimTrailingRule(ctx, region, W, H);
    const tight = tightenToInk(ctx, lessRule, W, H, pad) || tightenToInk(ctx, region, W, H, pad) || region;
    boxes.push({ ...tight, kind: 'label', pageNo, anchorY: c.cy });
  }

  // Single label page: cut the tax invoice that follows the label.
  if (boxes.length === 1 && meta.hasInvoice) {
    const box = boxes[0];
    const anchorBottom = Math.max(...clusters[0].items.map((i) => i.it.cy + i.it.h));
    // Prefer "Tax invoice" / "Original for Recipient" heading, but fall back to
    // other invoice anchors (e.g. "Invoice No", "HSN") if PDF.js split the heading.
    let invoiceTops = items
      .filter((it) => it.cy > anchorBottom + 6 && (/tax\s*invoice/i.test(it.str) || /original\s*for\s*recipient/i.test(it.str)))
      .map((it) => it.y)
      .filter((y) => y > box.y + box.h * 0.2);
    if (!invoiceTops.length) {
      invoiceTops = items
        .filter((it) => it.cy > anchorBottom + 10 && cfg.invoiceAnchors.some((re) => re.test(it.str)))
        .map((it) => it.y)
        .filter((y) => y > box.y + box.h * 0.32);
    }
    if (invoiceTops.length) {
      const firstTop = Math.min(...invoiceTops);
      const cut = emptyRunAbove(rowInk, firstTop, Math.max(4, Math.round(H * 0.004)))
        || Math.floor(firstTop - Math.max(4, Math.round(H * 0.008)));
      if (cut && cut > anchorBottom + 10 && cut - box.y > H * 0.22) {
        box.h = cut - box.y;
      }
    }
    // also trim any accidental blank tail
    const lessRule = trimTrailingRule(ctx, box, W, H);
    const tight = tightenToInk(ctx, lessRule, W, H, pad);
    if (tight && tight.h > H * 0.25) { box.x = tight.x; box.y = tight.y; box.w = tight.w; box.h = tight.h; }
  }

  // Invoice region for "labels + invoices" exports (below the label block)
  if (boxes.length === 1) {
    const bottom = boxes[0].y + boxes[0].h;
    if (ink.bottom - bottom > H * 0.08) {
      const inv = tightenToInk(ctx, { x: 0, y: bottom, w: W, h: H - bottom }, W, H, pad);
      if (inv) meta.invoiceBox = inv;
    }
  }

  meta.boxes = boxes.map((b) => ({ ...b, auto: { x: b.x, y: b.y, w: b.w, h: b.h } }));
  meta.thumb = makeThumb(canvas, W, H);
  release(canvas);
  if (onStep) onStep(pageNo);
  return meta;
}

function makeThumb(canvas, W, H) {
  const tw = 1400;
  const th = Math.max(1, Math.round((H / W) * tw));
  const t = document.createElement('canvas');
  t.width = tw;
  t.height = th;
  t.getContext('2d').drawImage(canvas, 0, 0, tw, th);
  return t;
}

/* ------------------------------------------------------------------ */
/* Export                                                              */
/* ------------------------------------------------------------------ */

function sortRegions(regions, mode) {
  const list = regions.slice();
  if (mode === 'sku') {
    list.sort((a, b) => (a.meta.sku || 'zzz').localeCompare(b.meta.sku || 'zzz', undefined, { numeric: true, sensitivity: 'base' }) || a.meta.pageNo - b.meta.pageNo);
  } else if (mode === 'courier') {
    list.sort((a, b) => (a.meta.carrier || 'zzz').localeCompare(b.meta.carrier || 'zzz') || a.meta.pageNo - b.meta.pageNo);
  } else {
    list.sort((a, b) => a.meta.pageNo - b.meta.pageNo || a.box.y - b.box.y || a.box.x - b.box.x);
  }
  return list;
}

function regionToPt(meta, box) {
  const s = meta.scale;
  const left = box.x / s;
  const top = box.y / s;
  const w = box.w / s;
  const h = box.h / s;
  return { left, top, w, h, bottom: meta.ptH - (top + h) };
}

async function buildCroppedPdf(pdfBytes, regions, onProgress, pdfjsDoc, userRotation = 0) {
  const PDFLib = await loadPdfLib();
  const src = await PDFLib.PDFDocument.load(pdfBytes);
  const out = await PDFLib.PDFDocument.create();
  const rot = ((userRotation % 360) + 360) % 360;
  for (let i = 0; i < regions.length; i++) {
    const r = regions[i];
    const p = regionToPt(r.meta, r.box);
    let page;
    if (r.meta.rotation % 360 === 0) {
      // Copy the vector content of the crop region into a page that is exactly
      // the size of the label. This keeps text and barcodes sharp at any zoom
      // and avoids the copied-page MediaBox quirks in pdf-lib.
      const srcPage = src.getPage(r.meta.pageIndex);
      const embedded = await out.embedPage(srcPage, {
        left: p.left,
        bottom: p.bottom,
        right: p.left + p.w,
        top: p.bottom + p.h
      });
      page = out.addPage([p.w, p.h]);
      page.drawPage(embedded, { x: 0, y: 0, width: p.w, height: p.h });
    } else {
      // rotated source pages: use a flattened render instead of guessing coordinates
      const png = await renderRegionPng(pdfjsDoc, r.meta, r.box, 2.2);
      const img = await out.embedPng(png);
      page = out.addPage([r.box.w / r.meta.scale, r.box.h / r.meta.scale]);
      page.drawImage(img, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() });
    }
    if (rot !== 0) page.setRotation(PDFLib.degrees(rot));
    onProgress(i + 1, regions.length);
  }
  return out.save();
}

async function buildA4Pdf(pdfBytes, regions, perSheet, onProgress, pdfjsDoc, userRotation = 0) {
  const PDFLib = await loadPdfLib();
  const src = await PDFLib.PDFDocument.load(pdfBytes);
  const out = await PDFLib.PDFDocument.create();
  const A4W = 595.28, A4H = 841.89, margin = 18, gap = 12;
  const pages = src.getPages();
  const rot = ((userRotation % 360) + 360) % 360;
  const swap = (rot % 180) !== 0;
  for (let i = 0; i < regions.length; i += perSheet) {
    const chunkCount = Math.min(perSheet, regions.length - i);
    const cols = chunkCount <= 2 ? 1 : 2;
    const rows = chunkCount === 1 ? 1 : chunkCount === 2 ? 2 : Math.ceil(chunkCount / 2);
    const cellW = (A4W - margin * 2 - gap * (cols - 1)) / cols;
    const cellH = (A4H - margin * 2 - gap * (rows - 1)) / rows;
    const sheet = out.addPage([A4W, A4H]);
    for (let j = 0; j < perSheet && i + j < regions.length; j++) {
      const r = regions[i + j];
      const p = regionToPt(r.meta, r.box);
      let drawn;
      if (r.meta.rotation % 360 === 0) {
        const embedded = await out.embedPage(pages[r.meta.pageIndex], { left: p.left, bottom: p.bottom, right: p.left + p.w, top: p.bottom + p.h });
        drawn = (page, opts) => page.drawPage(embedded, opts);
      } else {
        const png = await out.embedPng(await renderRegionPng(pdfjsDoc, r.meta, r.box, 2.2));
        drawn = (page, opts) => page.drawImage(png, opts);
      }
      const k = Math.min(cellW / (swap ? p.h : p.w), cellH / (swap ? p.w : p.h));
      const w = p.w * k, h = p.h * k;
      const visW = swap ? h : w, visH = swap ? w : h;
      const col = j % cols, row = Math.floor(j / cols);
      const cx = margin + col * (cellW + gap);
      const cy = A4H - margin - row * (cellH + gap) - visH;
      let drawX = cx, drawY = cy, rotateOpt;
      if (rot === 90) {
        drawX = cx;
        drawY = cy + visH;
        rotateOpt = PDFLib.degrees(-90);
      } else if (rot === 180) {
        drawX = cx + visW;
        drawY = cy + visH;
        rotateOpt = PDFLib.degrees(180);
      } else if (rot === 270) {
        drawX = cx + visW;
        drawY = cy;
        rotateOpt = PDFLib.degrees(90);
      }
      drawn(sheet, { x: drawX, y: drawY, width: w, height: h, ...(rotateOpt ? { rotate: rotateOpt } : {}) });
      sheet.drawRectangle({ x: cx, y: cy, width: visW, height: visH, borderWidth: 0.4, borderColor: PDFLib.rgb(0.75, 0.75, 0.75) });
    }
    onProgress(Math.min(i + perSheet, regions.length), regions.length);
  }
  return out.save();
}

async function renderRegionPng(pdfDoc, meta, box, zoom) {
  const pageNo = meta.pageIndex + 1;
  const page = await pdfDoc.getPage(pageNo);
  const base = page.getViewport({ scale: 1 });
  const s = (meta.scale / (meta.pageW / base.width)) * zoom;
  const vp = page.getViewport({ scale: s });
  const canvas = document.createElement('canvas');
  const sx = vp.width / meta.pageW;
  const sy = vp.height / meta.pageH;
  canvas.width = Math.max(1, Math.round(box.w * sx));
  canvas.height = Math.max(1, Math.round(box.h * sy));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(
    await renderPageCanvas(page, vp),
    Math.round(box.x * sx), Math.round(box.y * sy), canvas.width, canvas.height,
    0, 0, canvas.width, canvas.height
  );
  return new Uint8Array(await (await canvasToBlob(canvas, 'image/png')).arrayBuffer());
}

async function renderPageCanvas(page, vp) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(vp.width);
  canvas.height = Math.round(vp.height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  return canvas;
}

async function buildPngZip(pdfDoc, regions, onProgress, userRotation = 0) {
  const files = [];
  let labels = 0, invoices = 0;
  const rot = ((userRotation % 360) + 360) % 360;
  for (let i = 0; i < regions.length; i++) {
    const r = regions[i];
    const page = await pdfDoc.getPage(r.meta.pageIndex + 1);
    const base = page.getViewport({ scale: 1 });
    const target = Math.min(3.2, 2000 / Math.max(base.width, base.height));
    const vp = page.getViewport({ scale: target });
    const full = await renderPageCanvas(page, vp);
    const sx = vp.width / r.meta.pageW;
    const sy = vp.height / r.meta.pageH;
    const rawW = Math.max(1, Math.round(r.box.w * sx));
    const rawH = Math.max(1, Math.round(r.box.h * sy));
    const swap = (rot % 180) !== 0;
    const c = document.createElement('canvas');
    c.width = swap ? rawH : rawW;
    c.height = swap ? rawW : rawH;
    const cx = c.getContext('2d');
    cx.fillStyle = '#ffffff';
    cx.fillRect(0, 0, c.width, c.height);
    if (rot !== 0) {
      cx.save();
      cx.translate(c.width / 2, c.height / 2);
      cx.rotate((rot * Math.PI) / 180);
      cx.drawImage(full, Math.round(r.box.x * sx), Math.round(r.box.y * sy), rawW, rawH, -rawW / 2, -rawH / 2, rawW, rawH);
      cx.restore();
    } else {
      cx.drawImage(full, Math.round(r.box.x * sx), Math.round(r.box.y * sy), rawW, rawH, 0, 0, rawW, rawH);
    }
    const blob = await canvasToBlob(c, 'image/png');
    const kind = r.box.kind === 'invoice' ? 'invoice' : 'label';
    const n = kind === 'invoice' ? ++invoices : ++labels;
    const name = `${kind}-${String(n).padStart(3, '0')}${r.meta.sku ? '-' + r.meta.sku.replace(/[^A-Za-z0-9_-]+/g, '_').slice(0, 24) : ''}.png`;
    files.push({ name, data: new Uint8Array(await blob.arrayBuffer()) });
    release(full);
    release(c);
    onProgress(i + 1, regions.length);
  }
  return makeZip(files);
}

/* ------------------------------------------------------------------ */
/* UI                                                                  */
/* ------------------------------------------------------------------ */

export function mountLabelCropTool(container, marketKey) {
  const cfg = MARKETS[marketKey];
  if (!cfg) throw new Error('Unknown marketplace');

  container.innerHTML = `
    <style>
      .lct{--acc:${cfg.accent};--acc2:${cfg.accentDark};--soft:${cfg.soft};font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;max-width:1120px;margin:0 auto;color:#1f2937}
      .lct *{box-sizing:border-box}
      .lct h2{margin:0 0 6px;font-size:1.55rem;color:#111827;line-height:1.2}
      .lct .sub{margin:0 0 14px;color:#4b5563;line-height:1.55}
      .lct .pill{display:inline-flex;align-items:center;gap:6px;background:var(--soft);color:var(--acc2);border:1px solid rgba(0,0,0,.06);padding:4px 10px;border-radius:999px;font-size:.76rem;font-weight:700;margin-bottom:10px}
      .lct .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .lct .drop{border:2px dashed #cbd5e1;border-radius:12px;padding:22px 16px;text-align:center;background:#f8fafc;transition:.15s}
      .lct .drop.over{border-color:var(--acc);background:var(--soft)}
      .lct .drop b{display:block;font-size:1rem;margin-bottom:4px;color:#111827}
      .lct .drop span{color:#64748b;font-size:.86rem}
      .lct input[type=file]{display:block;margin:12px auto 0;max-width:100%;font-size:.85rem}
      .lct .btn{border:0;border-radius:10px;padding:10px 15px;font-weight:700;font-size:.9rem;cursor:pointer;background:#e5e7eb;color:#111827}
      .lct .btn.primary{background:var(--acc);color:#fff}
      .lct .btn.primary:hover{background:var(--acc2)}
      .lct .btn:disabled{opacity:.5;cursor:not-allowed}
      .lct .row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}
      .lct .field{flex:1 1 190px;min-width:0}
      .lct label{display:block;font-weight:600;font-size:.82rem;margin-bottom:5px;color:#374151}
      .lct select{width:100%;padding:9px 10px;border:1px solid #d1d5db;border-radius:9px;background:#fff;font-size:.9rem;min-width:0}
      .lct .seg{display:flex;flex-wrap:wrap;gap:6px}
      .lct .seg button{border:1px solid #d1d5db;background:#fff;color:#374151;border-radius:999px;padding:7px 12px;font-size:.82rem;font-weight:600;cursor:pointer}
      .lct .seg button[aria-pressed=true]{background:var(--soft);border-color:var(--acc);color:var(--acc2)}
      .lct .status{margin-top:12px;font-size:.88rem;color:#334155;min-height:22px;line-height:1.5}
      .lct .status.err{color:#b91c1c;font-weight:600}
      .lct .status.ok{color:#047857;font-weight:600}
      .lct .bar{height:8px;background:#e5e7eb;border-radius:999px;overflow:hidden;margin-top:10px;display:none}
      .lct .bar.show{display:block}
      .lct .bar i{display:block;height:100%;width:0;background:var(--acc);transition:width .2s}
      .lct .fallback{display:inline-block;margin-top:8px;font-weight:700;color:var(--acc2);text-decoration:underline;word-break:break-all}
      .lct .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-top:4px}
      .lct .lcard{border:1px solid #e5e7eb;border-radius:12px;padding:10px;background:#fff;display:flex;flex-direction:column;gap:8px;min-width:0}
      .lct .lcard.off{opacity:.45}
      .lct .lcard canvas{width:100%;height:auto;border:1px solid #e2e8f0;border-radius:8px;background:#fff}
      .lct .lmeta{font-size:.78rem;color:#475569;line-height:1.45;word-break:break-word}
      .lct .lmeta b{color:#111827}
      .lct .lact{display:flex;gap:6px;flex-wrap:wrap}
      .lct .lact button{flex:1 1 auto;padding:7px 9px;font-size:.78rem;border-radius:8px;border:1px solid #d1d5db;background:#fff;font-weight:600;cursor:pointer}
      .lct .editor{position:fixed;inset:0;background:rgba(15,23,42,.72);display:none;align-items:center;justify-content:center;padding:12px;z-index:9999}
      .lct .editor.show{display:flex}
      .lct .editor-box{background:#fff;border-radius:14px;max-width:760px;width:100%;max-height:94vh;overflow:auto;padding:14px}
      .lct .editor-stage{position:relative;overflow:auto;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc;touch-action:none}
      .lct .editor-stage canvas{display:block;width:100%;height:auto}
      .lct .crop{position:absolute;border:2px solid var(--acc);box-shadow:0 0 0 9999px rgba(15,23,42,.45);cursor:move}
      .lct .handle{position:absolute;width:20px;height:20px;background:#fff;border:2.5px solid var(--acc);border-radius:50%;box-shadow:0 1px 4px rgba(15,23,42,.28);touch-action:none}
      .lct .h-nw{left:-10px;top:-10px;cursor:nwse-resize}
      .lct .h-ne{right:-10px;top:-10px;cursor:nesw-resize}
      .lct .h-sw{left:-10px;bottom:-10px;cursor:nesw-resize}
      .lct .h-se{right:-10px;bottom:-10px;cursor:nwse-resize}
      .lct .h-n{left:50%;top:-10px;transform:translateX(-50%);width:34px;height:14px;border-radius:999px;cursor:ns-resize}
      .lct .h-s{left:50%;bottom:-10px;transform:translateX(-50%);width:34px;height:14px;border-radius:999px;cursor:ns-resize}
      .lct .h-w{left:-10px;top:50%;transform:translateY(-50%);width:14px;height:34px;border-radius:999px;cursor:ew-resize}
      .lct .h-e{right:-10px;top:50%;transform:translateY(-50%);width:14px;height:34px;border-radius:999px;cursor:ew-resize}
      .lct .hint{font-size:.78rem;color:#64748b;margin:8px 0}
      .lct .warn{background:#fffbeb;border:1px solid #fde68a;color:#92400e;font-size:.82rem;padding:9px 11px;border-radius:9px;margin-top:10px;line-height:1.5}
      .lct .note{font-size:.8rem;color:#64748b;margin-top:10px;line-height:1.55}
      @media (max-width:640px){.lct h2{font-size:1.3rem}.lct .card{padding:12px}.lct .cards{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}}
    </style>

    <div class="lct">
      <span class="pill">🔒 100% in your browser · no upload · no login</span>
      <h2>${esc(cfg.name)}</h2>
      <p class="sub">Drop the ${esc(cfg.short)} label PDF and get clean, correctly cropped labels — the tool cuts only on empty white space, so barcodes, addresses and order details stay complete.</p>

      <div class="card">
        <div class="drop" id="lctDrop">
          <b>Drop your ${esc(cfg.short)} label PDF here</b>
          <span>${esc(cfg.fileHint)} · files never leave this device</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center;margin-top:6px">
            <button type="button" class="btn primary" id="lctPickBtn" style="padding:11px 20px;font-size:.95rem;border-radius:12px;box-shadow:0 2px 8px rgba(15,23,42,.15)">📄 Choose PDF File</button>
            <button type="button" class="btn" id="lctClearBtn" style="display:none;padding:11px 16px;font-size:.9rem;border-radius:12px;color:#b91c1c;border-color:#fecaca;background:#fef2f2">✕ Clear</button>
          </div>
          <input type="file" id="lctFile" accept="application/pdf,.pdf" multiple style="display:none" />
        </div>
        <div class="bar" id="lctBar"><i id="lctBarFill"></i></div>
        <div class="status" id="lctStatus" role="status" aria-live="polite"></div>
        <a class="fallback" id="lctFallback" style="display:none" download>⬇ Download your file again</a>
      </div>

      <div class="card" id="lctOptions" style="display:none">
        <div class="row">
          <div class="field">
            <label>What to keep</label>
            <div class="seg" id="lctMode">
              <button type="button" data-v="label" aria-pressed="true">Labels only</button>
              <button type="button" data-v="both" aria-pressed="false">Labels + invoices</button>
            </div>
          </div>
          <div class="field">
            <label for="lctSort">Sort labels by</label>
            <select id="lctSort">
              <option value="file">PDF page order</option>
              <option value="sku">SKU</option>
              <option value="courier">Delivery partner</option>
            </select>
          </div>
          <div class="field" id="lctSkuFilterWrap">
            <label for="lctSkuFilter">Filter by SKU</label>
            <select id="lctSkuFilter">
              <option value="all">All SKUs</option>
            </select>
          </div>
          <div class="field" id="lctCourierFilterWrap" style="${marketKey === 'flipkart' ? 'display:none' : ''}">
            <label for="lctCourierFilter">Filter by courier</label>
            <select id="lctCourierFilter">
              <option value="all">All couriers</option>
            </select>
          </div>
          <div class="field">
            <label for="lctOut">Output</label>
            <select id="lctOut">
              <option value="pdf">Cropped PDF (sharpest, 1 label per page)</option>
              <option value="a4">A4 sheet PDF (2 / 4 / 6 / 8 per page)</option>
              <option value="png">PNG images (ZIP)</option>
            </select>
          </div>
          <div class="field" id="lctPerWrap" style="display:none">
            <label for="lctPer">Labels per A4 sheet</label>
            <select id="lctPer">
              <option value="2">2 per sheet</option>
              <option value="4" selected>4 per sheet</option>
              <option value="6">6 per sheet</option>
              <option value="8">8 per sheet</option>
            </select>
          </div>
          <div class="field" id="lctLabelSizeWrap" style="display:none">
            <label for="lctLabelSize">Label size (in, e.g. 2x4)</label>
            <input type="text" id="lctLabelSize" placeholder="Auto (e.g. 2x4, 4x6)" style="padding:8px 10px;border:1px solid #d1d5db;border-radius:10px;font-size:.9rem;background:#fff" />
          </div>
          <div class="field" id="lctGapWrap" style="display:none">
            <label for="lctGapCm">Gap between labels (cm)</label>
            <input type="number" id="lctGapCm" value="0.3" min="0" max="5" step="0.1" style="padding:8px 10px;border:1px solid #d1d5db;border-radius:10px;font-size:.9rem;background:#fff;width:110px" />
          </div>
        </div>
        <div class="row" style="margin-top:12px">
          <button class="btn primary" id="lctGo" disabled>Download labels</button>
          <button type="button" class="btn" id="lctRotateAll" title="Rotate all labels 90° clockwise">↻ Rotate 90°</button>
          <button type="button" class="btn" id="lctSaveSettings" title="Save current settings in this browser">💾 Save settings</button>
          <button class="btn" id="lctInvoices" style="display:none">Download invoices only (PDF)</button>
          <span class="status" id="lctCount" style="margin:0;flex:1 1 200px"></span>
        </div>
      </div>

      <div id="lctResults" style="display:none">
        <div class="card">
          <div class="row" style="justify-content:space-between;align-items:center">
            <strong style="font-size:.92rem" id="lctResultTitle">Detected labels</strong>
            <span class="hint" style="margin:0">Tap a preview to check the crop before printing</span>
          </div>
          <div class="cards" id="lctCards"></div>
          <div class="warn" id="lctWarn" style="display:none"></div>
        </div>
      </div>

      <div class="note">
        ${cfg.tips.map((t) => '• ' + esc(t)).join('<br>')}
      </div>

      <div class="editor" id="lctEditor">
        <div class="editor-box">
          <div class="row" style="justify-content:space-between;align-items:center">
            <strong id="lctEditorTitle" style="font-size:1rem">Adjust crop</strong>
            <button class="btn" id="lctEditorClose" type="button">Close</button>
          </div>
          <p class="hint">Drag the box edges, or drag inside the box to move it. Empty white margin around the label is harmless — cut text or a barcode is not.</p>
          <div class="editor-stage" id="lctStage">
            <canvas id="lctStageCanvas"></canvas>
            <div class="crop" id="lctCrop">
              <span class="handle h-nw" data-h="nw"></span>
              <span class="handle h-ne" data-h="ne"></span>
              <span class="handle h-sw" data-h="sw"></span>
              <span class="handle h-se" data-h="se"></span>
              <span class="handle h-n" data-h="n"></span>
              <span class="handle h-s" data-h="s"></span>
              <span class="handle h-w" data-h="w"></span>
              <span class="handle h-e" data-h="e"></span>
            </div>
          </div>
          <div class="row" style="margin-top:10px">
            <button class="btn primary" id="lctApply" type="button">Use this crop</button>
            <button class="btn" id="lctAuto" type="button">Reset to auto crop</button>
          </div>
        </div>
      </div>

      <div class="editor" id="lctPreviewModal" role="dialog" aria-modal="true" aria-label="HD Preview">
        <div class="editor-box" style="max-width:920px">
          <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px">
            <strong id="lctPreviewTitle" style="font-size:1rem">HD Preview</strong>
            <button class="btn" id="lctPreviewClose" type="button">✕ Close</button>
          </div>
          <div style="overflow:auto;max-height:80vh;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc;padding:8px;text-align:center">
            <canvas id="lctPreviewCanvas" style="max-width:100%;height:auto;border-radius:6px;box-shadow:0 2px 10px rgba(15,23,42,.12)"></canvas>
          </div>
        </div>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const statusEl = $('lctStatus');
  const bar = $('lctBar');
  const barFill = $('lctBarFill');
  const fallback = $('lctFallback');
  const cards = $('lctCards');
  const options = $('lctOptions');
  const goBtn = $('lctGo');
  const invBtn = $('lctInvoices');

  let pdfBytes = null;
  let pdfDoc = null;
  let metas = [];
  let uploadCounts = {};
  let includeMode = 'label';
  let editorState = null;
  let userRotation = 0;

  function setStatus(text, kind) {
    statusEl.textContent = text || '';
    statusEl.className = 'status' + (kind ? ' ' + kind : '');
  }
  function setProgress(pct) {
    if (pct == null) { bar.classList.remove('show'); barFill.style.width = '0%'; return; }
    bar.classList.add('show');
    barFill.style.width = Math.max(0, Math.min(100, pct)) + '%';
  }
  function clearFallback() {
    if (fallback.href) URL.revokeObjectURL(fallback.href);
    fallback.style.display = 'none';
    fallback.removeAttribute('href');
  }
  function offerDownload(blob, name) {
    clearFallback();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    // visible fallback link: some in-app browsers block programmatic downloads
    fallback.href = url;
    fallback.download = name;
    fallback.style.display = 'inline-block';
    fallback.textContent = '⬇ Download again: ' + name;
    setTimeout(() => { if (fallback.href === url) clearFallback(); }, 10 * 60 * 1000);
  }

  /* ---------------- loading ---------------- */

  async function handleFile(file) {
    if (!file) return;
    if (!/pdf$/i.test(file.name) && file.type !== 'application/pdf') {
      setStatus(`Please choose a PDF file — that is what ${cfg.short} gives you.`, 'err');
      return;
    }
    clearFallback();
    setStatus('Reading PDF…', '');
    setProgress(2);
    goBtn.disabled = true;
    invBtn.style.display = 'none';
    cards.innerHTML = '';
    try {
      const pdfjsLib = await loadPdfJs();
      const newBytes = new Uint8Array(await file.arrayBuffer());
      let startPage = 1;
      let mergedDoc = null;
      if (metas.length && pdfBytes) {
        const PDFLib = await loadPdfLib();
        const baseDoc = await PDFLib.PDFDocument.load(pdfBytes);
        const addDoc = await PDFLib.PDFDocument.load(newBytes);
        startPage = baseDoc.getPageCount() + 1;
        const copied = await baseDoc.copyPages(addDoc, addDoc.getPageIndices());
        copied.forEach((p) => baseDoc.addPage(p));
        pdfBytes = new Uint8Array(await baseDoc.save());
        mergedDoc = await pdfjsLib.getDocument({ data: pdfBytes.slice() }).promise;
      } else {
        pdfBytes = newBytes;
        mergedDoc = await pdfjsLib.getDocument({ data: pdfBytes.slice() }).promise;
      }
      pdfDoc = mergedDoc;
      setStatus(`Reading labels… 0%`, '');
      setProgress(4);
      const out = [];
      const totalNew = pdfDoc.numPages - startPage + 1;
      uploadCounts[file.name] = (uploadCounts[file.name] || 0) + 1;
      for (let p = startPage; p <= pdfDoc.numPages; p++) {
        const meta = await analysePage(pdfDoc, p, cfg, () => {});
        meta.pageIndex = p - 1;
        meta.fileName = file.name;
        out.push(meta);
        const done = p - startPage + 1;
        const pct = 4 + Math.round((done / totalNew) * 90);
        setStatus(`Reading labels… ${Math.round((done / totalNew) * 100)}% (page ${done} of ${totalNew})`, '');
        setProgress(pct);
        await new Promise((r) => (window.requestAnimationFrame ? requestAnimationFrame(() => r()) : setTimeout(r, 0)));
      }
      metas = metas.concat(out);
      const labelCount = metas.reduce((n, m) => n + m.boxes.filter((b) => b.kind !== 'invoice').length, 0);
      const invoiceCount = metas.filter((m) => m.invoiceBox).length;
      if (!labelCount) {
        setStatus('No label blocks were found. Use Adjust crop on any page to mark the label yourself — the PDF is fine, the template may be new.', 'err');
      } else {
        setStatus(`Ready — ${labelCount} label${labelCount === 1 ? '' : 's'} found on ${out.length} page${out.length === 1 ? '' : 's'}. Check the previews, then build your file.`, 'ok');
      }
      setProgress(100);
      populateFilters();
      renderCards();
      options.style.display = '';
      $('lctResults').style.display = '';
      goBtn.disabled = !labelCount;
      invBtn.style.display = invoiceCount ? '' : 'none';
      $('lctResultTitle').textContent = `${labelCount} label${labelCount === 1 ? '' : 's'} detected`;
      const doubtful = out.filter((m) => !m.hasLabel).length;
      const warn = $('lctWarn');
      if (doubtful) {
        warn.style.display = '';
        warn.textContent = `${doubtful} page${doubtful === 1 ? '' : 's'} did not show a ${cfg.short} label header. Those pages are marked as "check this" — open Adjust crop to confirm.`;
      } else {
        warn.style.display = 'none';
      }
    } catch (err) {
      console.error(err);
      setProgress(null);
      setStatus('Could not read that PDF. Try the original file downloaded from ' + cfg.short + ' (not a screenshot or a scanned copy).', 'err');
    }
  }

  /* ---------------- previews ---------------- */

  function populateFilters() {
    const skuSel = $('lctSkuFilter');
    const courierSel = $('lctCourierFilter');
    const skuCounts = new Map();
    const courierCounts = new Map();
    for (const m of metas) {
      const n = m.boxes.length || 1;
      if (m.sku) skuCounts.set(m.sku, (skuCounts.get(m.sku) || 0) + n);
      if (m.carrier) courierCounts.set(m.carrier, (courierCounts.get(m.carrier) || 0) + n);
    }
    skuSel.innerHTML = '<option value="all">All SKUs</option>';
    for (const [sku, count] of [...skuCounts.entries()].sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true, sensitivity: 'base' }))) {
      const opt = document.createElement('option');
      opt.value = sku;
      opt.textContent = `${sku} (${count})`;
      skuSel.appendChild(opt);
    }
    courierSel.innerHTML = '<option value="all">All couriers</option>';
    for (const [c, count] of [...courierCounts.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = `${c} (${count})`;
      courierSel.appendChild(opt);
    }
  }

  function selectedRegions() {
    const skuFilter = $('lctSkuFilter') ? $('lctSkuFilter').value : 'all';
    const courierFilter = $('lctCourierFilter') ? $('lctCourierFilter').value : 'all';
    const list = [];
    for (const meta of metas) {
      if (skuFilter !== 'all' && (meta.sku || '') !== skuFilter) continue;
      if (courierFilter !== 'all' && (meta.carrier || '') !== courierFilter) continue;
      for (const box of meta.boxes) {
        if (box.excluded) continue;
        list.push({ meta, box });
      }
    }
    return sortRegions(list, $('lctSort').value);
  }

  function invoiceRegions() {
    const list = [];
    for (const meta of metas) {
      if (!meta.invoiceBox) continue;
      if (meta.boxes.length && meta.boxes.every((b) => b.excluded)) continue;
      list.push({ meta, box: { ...meta.invoiceBox, kind: 'invoice', pageNo: meta.pageNo } });
    }
    return list.sort((a, b) => a.meta.pageNo - b.meta.pageNo);
  }

  function drawPreview(canvas, meta, box, rot = userRotation) {
    const s = meta.thumb.width / meta.pageW;
    const rawW = Math.max(1, Math.round(box.w * s));
    const rawH = Math.max(1, Math.round(box.h * s));
    const r = ((rot % 360) + 360) % 360;
    const swap = (r % 180) !== 0;
    canvas.width = swap ? rawH : rawW;
    canvas.height = swap ? rawW : rawH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (r !== 0) {
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((r * Math.PI) / 180);
      ctx.drawImage(meta.thumb, box.x * s, box.y * s, box.w * s, box.h * s, -rawW / 2, -rawH / 2, rawW, rawH);
      ctx.restore();
    } else {
      ctx.drawImage(meta.thumb, box.x * s, box.y * s, box.w * s, box.h * s, 0, 0, rawW, rawH);
    }
  }

  function renderCards() {
    cards.innerHTML = '';
    if ($('lctOut').value === 'a4') {
      const per = Number($('lctPer').value) || 4;
      const list = selectedRegions().filter((r) => r.box.kind !== 'invoice');
      if (!list.length) {
        const p = document.createElement('p');
        p.className = 'hint';
        p.textContent = 'No labels selected for A4 sheet.';
        cards.appendChild(p);
        return;
      }
      const cols = 2;
      const rows = Math.max(1, Math.ceil(per / cols));
      const sw = 1000, sh = Math.round(sw * (842 / 595));
      const ptToPx = sw / 595.28;
      const gapCm = Math.max(0, parseFloat($('lctGapCm')?.value ?? '0.3') || 0);
      const gap = Math.round(gapCm * 28.3465 * ptToPx);
      const pad = 16;
      const cellW = (sw - pad * 2 - gap * (cols - 1)) / cols;
      const cellH = (sh - pad * 2 - gap * (rows - 1)) / rows;
      for (let i = 0; i < list.length; i += per) {
        const chunk = list.slice(i, i + per);
        const card = document.createElement('div');
        card.className = 'lcard';
        const cv = document.createElement('canvas');
        cv.width = sw;
        cv.height = sh;
        const cx = cv.getContext('2d');
        cx.fillStyle = '#fff';
        cx.fillRect(0, 0, sw, sh);
        const rot = ((userRotation % 360) + 360) % 360;
        const swap = (rot % 180) !== 0;
        chunk.forEach(({ meta, box }, idx) => {
          if (!meta || !meta.thumb) return;
          const r = Math.floor(idx / cols), c = idx % cols;
          const s = meta.thumb.width / meta.pageW;
          const rw = box.w * s, rh = box.h * s;
          const visRw = swap ? rh : rw, visRh = swap ? rw : rh;
          const customSz = parseLabelSizeIn($('lctLabelSize')?.value);
          let dw, dh, dx, dy;
          if (customSz) {
            const tw = customSz.wIn * 72 * ptToPx;
            const th = customSz.hIn * 72 * ptToPx;
            const fit = Math.min(1, cellW / tw, cellH / th);
            dw = tw * fit;
            dh = th * fit;
            dx = pad + c * (dw + gap);
            dy = pad + r * (dh + gap);
          } else {
            const scale = Math.min(cellW / visRw, cellH / visRh);
            dw = visRw * scale;
            dh = visRh * scale;
            dx = pad + c * (cellW + gap);
            dy = pad + r * (cellH + gap);
          }
          if (rot !== 0) {
            cx.save();
            cx.translate(dx + dw / 2, dy + dh / 2);
            cx.rotate((rot * Math.PI) / 180);
            const drawW = swap ? dh : dw;
            const drawH = swap ? dw : dh;
            cx.drawImage(meta.thumb, box.x * s, box.y * s, rw, rh, -drawW / 2, -drawH / 2, drawW, drawH);
            cx.restore();
          } else {
            cx.drawImage(meta.thumb, box.x * s, box.y * s, rw, rh, dx, dy, dw, dh);
          }
        });
        card.appendChild(cv);
        const info = document.createElement('div');
        info.className = 'lmeta';
        info.innerHTML = `<b>A4 Sheet ${Math.floor(i / per) + 1}</b> · ${chunk.length} label${chunk.length === 1 ? '' : 's'} (${per}/sheet)`;
        card.appendChild(info);
        const act = document.createElement('div');
        act.className = 'lact';
        const adjBtn = document.createElement('button');
        adjBtn.type = 'button';
        adjBtn.textContent = 'Adjust crop';
        adjBtn.addEventListener('click', () => {
          if (chunk[0]) openEditor(chunk[0].meta, chunk[0].box);
        });
        const skipBtn = document.createElement('button');
        skipBtn.type = 'button';
        skipBtn.textContent = 'Skip';
        skipBtn.addEventListener('click', () => {
          chunk.forEach(({ box }) => { box.excluded = true; });
          populateFilters();
      renderCards();
          updateCount();
        });
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.textContent = 'Delete';
        delBtn.style.cssText = 'color:#b91c1c;border-color:#fecaca;background:#fef2f2';
        delBtn.addEventListener('click', () => {
          chunk.forEach(({ meta, box }) => {
            const idx = meta.boxes.indexOf(box);
            if (idx !== -1) meta.boxes.splice(idx, 1);
          });
          populateFilters();
      renderCards();
          updateCount();
        });
        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.textContent = 'Preview';
        prevBtn.addEventListener('click', () => openHdPreview(`A4 Sheet ${Math.floor(i / per) + 1}`, cv));
        act.appendChild(prevBtn);
        act.appendChild(adjBtn);
        act.appendChild(skipBtn);
        act.appendChild(delBtn);
        card.appendChild(act);
        cards.appendChild(card);
      }
      return;
    }
    let n = 0;
    for (const meta of metas) {
      for (const box of meta.boxes) {
        if (box.kind === 'invoice') continue;
        n++;
        const card = document.createElement('div');
        card.className = 'lcard' + (box.excluded ? ' off' : '');
        const isDupName = meta.fileName && (uploadCounts[meta.fileName] || 0) > 1;
        const isDupAwb = meta.awb && metas.filter((m) => m.awb === meta.awb).length > 1;
        if (isDupName || isDupAwb) {
          const dup = document.createElement('div');
          dup.style.cssText = 'background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;border-radius:8px;padding:3px 8px;font-size:.75rem;font-weight:700;margin-bottom:6px;text-align:center';
          dup.textContent = '⚠ Duplicate';
          card.appendChild(dup);
        }
        const cv = document.createElement('canvas');
        drawPreview(cv, meta, box);
        const metaLine = [
          `<b>Page ${meta.pageNo}</b>`,
          meta.sku ? `SKU: ${esc(meta.sku)}` : '',
          meta.carrier ? esc(meta.carrier) : '',
          meta.hasLabel ? '' : '⚠ check this crop'
        ].filter(Boolean).join(' · ');
        card.appendChild(cv);
        const info = document.createElement('div');
        info.className = 'lmeta';
        info.innerHTML = metaLine;
        card.appendChild(info);
        const act = document.createElement('div');
        act.className = 'lact';
        const adj = document.createElement('button');
        adj.type = 'button';
        adj.textContent = 'Adjust crop';
        adj.addEventListener('click', () => openEditor(meta, box));
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.textContent = box.excluded ? 'Unskip' : 'Skip';
        toggle.addEventListener('click', () => {
          box.excluded = !box.excluded;
          populateFilters();
      renderCards();
          updateCount();
        });
        const prev = document.createElement('button');
        prev.type = 'button';
        prev.textContent = 'Preview';
        prev.addEventListener('click', () => openHdPreview(`Page ${meta.pageNo}`, cv));
        act.appendChild(prev);
        act.appendChild(adj);
        act.appendChild(toggle);
        const del = document.createElement('button');
        del.type = 'button';
        del.textContent = 'Delete';
        del.style.cssText = 'color:#b91c1c;border-color:#fecaca;background:#fef2f2';
        del.addEventListener('click', () => {
          const idx = meta.boxes.indexOf(box);
          if (idx !== -1) meta.boxes.splice(idx, 1);
          populateFilters();
      renderCards();
          updateCount();
        });
        act.appendChild(del);
        card.appendChild(act);
        cards.appendChild(card);
      }
    }
    if (!n) {
      const p = document.createElement('p');
      p.className = 'hint';
      p.textContent = 'No label blocks on this PDF yet. Pick the PDF again, or use Adjust crop.';
      cards.appendChild(p);
    }
    updateCount();
  }

  function updateCount() {
    const list = selectedRegions();
    const inv = metas.filter((m) => m.invoiceBox && !m.boxes.every((b) => b.excluded)).length;
    $('lctCount').textContent = `${list.length} selected${includeMode === 'both' && inv ? ` · ${inv} invoice${inv === 1 ? '' : 's'}` : ''}`;
    goBtn.disabled = !list.length;
    goBtn.textContent = list.length ? `Download labels (${list.length})` : 'Download labels';
  }

  /* ---------------- editor ---------------- */

  function openHdPreview(title, srcCanvas) {
    $('lctPreviewTitle').textContent = title + ' — HD Preview';
    const dst = $('lctPreviewCanvas');
    dst.width = srcCanvas.width;
    dst.height = srcCanvas.height;
    dst.getContext('2d').drawImage(srcCanvas, 0, 0);
    $('lctPreviewModal').classList.add('show');
  }
  $('lctPreviewClose').addEventListener('click', () => $('lctPreviewModal').classList.remove('show'));
  $('lctPreviewModal').addEventListener('click', (e) => {
    if (e.target === $('lctPreviewModal')) $('lctPreviewModal').classList.remove('show');
  });

  function openEditor(meta, box) {
    const editor = $('lctEditor');
    const stage = $('lctStage');
    const cv = $('lctStageCanvas');
    const crop = $('lctCrop');
    const scale = Math.min(1.6, 620 / meta.pageW);
    cv.width = Math.round(meta.pageW * scale);
    cv.height = Math.round(meta.pageH * scale);
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(meta.thumb, 0, 0, meta.pageW, meta.pageH, 0, 0, cv.width, cv.height);
    editorState = { meta, box, scale, rect: { x: box.x, y: box.y, w: box.w, h: box.h } };
    $('lctEditorTitle').textContent = `Adjust crop — page ${meta.pageNo}`;
    editor.classList.add('show');
    paintRect();
    crop.onpointerdown = (e) => startDrag(e, 'move');
    stage.onpointerdown = (e) => { if (e.target === stage || e.target === cv) startDrag(e, 'move'); };
    crop.querySelectorAll('.handle').forEach((h) => {
      h.onpointerdown = (e) => { e.stopPropagation(); startDrag(e, h.dataset.h); };
    });
  }

  function paintRect() {
    const { rect, scale } = editorState;
    const crop = $('lctCrop');
    crop.style.left = rect.x * scale + 'px';
    crop.style.top = rect.y * scale + 'px';
    crop.style.width = Math.max(24, rect.w * scale) + 'px';
    crop.style.height = Math.max(24, rect.h * scale) + 'px';
  }

  function startDrag(e, mode) {
    e.preventDefault();
    const { scale, rect, meta } = editorState;
    const stage = $('lctStage');
    const startX = e.clientX, startY = e.clientY;
    const start = { ...rect };
    const minW = 40 / scale, minH = 40 / scale;
    const move = (ev) => {
      const dx = (ev.clientX - startX) / scale;
      const dy = (ev.clientY - startY) / scale;
      let { x, y, w, h } = start;
      if (mode === 'move') {
        x = clamp(start.x + dx, 0, meta.pageW - start.w);
        y = clamp(start.y + dy, 0, meta.pageH - start.h);
      } else {
        if (mode.includes('w')) { const nx = clamp(start.x + dx, 0, start.x + start.w - minW); w = start.w + (start.x - nx); x = nx; }
        if (mode.includes('e')) { w = clamp(start.w + dx, minW, meta.pageW - start.x); }
        if (mode.includes('n')) { const ny = clamp(start.y + dy, 0, start.y + start.h - minH); h = start.h + (start.y - ny); y = ny; }
        if (mode.includes('s')) { h = clamp(start.h + dy, minH, meta.pageH - start.y); }
      }
      editorState.rect = { x, y, w, h };
      paintRect();
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  $('lctEditorClose').addEventListener('click', () => {
    $('lctEditor').classList.remove('show');
    editorState = null;
  });
  $('lctApply').addEventListener('click', () => {
    if (!editorState) return;
    const { box, rect } = editorState;
    box.x = Math.round(rect.x);
    box.y = Math.round(rect.y);
    box.w = Math.round(rect.w);
    box.h = Math.round(rect.h);
    box.manual = true;
    $('lctEditor').classList.remove('show');
    editorState = null;
    renderCards();
    setStatus('Crop updated. Empty margin is safe; cut text is not — check the preview once more.', '');
  });
  $('lctAuto').addEventListener('click', () => {
    if (!editorState) return;
    const { box } = editorState;
    Object.assign(box, box.auto);
    editorState.rect = { x: box.x, y: box.y, w: box.w, h: box.h };
    paintRect();
  });

  /* ---------------- options ---------------- */

  const modeBtns = container.querySelectorAll('#lctMode button');
  modeBtns.forEach((b) => b.addEventListener('click', () => {
    includeMode = b.dataset.v;
    modeBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    invBtn.style.display = includeMode === 'both' && metas.some((m) => m.invoiceBox) ? '' : 'none';
    updateCount();
  }));

  function parseLabelSizeIn(val) {
    const m = String(val || '').trim().match(/^(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)$/i);
    if (!m) return null;
    const wIn = parseFloat(m[1]), hIn = parseFloat(m[2]);
    if (!(wIn > 0 && hIn > 0)) return null;
    return { wIn, hIn };
  }

  $('lctOut').addEventListener('change', (e) => {
    const isA4 = e.target.value === 'a4';
    $('lctPerWrap').style.display = isA4 ? '' : 'none';
    if ($('lctLabelSizeWrap')) $('lctLabelSizeWrap').style.display = isA4 ? '' : 'none';
    if ($('lctGapWrap')) $('lctGapWrap').style.display = isA4 ? '' : 'none';
    renderCards();
  });
  $('lctPer').addEventListener('change', () => renderCards());
  if ($('lctLabelSize')) $('lctLabelSize').addEventListener('input', () => renderCards());
  if ($('lctGapCm')) $('lctGapCm').addEventListener('input', () => renderCards());
  $('lctSort').addEventListener('change', renderCards);
  $('lctSkuFilter').addEventListener('change', () => { renderCards(); updateCount(); });
  $('lctCourierFilter').addEventListener('change', () => { renderCards(); updateCount(); });
  $('lctRotateAll').addEventListener('click', () => {
    userRotation = (userRotation + 90) % 360;
    $('lctRotateAll').textContent = userRotation ? `↻ Rotate 90° (${userRotation}°)` : '↻ Rotate 90°';
    renderCards();
  });

  const SETTINGS_KEY = `lct_settings_${marketKey}`;
  function applySavedSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return;
      const s = JSON.parse(raw);
      if (s.includeMode === 'label' || s.includeMode === 'both') {
        includeMode = s.includeMode;
        container.querySelectorAll('#lctMode button').forEach((b) => {
          b.setAttribute('aria-pressed', b.dataset.v === includeMode ? 'true' : 'false');
        });
      }
      if (s.sort && $('lctSort').querySelector(`option[value="${s.sort}"]`)) $('lctSort').value = s.sort;
      if (s.out && $('lctOut').querySelector(`option[value="${s.out}"]`)) $('lctOut').value = s.out;
      if (s.per && $('lctPer').querySelector(`option[value="${s.per}"]`)) $('lctPer').value = s.per;
      if (typeof s.labelSize === 'string' && $('lctLabelSize')) $('lctLabelSize').value = s.labelSize;
      if (s.gapCm != null && $('lctGapCm')) $('lctGapCm').value = s.gapCm;
      if (typeof s.userRotation === 'number') {
        userRotation = ((s.userRotation % 360) + 360) % 360;
        $('lctRotateAll').textContent = userRotation ? `↻ Rotate 90° (${userRotation}°)` : '↻ Rotate 90°';
      }
      const isA4 = $('lctOut').value === 'a4';
      $('lctPerWrap').style.display = isA4 ? '' : 'none';
      if ($('lctLabelSizeWrap')) $('lctLabelSizeWrap').style.display = isA4 ? '' : 'none';
      if ($('lctGapWrap')) $('lctGapWrap').style.display = isA4 ? '' : 'none';
    } catch (_) {}
  }
  applySavedSettings();

  $('lctSaveSettings').addEventListener('click', () => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({
        includeMode,
        sort: $('lctSort').value,
        out: $('lctOut').value,
        per: $('lctPer').value,
        labelSize: $('lctLabelSize')?.value || '',
        gapCm: $('lctGapCm')?.value || '0.3',
        userRotation
      }));
      const btn = $('lctSaveSettings');
      btn.textContent = '✓ Settings saved';
      setTimeout(() => { btn.textContent = '💾 Save settings'; }, 2000);
      setStatus('Settings saved in this browser for future visits.', 'ok');
    } catch (_) {
      setStatus('Could not save settings in this browser.', 'err');
    }
  });

  const drop = $('lctDrop');
  const fileInput = $('lctFile');
  const pickBtn = $('lctPickBtn');
  const clearBtn = $('lctClearBtn');
  if (pickBtn) pickBtn.addEventListener('click', (e) => { e.stopPropagation(); fileInput.click(); });
  if (clearBtn) {
    clearBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      fileInput.value = '';
      metas = [];
      uploadCounts = {};
      pdfBytes = null;
      if (pdfDoc) { try { pdfDoc.destroy(); } catch (_) {} pdfDoc = null; }
      $('lctOptions').style.display = 'none';
      $('lctResults').style.display = 'none';
      $('lctCards').innerHTML = '';
      $('lctStatus').textContent = '';
      $('lctBar').style.display = 'none';
      $('lctFallback').style.display = 'none';
      clearBtn.style.display = 'none';
    });
  }
  drop.addEventListener('click', (e) => { if (e.target !== fileInput && e.target !== pickBtn && e.target !== clearBtn) fileInput.click(); });
  fileInput.addEventListener('change', async (e) => {
    const files = [...(e.target.files || [])];
    if (files.length && clearBtn) clearBtn.style.display = 'inline-flex';
    for (const f of files) await handleFile(f);
    fileInput.value = '';
  });
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => {
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) handleFile(f);
  });

  /* ---------------- build ---------------- */

  goBtn.addEventListener('click', async () => {
    const labels = selectedRegions();
    if (!labels.length) return;
    const invoices = includeMode === 'both' ? invoiceRegions() : [];
    const regions = labels.concat(invoices);
    const out = $('lctOut').value;
    const market = cfg.short.toLowerCase();
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const baseName = `${market}-${labels.length}-labels-${today}`;
    goBtn.disabled = true;
    clearFallback();
    setStatus('Processing… 0%', '');
    setProgress(0);
    const step = (done, total) => {
      const pct = Math.round((done / total) * 100);
      setStatus(`Processing… ${pct}% (${done} of ${total})`, '');
      setProgress(pct);
    };
    const parts = `${labels.length} label${labels.length === 1 ? '' : 's'}` +
      (invoices.length ? ` + ${invoices.length} invoice${invoices.length === 1 ? '' : 's'}` : '');
    try {
      if (out === 'pdf') {
        const bytes = await buildCroppedPdf(pdfBytes, regions, step, pdfDoc, userRotation);
        offerDownload(new Blob([bytes], { type: 'application/pdf' }), `${baseName}.pdf`);
        setStatus(`Done — ${parts} ready (${fmtBytes(bytes.length)}), one page each.`, 'ok');
      } else if (out === 'a4') {
        const per = Number($('lctPer').value) || 4;
        const bytes = await buildA4Pdf(pdfBytes, regions, per, step, pdfDoc, userRotation);
        offerDownload(new Blob([bytes], { type: 'application/pdf' }), `${baseName}-a4-${per}-per-sheet.pdf`);
        setStatus(`Done — ${parts} on A4 sheets, ${per} per page.`, 'ok');
      } else {
        const blob = await buildPngZip(pdfDoc, regions, step, userRotation);
        offerDownload(blob, `${baseName}-png.zip`);
        setStatus(`Done — ${parts} as PNG images in a ZIP (${fmtBytes(blob.size)}).`, 'ok');
      }
      setProgress(100);
    } catch (err) {
      console.error(err);
      setStatus('Something went wrong while building the file: ' + (err.message || err), 'err');
      setProgress(null);
    } finally {
      goBtn.disabled = false;
      updateCount();
    }
  });

  invBtn.addEventListener('click', async () => {
    invBtn.disabled = true;
    setStatus('Building invoice file… 0%', '');
    setProgress(0);
    try {
      const inv = invoiceRegions();
      if (!inv.length) {
        setStatus('No separate invoice blocks were found in this PDF.', 'err');
        return;
      }
      const bytes = await buildCroppedPdf(pdfBytes, inv, (d, t) => {
        const pct = Math.round((d / t) * 100);
        setStatus(`Building invoice file… ${pct}%`, '');
        setProgress(pct);
      }, pdfDoc);
      offerDownload(new Blob([bytes], { type: 'application/pdf' }), `${cfg.short.toLowerCase()}-invoices.pdf`);
      setStatus(`Done — ${inv.length} invoice${inv.length === 1 ? '' : 's'} saved as a separate PDF.`, 'ok');
    } catch (err) {
      setStatus('Could not build the invoice file: ' + (err.message || err), 'err');
    } finally {
      invBtn.disabled = false;
    }
  });

  return { destroy() { release($('lctStageCanvas')); } };
}
