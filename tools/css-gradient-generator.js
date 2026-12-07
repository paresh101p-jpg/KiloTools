/**
 * CSS Gradient Generator — 100% client-side.
 * Create linear and radial CSS gradients with live preview, adjustable color stops,
 * angle control, CSS export, and shareable URL. Nothing leaves your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const labelStyle = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;';
const swatchStyle = 'width:32px;height:32px;border-radius:6px;border:1px solid var(--border-outer);cursor:pointer;';

let stops = [
  { color: '#ef4444', offset: 0 },
  { color: '#22c55e', offset: 100 }
];
let gradientType = 'linear';
let angle = 45;

function exportCss() {
  const stopsStr = stops.map(s => s.color + ' ' + s.offset + '%').join(', ');
  if (gradientType === 'linear') {
    return 'background: linear-gradient(' + angle + 'deg, ' + stopsStr + ');';
  }
  return 'background: radial-gradient(circle closest-corner at center, ' + stopsStr + ');';
}

function exportBackgroundImage() {
  const stopsStr = stops.map(s => s.color + ' ' + s.offset + '%').join(', ');
  if (gradientType === 'linear') {
    return 'background-image: linear-gradient(' + angle + 'deg, ' + stopsStr + ');';
  }
  return 'background-image: radial-gradient(circle closest-corner at center, ' + stopsStr + ');';
}

export function mount(container) {
  const params = new URLSearchParams(window.location.search);
  gradientType = params.get('cgt') || 'linear';
  angle = Number(params.get('cga')) || 45;

  container.innerHTML = '<div style="display:flex;flex-direction:column;gap:14px;width:100%;min-width:0;">' +
    '<section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">' +
    '<p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;">Create linear and radial CSS gradients with live preview.</p>' +
    '</section>' +
    '<section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;display:flex;flex-direction:column;gap:12px;">' +
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">' +
    '<div><label style="' + labelStyle + '">Gradient type</label><select id="cg-type" style="' + inputStyle + '"><option value="linear">Linear</option><option value="radial">Radial</option></select></div>' +
    '<div id="cg-angle-row" style="display:flex;flex-direction:column;gap:4px;"><label style="' + labelStyle + '">Angle (deg)</label><input type="number" min="0" max="360" step="1" value="' + angle + '" id="cg-angle" style="' + inputStyle + '" /></div>' +
    '</div></section>' +
    '<section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;display:flex;flex-direction:column;gap:10px;">' +
    '<div style="display:flex;align-items:center;justify-content:space-between;"><h3 style="margin:0;font-size:1rem;">Color stops</h3>' +
    '<button id="cg-add-stop" style="padding:6px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);cursor:pointer;">+ Add stop</button></div>' +
    '<div id="cg-stops-list" style="display:flex;flex-direction:column;gap:8px;"></div></section>' +
    '<section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;display:flex;flex-direction:column;gap:10px;">' +
    '<div style="display:flex;align-items:center;justify-content:space-between;"><h3 style="margin:0;font-size:1rem;">Live preview</h3>' +
    '<span id="cg-rule-chip" style="font-size:0.72rem;padding:4px 8px;border-radius:6px;background:var(--bg);color:var(--muted);border:1px solid var(--border-outer);"></span></div>' +
    '<div id="cg-preview" style="width:100%;aspect-ratio:16/9;border:1px solid var(--border-outer);border-radius:12px;min-height:150px;"></div></section>' +
    '<section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;display:flex;flex-direction:column;gap:10px;">' +
    '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
    '<button id="cg-css" style="flex:1;min-width:110px;padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);cursor:pointer;">Export CSS</button>' +
    '<button id="cg-bgimg" style="flex:1;min-width:110px;padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);cursor:pointer;">Export background-image</button></div>' +
    '<div style="display:flex;gap:8px;"><button id="cg-share" style="flex:1;padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);cursor:pointer;">Copy Result Link</button>' +
    '<input id="cg-link" style="flex:2;' + inputStyle + '" readonly /></div></section></div>';

  const q = (s) => container.querySelector(s);
  const typeIn = q('#cg-type');
  const angleRow = q('#cg-angle-row');
  const angleIn = q('#cg-angle');
  const stopsList = q('#cg-stops-list');
  const preview = q('#cg-preview');
  const chip = q('#cg-rule-chip');

  function renderStops() {
    stopsList.innerHTML = '';
    stops.forEach((stop, i) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;gap:8px;';
      const colorIn = document.createElement('input');
      colorIn.type = 'color'; colorIn.value = stop.color;
      colorIn.style.cssText = swatchStyle + 'border:none;background:none;cursor:pointer;';
      const offsetIn = document.createElement('input');
      offsetIn.type = 'number'; offsetIn.min = '0'; offsetIn.max = '100';
      offsetIn.step = '1'; offsetIn.value = stop.offset;
      offsetIn.style.cssText = inputStyle + 'width:70px;';
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button'; removeBtn.textContent = '✕';
      removeBtn.style.cssText = 'padding:2px 8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;';
      colorIn.oninput = () => { stop.color = colorIn.value; update(); };
      colorIn.onchange = () => { stop.color = colorIn.value; update(); };
      offsetIn.oninput = () => { stop.offset = Math.max(0, Math.min(100, Number(offsetIn.value) || 0)); update(); };
      offsetIn.onchange = () => { stop.offset = Math.max(0, Math.min(100, Number(offsetIn.value) || 0)); update(); };
      removeBtn.onclick = () => { if (stops.length > 2) { stops.splice(i, 1); update(); } };
      row.appendChild(colorIn); row.appendChild(offsetIn); row.appendChild(removeBtn);
      stopsList.appendChild(row);
    });
  }

  function update() {
    stops.sort((a, b) => a.offset - b.offset);
    renderStops();
    const css = exportCss();
    preview.style.background = css;
    chip.textContent = css;
    updateShareLink();
  }

  function updateShareLink() {
    const p = new URLSearchParams();
    p.set('cgt', gradientType); p.set('cga', String(angle));
    stops.forEach((s, i) => { p.set('sc' + i, s.color.replace('#', '')); p.set('so' + i, String(s.offset)); });
    q('#cg-link').value = window.location.origin + window.location.pathname + '?tool=css-gradient-generator&' + p.toString();
  }

  typeIn.onchange = () => { gradientType = typeIn.value; angleRow.style.display = gradientType === 'linear' ? 'contents' : 'none'; update(); };
  angleRow.style.display = gradientType === 'linear' ? 'contents' : 'none';
  angleIn.oninput = () => { angle = Number(angleIn.value) || 0; update(); };
  angleIn.onchange = () => { angle = Number(angleIn.value) || 0; update(); };
  q('#cg-add-stop').onclick = () => { stops.push({ color: '#3b82f6', offset: Math.round(100 / stops.length) }); update(); };
  q('#cg-css').onclick = () => { navigator.clipboard.writeText(exportCss()).then(() => { const btn = q('#cg-css'); const old = btn.textContent; btn.textContent = 'Copied!'; setTimeout(() => { btn.textContent = old; }, 1400); }); };
  q('#cg-bgimg').onclick = () => { navigator.clipboard.writeText(exportBackgroundImage()).then(() => { const btn = q('#cg-bgimg'); const old = btn.textContent; btn.textContent = 'Copied!'; setTimeout(() => { btn.textContent = old; }, 1400); }); };
  q('#cg-share').onclick = () => { navigator.clipboard.writeText(q('#cg-link').value).then(() => { const btn = q('#cg-share'); const old = btn.textContent; btn.textContent = 'Copied!'; setTimeout(() => { btn.textContent = old; }, 1400); }); };

  update();
}
