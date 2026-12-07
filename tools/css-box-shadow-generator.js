/*
 * CSS Box Shadow Generator — 100% client-side.
 * Build box-shadow CSS with a live preview: offsets, blur, spread, color and inset.
 * No uploads, no sign-up, nothing leaves the browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const labelStyle = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;';

const esc = (t) => { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; };

function px(n) {
  return Math.round(Number.isFinite(n) ? n : 0) + 'px';
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:14px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;">
          Build <code>box-shadow</code> CSS with a live preview. Adjust the horizontal and vertical offsets,
          blur and spread, pick a color, and toggle inset. The generated rule copies to your clipboard in one click.
          Everything runs in your browser — nothing is uploaded.
        </p>
      </section>

      <!-- Controls -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;display:flex;flex-direction:column;gap:12px;min-width:0;">
        <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L6 2v4H6M13 10L6 10"/><path d="M9 14l2-2 4 4"/><path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/></svg>
          Shadow controls
        </h3>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;min-width:0;">
          <div>
            <label style="${labelStyle}">Horizontal (px)</label>
            <input type="number" min="-50" max="50" step="1" value="4" class="bs-h" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}">Vertical (px)</label>
            <input type="number" min="-50" max="50" step="1" value="4" class="bs-v" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}">Blur (px)</label>
            <input type="number" min="0" max="100" step="1" value="8" class="bs-blur" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}">Spread (px)</label>
            <input type="number" min="-20" max="50" step="1" value="0" class="bs-spread" style="${inputStyle}" />
          </div>
          <div>
            <label style="${labelStyle}">Color</label>
            <input type="color" value="#000000" class="bs-color" style="width:100%;height:44px;border:none;border-radius:8px;background:none;cursor:pointer;" />
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <input type="checkbox" id="bs-inset" style="accent-color:var(--primary,#2563eb);width:18px;height:18px;margin:0;" />
          <label for="bs-inset" style="margin:0;color:var(--muted);font-size:0.88rem;cursor:pointer;">Inset shadow</label>
        </div>
      </section>

      <!-- Preview -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;display:flex;flex-direction:column;gap:10px;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;">Live preview</h3>
          <span id="bs-rule-chip" style="font-size:0.72rem;padding:4px 8px;border-radius:6px;background:var(--bg);color:var(--muted);border:1px solid var(--border-outer);min-width:0;">box-shadow: 4px 4px 8px 0 #000</span>
        </div>
        <div id="bs-preview" style="width:100%;aspect-ratio:1 / 1;border:1px solid var(--border-outer);border-radius:12px;background:var(--bg);color:var(--text);display:flex;align-items:center;justify-content:center;min-width:0;min-height:150px;">
          <span style="font-size:0.8rem;color:var(--muted);">Preview</span>
        </div>
      </section>

      <!-- Result -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;display:flex;flex-direction:column;gap:10px;min-width:0;">
        <h3 style="margin:0;font-size:1rem;">Generated CSS</h3>
        <div style="display:flex;flex-direction:column;gap:8px;min-width:0;">
          <pre id="bs-css" style="margin:0;padding:12px;border-radius:8px;background:var(--bg);color:var(--text);font-size:0.82rem;overflow:auto;white-space:pre-wrap;word-break:break-all;border:1px solid var(--border-outer);min-width:0;">box-shadow: 4px 4px 8px 0 #000000;</pre>
          <button id="bs-copy" style="padding:8px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.85rem;cursor:pointer;min-width:0;">Copy CSS</button>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const hIn = q('.bs-h');
  const vIn = q('.bs-v');
  const blurIn = q('.bs-blur');
  const spreadIn = q('.bs-spread');
  const colorIn = q('.bs-color');
  const insetIn = q('#bs-inset');
  const preview = q('#bs-preview');
  const cssOut = q('#bs-css');
  const chip = q('#bs-rule-chip');

  const buildValue = () => {
    const h = px(hIn.value);
    const v = px(vIn.value);
    const blur = px(blurIn.value);
    const spread = px(spreadIn.value);
    const color = colorIn.value;
    const inset = insetIn.checked ? 'inset ' : '';
    return inset + h + ' ' + v + ' ' + blur + ' ' + spread + ' ' + color;
  };

  const update = () => {
    const rule = buildValue();
    preview.style.boxShadow = rule;
    cssOut.textContent = 'box-shadow: ' + rule + ';';
    chip.textContent = 'box-shadow: ' + rule + ';';
  };

  [hIn, vIn, blurIn, spreadIn, colorIn].forEach(el => {
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  });
  insetIn.addEventListener('change', update);

  update();

  q('#bs-copy').addEventListener('click', () => {
    navigator.clipboard.writeText(cssOut.textContent).then(() => {
      const btn = q('#bs-copy');
      const old = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 1400);
    });
  });
}
