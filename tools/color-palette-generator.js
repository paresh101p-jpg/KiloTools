/*
 * Color Palette Generator — 100% client-side.
 * Generate harmonious color palettes (monochromatic, analogous, complementary,
 * triadic, tetradic) from a base color, with export (CSS/SCSS/JSON/PNG),
 * color blindness simulation, WCAG contrast checks, and shareable URL.
 * Nothing leaves your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const labelStyle = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;';
const swatchStyle = 'width:100%;aspect-ratio:1 / 1;border-radius:10px;border:1px solid var(--border-outer);cursor:pointer;';

const esc = (t) => { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; };

// ---------- Color math ----------
function hexToRgb(hex) {
  const m = hex.slice(1).match(/../g);
  if (!m) return { r: 0, g: 0, b: 0 };
  return { r: parseInt(m[0], 16), g: parseInt(m[1], 16), b: parseInt(m[2], 16) };
}
function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
}
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}
function hslToRgb(h, s, l) {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;
  if (s === 0) { r = g = b = l; }
  else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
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
function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

// ---------- Palette generation ----------
function generatePalette(baseHex, type) {
  const { h, s, l } = rgbToHsl(...Object.values(hexToRgb(baseHex)));
  const colors = [];
  if (type === 'monochromatic') {
    for (const lightness of [20, 40, 60, 80, 95]) {
      colors.push(rgbToHex(...Object.values(hslToRgb(h, s, lightness))));
    }
  } else if (type === 'analogous') {
    for (const dh of [-30, -15, 0, 15, 30]) {
      colors.push(rgbToHex(...Object.values(hslToRgb((h + dh + 360) % 360, s, l))));
    }
  } else if (type === 'complementary') {
    for (const dh of [0, 90, 180, 270, 360]) {
      colors.push(rgbToHex(...Object.values(hslToRgb((h + dh) % 360, s, l))));
    }
  } else if (type === 'triadic') {
    for (const dh of [0, 120, 240, 0, 120]) {
      colors.push(rgbToHex(...Object.values(hslToRgb((h + dh) % 360, s, l))));
    }
  } else if (type === 'tetradic') {
    for (const dh of [0, 90, 180, 270, 0]) {
      colors.push(rgbToHex(...Object.values(hslToRgb((h + dh) % 360, s, l))));
    }
  }
  return colors;
}

// ---------- Accessibility ----------
function getLuminance(r, g, b) {
  const sRGB = [r, g, b].map(c => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2];
}
function contrastRatio(c1, c2) {
  const l1 = getLuminance(...Object.values(hexToRgb(c1)));
  const l2 = getLuminance(...Object.values(hexToRgb(c2)));
  const light = Math.max(l1, l2), dark = Math.min(l1, l2);
  return (light + 0.05) / (dark + 0.05);
}
function wcagLevel(ratio) {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'Large AA';
  return 'Fail';
}

// ---------- Color blindness simulation (simple matrix) ----------
function simulateColorBlindness(hex, type) {
  const { r, g, b } = hexToRgb(hex);
  let sr, sg, sb;
  if (type === 'protanopia') {
    sr = 0.567 * r + 0.433 * g; sg = 0.558 * r + 0.442 * g; sb = 0.562 * g + 0.438 * b;
  } else if (type === 'deuteranopia') {
    sr = 0.625 * r + 0.375 * g; sg = 0.7 * r + 0.3 * g; sb = 0.3 * g + 0.7 * b;
  } else if (type === 'tritanopia') {
    sr = 0.95 * r + 0.05 * g; sg = 0.433 * g + 0.567 * b; sb = 0.475 * g + 0.525 * b;
  } else {
    return hex;
  }
  return rgbToHex(clamp(sr, 0, 255), clamp(sg, 0, 255), clamp(sb, 0, 255));
}

// ---------- Export ----------
function exportCss(colors, name) {
  let css = `:root {\n`;
  colors.forEach((c, i) => {
    css += `  --cp-${name}-${i + 1}: ${c};\n`;
  });
  css += `}\n`;
  return css;
}
function exportScss(colors, name) {
  let scss = `$cp-${name}-colors: (\n`;
  colors.forEach((c, i) => {
    scss += `  cp-${name}-${i + 1}: ${c};\n`;
  });
  scss += `);\n`;
  return scss;
}
function exportJson(colors) {
  return JSON.stringify({ palette: colors }, null, 2);
}
function exportPng(colors) {
  const canvas = document.createElement('canvas');
  canvas.width = 500; canvas.height = 100;
  const ctx = canvas.getContext('2d');
  const w = 500 / colors.length;
  colors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(i * w, 0, w, 100);
  });
  return canvas.toDataURL('image/png');
}

export function mount(container) {
  // Read shareable URL params
  const params = new URLSearchParams(window.location.search);
  const baseFromUrl = params.get('cp') || '#3b82f6';
  const typeFromUrl = params.get('cpt') || 'monochromatic';

  container.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:14px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;">
          Generate harmonious color palettes (monochromatic, analogous, complementary, triadic, tetradic)
          from a base color. Export as CSS, SCSS, JSON or PNG, check WCAG contrast, simulate color blindness,
          and share via link — 100% local, nothing is uploaded.
        </p>
      </section>

      <!-- Controls -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;display:flex;flex-direction:column;gap:12px;min-width:0;">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;">
          <div>
            <label style="${labelStyle}">Base color</label>
            <input type="color" value="${baseFromUrl}" id="cp-base" style="width:100%;height:44px;border:none;border-radius:8px;background:none;cursor:pointer;" />
          </div>
          <div>
            <label style="${labelStyle}">Palette type</label>
            <select id="cp-type" style="${inputStyle}">
              <option value="monochromatic">Monochromatic</option>
              <option value="analogous">Analogous</option>
              <option value="complementary">Complementary</option>
              <option value="triadic">Triadic</option>
              <option value="tetradic">Tetradic</option>
            </select>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <input type="checkbox" id="cp-sim" style="accent-color:var(--primary,#2563eb);width:18px;height:18px;margin:0;" />
          <label for="cp-sim" style="margin:0;color:var(--muted);font-size:0.88rem;cursor:pointer;">Simulate color blindness</label>
          <select id="cp-sim-type" style="${inputStyle};" disabled>
            <option value="protanopia">Protanopia (red-green)</option>
            <option value="deuteranopia">Deuteranopia (green-red)</option>
            <option value="tritanopia">Tritanopia (blue-yellow)</option>
          </select>
        </div>
      </section>

      <!-- Palette -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;display:flex;flex-direction:column;gap:10px;min-width:0;">
        <h3 style="margin:0;font-size:1rem;">Palette</h3>
        <div id="cp-swatches" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:10px;min-width:0;">
          <!-- swatches injected by JS -->
        </div>
        <div id="cp-contrast" style="font-size:0.8rem;color:var(--muted);min-width:0;"></div>
      </section>

      <!-- Export & Share -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;display:flex;flex-direction:column;gap:10px;min-width:0;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;min-width:0;">
          <button id="cp-css" style="flex:1;min-width:110px;padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.85rem;cursor:pointer;">Export CSS</button>
          <button id="cp-scss" style="flex:1;min-width:110px;padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.85rem;cursor:pointer;">Export SCSS</button>
          <button id="cp-json" style="flex:1;min-width:110px;padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.85rem;cursor:pointer;">Export JSON</button>
          <button id="cp-png" style="flex:1;min-width:110px;padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.85rem;cursor:pointer;">Export PNG</button>
        </div>
        <div style="display:flex;gap:8px;min-width:0;">
          <button id="cp-share" style="flex:1;padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.85rem;cursor:pointer;">🔗 Copy Result Link</button>
          <input id="cp-link" style="flex:2;${inputStyle}" readonly />
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const baseIn = q('#cp-base');
  const typeIn = q('#cp-type');
  const simIn = q('#cp-sim');
  const simTypeIn = q('#cp-sim-type');
  const swatches = q('#cp-swatches');
  const contrastOut = q('#cp-contrast');

  let currentColors = [];

  const renderSwatches = () => {
    const colors = simIn.checked ? currentColors.map(c => simulateColorBlindness(c, simTypeIn.value)) : currentColors;
    swatches.innerHTML = '';
    colors.forEach((c, i) => {
      const div = document.createElement('div');
      div.style.cssText = swatchStyle + `background:${c};`;
      div.title = c;
      div.onclick = () => {
        navigator.clipboard.writeText(c).then(() => {
          const old = div.style.borderColor;
          div.style.borderColor = 'var(--primary,#2563eb)';
          setTimeout(() => { div.style.borderColor = old; }, 800);
        });
      };
      const hexLabel = document.createElement('div');
      hexLabel.style.cssText = 'font-size:0.7rem;color:var(--muted);text-align:center;margin-top:4px;word-break:break-all;min-width:0;';
      hexLabel.textContent = c;
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;';
      wrap.appendChild(div);
      wrap.appendChild(hexLabel);
      swatches.appendChild(wrap);
    });
    updateContrast();
  };

  const updateContrast = () => {
    const colors = simIn.checked ? currentColors.map(c => simulateColorBlindness(c, simTypeIn.value)) : currentColors;
    let text = '';
    for (let i = 0; i < colors.length - 1; i++) {
      const ratio = contrastRatio(colors[i], colors[i + 1]).toFixed(2);
      text += `Adjacent contrast ${i + 1}↔${i + 2}: ${ratio}:1 — ${wcagLevel(ratio)}   `;
    }
    contrastOut.textContent = text;
  };

  const regenerate = () => {
    currentColors = generatePalette(baseIn.value, typeIn.value);
    renderSwatches();
    updateShareLink();
  };

  const updateShareLink = () => {
    const params = new URLSearchParams();
    params.set('cp', baseIn.value.replace('#', ''));
    params.set('cpt', typeIn.value);
    const link = window.location.origin + window.location.pathname + '?tool=color-palette-generator&' + params.toString();
    q('#cp-link').value = link;
  };

  baseIn.addEventListener('input', regenerate);
  baseIn.addEventListener('change', regenerate);
  typeIn.addEventListener('change', regenerate);
  simIn.addEventListener('change', () => {
    simTypeIn.disabled = !simIn.checked;
    renderSwatches();
  });
  simTypeIn.addEventListener('change', renderSwatches);

  // Export buttons
  const copyText = (text, btnId, label) => {
    navigator.clipboard.writeText(text).then(() => {
      const btn = q(btnId);
      const old = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = label; }, 1400);
    });
  };

  q('#cp-css').onclick = () => copyText(exportCss(currentColors, 'palette'), '#cp-css', 'Export CSS');
  q('#cp-scss').onclick = () => copyText(exportScss(currentColors, 'palette'), '#cp-scss', 'Export SCSS');
  q('#cp-json').onclick = () => copyText(exportJson(currentColors), '#cp-json', 'Export JSON');
  q('#cp-png').onclick = () => {
    const dataUrl = exportPng(currentColors);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'color-palette.png';
    a.click();
  };
  q('#cp-share').onclick = () => {
    const link = q('#cp-link').value;
    navigator.clipboard.writeText(link).then(() => {
      const btn = q('#cp-share');
      const old = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 1400);
    });
  };

  regenerate();
}
