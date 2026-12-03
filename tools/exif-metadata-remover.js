/*
 * Image EXIF & GPS Metadata Stripper — 100% client-side.
 * Reads hidden EXIF/GPS data from a photo (location, camera, date, orientation),
 * shows what is inside, then strips it by redrawing the pixels onto a canvas
 * and exporting a clean image. The original file never leaves the device and
 * nothing is uploaded anywhere.
 */

const EXIF_TAGS = {
  0x010f: 'Make',
  0x0110: 'Model',
  0x0132: 'DateTime',
  0x8825: 'GPS IFD'
};
const GPS_TAGS = {
  1: 'GPSLatitudeRef',
  2: 'GPSLatitude',
  3: 'GPSLongitudeRef',
  4: 'GPSLongitude',
  5: 'GPSAltitudeRef',
  6: 'GPSAltitude'
};

const inputStyle =
  'width:100%;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function bytesToString(buf, start, len) {
  let out = '';
  for (let i = 0; i < len; i += 1) out += String.fromCharCode(buf[start + i]);
  return out;
}

function getUint16(buf, o, little) {
  return little ? buf[o] | (buf[o + 1] << 8) : (buf[o] << 8) | buf[o + 1];
}

function getUint32(buf, o, little) {
  return little
    ? buf[o] | (buf[o + 1] << 8) | (buf[o + 2] << 16) | (buf[o + 3] << 24)
    : (buf[o] << 24) | (buf[o + 1] << 16) | (buf[o + 2] << 8) | buf[o + 3];
}

// Reads a TIFF-style rational (two uint32s) and returns a decimal number.
function readRational(buf, o, little) {
  const num = getUint32(buf, o, little);
  const den = getUint32(buf, o + 4, little);
  return den === 0 ? 0 : num / den;
}

// Parses an IFD (Image File Directory) chain starting at a given offset.
function parseIFD(buf, base, offset, little, out, maxDepth = 8) {
  if (maxDepth <= 0 || offset + 2 > buf.length) return;
  const entries = getUint16(buf, offset, little);
  let p = offset + 2;
  for (let i = 0; i < entries; i += 1) {
    if (p + 12 > buf.length) break;
    const tag = getUint16(buf, p, little);
    const type = getUint16(buf, p + 2, little);
    const count = getUint32(buf, p + 4, little);
    const valOffset = getUint32(buf, p + 8, little);
    let value = '';
    if (type === 2) {
      // ASCII string
      const strStart = count <= 4 ? p + 8 : base + valOffset;
      const strLen = Math.min(count, 256);
      value = bytesToString(buf, strStart, strLen).replace(/\0+$/, '');
    } else if (type === 3) {
      value = String(getUint16(buf, count <= 2 ? p + 8 : base + valOffset, little));
    } else if (type === 4) {
      value = String(getUint32(buf, count <= 1 ? p + 8 : base + valOffset, little));
    } else if (type === 5) {
      value = String(readRational(buf, count <= 1 ? base + valOffset : base + valOffset, little).toFixed(3));
    }
    const name = EXIF_TAGS[tag] || `0x${tag.toString(16)}`;
    if (value) out.push({ tag, name, value });
    p += 12;
  }
  // Follow next-IFD pointer (last 4 bytes of the IFD).
  const next = offset + 2 + entries * 12;
  if (next + 4 <= buf.length) {
    const nOff = getUint32(buf, next, little);
    if (nOff) parseIFD(buf, base, base + nOff, little, out, maxDepth - 1);
  }
}

// Extracts readable EXIF fields from a JPEG ArrayBuffer.
function parseJpegExif(buffer) {
  const buf = new Uint8Array(buffer);
  const found = [];
  let o = 0;
  while (o + 4 < buf.length) {
    const marker = (buf[o] << 8) | buf[o + 1];
    const len = (buf[o + 2] << 8) | buf[o + 3];
    if (marker === 0xffe1 && o + 10 < buf.length) {
      // APP1: check for "Exif\0\0" prefix.
      const prefix = bytesToString(buf, o + 4, 6);
      if (prefix === 'Exif\0\0') {
        const tiffStart = o + 10;
        const bo = buf[tiffStart] === 0x49 ? true : false; // 'I' = little-endian
        const magic = getUint16(buf, tiffStart + 2, bo);
        if (magic === 42) {
          const ifdOff = getUint32(buf, tiffStart + 4, bo);
          parseIFD(buf, tiffStart, tiffStart + ifdOff, bo, found);
          // GPS sub-IFD.
          const gpsIdx = found.findIndex((f) => f.tag === 0x8825);
          if (gpsIdx >= 0) {
            const gpsOff = parseInt(found[gpsIdx].value, 10);
            if (gpsOff) {
              const gps = [];
              parseIFD(buf, tiffStart, tiffStart + gpsOff, bo, gps, 3);
              found.push(...gps.map((g) => ({ ...g, name: GPS_TAGS[g.tag] || g.name })));
            }
          }
        }
      }
    }
    if (marker === 0xffd8 || marker === 0xffd9) o += 2;
    else o += 2 + (len > 0 ? len : 0);
    if (len <= 0) break;
  }
  return found;
}

// Converts GPS degrees/minutes/seconds rationals + ref into a signed decimal.
function gpsToDecimal(gpsFields) {
  const refLat = gpsFields.find((f) => f.name === 'GPSLatitudeRef');
  const lat = gpsFields.find((f) => f.name === 'GPSLatitude');
  const refLon = gpsFields.find((f) => f.name === 'GPSLongitudeRef');
  const lon = gpsFields.find((f) => f.name === 'GPSLongitude');
  if (!lat || !lon) return null;
  const toDec = (parts) => {
    const nums = parts.split(',').map((n) => Number(n.trim()));
    if (nums.length < 3) return 0;
    return nums[0] + nums[1] / 60 + nums[2] / 3600;
  };
  let dLat = toDec(lat.value);
  let dLon = toDec(lon.value);
  if (refLat && refLat.value.toUpperCase() === 'S') dLat = -dLat;
  if (refLon && refLon.value.toUpperCase() === 'W') dLon = -dLon;
  return { lat: dLat, lon: dLon };
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">

      <div id="em-drop" style="border:2px dashed var(--border);border-radius:12px;background:var(--surface);padding:26px 12px;text-align:center;min-width:0;">
        <div style="font-size:2.4rem;margin-bottom:8px;">📷</div>
        <div style="font-weight:600;font-size:1.05rem;">Choose a photo to inspect</div>
        <div style="color:var(--muted);font-size:0.85rem;margin-top:4px;">JPG, PNG or WebP — nothing leaves your device</div>
        <label style="display:inline-flex;align-items:center;gap:8px;margin-top:12px;cursor:pointer;">
          <input id="em-file" type="file" accept="image/*" style="position:absolute;opacity:0;width:0.1px;height:0.1px;" />
          <span class="btn-ghost" style="text-decoration:none;">Select image</span>
        </label>
      </div>

      <div id="em-result" class="hidden" style="display:grid;gap:14px;min-width:0;">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;min-width:0;">
          <div class="feature-card" style="grid-column:1 / -1;">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
              <span style="font-size:1.2rem;">🔍</span>
              <strong style="font-size:0.9rem;">Hidden metadata found</strong>
            </div>
            <div id="em-meta-list" style="display:grid;gap:6px;font-size:0.82rem;color:var(--muted);line-height:1.5;min-width:0;"></div>
          </div>
          <div class="feature-card">
            <div style="font-size:0.8rem;color:var(--muted);margin-bottom:6px;">Original</div>
            <div id="em-size-orig" style="font-family:ui-monospace,monospace;font-size:0.82rem;"></div>
            <img id="em-img-orig" style="width:100%;height:auto;border-radius:10px;border:1px solid var(--border-outer);display:block;" />
          </div>
          <div class="feature-card">
            <div style="font-size:0.8rem;color:var(--muted);margin-bottom:6px;">After stripping</div>
            <div id="em-size-strip" style="font-family:ui-monospace,monospace;font-size:0.82rem;"></div>
            <img id="em-img-strip" style="width:100%;height:auto;border-radius:10px;border:1px solid var(--border-outer);display:block;" />
          </div>
        </div>

        <div id="em-gps" class="hidden feature-card" style="border-left:3px solid #f59e0b;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
            <span style="font-size:1.2rem;">📍</span>
            <strong style="font-size:0.9rem;">GPS location detected</strong>
          </div>
          <div id="em-gps-text" style="font-family:ui-monospace,monospace;font-size:0.85rem;color:var(--muted);"></div>
          <div style="margin-top:8px;font-size:0.78rem;color:var(--muted);">This photo carries exact coordinates. Strip it before sharing online.</div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;min-width:0;">
          <button id="em-strip" class="btn-primary" type="button" style="flex:1 1 200px;min-width:0;">Strip metadata & download</button>
          <button id="em-reset" class="btn-ghost" type="button" style="flex:0 0 auto;">Start over</button>
        </div>

        <p id="em-status" role="status" style="font-size:0.8rem;min-height:1.1em;margin:0;color:var(--muted);"></p>

        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <span class="badge-local">No upload</span>
          <span class="badge-local">Canvas re-encode</span>
          <span class="badge-local">Works offline</span>
        </div>
      </div>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const drop = q('#em-drop');
  const result = q('#em-result');
  const fileIn = q('#em-file');
  const metaList = q('#em-meta-list');
  const sizeOrig = q('#em-size-orig');
  const sizeStrip = q('#em-size-strip');
  const imgOrig = q('#em-img-orig');
  const imgStrip = q('#em-img-strip');
  const gpsBox = q('#em-gps');
  const gpsText = q('#em-gps-text');
  const status = q('#em-status');

  let srcFile = null;
  let srcUrl = null;

  const showStatus = (msg, color = 'var(--muted)') => {
    status.textContent = msg;
    status.style.color = color;
  };

  const reset = () => {
    srcFile = null;
    srcUrl = null;
    if (srcUrl) URL.revokeObjectURL(srcUrl);
    drop.classList.remove('hidden');
    result.classList.add('hidden');
    metaList.innerHTML = '';
    gpsBox.classList.add('hidden');
    showStatus('');
  };

  const humanSize = (bytes) => {
    if (!bytes && bytes !== 0) return '—';
    const u = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    let n = bytes;
    while (n >= 1024 && i < u.length - 1) { n /= 1024; i += 1; }
    return `${n.toFixed(i === 0 ? 0 : 1)} ${u[i]}`;
  };

  const toDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => reject(r.error);
      r.readAsArrayBuffer(file);
    });

  const loadImageFromUrl = (url) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not read the image file.'));
      img.src = url;
    });

  const stripExif = async (imgEl) => {
    const canvas = document.createElement('canvas');
    canvas.width = imgEl.naturalWidth || imgEl.width;
    canvas.height = imgEl.naturalHeight || imgEl.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(imgEl, 0, 0);
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
    return URL.createObjectURL(blob);
  };

  const renderMeta = (exif) => {
    const rows = exif
      .filter((f) => f.name && f.value && f.name !== 'GPS IFD')
      .map((f) => {
        const k = document.createElement('span');
        k.style.cssText = 'font-weight:600;color:var(--text);';
        k.textContent = f.name + ': ';
        const v = document.createElement('span');
        v.style.cssText = 'overflow-wrap:anywhere;';
        v.textContent = f.value;
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;justify-content:space-between;border-bottom:1px solid var(--border-outer);padding:4px 0;min-width:0;';
        row.append(k, v);
        return row;
      });
    if (!rows.length) {
      metaList.textContent = 'No readable EXIF metadata in this file.';
    } else {
      metaList.replaceChildren(...rows);
    }
  };

  fileIn.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showStatus('Please select an image file (JPG, PNG, WebP).', '#ef4444');
      return;
    }
    srcFile = file;
    showStatus('Reading image…');
    try {
      const ab = await toDataUrl(file);
      srcUrl = URL.createObjectURL(file);
      const img = await loadImageFromUrl(srcUrl);
      imgOrig.src = srcUrl;
      sizeOrig.textContent = humanSize(file.size);
      sizeStrip.textContent = '—';

      // Try EXIF parse only for JPEGs.
      let exif = [];
      let gps = null;
      if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
        exif = parseJpegExif(ab);
        gps = gpsToDecimal(exif);
      }
      renderMeta(exif);
      if (gps) {
        gpsBox.classList.remove('hidden');
        gpsText.textContent = `${gps.lat.toFixed(6)}, ${gps.lon.toFixed(6)}`;
      }

      result.classList.remove('hidden');
      drop.classList.add('hidden');
      showStatus(`Loaded ${file.name} — ${img.naturalWidth}×${img.naturalHeight}`);
    } catch (err) {
      showStatus(err.message || 'Failed to load image.', '#ef4444');
      console.error(err);
    }
  });

  q('#em-strip').addEventListener('click', async () => {
    if (!srcUrl) return;
    const btn = q('#em-strip');
    const old = btn.textContent;
    btn.textContent = 'Stripping…';
    btn.disabled = true;
    try {
      const img = await loadImageFromUrl(srcUrl);
      const cleanUrl = await stripExif(img);
      imgStrip.src = cleanUrl;
      // Measure stripped size by fetching the blob.
      const resp = await fetch(cleanUrl);
      const blob = await resp.blob();
      sizeStrip.textContent = humanSize(blob.size);
      URL.revokeObjectURL(cleanUrl);

      const a = document.createElement('a');
      a.href = cleanUrl;
      const name = (srcFile && srcFile.name.replace(/\.[^/.]+$/, '')) || 'photo';
      a.download = `kilotools-clean-${name}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(cleanUrl), 4000);

      showStatus('Metadata stripped. Clean image downloaded.', 'var(--badge-text)');
    } catch (err) {
      showStatus(err.message || 'Could not strip metadata.', '#ef4444');
      console.error(err);
    } finally {
      btn.textContent = old;
      btn.disabled = false;
    }
  });

  q('#em-reset').addEventListener('click', () => {
    fileIn.value = '';
    reset();
  });
}
