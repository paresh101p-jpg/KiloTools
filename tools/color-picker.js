/*
 * Color Picker — 100% client-side.
 * Live color picker with HEX, RGB, HSL, HSV and CMYK conversions, color
 * swatches/palette and copy-to-clipboard. No uploads, no sign-up, everything
 * runs locally on the device.
 */

const inputStyle = 'width:100%;padding:11px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:9px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const chipBtn = 'padding:6px 12px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.8rem;font-weight:700;cursor:pointer;';
const toggleRow = 'display:flex;align-items:center;gap:10px;margin-top:8px;font-size:0.88rem;';

function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
function round2(v) { return Math.round(v * 100) / 100; }
function hexByte(n) { return n.toString(16).padStart(2, '0'); }
function padHex(s) { return s.length === 3 ? s.split('').map((c) => c + c).join('') : s; }

function hexToRgb(hex) {
  let h = hex.replace('#', '');
  h = padHex(h);
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return { r, g, b };
}

function rgbToHex(r, g, b) {
  return '#' + hexByte(clamp(Math.round(r), 0, 255)) + hexByte(clamp(Math.round(g), 0, 255)) + hexByte(clamp(Math.round(b), 0, 255));
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  } else s = 0;
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb(h, s, l) {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;
  if (s === 0) r = g = b = l;
  else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const d = max - min;
  let h = 0, s = max === 0 ? 0 : d / max;
  const v = max;
  if (max !== min) {
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), v: Math.round(v * 100) };
}

function hsvToRgb(h, s, v) {
  h /= 360; s /= 100; v /= 100;
  let r, g, b;
  const i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
  switch (i % 6) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    case 5: r = v; g = p; b = q; break;
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

function rgbToCmyk(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const k = 1 - Math.max(r, g, b);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  const c = (1 - r - k) / (1 - k);
  const m = (1 - g - k) / (1 - k);
  const y = (1 - b - k) / (1 - k);
  return { c: Math.round(c * 100), m: Math.round(m * 100), y: Math.round(y * 100), k: Math.round(k * 100) };
}

function parseColor(input) {
  let rgb = null;
  const trimmed = input.trim();
  if (/^#?[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(trimmed)) rgb = hexToRgb(trimmed);
  else {
    const m = trimmed.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/);
    if (m) rgb = { r: parseInt(m[1], 10), g: parseInt(m[2], 10), b: parseInt(m[3], 10) };
  }
  if (rgb && rgb.r >= 0 && rgb.r <= 255 && rgb.g >= 0 && rgb.g <= 255 && rgb.b >= 0 && rgb.b <= 255) return rgb;
  return null;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
          <div id="cp-swatch" style="width:64px;height:64px;border-radius:12px;border:1px solid var(--border-outer);box-shadow:0 2px 8px rgba(0,0,0,0.08);"></div>
          <div style="flex:1;min-width:0;">
            <label style="font-size:0.8rem;opacity:0.8;">HEX कोड</label>
            <input type="text" id="cp-hex" value="#ff5733" maxlength="7" style="${inputStyle}"/>
            <div style="display:flex;gap:6px;margin-top:8px;">
              <button type="button" id="cp-copy-hex" style="${smallBtn}">HEX कॉपी करें</button>
              <button type="button" id="cp-copy-rgb" style="${smallBtn}">RGB कॉपी करें</button>
            </div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px;">
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">RGB</label>
            <input type="text" id="cp-rgb" style="${inputStyle}" readonly/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">HSL</label>
            <input type="text" id="cp-hsl" style="${inputStyle}" readonly/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">HSV</label>
            <input type="text" id="cp-hsv" style="${inputStyle}" readonly/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">CMYK</label>
            <input type="text" id="cp-cmyk" style="${inputStyle}" readonly/>
          </div>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
          <button type="button" id="cp-copy-all" style="${smallBtn}">सब कॉपी करें</button>
          <button type="button" id="cp-clear" style="${smallBtn}">Clear</button>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">कलर स्वैच (हाल के रंग)</h3>
        <div id="cp-swatches" style="display:flex;flex-wrap:wrap;gap:8px;"></div>
        <div style="margin-top:8px;">
          <button type="button" id="cp-add-swatch" style="${smallBtn}">वर्तमान रंग जोड़ें</button>
          <button type="button" id="cp-clear-swatches" style="${smallBtn}">सभी साफ़ करें</button>
        </div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let swatches = [];
  let updating = false;

  function fmtRgb(r, g, b) { return `rgb(${r}, ${g}, ${b})`; }
  function fmtHsl(h, s, l) { return `hsl(${h}°, ${s}%, ${l}%)`; }
  function fmtHsv(h, s, v) { return `hsv(${h}°, ${s}%, ${v}%)`; }
  function fmtCmyk(c, m, y, k) { return `cmyk(${c}%, ${m}%, ${y}%, ${k}%)`; }

  function updateFromRgb(r, g, b) {
    r = clamp(Math.round(r), 0, 255);
    g = clamp(Math.round(g), 0, 255);
    b = clamp(Math.round(b), 0, 255);
    const hex = rgbToHex(r, g, b);
    const hsl = rgbToHsl(r, g, b);
    const hsv = rgbToHsv(r, g, b);
    const cmyk = rgbToCmyk(r, g, b);

    updating = true;
    $('cp-hex').value = hex;
    $('cp-rgb').value = fmtRgb(r, g, b);
    $('cp-hsl').value = fmtHsl(hsl.h, hsl.s, hsl.l);
    $('cp-hsv').value = fmtHsv(hsv.h, hsv.s, hsv.v);
    $('cp-cmyk').value = fmtCmyk(cmyk.c, cmyk.m, cmyk.y, cmyk.k);
    $('cp-swatch').style.backgroundColor = hex;
    updating = false;
  }

  function fromHex() {
    const hex = $('cp-hex').value.trim();
    const rgb = parseColor(hex);
    if (!rgb) return;
    updateFromRgb(rgb.r, rgb.g, rgb.b);
  }

  $('cp-hex').addEventListener('input', () => { if (!updating) fromHex(); });

  function copyFormat(getText) {
    const text = getText();
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      // brief visual feedback handled per-button below
    });
  }

  const copyTargets = {
    'cp-copy-hex': () => $('cp-hex').value,
    'cp-copy-rgb': () => $('cp-rgb').value,
    'cp-copy-all': () => `HEX: ${$('cp-hex').value}\nRGB: ${$('cp-rgb').value}\nHSL: ${$('cp-hsl').value}\nHSV: ${$('cp-hsv').value}\nCMYK: ${$('cp-cmyk').value}`,
  };
  Object.entries(copyTargets).forEach(([btnId, getText]) => {
    $(btnId).addEventListener('click', () => {
      const text = getText();
      if (!text) return;
      navigator.clipboard.writeText(text).then(() => {
        const btn = $(btnId);
        const old = btn.textContent;
        btn.textContent = 'कॉपी किया गया!';
        setTimeout(() => { btn.textContent = old; }, 1400);
      });
    });
  });

  $('cp-clear').addEventListener('click', () => {
    $('cp-hex').value = '#000000';
    fromHex();
  });

  function swatchEl(color) {
    const el = document.createElement('div');
    el.style.cssText = 'width:36px;height:36px;border-radius:8px;border:1px solid var(--border-outer);cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,0.12);';
    el.style.backgroundColor = color;
    el.title = color;
    el.addEventListener('click', () => {
      $('cp-hex').value = color;
      fromHex();
    });
    return el;
  }

  function renderSwatches() {
    $('cp-swatches').innerHTML = '';
    if (swatches.length === 0) {
      $('cp-swatches').textContent = 'अभी तक कोई स्वैच नहीं।';
      $('cp-swatches').style.color = 'var(--muted)';
      return;
    }
    swatches.forEach((c) => $('cp-swatches').appendChild(swatchEl(c)));
  }

  $('cp-add-swatch').addEventListener('click', () => {
    const hex = $('cp-hex').value.trim();
    if (!/^#?[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(hex)) return;
    const norm = hex.startsWith('#') ? hex : '#' + hex;
    if (!swatches.includes(norm)) swatches.push(norm);
    renderSwatches();
  });
  $('cp-clear-swatches').addEventListener('click', () => { swatches = []; renderSwatches(); });

  // init
  fromHex();
  renderSwatches();
}
