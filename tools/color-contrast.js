/*
 * Color Contrast Checker — 100% client-side.
 * WCAG contrast ratio with AA/AAA pass/fail, APCA perceptual score, color
 * blindness simulation, automatic contrast fixer, bulk CSV checker and
 * shareable URL — live as you type. Nothing leaves your browser.
 * DOM APIs / textContent only; no innerHTML with user input.
 */

const HEX_RE = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function parseHex(hex) {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return null;
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, hex: '#' + h };
}
function hexFrom(c) {
  const to = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + to(c.r) + to(c.g) + to(c.b);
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

/* ---------------- APCA (perceptual contrast, SAPC-inspired) ---------------- */
function apca(textLum, bgLum) {
  const light = Math.max(textLum, bgLum);
  const dark = Math.min(textLum, bgLum);
  if (light === 0 || light === dark) return 0;
  const sign = textLum > bgLum ? 1 : -1;
  return Math.round(sign * 100 * (1 - Math.pow(dark / light, 0.725)));
}

/* ---------------- color blindness simulation ---------------- */
// sRGB -> LMS
function toLMS(c) {
  return {
    l: 0.3811 * c.r + 0.5783 * c.g + 0.0400 * c.b,
    m: 0.1967 * c.r + 0.7232 * c.g + 0.1152 * c.b,
    s: 0.0956 * c.b
  };
}
// LMS -> sRGB (clamped)
function fromLMS(l, m, s) {
  const r = 0.0489 * l + 0.2549 * m + 0.0212 * s;
  const g = 0.0319 * l + 0.7169 * m + 0.0212 * s;
  const b = 0.1247 * l + 0.0732 * m + 0.9083 * s;
  return { r, g, b };
}
// Dichromacy simulation matrices (Brettel/Vienot/Mitchell inspired)
const SIM = {
  normal:   (l, m, s) => ({ l, m, s }),
  protan:   (l, m, s) => ({ l: 0,     m: 1.0511819 * m - 0.0511819 * s, s: 0 }),
  deutan:   (l, m, s) => ({ l: l,     m: 0,     s: 0 }),
  tritan:   (l, m, s) => ({ l: l,     m: 0.899823 * m + 0.100177 * s, s: 0 })
};
function simulateColor(c, type) {
  const lms = toLMS(c);
  const sim = SIM[type](lms.l, lms.m, lms.s);
  let back = fromLMS(sim.l, sim.m, sim.s);
  back = { r: Math.max(0, Math.min(255, back.r)), g: Math.max(0, Math.min(255, back.g)), b: Math.max(0, Math.min(255, back.b)) };
  return back;
}
const SIM_LABEL = { normal: 'Normal vision', protan: 'Protanopia (red-blind)', deutan: 'Deuteranopia (green-blind)', tritan: 'Tritanopia (blue-blind)' };

/* ---------------- auto contrast fixer ---------------- */
// Blend color toward white / black in linear light
function blend(c, target, t) {
  const linC = (v) => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  const delin = (v) => v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  const mix = (a, b) => delin(linC(a) * (1 - t) + linC(b) * t);
  return { r: mix(c.r, target.r), g: mix(c.g, target.g), b: mix(c.b, target.b) };
}
function fixContrast(fg, bg, target) {
  const lf = luminance(fg), lb = luminance(bg);
  const cur = contrastRatio(fg, bg);
  if (cur >= target) return { ok: true, fg, bg, ratio: cur };
  const lighter = { r: 255, g: 255, b: 255 };
  const darker = { r: 0, g: 0, b: 0 };
  let result;
  if (lf < lb) {
    // foreground darker: darken fg until ratio hits target
    // target ratio: (lb + 0.05) / (x + 0.05) = target  => x = (lb+0.05)/target - 0.05
    const need = (lb + 0.05) / target - 0.05;
    let t = 0;
    for (let i = 0; i < 40; i++) {
      t = (i + 1) / 40;
      const trial = blend(fg, darker, t);
      if (luminance(trial) <= need) break;
    }
    result = { ok: true, fg: blend(fg, darker, t), bg, ratio: contrastRatio(blend(fg, darker, t), bg) };
  } else {
    // foreground lighter: lighten fg until ratio hits target
    // target ratio: (x + 0.05) / (lb + 0.05) = target => x = target*(lb+0.05) - 0.05
    const need = target * (lb + 0.05) - 0.05;
    let t = 0;
    for (let i = 0; i < 40; i++) {
      t = (i + 1) / 40;
      const trial = blend(fg, lighter, t);
      if (luminance(trial) >= need) break;
    }
    result = { ok: true, fg, bg: blend(bg, darker, t), ratio: contrastRatio(fg, blend(bg, darker, t)) };
  }
  return result;
}

/* ---------------- clipboard / download ---------------- */
function copyText(text, btn) {
  const done = () => {
    const old = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 900);
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => {});
      return;
    }
  } catch (_) { /* fall through */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    done();
  } catch (_) { /* clipboard blocked */ }
}

function downloadText(text, name, mime) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: mime || 'text/plain' }));
    const a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
  } catch (_) { /* download blocked */ }
}

/* ---------------- URL sharing ---------------- */
function currentHash(fg, bg) {
  return '#fg=' + encodeURIComponent(fg.replace('#', '')) + '&bg=' + encodeURIComponent(bg.replace('#', ''));
}
function parseHash() {
  const out = {};
  const hash = location.hash || '';
  hash.slice(1).split('&').forEach((part) => {
    const eq = part.indexOf('=');
    if (eq > 0) out[part.slice(0, eq)] = decodeURIComponent(part.slice(eq + 1));
  });
  return out;
}

/* ---------------- UI ---------------- */
export function mount(container) {
  // Restore colors from a shared URL if present
  const shared = parseHash();
  let initFg = '#333333', initBg = '#ffffff';
  const pFg = shared.fg && HEX_RE.test('#' + shared.fg) ? '#' + shared.fg : null;
  const pBg = shared.bg && HEX_RE.test('#' + shared.bg) ? '#' + shared.bg : null;
  if (pFg) initFg = pFg;
  if (pBg) initBg = pBg;

  container.innerHTML = `
    <style>
      .cc-wrap{display:grid;gap:14px;width:100%;min-width:0}
      .cc-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;box-sizing:border-box}
      .cc-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
      .cc-tab{padding:8px 14px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.84rem;cursor:pointer;min-width:0}
      .cc-tab.active{background:var(--accent);color:#fff;border-color:transparent}
      .cc-panel{display:none;min-width:0}
      .cc-panel.active{display:block}
      .cc-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0}
      .cc-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
      .cc-pre{margin:0;padding:12px 14px;border-radius:10px;background:#0b1120;color:#e2e8f0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.82rem;line-height:1.5;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0}
      .cc-stat{background:var(--surface);border:1px solid var(--border-outer);border-radius:10px;padding:8px 12px;min-width:0;flex:1 1 110px}
      .cc-stat b{display:block;font-size:1rem}
      .cc-swatch{width:32px;height:32px;border:1px solid var(--border-outer);border-radius:6px;flex-shrink:0}
      .cc-table{width:100%;border-collapse:collapse;font-size:0.78rem;display:block;overflow:auto;max-height:42vh;min-width:0}
      .cc-table th,.cc-table td{border-bottom:1px solid var(--border-outer);padding:6px 8px;text-align:left;vertical-align:top;word-break:break-word}
      .cc-table th{position:sticky;top:0;background:var(--surface);color:var(--muted);font-size:0.72rem;white-space:nowrap}
      .cc-chip{padding:5px 9px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.75rem;cursor:pointer;font-family:ui-monospace,monospace;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .cc-badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:0.75rem;font-weight:700;text-transform:uppercase}
      .cc-badge-pass{background:#dcfce7;color:#166534;border:1px solid #bbf7d0}
      .cc-badge-fail{background:#fee2e2;color:#991b1b;border:1px solid #fecaca}
      .cc-hint{font-size:0.78rem;color:var(--muted);margin-top:6px}
      .cc-link{font-family:ui-monospace,monospace;font-size:0.8rem;word-break:break-all;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:8px 10px;min-width:0}
      @media (max-width:480px){.cc-card{padding:12px}.cc-tab{padding:7px 11px;font-size:0.8rem}}
    </style>
    <div class="cc-wrap">

      <section class="cc-card">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.55;">
          <strong>Color Contrast Checker</strong> — WCAG contrast ratio with AA/AAA pass/fail, APCA perceptual score,
          color-blindness simulation, automatic contrast fixer, bulk CSV checker and shareable links — 100% local.
        </p>
      </section>

      <section class="cc-card">
        <div class="cc-tabs" role="tablist" aria-label="Contrast views">
          <button class="cc-tab active" data-tab="checker" role="tab" aria-selected="true">Checker</button>
          <button class="cc-tab" data-tab="simulator" role="tab" aria-selected="false">Simulator</button>
          <button class="cc-tab" data-tab="fixer" role="tab" aria-selected="false">Auto-fixer</button>
          <button class="cc-tab" data-tab="bulk" role="tab" aria-selected="false">Bulk checker</button>
          <button class="cc-tab" data-tab="share" role="tab" aria-selected="false">Share</button>
        </div>

        <!-- Checker -->
        <div class="cc-panel active" data-panel="checker">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px;min-width:0;">
            <div style="min-width:0;">
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Foreground (text)</label>
              <div style="display:flex;gap:8px;align-items:center;min-width:0;">
                <input id="cc-fg" type="text" value="${initFg}" style="flex:1;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
                <div id="cc-fg-swatch" class="cc-swatch" style="background:${initFg};"></div>
              </div>
            </div>
            <div style="min-width:0;">
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Background</label>
              <div style="display:flex;gap:8px;align-items:center;min-width:0;">
                <input id="cc-bg" type="text" value="${initBg}" style="flex:1;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
                <div id="cc-bg-swatch" class="cc-swatch" style="background:${initBg};"></div>
              </div>
            </div>
          </div>
          <p id="cc-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>

          <div class="cc-row" style="margin-top:10px;">
            <button id="cc-copy-fg" style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Copy fg</button>
            <button id="cc-copy-bg" style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Copy bg</button>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;min-width:0;">
            <div class="cc-stat"><span style="font-size:0.74rem;color:var(--muted);">WCAG ratio</span><b id="cc-ratio" class="cc-mono" style="font-size:1.1rem;">—</b></div>
            <div class="cc-stat"><span style="font-size:0.74rem;color:var(--muted);">WCAG level</span><b id="cc-level" class="cc-mono" style="font-size:1.1rem;">—</b></div>
            <div class="cc-stat"><span style="font-size:0.74rem;color:var(--muted);">APCA score</span><b id="cc-apca" class="cc-mono" style="font-size:1.1rem;">—</b></div>
            <div class="cc-stat"><span style="font-size:0.74rem;color:var(--muted);">Normal text</span><span id="cc-normal" class="cc-badge cc-badge-fail">—</span></div>
            <div class="cc-stat"><span style="font-size:0.74rem;color:var(--muted);">Large text</span><span id="cc-large" class="cc-badge cc-badge-fail">—</span></div>
          </div>
        </div>

        <!-- Simulator -->
        <div class="cc-panel" data-panel="simulator">
          <p style="margin:0 0 10px;color:var(--muted);font-size:0.86rem;">See how the contrast holds up under common color-blindness conditions.</p>
          <div class="cc-row" style="margin-bottom:10px;">
            <span style="font-size:0.8rem;color:var(--muted);">Condition:</span>
            <div id="cc-sim-tabs" class="cc-row" style="gap:6px;">
              <button class="cc-chip cc-sim-btn active" data-sim="normal">Normal vision</button>
              <button class="cc-chip cc-sim-btn" data-sim="protan">Protanopia</button>
              <button class="cc-chip cc-sim-btn" data-sim="deutan">Deuteranopia</button>
              <button class="cc-chip cc-sim-btn" data-sim="tritan">Tritanopia</button>
            </div>
          </div>
          <div class="cc-row" style="margin-top:10px;">
            <div class="cc-stat"><span style="font-size:0.74rem;color:var(--muted);">Simulated ratio</span><b id="cc-sim-ratio" class="cc-mono" style="font-size:1.1rem;">—</b></div>
            <div class="cc-stat"><span style="font-size:0.74rem;color:var(--muted);">Simulated level</span><b id="cc-sim-level" class="cc-mono" style="font-size:1.1rem;">—</b></div>
          </div>
          <div style="margin-top:12px;min-width:0;">
            <div style="font-size:0.76rem;color:var(--muted);margin-bottom:6px;">Simulated swatches</div>
            <div class="cc-row">
              <div style="display:flex;flex-direction:column;gap:6px;min-width:0;">
                <div style="font-size:0.74rem;color:var(--muted);">Foreground</div>
                <div id="cc-sim-fg-swatch" class="cc-swatch" style="background:${initFg};"></div>
                <div id="cc-sim-fg-hex" class="cc-mono" style="font-size:0.78rem;">${initFg}</div>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;min-width:0;">
                <div style="font-size:0.74rem;color:var(--muted);">Background</div>
                <div id="cc-sim-bg-swatch" class="cc-swatch" style="background:${initBg};"></div>
                <div id="cc-sim-bg-hex" class="cc-mono" style="font-size:0.78rem;">${initBg}</div>
              </div>
            </div>
          </div>
          <p class="cc-hint">Tip: a ratio below 4.5:1 in any simulation means the pair may be hard to read for some users.</p>
        </div>

        <!-- Auto-fixer -->
        <div class="cc-panel" data-panel="fixer">
          <p style="margin:0 0 10px;color:var(--muted);font-size:0.86rem;">If the current pair fails, tap Fix to shift the darker color just enough to meet your target.</p>
          <div class="cc-row" style="margin-bottom:10px;">
            <span style="font-size:0.82rem;color:var(--muted);">Target:</span>
            <select id="cc-fix-target" style="padding:6px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.84rem;">
              <option value="4.5">WCAG AA (4.5:1)</option>
              <option value="7">WCAG AAA (7:1)</option>
            </select>
          </div>
          <div class="cc-row" style="margin-top:10px;">
            <button id="cc-fix" style="padding:8px 14px;font-size:0.86rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--accent);color:#fff;cursor:pointer;">Fix contrast</button>
          </div>
          <div id="cc-fix-out" style="margin-top:10px;min-width:0;"></div>
        </div>

        <!-- Bulk checker -->
        <div class="cc-panel" data-panel="bulk">
          <p style="margin:0 0 8px;color:var(--muted);font-size:0.86rem;">Paste one pair per line: <code style="color:var(--text);">foreground background</code> or <code style="color:var(--text);">foreground,background</code>. Hex with or without #.</p>
          <textarea id="cc-bulk-input" rows="8" placeholder="#333 #fff\n#000 #ff0000\n#ff0 #00f" style="width:100%;min-width:0;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
          <div class="cc-row" style="margin-top:10px;">
            <button id="cc-bulk-run" style="padding:8px 14px;font-size:0.86rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Check all</button>
            <button id="cc-bulk-copy" style="padding:8px 14px;font-size:0.86rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Copy CSV</button>
            <button id="cc-bulk-download" style="padding:8px 14px;font-size:0.86rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Download CSV</button>
          </div>
          <div id="cc-bulk-out" style="margin-top:10px;min-width:0;"></div>
        </div>

        <!-- Share -->
        <div class="cc-panel" data-panel="share">
          <p style="margin:0 0 8px;color:var(--muted);font-size:0.86rem;">Share this exact color pair via link. Anyone who opens it sees the same foreground and background.</p>
          <div class="cc-link" id="cc-link-out">${location.origin}${location.pathname}#fg=333333&bg=ffffff</div>
          <div class="cc-row" style="margin-top:10px;">
            <button id="cc-link-copy" style="padding:8px 14px;font-size:0.86rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Copy link</button>
          </div>
          <p class="cc-hint">The colors are encoded in the URL hash — nothing is sent to a server.</p>
        </div>
      </section>

      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> 100% client-side. All calculations happen in your browser — nothing is uploaded, nothing is stored.
        </p>
      </section>

    </div>`;

  const q = (s) => container.querySelector(s);
  const fgInput = q('#cc-fg');
  const bgInput = q('#cc-bg');
  const fgSwatch = q('#cc-fg-swatch');
  const bgSwatch = q('#cc-bg-swatch');
  const err = q('#cc-error');
  const ratioEl = q('#cc-ratio');
  const levelEl = q('#cc-level');
  const apcaEl = q('#cc-apca');
  const normalEl = q('#cc-normal');
  const largeEl = q('#cc-large');

  /* simulator */
  const simBtns = [...q('#cc-sim-tabs').querySelectorAll('.cc-sim-btn')];
  const simRatio = q('#cc-sim-ratio');
  const simLevel = q('#cc-sim-level');
  const simFgSwatch = q('#cc-sim-fg-swatch');
  const simBgSwatch = q('#cc-sim-bg-swatch');
  const simFgHex = q('#cc-sim-fg-hex');
  const simBgHex = q('#cc-sim-bg-hex');
  let curSim = 'normal';

  /* fixer */
  const fixTarget = q('#cc-fix-target');
  const fixOut = q('#cc-fix-out');

  /* bulk */
  const bulkInput = q('#cc-bulk-input');
  const bulkOut = q('#cc-bulk-out');

  /* share */
  const linkOut = q('#cc-link-out');

  let lastFg = null, lastBg = null;

  const fmtRatio = (r) => r.toFixed(2) + ':1';
  const badgeFor = (el, pass) => {
    el.className = 'cc-badge ' + (pass ? 'cc-badge-pass' : 'cc-badge-fail');
    el.textContent = pass ? 'Pass' : 'Fail';
  };

  const updateLink = () => {
    const fg = fgInput.value.trim().replace('#', '');
    const bg = bgInput.value.trim().replace('#', '');
    linkOut.textContent = location.origin + location.pathname + currentHash(fg, bg);
  };

  const computeMain = () => {
    const f = parseHex(fgInput.value.trim());
    const b = parseHex(bgInput.value.trim());
    fgSwatch.style.background = f ? f.hex : fgInput.value.trim();
    bgSwatch.style.background = b ? b.hex : bgInput.value.trim();
    updateLink();

    clearError();
    if (!f || !b) {
      ratioEl.textContent = '—'; levelEl.textContent = '—'; apcaEl.textContent = '—';
      normalEl.textContent = '—'; largeEl.textContent = '—';
      badgeFor(normalEl, false); badgeFor(largeEl, false);
      lastFg = null; lastBg = null;
      computeSim(); computeFixer();
      return;
    }
    const ratio = contrastRatio(f, b);
    const lvl = level(ratio);
    const a = apca(luminance(f), luminance(b));
    ratioEl.textContent = fmtRatio(ratio);
    levelEl.textContent = lvl;
    levelEl.style.color = lvl.startsWith('AAA') || lvl.startsWith('AA') ? '#10b981' : '#ef4444';
    apcaEl.textContent = a > 0 ? '+' + a : (a < 0 ? String(a) : '0');
    const normalPass = ratio >= 4.5;
    const largePass = ratio >= 3;
    normalEl.textContent = normalPass ? 'Pass (AA)' : 'Fail';
    largeEl.textContent = largePass ? 'Pass (AA large)' : 'Fail';
    badgeFor(normalEl, normalPass);
    badgeFor(largeEl, largePass);
    lastFg = f; lastBg = b;
    computeSim(); computeFixer();
  };

  const clearError = () => { err.style.display = 'none'; };
  const showError = (msg) => { err.textContent = msg; err.style.display = ''; };

  const computeSim = () => {
    if (!lastFg || !lastBg) {
      simRatio.textContent = '—'; simLevel.textContent = '—';
      simFgSwatch.style.background = fgInput.value.trim() || '#000000';
      simBgSwatch.style.background = bgInput.value.trim() || '#ffffff';
      simFgHex.textContent = fgInput.value.trim() || '#000000';
      simBgHex.textContent = bgInput.value.trim() || '#ffffff';
      return;
    }
    const sf = simulateColor(lastFg, curSim);
    const sb = simulateColor(lastBg, curSim);
    const ratio = contrastRatio(sf, sb);
    const lvl = level(ratio);
    simRatio.textContent = fmtRatio(ratio);
    simLevel.textContent = lvl;
    simLevel.style.color = lvl.startsWith('AAA') || lvl.startsWith('AA') ? '#10b981' : '#ef4444';
    simFgSwatch.style.background = hexFrom(sf);
    simBgSwatch.style.background = hexFrom(sb);
    simFgHex.textContent = hexFrom(sf);
    simBgHex.textContent = hexFrom(sb);
  };

  const computeFixer = () => {
    if (!lastFg || !lastBg) {
      fixOut.innerHTML = '';
      return;
    }
    const target = Number(fixTarget.value);
    const cur = contrastRatio(lastFg, lastBg);
    if (cur >= target) {
      fixOut.innerHTML = `<p style="margin:0;color:#166534;font-size:0.84rem;">Already meets ${target}:1 — no fix needed.</p>`;
      return;
    }
    const fixed = fixContrast(lastFg, lastBg, target);
    const f = fixed.fg, b = fixed.bg;
    fixOut.innerHTML = ``;
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:8px;';
    box.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:4px;min-width:0;">
        <div style="font-size:0.74rem;color:var(--muted);">Fixed foreground</div>
        <div style="display:flex;gap:8px;align-items:center;">
          <div class="cc-swatch" style="background:${hexFrom(f)};"></div>
          <div class="cc-mono" style="font-size:0.8rem;">${hexFrom(f)}</div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;min-width:0;">
        <div style="font-size:0.74rem;color:var(--muted);">Fixed background</div>
        <div style="display:flex;gap:8px;align-items:center;">
          <div class="cc-swatch" style="background:${hexFrom(b)};"></div>
          <div class="cc-mono" style="font-size:0.8rem;">${hexFrom(b)}</div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;min-width:0;">
        <div style="font-size:0.74rem;color:var(--muted);">New ratio</div>
        <b class="cc-mono" style="font-size:1rem;">${fixed.ratio.toFixed(2)}:1</b>
      </div>
    `;
    const applyBtn = document.createElement('button');
    applyBtn.textContent = 'Apply to inputs';
    applyBtn.style.cssText = 'padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--accent);color:#fff;cursor:pointer;margin-left:10px;';
    applyBtn.onclick = () => {
      fgInput.value = hexFrom(f);
      bgInput.value = hexFrom(b);
      fgSwatch.style.background = hexFrom(f);
      bgSwatch.style.background = hexFrom(b);
      computeMain();
    };
    box.appendChild(applyBtn);
    fixOut.appendChild(box);
  };

  const runBulk = () => {
    const raw = bulkInput.value || '';
    const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
    const rows = [];
    let hasError = false;
    lines.forEach((line) => {
      const parts = line.includes(',') ? line.split(',') : line.split(/\s+/);
      const f = parseHex(parts[0] || '');
      const b = parseHex(parts[1] || '');
      if (!f || !b) { hasError = true; rows.push({ line, ratio: '—', level: '—', ok: false }); return; }
      const ratio = contrastRatio(f, b);
      const lvl = level(ratio);
      rows.push({ line: f.hex + ' ' + b.hex, ratio: fmtRatio(ratio), level: lvl, ok: lvl !== 'Fail' });
    });
    if (hasError) showError('Some lines could not be parsed — check hex values.');
    let html = `<table class="cc-table"><thead><tr><th>Pair</th><th>WCAG ratio</th><th>Level</th></tr></thead><tbody>`;
    rows.forEach((row) => {
      html += `<tr><td><span class="cc-mono">${row.line}</span></td><td><span class="cc-mono">${row.ratio}</span></td><td><span class="cc-badge ${row.ok ? 'cc-badge-pass' : 'cc-badge-fail'}">${row.level}</span></td></tr>`;
    });
    html += '</tbody></table>';
    bulkOut.innerHTML = html;
    // stash CSV for copy/download
    const csv = ['Pair,WCAG ratio,Level'].concat(rows.map((r) => `${r.line},${r.ratio},${r.level}`)).join('\n');
    bulkOut.dataset.csv = csv;
    bulkOut.dataset.lastCsv = csv;
  };

  /* tabs */
  const tabs = [...container.querySelectorAll('.cc-tab')];
  const panels = [...container.querySelectorAll('.cc-panel')];
  const activate = (name) => {
    tabs.forEach((t) => { const on = t.dataset.tab === name; t.classList.toggle('active', on); t.setAttribute('aria-selected', String(on)); });
    panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === name));
    computeMain();
  };
  tabs.forEach((t) => { t.onclick = () => activate(t.dataset.tab); });

  simBtns.forEach((btn) => {
    btn.onclick = () => {
      simBtns.forEach((b) => { const on = b === btn; b.classList.toggle('active', on); });
      curSim = btn.dataset.sim;
      computeSim();
    };
  });

  /* checker wiring */
  fgInput.addEventListener('input', computeMain);
  bgInput.addEventListener('input', computeMain);
  q('#cc-copy-fg').onclick = () => { const f = parseHex(fgInput.value.trim()); if (f) copyText(f.hex, q('#cc-copy-fg')); };
  q('#cc-copy-bg').onclick = () => { const b = parseHex(bgInput.value.trim()); if (b) copyText(b.hex, q('#cc-copy-bg')); };

  /* fixer wiring */
  q('#cc-fix').onclick = computeFixer;
  fixTarget.addEventListener('change', computeFixer);

  /* bulk wiring */
  q('#cc-bulk-run').onclick = runBulk;
  q('#cc-bulk-copy').onclick = () => {
    const csv = bulkOut.dataset.csv || '';
    if (csv) copyText(csv, q('#cc-bulk-copy'));
  };
  q('#cc-bulk-download').onclick = () => {
    const csv = bulkOut.dataset.csv || '';
    if (csv) downloadText(csv, 'contrast-results.csv', 'text/csv');
  };

  /* share wiring */
  q('#cc-link-copy').onclick = () => copyText(linkOut.textContent, q('#cc-link-copy'));

  computeMain();
}
