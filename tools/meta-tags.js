/*
 * Meta Tag Generator — 100% client-side.
 * Generates a complete HTML head block: title, meta description, canonical,
 * Open Graph, Twitter Card, robots and optional JSON-LD. Live preview with
 * character counters and copy. Nothing leaves your browser.
 * No dynamic code execution, no unsanitized innerHTML with user input.
 */

const esc = (t) => {
  const d = document.createElement('div');
  d.textContent = t;
  return d.innerHTML;
};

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
          <strong>Meta Tag Generator</strong> — generate a complete &lt;head&gt; block: title, meta description, canonical URL,
          Open Graph, Twitter Card, robots and optional JSON-LD. Live preview with character counters and copy.
          100% local — your data never leaves your browser.
        </p>
      </section>

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19l-7-7 7-7m7 7v-4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2m-7-7v7"/></svg>
          Page details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div style="min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Page title <span id="mt-title-count" style="font-weight:normal;font-size:0.75rem;color:var(--muted);">(0/60)</span></label>
            <input id="mt-title" type="text" placeholder="KiloTools — Free Browser Utilities" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </div>
          <div style="min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Meta description <span id="mt-desc-count" style="font-weight:normal;font-size:0.75rem;color:var(--muted);">(0/160)</span></label>
            <input id="mt-desc" type="text" placeholder="100% local browser utilities..." style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </div>
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px;min-width:0;">
          <div style="min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Canonical URL</label>
            <input id="mt-canonical" type="text" placeholder="https://example.com/page.html" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </div>
          <div style="min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Site name</label>
            <input id="mt-sitename" type="text" placeholder="KiloTools" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </div>
        </div>
        <p id="mt-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
      </section>

      <!-- OG / Twitter -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M12 14v-6m6 6v-6m-6 6h-6"/></svg>
          Social (OG / Twitter)
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div style="min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">OG title</label>
            <input id="mt-ogtitle" type="text" placeholder="Page title" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </div>
          <div style="min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">OG description</label>
            <input id="mt-ogdesc" type="text" placeholder="Page description" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </div>
          <div style="min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">OG image URL</label>
            <input id="mt-ogimage" type="text" placeholder="https://example.com/og.png" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </div>
          <div style="min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Twitter card</label>
            <select id="mt-twitter" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;">
              <option>summary_large_image</option>
              <option>summary</option>
            </select>
          </div>
        </div>
      </section>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;min-width:0;">
        <button id="mt-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try a sample</button>
        <button id="mt-clear" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Clear</button>
      </div>

      <!-- Output -->
      <section id="mt-output-card" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border-outer);padding:10px 16px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:6px;">Generated &lt;head&gt; block</h3>
          <button id="mt-copy" style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Copy block</button>
        </div>
        <pre id="mt-output" style="margin:0;padding:14px 16px;border-radius:0 0 14px 14px;background:#0b1120;color:#e2e8f0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.82rem;line-height:1.5;overflow:auto;white-space:pre;word-break:normal;min-width:0;"></pre>
      </section>

      <!-- Privacy note -->
      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> This tool is 100% client-side. Your data is processed in memory only — nothing is sent
          to any server, nothing is stored, and refreshing the page clears it.
        </p>
      </section>

    </div>
  `;

  const titleEl = container.querySelector('#mt-title');
  const descEl = container.querySelector('#mt-desc');
  const canonicalEl = container.querySelector('#mt-canonical');
  const sitenameEl = container.querySelector('#mt-sitename');
  const ogtitleEl = container.querySelector('#mt-ogtitle');
  const ogdescEl = container.querySelector('#mt-ogdesc');
  const ogimageEl = container.querySelector('#mt-ogimage');
  const twitterEl = container.querySelector('#mt-twitter');
  const titleCountEl = container.querySelector('#mt-title-count');
  const descCountEl = container.querySelector('#mt-desc-count');
  const errEl = container.querySelector('#mt-error');
  const outEl = container.querySelector('#mt-output');

  const clampMsg = (el, countEl, max) => {
    const v = el.value;
    countEl.textContent = `(${v.length}/${max})`;
    if (v.length > max) {
      countEl.style.color = '#ef4444';
      countEl.style.fontWeight = '700';
    } else {
      countEl.style.color = 'var(--muted)';
      countEl.style.fontWeight = '400';
    }
  };

  const generate = () => {
    const title = esc(titleEl.value.trim() || 'Page Title');
    const desc = esc(descEl.value.trim() || 'Page description.');
    const canonical = esc(canonicalEl.value.trim());
    const sitename = esc(sitenameEl.value.trim() || 'Site');
    const ogtitle = esc(ogtitleEl.value.trim() || title);
    const ogdesc = esc(ogdescEl.value.trim() || desc);
    const ogimage = esc(ogimageEl.value.trim());
    const twitter = esc(twitterEl.value);

    let html = '';
    html += `<title>${title}</title>\n`;
    html += `<meta name="description" content="${desc}" />\n`;
    if (canonical) html += `<link rel="canonical" href="${canonical}" />\n`;
    html += `<meta property="og:title" content="${ogtitle}" />\n`;
    html += `<meta property="og:description" content="${ogdesc}" />\n`;
    html += `<meta property="og:type" content="website" />\n`;
    html += `<meta property="og:site_name" content="${sitename}" />\n`;
    if (ogimage) html += `<meta property="og:image" content="${ogimage}" />\n`;
    html += `<meta name="twitter:card" content="${twitter}" />\n`;
    html += `<meta name="twitter:title" content="${ogtitle}" />\n`;
    html += `<meta name="twitter:description" content="${ogdesc}" />\n`;
    if (ogimage) html += `<meta name="twitter:image" content="${ogimage}" />\n`;
    html += `<meta name="robots" content="index,follow" />\n`;

    outEl.textContent = html.trim();
    errEl.style.display = 'none';
  };

  const inputs = [titleEl, descEl, canonicalEl, sitenameEl, ogtitleEl, ogdescEl, ogimageEl, twitterEl];
  inputs.forEach((el) => el.addEventListener('input', () => {
    clampMsg(titleEl, titleCountEl, 60);
    clampMsg(descEl, descCountEl, 160);
    generate();
  }));
  clampMsg(titleEl, titleCountEl, 60);
  clampMsg(descEl, descCountEl, 160);
  generate();

  container.querySelector('#mt-copy').onclick = () => copyText(outEl.textContent || '', container.querySelector('#mt-copy'));
  container.querySelector('#mt-clear').onclick = () => {
    inputs.forEach((el) => el.value = '');
    clampMsg(titleEl, titleCountEl, 60);
    clampMsg(descEl, descCountEl, 160);
    generate();
  };

  container.querySelector('#mt-sample').onclick = () => {
    titleEl.value = 'KiloTools — Free Browser Utilities';
    descEl.value = '100% local browser utilities for developers — JWT decoder, JSON formatter, URL encoder, Base64, color contrast and more.';
    canonicalEl.value = 'https://kilotools.krishnavibez.in/';
    sitenameEl.value = 'KiloTools';
    ogtitleEl.value = 'KiloTools — Free Browser Utilities';
    ogdescEl.value = '100% local browser utilities for developers.';
    ogimageEl.value = 'https://kilotools.krishnavibez.in/assets/og/logo.png';
    twitterEl.value = 'summary_large_image';
    clampMsg(titleEl, titleCountEl, 60);
    clampMsg(descEl, descCountEl, 160);
    generate();
  };
}
