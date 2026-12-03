/*
 * Color Contrast Checker — 100% client-side.
 * Picks two colors and computes the WCAG contrast ratio with AA/AAA pass/fail
 * for normal and large text. Live as you type. Nothing leaves your browser.
 * No dynamic code execution, no unsanitized innerHTML with user input.
 */

const hexRe = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function parseHex(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, hex: '#' + h };
}

function lin(c) {
  c = c / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(c) {
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
}

function contrastRatio(c1, c2) {
  const l1 = luminance(c1), l2 = luminance(c2);
  const light = Math.max(l1, l2), dark = Math.min(l1, l2);
  return (light + 0.05) / (dark + 0.05);
}

function level(ratio) {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA (large)';
  return 'Fail';
}

function copyText(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const old = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 900);
  });
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;">
          <strong>Color Contrast Checker</strong> — pick foreground and background colors and get the WCAG contrast ratio
          with AA / AAA pass/fail for normal and large text. Live as you type. 100% local.
        </p>
      </section>

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6M6 12h6"/></svg>
          Colors
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;min-width:0;">
          <div style="min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Foreground (text)</label>
            <div style="display:flex;gap:8px;align-items:center;min-width:0;">
              <input id="cc-fg" type="text" value="#333333" style="flex:1;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
              <div id="cc-fg-swatch" style="width:28px;height:28px;border:1px solid var(--border-outer);border-radius:6px;background:#333333;flex-shrink:0;"></div>
            </div>
          </div>
          <div style="min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Background</label>
            <div style="display:flex;gap:8px;align-items:center;min-width:0;">
              <input id="cc-bg" type="text" value="#ffffff" style="flex:1;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
              <div id="cc-bg-swatch" style="width:28px;height:28px;border:1px solid var(--border-outer);border-radius:6px;background:#ffffff;flex-shrink:0;"></div>
            </div>
          </div>
        </div>
        <p id="cc-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
      </section>

      <!-- Result -->
      <section id="cc-result-card" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12c0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9 9-4.03 9-9Z"/><polyline points="12 6 12 12 16 14"/></svg>
          Contrast ratio
        </h3>
        <div style="display:flex;gap:12px;flex-wrap:wrap;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
            <div style="font-size:0.78rem;color:var(--muted);">Ratio</div>
            <div style="font-size:1.5rem;font-weight:800;min-width:0;" id="cc-ratio">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
            <div style="font-size:0.78rem;color:var(--muted);">WCAG level</div>
            <div style="font-size:1.25rem;font-weight:800;min-width:0;" id="cc-level">—</div>
          </div>
        </div>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;min-width:0;">
          <div style="font-size:0.8rem;color:var(--muted);"><strong>Normal text:</strong> <span id="cc-normal">—</span></div>
          <div style="font-size:0.8rem;color:var(--muted);"><strong>Large text:</strong> <span id="cc-large">—</span></div>
          <button id="cc-copy-fg" style="margin-left:auto;padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Copy fg</button>
          <button id="cc-copy-bg" style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Copy bg</button>
        </div>
      </section>

      <!-- Privacy note -->
      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> This tool is 100% client-side. All calculations happen in your browser — nothing is sent
          to any server and nothing is stored.
        </p>
      </section>

    </div>
  `;

  const fgInput = container.querySelector('#cc-fg');
  const bgInput = container.querySelector('#cc-bg');
  const fgSwatch = container.querySelector('#cc-fg-swatch');
  const bgSwatch = container.querySelector('#cc-bg-swatch');
  const err = container.querySelector('#cc-error');
  const ratioEl = container.querySelector('#cc-ratio');
  const levelEl = container.querySelector('#cc-level');
  const normalEl = container.querySelector('#cc-normal');
  const largeEl = container.querySelector('#cc-large');

  const setSwatch = (el, hex) => { el.style.background = hex; };

  const compute = () => {
    const f = fgInput.value.trim();
    const b = bgInput.value.trim();
    let ok = true;
    if (!hexRe.test(f)) { err.textContent = 'Invalid foreground color (e.g. #333333).'; err.style.display = ''; ok = false; }
    if (!hexRe.test(b)) { err.textContent = 'Invalid background color (e.g. #ffffff).'; err.style.display = ''; ok = false; }
    if (!ok) return;
    err.style.display = 'none';
    const c1 = parseHex(f);
    const c2 = parseHex(b);
    const ratio = contrastRatio(c1, c2);
    const lvl = level(ratio);
    ratioEl.textContent = ratio.toFixed(2) + ':1';
    levelEl.textContent = lvl;
    levelEl.style.color = lvl.startsWith('AAA') ? '#10b981' : (lvl.startsWith('AA') ? '#10b981' : '#ef4444');
    normalEl.textContent = ratio >= 4.5 ? 'Pass (AA)' : 'Fail';
    normalEl.style.color = ratio >= 4.5 ? '#10b981' : '#ef4444';
    largeEl.textContent = ratio >= 3 ? 'Pass (AA large)' : 'Fail';
    largeEl.style.color = ratio >= 3 ? '#10b981' : '#ef4444';
    setSwatch(fgSwatch, c1.hex);
    setSwatch(bgSwatch, c2.hex);
  };

  fgInput.addEventListener('input', compute);
  bgInput.addEventListener('input', compute);

  container.querySelector('#cc-copy-fg').onclick = () => copyText(parseHex(fgInput.value.trim()).hex, container.querySelector('#cc-copy-fg'));
  container.querySelector('#cc-copy-bg').onclick = () => copyText(parseHex(bgInput.value.trim()).hex, container.querySelector('#cc-copy-bg'));

  compute();
}
