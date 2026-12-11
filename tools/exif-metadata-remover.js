/*
 * Image EXIF & GPS Metadata Stripper — 100% client-side.
 * Inspector for hidden EXIF/GPS fields, batch processing with drag-and-drop,
 * selective stripping (keep camera and copyright, drop GPS and dates) and a
 * ZIP download for the whole batch. Nothing is uploaded: every byte stays in
 * the browser.
 */

const EXIF_TAGS = {
  0x0100: 'ImageWidth',
  0x0101: 'ImageLength',
  0x010e: 'ImageDescription',
  0x010f: 'Make',
  0x0110: 'Model',
  0x0112: 'Orientation',
  0x011a: 'XResolution',
  0x011b: 'YResolution',
  0x0128: 'ResolutionUnit',
  0x0131: 'Software',
  0x0132: 'DateTime',
  0x013b: 'Artist',
  0x8298: 'Copyright',
  0x8769: 'Exif IFD',
  0x8825: 'GPS IFD'
};
const GPS_TAGS = {
  0: 'GPSVersionID',
  1: 'GPSLatitudeRef',
  2: 'GPSLatitude',
  3: 'GPSLongitudeRef',
  4: 'GPSLongitude',
  5: 'GPSAltitudeRef',
  6: 'GPSAltitude',
  7: 'GPSTimeStamp',
  8: 'GPSSatellites',
  9: 'GPSStatus',
  11: 'GPSDOP',
  12: 'GPSSpeedRef',
  13: 'GPSSpeed',
  29: 'GPSDateStamp'
};

const KEEP_ALLOWED = new Set([0x010e, 0x010f, 0x0110, 0x0112, 0x0131, 0x0132, 0x013b, 0x8298]);
const STRIP_DATES = new Set([0x0132]);
const COPYRIGHT_ONLY = new Set([0x013b, 0x8298]);

const inputStyle =
  'width:100%;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle =
  'background:var(--surface);border:1px solid var(--border-outer);border-radius:14px;padding:14px;min-width:0;';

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

const TYPE_SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };

function readRationals(buf, o, count, little) {
  const parts = [];
  for (let i = 0; i < count; i += 1) {
    const num = getUint32(buf, o + i * 8, little);
    const den = getUint32(buf, o + i * 8 + 4, little);
    parts.push(den === 0 ? 0 : num / den);
  }
  return parts;
}

// Parses an IFD chain and returns readable tag/value rows.
function parseIFD(buf, base, offset, little, out, options = {}, depth = 0) {
  if (depth > 6 || offset + 2 > buf.length) return;
  const entries = getUint16(buf, offset, little);
  let p = offset + 2;
  for (let i = 0; i < entries; i += 1) {
    if (p + 12 > buf.length) break;
    const tag = getUint16(buf, p, little);
    const type = getUint16(buf, p + 2, little);
    const count = getUint32(buf, p + 4, little);
    const valOffset = getUint32(buf, p + 8, little);
    const size = (TYPE_SIZE[type] || 1) * count;
    const valueStart = size <= 4 ? p + 8 : base + valOffset;
    let value = '';
    if (type === 2) {
      value = bytesToString(buf, valueStart, Math.min(count, 512)).replace(/\0+$/, '');
    } else if (type === 3) {
      const list = [];
      for (let k = 0; k < Math.min(count, 8); k += 1) list.push(getUint16(buf, valueStart + k * 2, little));
      value = list.join(', ');
    } else if (type === 4) {
      const list = [];
      for (let k = 0; k < Math.min(count, 8); k += 1) list.push(getUint32(buf, valueStart + k * 4, little));
      value = list.join(', ');
    } else if (type === 5 || type === 10) {
      value = readRationals(buf, valueStart, Math.min(count, 4), little).map((n) => n.toFixed(6)).join(', ');
    } else if (type === 7 || type === 1) {
      value = bytesToString(buf, valueStart, Math.min(count, 32)).replace(/\0+$/, '');
    }
    const name = options.gps ? (GPS_TAGS[tag] || `GPS 0x${tag.toString(16)}`) : (EXIF_TAGS[tag] || `0x${tag.toString(16)}`);
    if (value !== '' && name !== 'GPS IFD' && name !== 'Exif IFD') out.push({ tag, name, value });
    p += 12;
  }
  const next = offset + 2 + entries * 12;
  if (next + 4 <= buf.length) {
    const nOff = getUint32(buf, next, little);
    if (nOff) parseIFD(buf, base, base + nOff, little, out, options, depth + 1);
  }
}

// Extracts readable fields plus a decimal GPS point from a JPEG buffer.
function parseJpegExif(buffer) {
  const buf = new Uint8Array(buffer);
  const found = [];
  let o = 0;
  while (o + 4 < buf.length) {
    const marker = (buf[o] << 8) | buf[o + 1];
    const len = (buf[o + 2] << 8) | buf[o + 3];
    if (marker === 0xffe1 && o + 10 < buf.length && bytesToString(buf, o + 4, 6) === 'Exif\0\0') {
      const tiffStart = o + 10;
      const little = buf[tiffStart] === 0x49;
      if (getUint16(buf, tiffStart + 2, little) === 42) {
        const ifdOff = getUint32(buf, tiffStart + 4, little);
        parseIFD(buf, tiffStart, tiffStart + ifdOff, little, found);
        const gpsOffset = readExifSubIfdOffset(buf, tiffStart, little, 0x8825);
        if (gpsOffset) {
          const gps = [];
          parseIFD(buf, tiffStart, tiffStart + gpsOffset, little, gps, { gps: true }, 1);
          found.push(...gps);
        }
        break;
      }
    }
    if (marker === 0xffd8) { o += 2; continue; }
    if (marker === 0xffd9) break;
    if (len <= 0) break;
    o += 2 + len;
  }
  return found;
}

function readExifSubIfdOffset(buf, tiffStart, little, wantedTag) {
  const ifdOff = getUint32(buf, tiffStart + 4, little);
  const p = tiffStart + ifdOff;
  if (p + 2 > buf.length) return 0;
  const entries = getUint16(buf, p, little);
  for (let i = 0; i < entries; i += 1) {
    const e = p + 2 + i * 12;
    if (e + 12 > buf.length) return 0;
    if (getUint16(buf, e, little) === wantedTag) return getUint32(buf, e + 8, little);
  }
  return 0;
}

// Converts GPS degrees/minutes/seconds rationals + ref into a signed decimal.
function gpsToDecimal(fields) {
  const refLat = fields.find((f) => f.name === 'GPSLatitudeRef');
  const lat = fields.find((f) => f.name === 'GPSLatitude');
  const refLon = fields.find((f) => f.name === 'GPSLongitudeRef');
  const lon = fields.find((f) => f.name === 'GPSLongitude');
  if (!lat || !lon) return null;
  const toDec = (parts) => {
    const nums = parts.split(',').map((n) => Number(n.trim()));
    if (nums.length < 3 || nums.some((n) => !Number.isFinite(n))) return 0;
    return nums[0] + nums[1] / 60 + nums[2] / 3600;
  };
  let dLat = toDec(lat.value);
  let dLon = toDec(lon.value);
  if (refLat && refLat.value.toUpperCase() === 'S') dLat = -dLat;
  if (refLon && refLon.value.toUpperCase() === 'W') dLon = -dLon;
  if (!dLat && !dLon) return null;
  return { lat: dLat, lon: dLon };
}

/* ---------- Selective EXIF rewriting (JPEG, no re-encode) ---------- */

// Reads the raw IFD0 entries of the first Exif APP1 segment.
function readExifSegment(buf) {
  let o = 0;
  while (o + 4 < buf.length) {
    const marker = (buf[o] << 8) | buf[o + 1];
    const len = (buf[o + 2] << 8) | buf[o + 3];
    if (marker === 0xffe1 && o + 10 < buf.length && bytesToString(buf, o + 4, 6) === 'Exif\0\0') {
      const tiffStart = o + 10;
      const little = buf[tiffStart] === 0x49;
      if (getUint16(buf, tiffStart + 2, little) !== 42) return null;
      const ifdOff = getUint32(buf, tiffStart + 4, little);
      const p = tiffStart + ifdOff;
      if (p + 2 > buf.length) return null;
      const count = getUint16(buf, p, little);
      const entries = [];
      for (let i = 0; i < count; i += 1) {
        const e = p + 2 + i * 12;
        if (e + 12 > buf.length) break;
        const tag = getUint16(buf, e, little);
        const type = getUint16(buf, e + 2, little);
        const n = getUint32(buf, e + 4, little);
        const size = (TYPE_SIZE[type] || 1) * n;
        const valueStart = size <= 4 ? e + 8 : tiffStart + getUint32(buf, e + 8, little);
        if (valueStart + size > buf.length) continue;
        entries.push({ tag, type, count: n, raw: buf.slice(valueStart, valueStart + size) });
      }
      return { start: o, end: o + 2 + len, little, entries };
    }
    if (marker === 0xffd8) { o += 2; continue; }
    if (marker === 0xffd9 || marker === 0xffda) break;
    if (len <= 0) break;
    o += 2 + len;
  }
  return null;
}

function buildExifSegment(entries, little, keepDates, keepSet) {
  const allowed = keepSet || KEEP_ALLOWED;
  const kept = entries.filter((e) => allowed.has(e.tag) && (keepDates || !STRIP_DATES.has(e.tag)));
  const dataStart = 8 + 2 + kept.length * 12 + 4;
  let dataLength = 0;
  kept.forEach((e) => {
    const size = (TYPE_SIZE[e.type] || 1) * e.count;
    if (size > 4) dataLength += size;
  });
  const tiff = new Uint8Array(dataStart + dataLength);
  const view = new DataView(tiff.buffer);
  tiff[0] = little ? 0x49 : 0x4d;
  tiff[1] = little ? 0x49 : 0x4d;
  view.setUint16(2, 42, little);
  view.setUint32(4, 8, little);
  view.setUint16(8, kept.length, little);
  let dataOffset = dataStart;
  kept.forEach((entry, index) => {
    const p = 10 + index * 12;
    view.setUint16(p, entry.tag, little);
    view.setUint16(p + 2, entry.type, little);
    view.setUint32(p + 4, entry.count, little);
    const size = (TYPE_SIZE[entry.type] || 1) * entry.count;
    if (size <= 4) {
      tiff.set(entry.raw, p + 8);
    } else {
      view.setUint32(p + 8, dataOffset, little);
      tiff.set(entry.raw, dataOffset);
      dataOffset += size;
    }
  });
  view.setUint32(10 + kept.length * 12, 0, little);

  const app1 = new Uint8Array(10 + tiff.length);
  app1[0] = 0xff;
  app1[1] = 0xe1;
  const segLen = 2 + 6 + tiff.length;
  app1[2] = (segLen >> 8) & 0xff;
  app1[3] = segLen & 0xff;
  app1.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 4);
  app1.set(tiff, 10);
  return app1;
}

// Replaces EXIF (and drops XMP/IPTC) while keeping the original JPEG pixels.
function stripSelective(buffer, keepDates, keepSet) {
  const src = new Uint8Array(buffer);
  const exif = readExifSegment(src);
  if (!exif) return null;
  const app1 = buildExifSegment(exif.entries, exif.little, keepDates, keepSet);
  const chunks = [new Uint8Array([0xff, 0xd8]), app1];
  let o = 2;
  let inserted = false;
  while (o + 4 <= src.length) {
    const marker = (src[o] << 8) | src[o + 1];
    if (marker === 0xffda) { chunks.push(src.slice(o)); break; }
    const len = (src[o + 2] << 8) | src[o + 3];
    if (len <= 0) break;
    const end = o + 2 + len;
    const isExif = marker === 0xffe1 && bytesToString(src, o + 4, 6) === 'Exif\0\0';
    const isXmp = marker === 0xffe1 && bytesToString(src, o + 4, 28).startsWith('http://ns.adobe.com/xap/1.0/');
    const isIptc = marker === 0xffed;
    if (!isExif && !isXmp && !isIptc) chunks.push(src.slice(o, end));
    o = end;
    if (!inserted) inserted = true;
  }
  // Copy trailing EOI if the scan loop never reached SOS.
  if (o >= src.length && src.length > 2) chunks.push(src.slice(-2));
  let total = 0;
  chunks.forEach((c) => { total += c.length; });
  const out = new Uint8Array(total);
  let at = 0;
  chunks.forEach((c) => { out.set(c, at); at += c.length; });
  return out;
}

/* ---------- ZIP writer (store only, no dependencies) ---------- */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function dosStamp(date = new Date()) {
  const time = ((date.getHours() & 31) << 11) | ((date.getMinutes() & 63) << 5) | ((date.getSeconds() / 2) & 31);
  const day = (((date.getFullYear() - 1980) & 127) << 9) | (((date.getMonth() + 1) & 15) << 5) | (date.getDate() & 31);
  return { time, day };
}

function buildZip(files) {
  const encoder = new TextEncoder();
  const entries = [];
  const parts = [];
  let offset = 0;
  const { time, day } = dosStamp();

  files.forEach((file) => {
    const nameBytes = encoder.encode(file.name);
    const data = file.bytes;
    const crc = crc32(data);
    const local = new Uint8Array(30 + nameBytes.length + data.length);
    const view = new DataView(local.buffer);
    view.setUint32(0, 0x04034b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, 0, true);
    view.setUint16(8, 0, true);
    view.setUint16(10, time, true);
    view.setUint16(12, day, true);
    view.setUint32(14, crc, true);
    view.setUint32(18, data.length, true);
    view.setUint32(22, data.length, true);
    view.setUint16(26, nameBytes.length, true);
    view.setUint16(28, 0, true);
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
    view.setUint16(8, 0, true);
    view.setUint16(10, 0, true);
    view.setUint16(12, time, true);
    view.setUint16(14, day, true);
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
  parts.forEach((p) => { total += p.length; });
  const out = new Uint8Array(total);
  let at = 0;
  parts.forEach((p) => { out.set(p, at); at += p.length; });
  return out;
}

/* ---------- UI ---------- */

export function mount(container) {
  container.innerHTML = `
    <div id="em-root" style="display:grid;gap:14px;width:100%;min-width:0;">

      <div id="em-drop" tabindex="0" role="button" aria-label="Add images by dragging or selecting"
        style="border:2px dashed var(--border);border-radius:14px;background:var(--surface);padding:26px 14px;text-align:center;min-width:0;transition:border-color 160ms ease,background 160ms ease;">
        <div style="font-size:2.4rem;margin-bottom:8px;">📷</div>
        <div style="font-weight:700;font-size:1.05rem;">Drop photos here or choose files</div>
        <div style="color:var(--muted);font-size:0.85rem;margin-top:4px;line-height:1.5;">Batch up to 30 JPG, PNG or WebP files · nothing leaves your device</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px;">
          <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;">
            <input id="em-file" type="file" accept="image/*" multiple style="position:absolute;opacity:0;width:0.1px;height:0.1px;" />
            <span class="btn-ghost" style="text-decoration:none;">Select images</span>
          </label>
          <label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer;">
            <input id="em-folder" type="file" accept="image/*" multiple webkitdirectory directory style="position:absolute;opacity:0;width:0.1px;height:0.1px;" />
            <span class="btn-ghost" style="text-decoration:none;">Choose folder</span>
          </label>
          <button id="em-clear" class="btn-ghost hidden" type="button">Clear all</button>
        </div>
      </div>

      <div id="em-options" class="${'hidden'}" style="${cardStyle}">
        <strong style="font-size:0.9rem;">Cleaning preset</strong>
        <select id="em-preset" style="${inputStyle}margin-bottom:10px;">
          <option value="all">Preset: Strip everything (safest)</option>
          <option value="gps">Preset: GPS only — keep camera &amp; dates</option>
          <option value="gpsdates">Preset: GPS + dates — keep camera &amp; copyright</option>
          <option value="copyright">Preset: Keep copyright only — all location and camera data out</option>
        </select>
        <div style="display:grid;gap:8px;min-width:0;">
          <label style="display:flex;gap:8px;align-items:flex-start;font-size:0.85rem;line-height:1.45;cursor:pointer;">
            <input type="radio" name="em-mode" value="all" checked style="margin-top:3px;" />
            <span><strong>Everything (safest)</strong><br /><span style="color:var(--muted);font-size:0.78rem;">Re-encodes pixels, so EXIF, GPS, XMP and IPTC are all gone.</span></span>
          </label>
          <label style="display:flex;gap:8px;align-items:flex-start;font-size:0.85rem;line-height:1.45;cursor:pointer;">
            <input type="radio" name="em-mode" value="gps" style="margin-top:3px;" />
            <span><strong>GPS only — keep camera, date and copyright</strong><br /><span style="color:var(--muted);font-size:0.78rem;">JPEG only. Original pixels are kept; GPS and location-bearing XMP are removed.</span></span>
          </label>
          <label style="display:flex;gap:8px;align-items:flex-start;font-size:0.85rem;line-height:1.45;cursor:pointer;">
            <input type="radio" name="em-mode" value="gpsdates" style="margin-top:3px;" />
            <span><strong>GPS and dates — keep camera and copyright</strong><br /><span style="color:var(--muted);font-size:0.78rem;">JPEG only. Removes when the photo was taken along with its location.</span></span>
          </label>
          <label style="display:flex;gap:8px;align-items:flex-start;font-size:0.85rem;line-height:1.45;cursor:pointer;">
            <input type="radio" name="em-mode" value="copyright" style="margin-top:3px;" />
            <span><strong>Keep copyright only</strong><br /><span style="color:var(--muted);font-size:0.78rem;">JPEG only. Camera, dates, software and location are removed; artist and copyright stay.</span></span>
          </label>
        </div>

        <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-top:14px;min-width:0;">
          <label style="font-size:0.82rem;">Resize — max width (px)
            <input id="em-resize" type="number" min="0" step="50" placeholder="0 = keep original" style="${inputStyle}" />
          </label>
          <label style="font-size:0.82rem;">JPEG quality <span id="em-quality-label" style="color:var(--muted);">85%</span>
            <input id="em-quality" type="range" min="40" max="100" step="1" value="85" style="width:100%;margin-top:8px;" />
          </label>
        </div>

        <div style="display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-top:12px;min-width:0;">
          <label style="font-size:0.82rem;">Watermark text (optional)
            <input id="em-watermark" type="text" maxlength="80" placeholder="© Your Name" style="${inputStyle}" />
          </label>
          <label style="font-size:0.82rem;">Watermark position
            <select id="em-watermark-pos" style="${inputStyle}">
              <option value="bottom-right">Bottom right</option>
              <option value="bottom-left">Bottom left</option>
              <option value="top-right">Top right</option>
              <option value="center">Center</option>
              <option value="tile">Tiled across the photo</option>
            </select>
          </label>
          <label style="font-size:0.82rem;">Opacity <span id="em-opacity-label" style="color:var(--muted);">55%</span>
            <input id="em-opacity" type="range" min="10" max="90" step="5" value="55" style="width:100%;margin-top:8px;" />
          </label>
        </div>
        <small style="display:block;margin-top:8px;font-size:0.73rem;color:var(--muted);line-height:1.5;">Resizing or watermarking re-encodes the image, which removes every metadata block — the GPS-only and copyright presets then behave like a full strip.</small>
      </div>

      <div id="em-report" class="hidden" style="display:flex;flex-wrap:wrap;gap:8px;min-width:0;">
        <button id="em-export-json" class="btn-ghost btn-sm" type="button">Export metadata JSON</button>
        <button id="em-export-csv" class="btn-ghost btn-sm" type="button">Export metadata CSV</button>
      </div>


      <div id="em-summary" class="hidden" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;min-width:0;">
        <div style="${cardStyle}text-align:center;">
          <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Images</div>
          <div id="em-count" style="font-size:1.5rem;font-weight:900;">—</div>
        </div>
        <div style="${cardStyle}text-align:center;">
          <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">GPS found</div>
          <div id="em-gps-count" style="font-size:1.5rem;font-weight:900;color:#f59e0b;">—</div>
        </div>
        <div style="${cardStyle}text-align:center;">
          <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Original size</div>
          <div id="em-size-orig" style="font-size:1.5rem;font-weight:900;">—</div>
        </div>
        <div style="${cardStyle}text-align:center;">
          <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Clean size</div>
          <div id="em-size-clean" style="font-size:1.5rem;font-weight:900;color:#10b981;">—</div>
        </div>
      </div>

      <div id="em-list" style="display:grid;gap:10px;min-width:0;"></div>

      <div id="em-actions" class="hidden" style="display:flex;flex-wrap:wrap;gap:8px;min-width:0;">
        <button id="em-zip" class="btn-primary" type="button" style="flex:1 1 220px;min-width:0;">Download all as ZIP</button>
        <button id="em-clean" class="btn-ghost" type="button" style="flex:0 0 auto;">Download each file</button>
      </div>

      <p id="em-status" role="status" aria-live="polite" style="font-size:0.8rem;min-height:1.1em;margin:0;color:var(--muted);line-height:1.5;"></p>
      <p id="em-fallback-wrap" class="hidden" style="font-size:0.78rem;margin:0;color:var(--muted);">
        Download not starting? <a id="em-fallback" download href="#" style="color:var(--cat-color,#6366f1);font-weight:700;">Tap here to save the file</a>
      </p>

      <details style="border:1px solid var(--border-outer);border-radius:12px;padding:10px 12px;min-width:0;background:var(--surface);">
        <summary style="cursor:pointer;font-weight:700;font-size:0.88rem;">How the stripping works</summary>
        <div style="font-size:0.8rem;color:var(--muted);line-height:1.6;margin-top:8px;">
          The inspector reads EXIF, GPS, camera, date and copyright fields from JPEG files. “Everything” redraws the
          image on a canvas, which removes every metadata block — the image itself is re-encoded. The two selective
          modes rewrite the JPEG EXIF header instead, keeping the original pixels and the fields you choose while
          dropping GPS, XMP and IPTC location data. PNG and WebP files always use the safe re-encode path.
        </div>
      </details>

      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <span class="badge-local">No upload</span>
        <span class="badge-local">Batch + ZIP</span>
        <span class="badge-local">Works offline</span>
      </div>
    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const drop = q('#em-drop');
  const fileIn = q('#em-file');
  const optionsCard = q('#em-options');
  const list = q('#em-list');
  const summary = q('#em-summary');
  const actions = q('#em-actions');
  const status = q('#em-status');
  const zipBtn = q('#em-zip');
  const cleanBtn = q('#em-clean');
  const clearBtn = q('#em-clear');
  const presetSelect = q('#em-preset');
  const resizeInput = q('#em-resize');
  const qualityInput = q('#em-quality');
  const qualityLabel = q('#em-quality-label');
  const watermarkInput = q('#em-watermark');
  const watermarkPos = q('#em-watermark-pos');
  const opacityInput = q('#em-opacity');
  const opacityLabel = q('#em-opacity-label');
  const reportRow = q('#em-report');
  const folderIn = q('#em-folder');
  const fallbackWrap = q('#em-fallback-wrap');
  const fallbackLink = q('#em-fallback');

  let entries = [];
  let seq = 0;
  let runId = 0;

  const showStatus = (msg, color = 'var(--muted)') => {
    status.textContent = msg;
    status.style.color = color;
  };

  const humanSize = (bytes) => {
    if (!bytes && bytes !== 0) return '—';
    const units = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    let n = bytes;
    while (n >= 1024 && i < units.length - 1) { n /= 1024; i += 1; }
    return `${n.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
  };

  const readArrayBuffer = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error || new Error('Could not read the file.'));
      reader.readAsArrayBuffer(file);
    });

  const loadImage = (url) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('This image could not be decoded.'));
      img.src = url;
    });

  const mode = () => {
    const checked = container.querySelector('input[name="em-mode"]:checked');
    return checked ? checked.value : 'all';
  };

  const showFallback = (url, name) => {
    if (!fallbackLink) return;
    fallbackLink.href = url;
    fallbackLink.download = name;
    fallbackLink.textContent = `Tap here to save ${name}`;
    fallbackWrap.classList.remove('hidden');
  };

  const cleanName = (file, extension) => {
    const base = (file.name || 'photo').replace(/\.[^/.]+$/, '').replace(/[^\w-]+/g, '-').slice(0, 60) || 'photo';
    return `toolsmaya-clean-${base}.${extension}`;
  };

  const folderPrefix = (relPath) => {
    if (!relPath || !relPath.includes('/')) return '';
    const dir = relPath.slice(0, relPath.lastIndexOf('/'));
    return `${dir.replace(/[^\w/-]+/g, '-').slice(0, 120)}/`;
  };

  const resizeTarget = () => {
    const value = Number(resizeInput.value);
    return Number.isFinite(value) && value > 0 ? Math.round(value) : 0;
  };

  const watermarkText = () => watermarkInput.value.trim().slice(0, 80);

  const drawWatermark = (context, width, height) => {
    const text = watermarkText();
    if (!text) return;
    const opacity = Number(opacityInput.value) / 100;
    const size = Math.max(12, Math.round(width * 0.035));
    const pad = Math.max(8, Math.round(width * 0.03));
    context.save();
    context.globalAlpha = opacity;
    context.fillStyle = '#ffffff';
    context.strokeStyle = 'rgba(0,0,0,0.45)';
    context.lineWidth = Math.max(1, size / 8);
    context.font = `700 ${size}px -apple-system, sans-serif`;
    const pos = watermarkPos.value;

    if (pos === 'tile') {
      context.textAlign = 'left';
      context.textBaseline = 'middle';
      const stepX = context.measureText(text).width + size * 4;
      const stepY = size * 4;
      for (let y = stepY; y < height; y += stepY) {
        for (let x = pad; x < width; x += stepX) {
          context.strokeText(text, x, y);
          context.fillText(text, x, y);
        }
      }
    } else {
      context.textAlign = pos === 'center' ? 'center' : pos.endsWith('right') ? 'right' : 'left';
      const x = pos === 'center' ? width / 2 : pos.endsWith('right') ? width - pad : pad;
      const y = pos === 'center' ? height / 2 : pos.startsWith('bottom') ? height - pad : pad + size;
      context.textBaseline = pos === 'center' ? 'middle' : 'alphabetic';
      context.strokeText(text, x, y);
      context.fillText(text, x, y);
    }
    context.restore();
  };

  const processEntry = async (entry) => {
    const { file } = entry;
    entry.status = 'working';
    entry.error = '';
    entry.cleanBlob = null;
    if (entry.cleanUrl) URL.revokeObjectURL(entry.cleanUrl);
    entry.cleanUrl = null;
    renderEntry(entry);

    try {
      const buffer = await readArrayBuffer(file);
      const isJpeg = /jpe?g/.test(file.type);
      const selected = mode();
      const needsCanvas = selected === 'all' || resizeTarget() > 0 || watermarkText() !== '';

      if (isJpeg && !needsCanvas) {
        const keepSet = selected === 'copyright' ? COPYRIGHT_ONLY : undefined;
        const stripped = stripSelective(buffer, selected === 'gps', keepSet);
        if (stripped) {
          entry.cleanBlob = new Blob([stripped], { type: 'image/jpeg' });
          entry.outputName = cleanName(file, 'jpg');
          entry.method =
            selected === 'copyright'
              ? 'EXIF rewritten — only artist and copyright kept'
              : selected === 'gpsdates'
                ? 'EXIF rewritten — GPS and dates removed'
                : 'EXIF rewritten — GPS removed, camera and dates kept';
          entry.cleanUrl = URL.createObjectURL(entry.cleanBlob);
          entry.status = 'ready';
          renderEntry(entry);
          return;
        }
        entry.cleanBlob = new Blob([buffer], { type: file.type });
        entry.outputName = cleanName(file, 'jpg');
        entry.method = 'No EXIF block found — original file copied';
        entry.cleanUrl = URL.createObjectURL(entry.cleanBlob);
        entry.status = 'ready';
        renderEntry(entry);
        return;
      }

      const img = await loadImage(entry.origUrl);
      let width = img.naturalWidth || img.width;
      let height = img.naturalHeight || img.height;
      const maxWidth = resizeTarget();
      if (maxWidth > 0 && width > maxWidth) {
        height = Math.max(1, Math.round((height * maxWidth) / width));
        width = maxWidth;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, width, height);
      drawWatermark(ctx, width, height);

      const type = isJpeg ? 'image/jpeg' : file.type === 'image/webp' ? 'image/webp' : 'image/png';
      const quality = Math.min(1, Math.max(0.4, Number(qualityInput.value) / 100));
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, type, quality));
      if (!blob) throw new Error('Could not re-encode this image.');
      entry.cleanBlob = blob;
      const ext = type === 'image/jpeg' ? 'jpg' : type === 'image/webp' ? 'webp' : 'png';
      entry.outputName = cleanName(file, ext);
      const extras = [];
      if (maxWidth > 0) extras.push(`resized to ${width} px`);
      if (watermarkText()) extras.push('watermarked');
      entry.method = `Re-encoded${extras.length ? ` (${extras.join(', ')})` : ''} — all metadata removed`;
      entry.cleanUrl = URL.createObjectURL(blob);
      entry.status = 'ready';
    } catch (err) {
      entry.status = 'error';
      entry.error = err.message || 'Processing failed.';
    }
    renderEntry(entry);
  };

  const renderEntry = (entry) => {
    let node = list.querySelector(`[data-entry="${entry.id}"]`);
    if (!node) {
      node = document.createElement('div');
      node.dataset.entry = String(entry.id);
      node.style.cssText = `${cardStyle}display:grid;gap:10px;`;
      list.appendChild(node);
      node.addEventListener('click', (event) => {
        const target = event.target.closest('[data-action]');
        if (!target) return;
        const item = entries.find((x) => x.id === entry.id);
        if (!item) return;
        if (target.dataset.action === 'remove') removeEntry(item);
        if (target.dataset.action === 'download') downloadEntry(item);
      });
    }
    node.replaceChildren();

    const head = document.createElement('div');
    head.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;min-width:0;';

    const title = document.createElement('div');
    title.style.cssText = 'min-width:0;flex:1 1 180px;';
    const name = document.createElement('div');
    name.textContent = entry.file.name;
    name.style.cssText = 'font-weight:700;font-size:0.88rem;overflow-wrap:anywhere;';
    const meta = document.createElement('div');
    meta.style.cssText = 'font-size:0.75rem;color:var(--muted);margin-top:2px;';
    meta.textContent = `${humanSize(entry.file.size)} · ${entry.exif.length} metadata field${entry.exif.length === 1 ? '' : 's'}${entry.gps ? ' · GPS' : ''}`;
    title.append(name, meta);

    const badge = document.createElement('span');
    badge.className = 'badge-local';
    badge.style.cssText += 'white-space:nowrap;';
    if (entry.status === 'working') { badge.textContent = 'Processing…'; }
    else if (entry.status === 'ready') { badge.textContent = 'Clean ready'; }
    else if (entry.status === 'error') { badge.textContent = 'Error'; badge.style.color = '#ef4444'; }
    else { badge.textContent = 'Queued'; }

    const buttons = document.createElement('div');
    buttons.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';
    if (entry.status === 'ready') {
      const dl = document.createElement('button');
      dl.type = 'button';
      dl.className = 'btn-ghost btn-sm';
      dl.textContent = 'Download';
      dl.dataset.action = 'download';
      buttons.appendChild(dl);
    }
    const rm = document.createElement('button');
    rm.type = 'button';
    rm.className = 'btn-ghost btn-sm';
    rm.textContent = 'Remove';
    rm.dataset.action = 'remove';
    buttons.appendChild(rm);

    head.append(title, badge, buttons);
    node.appendChild(head);

    if (entry.status === 'error') {
      const err = document.createElement('p');
      err.textContent = entry.error;
      err.style.cssText = 'font-size:0.8rem;color:#ef4444;margin:0;';
      node.appendChild(err);
      return;
    }

    if (entry.status === 'ready' && entry.method) {
      const method = document.createElement('div');
      method.textContent = entry.method;
      method.style.cssText = 'font-size:0.76rem;color:var(--muted);';
      node.appendChild(method);
    }

    const details = document.createElement('details');
    details.style.cssText = 'border-top:1px solid var(--border-outer);padding-top:8px;';
    const summaryEl = document.createElement('summary');
    summaryEl.textContent = entry.exif.length ? 'Inspect metadata and preview' : 'Preview';
    summaryEl.style.cssText = 'cursor:pointer;font-weight:700;font-size:0.82rem;';
    details.appendChild(summaryEl);

    const body = document.createElement('div');
    body.style.cssText = 'display:grid;gap:10px;margin-top:10px;min-width:0;';

    if (entry.exif.length) {
      const table = document.createElement('div');
      table.style.cssText = 'display:grid;gap:0;font-size:0.8rem;min-width:0;';
      entry.exif.slice(0, 24).forEach((field) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;gap:10px;justify-content:space-between;border-bottom:1px solid var(--border-outer);padding:4px 0;min-width:0;';
        const key = document.createElement('span');
        key.textContent = field.name;
        key.style.cssText = 'font-weight:700;color:var(--text);';
        const value = document.createElement('span');
        value.textContent = field.value;
        value.style.cssText = 'color:var(--muted);overflow-wrap:anywhere;text-align:right;';
        row.append(key, value);
        table.appendChild(row);
      });
      body.appendChild(table);
    } else {
      const none = document.createElement('div');
      none.textContent = 'No readable EXIF metadata in this file.';
      none.style.cssText = 'font-size:0.8rem;color:var(--muted);';
      body.appendChild(none);
    }

    if (entry.gps) {
      const gps = document.createElement('div');
      gps.style.cssText = 'border-left:3px solid #f59e0b;background:rgba(245,158,11,0.08);padding:8px 10px;border-radius:8px;font-size:0.8rem;';
      const label = document.createElement('strong');
      label.textContent = 'GPS location: ';
      const coords = document.createElement('span');
      coords.textContent = `${entry.gps.lat.toFixed(6)}, ${entry.gps.lon.toFixed(6)}`;
      coords.style.fontFamily = 'ui-monospace,monospace';
      gps.append(label, coords);
      body.appendChild(gps);
    }

    const previews = document.createElement('div');
    previews.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;min-width:0;';
    const makePreview = (labelText, url) => {
      const wrap = document.createElement('div');
      const label = document.createElement('div');
      label.textContent = labelText;
      label.style.cssText = 'font-size:0.72rem;color:var(--muted);margin-bottom:4px;';
      const img = document.createElement('img');
      img.src = url;
      img.alt = `${labelText} preview`;
      img.style.cssText = 'width:100%;height:auto;border-radius:8px;border:1px solid var(--border-outer);display:block;';
      wrap.append(label, img);
      return wrap;
    };
    if (entry.origUrl) previews.appendChild(makePreview('Original', entry.origUrl));
    if (entry.cleanUrl) previews.appendChild(makePreview('Cleaned', entry.cleanUrl));
    body.appendChild(previews);
    details.appendChild(body);
    node.appendChild(details);
  };

  const refreshSummary = () => {
    const total = entries.length;
    const gpsCount = entries.filter((e) => e.gps).length;
    const orig = entries.reduce((sum, e) => sum + (e.file ? e.file.size : 0), 0);
    const clean = entries.reduce((sum, e) => sum + (e.cleanBlob ? e.cleanBlob.size : 0), 0);
    q('#em-count').textContent = String(total);
    q('#em-gps-count').textContent = String(gpsCount);
    q('#em-size-orig').textContent = humanSize(orig);
    q('#em-size-clean').textContent = clean ? humanSize(clean) : '—';
    summary.classList.toggle('hidden', total === 0);
    optionsCard.classList.toggle('hidden', total === 0);
    actions.classList.toggle('hidden', total === 0);
    reportRow.classList.toggle('hidden', total === 0);
    clearBtn.classList.toggle('hidden', total === 0);
    zipBtn.disabled = !entries.some((e) => e.status === 'ready');
    cleanBtn.disabled = !entries.some((e) => e.status === 'ready');
  };

  const downloadEntry = (entry) => {
    if (!entry.cleanUrl) return;
    const a = document.createElement('a');
    a.href = entry.cleanUrl;
    a.download = entry.outputName || 'toolsmaya-clean.jpg';
    a.click();
    showFallback(entry.cleanUrl, a.download);
  };

  const removeEntry = (entry) => {
    if (entry.origUrl) URL.revokeObjectURL(entry.origUrl);
    if (entry.cleanUrl) URL.revokeObjectURL(entry.cleanUrl);
    entries = entries.filter((e) => e.id !== entry.id);
    const node = list.querySelector(`[data-entry="${entry.id}"]`);
    if (node) node.remove();
    refreshSummary();
    showStatus(entries.length ? `${entries.length} image${entries.length === 1 ? '' : 's'} in the batch.` : '');
  };

  const clearAll = () => {
    entries.forEach((entry) => {
      if (entry.origUrl) URL.revokeObjectURL(entry.origUrl);
      if (entry.cleanUrl) URL.revokeObjectURL(entry.cleanUrl);
    });
    entries = [];
    runId += 1;
    list.replaceChildren();
    fileIn.value = '';
    refreshSummary();
    showStatus('');
  };

  const addFiles = async (items) => {
    const incoming = Array.from(items || [])
      .map((item) => (item instanceof File ? { file: item, relPath: item.webkitRelativePath || '' } : item))
      .filter((item) => item && item.file && item.file.type.startsWith('image/'));
    if (!incoming.length) {
      showStatus('Please choose image files (JPG, PNG or WebP).', '#ef4444');
      return;
    }
    if (entries.length + incoming.length > 30) {
      showStatus('Batch limit is 30 images. Add the rest after downloading this batch.', '#f59e0b');
      return;
    }
    const currentRun = ++runId;
    for (const item of incoming) {
      const file = item.file;
      const entry = {
        id: ++seq, file, relPath: item.relPath || '', status: 'queued', error: '', origUrl: URL.createObjectURL(file),
        cleanUrl: null, cleanBlob: null, outputName: '', method: '', exif: [], gps: null
      };
      entries.push(entry);
      renderEntry(entry);
      try {
        const buffer = await readArrayBuffer(file);
        if (/jpe?g/.test(file.type)) {
          entry.exif = parseJpegExif(buffer);
          entry.gps = gpsToDecimal(entry.exif);
        }
      } catch {
        entry.exif = [];
        entry.gps = null;
      }
      renderEntry(entry);
    }
    refreshSummary();

    for (let i = 0; i < entries.length; i += 1) {
      if (currentRun !== runId) return;
      const entry = entries[i];
      if (entry.status === 'ready' || entry.status === 'error') continue;
      showStatus(`Processing ${i + 1} of ${entries.length} (${Math.round(((i + 1) / entries.length) * 100)}%) — ${entry.file.name}`);
      await processEntry(entry);
      refreshSummary();
    }
    if (currentRun !== runId) return;
    const failed = entries.filter((e) => e.status === 'error').length;
    const withGps = entries.filter((e) => e.gps).length;
    showStatus(
      failed
        ? `${entries.length - failed} of ${entries.length} images cleaned · ${failed} failed.`
        : `${entries.length} image${entries.length === 1 ? '' : 's'} cleaned${withGps ? ` · GPS removed from ${withGps}` : ''}. Download individually or as a ZIP.`,
      failed ? '#f59e0b' : 'var(--badge-text)'
    );
  };

  const downloadBlob = (blob, name) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    showFallback(url, name);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  const metadataRows = () =>
    entries.map((entry) => ({
      file: entry.file.name,
      folder: entry.relPath || '',
      sizeBytes: entry.file.size,
      fieldCount: entry.exif.length,
      gps: entry.gps ? `${entry.gps.lat.toFixed(6)}, ${entry.gps.lon.toFixed(6)}` : '',
      metadata: entry.exif.reduce((acc, field) => {
        acc[field.name] = field.value;
        return acc;
      }, {})
    }));

  q('#em-export-json').addEventListener('click', () => {
    if (!entries.length) {
      showStatus('Add images first.', '#f59e0b');
      return;
    }
    const payload = { generatedAt: new Date().toISOString(), images: metadataRows() };
    downloadBlob(
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
      `toolsmaya-metadata-${new Date().toISOString().slice(0, 10)}.json`
    );
    showStatus('Metadata report downloaded as JSON.', 'var(--badge-text)');
  });

  q('#em-export-csv').addEventListener('click', () => {
    if (!entries.length) {
      showStatus('Add images first.', '#f59e0b');
      return;
    }
    const escapeCell = (value) => `"${String(value === undefined || value === null ? '' : value).replace(/"/g, '""')}"`;
    const lines = [['File', 'Folder', 'SizeBytes', 'FieldCount', 'GPS', 'Field', 'Value'].join(',')];
    entries.forEach((entry) => {
      const gps = entry.gps ? `${entry.gps.lat.toFixed(6)}, ${entry.gps.lon.toFixed(6)}` : '';
      if (!entry.exif.length) {
        lines.push([entry.file.name, entry.relPath || '', entry.file.size, 0, gps, '', ''].map(escapeCell).join(','));
        return;
      }
      entry.exif.forEach((field) => {
        lines.push(
          [entry.file.name, entry.relPath || '', entry.file.size, entry.exif.length, gps, field.name, field.value]
            .map(escapeCell)
            .join(',')
        );
      });
    });
    downloadBlob(
      new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' }),
      `toolsmaya-metadata-${new Date().toISOString().slice(0, 10)}.csv`
    );
    showStatus('Metadata report downloaded as CSV.', 'var(--badge-text)');
  });

  const readDirectoryEntry = (entry, path = '') =>
    new Promise((resolve) => {
      if (!entry) {
        resolve([]);
        return;
      }
      if (entry.isFile) {
        entry.file(
          (file) => resolve([{ file, relPath: path ? `${path}/${file.name}` : file.name }]),
          () => resolve([])
        );
        return;
      }
      if (!entry.isDirectory) {
        resolve([]);
        return;
      }
      const reader = entry.createReader();
      const collected = [];
      const basePath = path ? `${path}/${entry.name}` : entry.name;
      const readBatch = () => {
        reader.readEntries(
          async (batch) => {
            if (!batch.length) {
              const nested = await Promise.all(collected.map((child) => readDirectoryEntry(child, basePath)));
              resolve(nested.flat());
              return;
            }
            collected.push(...batch);
            readBatch();
          },
          () => resolve([])
        );
      };
      readBatch();
    });

  const filesFromDataTransfer = async (dataTransfer) => {
    const items = dataTransfer && dataTransfer.items ? Array.from(dataTransfer.items) : [];
    if (!items.some((item) => typeof item.webkitGetAsEntry === 'function')) {
      return dataTransfer && dataTransfer.files ? Array.from(dataTransfer.files) : [];
    }
    const groups = await Promise.all(
      items.map((item) => {
        const entry = item.webkitGetAsEntry ? item.webkitGetAsEntry() : null;
        const file = item.getAsFile ? item.getAsFile() : null;
        if (!entry) return Promise.resolve(file ? [{ file, relPath: file.webkitRelativePath || '' }] : []);
        return readDirectoryEntry(entry, '');
      })
    );
    return groups.flat();
  };

  presetSelect.addEventListener('change', () => {
    const target = container.querySelector(`input[name="em-mode"][value="${presetSelect.value}"]`);
    if (target) {
      target.checked = true;
      target.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });

  const syncLabels = () => {
    qualityLabel.textContent = `${qualityInput.value}%`;
    opacityLabel.textContent = `${opacityInput.value}%`;
  };
  qualityInput.addEventListener('input', syncLabels);
  opacityInput.addEventListener('input', syncLabels);

  // Re-process everything when the strip mode changes.
  container.querySelectorAll('input[name="em-mode"]').forEach((radio) => {
    radio.addEventListener('change', async () => {
      if (!entries.length) return;
      const currentRun = ++runId;
      for (let i = 0; i < entries.length; i += 1) {
        if (currentRun !== runId) return;
        showStatus(`Reprocessing ${i + 1} of ${entries.length}…`);
        await processEntry(entries[i]);
        refreshSummary();
      }
      showStatus(`Batch re-processed with “${radio.parentElement.querySelector('strong').textContent}”.`, 'var(--badge-text)');
    });
  });

  drop.addEventListener('dragover', (event) => {
    event.preventDefault();
    drop.style.borderColor = 'var(--cat-color, #6366f1)';
    drop.style.background = 'rgba(99,102,241,0.06)';
  });
  drop.addEventListener('dragleave', () => {
    drop.style.borderColor = 'var(--border)';
    drop.style.background = 'var(--surface)';
  });
  drop.addEventListener('drop', (event) => {
    event.preventDefault();
    drop.style.borderColor = 'var(--border)';
    drop.style.background = 'var(--surface)';
    filesFromDataTransfer(event.dataTransfer).then((items) => {
      if (items.length) addFiles(items);
    });
  });
  drop.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      fileIn.click();
    }
  });
  fileIn.addEventListener('change', (event) => {
    addFiles(event.target.files);
    event.target.value = '';
  });
  folderIn.addEventListener('change', (event) => {
    addFiles(
      Array.from(event.target.files || []).map((file) => ({ file, relPath: file.webkitRelativePath || '' }))
    );
    event.target.value = '';
  });

  zipBtn.addEventListener('click', () => {
    const ready = entries.filter((e) => e.status === 'ready' && e.cleanBlob);
    if (!ready.length) {
      showStatus('Nothing to download yet.', '#f59e0b');
      return;
    }
    showStatus('Packing ZIP… 60%');
    Promise.all(ready.map(async (entry) => ({
      name: `${folderPrefix(entry.relPath)}${entry.outputName || 'toolsmaya-clean.jpg'}`,
      bytes: new Uint8Array(await entry.cleanBlob.arrayBuffer())
    }))).then((files) => {
      const zip = buildZip(files);
      const blob = new Blob([zip], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `toolsmaya-clean-${new Date().toISOString().slice(0, 10)}.zip`;
      a.click();
      showFallback(url, a.download);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      showStatus(`ZIP with ${files.length} clean image${files.length === 1 ? '' : 's'} downloaded.`, 'var(--badge-text)');
    }).catch((err) => {
      showStatus(err.message || 'Could not build the ZIP.', '#ef4444');
    });
  });

  cleanBtn.addEventListener('click', () => {
    const ready = entries.filter((e) => e.status === 'ready');
    ready.forEach((entry, index) => setTimeout(() => downloadEntry(entry), index * 250));
    if (ready.length) showStatus(`Downloading ${ready.length} clean image${ready.length === 1 ? '' : 's'}…`);
  });

  clearBtn.addEventListener('click', clearAll);
  syncLabels();
  refreshSummary();
}

// Exposed for the automated test harness (not used by the app).
export const __exifTest = { parseJpegExif, gpsToDecimal, stripSelective, buildZip };
