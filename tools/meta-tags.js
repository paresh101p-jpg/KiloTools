/*
 * Meta Tag Generator — 100% client-side.
 * Generates a complete HTML head block: title, meta description, canonical,
 * Open Graph, Twitter Card, robots and optional JSON-LD. Live SERP preview,
 * content analysis, bulk tag validator and favicon generator. Nothing leaves
 * your browser. No dynamic code execution, no unsanitized innerHTML.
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

// Pixel width of text measured with an offscreen canvas (SEO display limits).
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
const textPx = (text, font) => {
  ctx.font = font;
  return Math.ceil(ctx.measureText(text || '').width) || 0;
};

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;">
          <strong>Meta Tag Generator</strong> — generate a complete &lt;head&gt; block: title, meta description, canonical URL,
          Open Graph, Twitter Card, robots and optional JSON-LD. Live SERP and social preview with character and pixel counters,
          bulk tag validator and favicon generator. 100% local — your data never leaves your browser.
        </p>
      </section>

      <!-- Page details -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19l-7-7 7-7m7 7v-4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2m-7-7v7"/></svg>
          Page details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div style="min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Page title <span id="mt-title-count" style="font-weight:normal;font-size:0.75rem;color:var(--muted);">(0/60)</span></label>
            <input id="mt-title" type="text" placeholder="Tools Maya — Free Browser Utilities" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
            <div id="mt-title-px" style="font-size:0.72rem;color:var(--muted);margin-top:2px;min-width:0;"></div>
          </div>
          <div style="min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Meta description <span id="mt-desc-count" style="font-weight:normal;font-size:0.75rem;color:var(--muted);">(0/160)</span></label>
            <input id="mt-desc" type="text" placeholder="100% local browser utilities..." style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
            <div id="mt-desc-px" style="font-size:0.72rem;color:var(--muted);margin-top:2px;min-width:0;"></div>
          </div>
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px;min-width:0;">
          <div style="min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Canonical URL</label>
            <input id="mt-canonical" type="text" placeholder="https://example.com/page.html" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </div>
          <div style="min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Site name</label>
            <input id="mt-sitename" type="text" placeholder="Tools Maya" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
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

      <!-- Live SERP & social preview -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border-outer);padding:10px 16px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:6px;">Live SERP &amp; social preview</h3>
        </div>
        <div style="padding:14px 16px;min-width:0;display:grid;gap:12px;">
          <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.4;grid-column:1/-1;">
            How your page may look in Google results, on Facebook and on Twitter/X. Counters above show real character and pixel lengths.
          </p>
          <div id="mt-preview-wrap" style="display:grid;grid-template-columns:1fr;gap:10px;min-width:0;"></div>
        </div>
      </section>

      <!-- Content analysis -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border-outer);padding:10px 16px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:6px;">Content analysis</h3>
        </div>
        <div style="padding:12px 16px 16px;min-width:0;">
          <div id="mt-analysis-stats" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;margin-bottom:10px;"></div>
          <ul id="mt-analysis-checks" style="margin:0 0 12px;padding:0 0 0 20px;color:var(--muted);font-size:0.86rem;line-height:1.6;display:grid;gap:6px;min-width:0;"></ul>
        </div>
      </section>

      <!-- Bulk meta tag validator -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border-outer);padding:10px 16px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:6px;">Bulk meta tag validator</h3>
        </div>
        <div style="padding:14px 16px;min-width:0;display:grid;gap:10px;">
          <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.4;grid-column:1/-1;">
            Paste a page's HTML source to extract and audit every &lt;title&gt;, &lt;meta&gt; and &lt;link rel="canonical"&gt; tag — 100% local, no network request.
          </p>
          <textarea id="mt-validate-html" placeholder="Paste full page HTML here..." style="width:100%;min-width:0;height:120px;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.86rem;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;box-sizing:border-box;" spellcheck="false"></textarea>
          <button id="mt-validate" style="padding:8px 14px;font-size:0.88rem;align-self:start;min-width:0;">Audit tags</button>
          <div id="mt-validate-result" style="grid-column:1/-1;display:grid;gap:8px;min-width:0;"></div>
        </div>
      </section>

      <!-- Favicon & Apple Touch Icon generator -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border-outer);padding:10px 16px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:6px;">Favicon &amp; Apple Touch Icon</h3>
        </div>
        <div style="padding:14px 16px;min-width:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;align-items:start;">
          <div style="min-width:0;display:flex;flex-direction:column;gap:8px;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:2px;">Icon text (1–2 chars)</label>
            <input id="mt-favicon-text" type="text" value="K" maxlength="2" style="width:100%;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
            <div style="display:flex;gap:8px;flex-wrap:wrap;min-width:0;">
              <div style="min-width:0;display:flex;flex-direction:column;gap:4px;">
                <span style="font-size:0.82rem;color:var(--muted);">Background</span>
                <input id="mt-favicon-bg" type="color" value="#6366f1" style="width:100%;min-width:0;height:32px;border:none;border-radius:6px;cursor:pointer;" />
              </div>
              <div style="min-width:0;display:flex;flex-direction:column;gap:4px;">
                <span style="font-size:0.82rem;color:var(--muted);">Text color</span>
                <input id="mt-favicon-fg" type="color" value="#ffffff" style="width:100%;min-width:0;height:32px;border:none;border-radius:6px;cursor:pointer;" />
              </div>
            </div>
          </div>
          <div style="min-width:0;display:flex;flex-direction:column;gap:10px;">
            <div style="border:1px solid var(--border-outer);border-radius:10px;padding:10px;min-width:0;background:var(--bg);">
              <div style="font-size:0.78rem;color:var(--muted);margin-bottom:6px;">Preview</div>
              <div id="mt-favicon-preview" style="display:flex;gap:8px;flex-wrap:wrap;min-width:0;"></div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;min-width:0;">
              <button id="mt-dl-favicon16" style="flex:1;min-width:0;padding:8px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Download 16×16 PNG</button>
              <button id="mt-dl-favicon32" style="flex:1;min-width:0;padding:8px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Download 32×32 PNG</button>
              <button id="mt-dl-apple" style="flex:1;min-width:0;padding:8px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Download Apple 180 PNG</button>
            </div>
          </div>
          <div style="grid-column:1/-1;min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;">HTML to paste into &lt;head&gt;</label>
            <pre id="mt-favicon-html" style="margin:0;padding:10px 12px;border-radius:8px;background:#0b1120;color:#e2e8f0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.8rem;line-height:1.5;overflow:auto;min-width:0;"></pre>
            <button id="mt-copy-favicon" style="margin-top:8px;padding:6px 12px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Copy HTML tags</button>
          </div>
        </div>
      </section>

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
  const titlePxEl = container.querySelector('#mt-title-px');
  const descPxEl = container.querySelector('#mt-desc-px');
  const errEl = container.querySelector('#mt-error');
  const outEl = container.querySelector('#mt-output');
  const previewWrap = container.querySelector('#mt-preview-wrap');
  const statsEl = container.querySelector('#mt-analysis-stats');
  const checksEl = container.querySelector('#mt-analysis-checks');
  const validateHtmlEl = container.querySelector('#mt-validate-html');
  const validateBtn = container.querySelector('#mt-validate');
  const validateResultEl = container.querySelector('#mt-validate-result');
  const favTextEl = container.querySelector('#mt-favicon-text');
  const favBgEl = container.querySelector('#mt-favicon-bg');
  const favFgEl = container.querySelector('#mt-favicon-fg');
  const favPreviewEl = container.querySelector('#mt-favicon-preview');
  const favHtmlEl = container.querySelector('#mt-favicon-html');
  const favCopyBtn = container.querySelector('#mt-copy-favicon');

  const TITLE_MAX = 60;
  const DESC_MAX = 160;
  const TITLE_PX_LIMIT = 580;
  const DESC_PX_LIMIT = 920;

  const statusChip = (ok, label) => `
    <span style="display:inline-flex;align-items:center;gap:4px;font-size:0.72rem;padding:2px 8px;border-radius:10px;background:${ok ? '#e6f4ea' : '#fdecea'};color:${ok ? '#15803d' : '#b3261e'};">
      <strong style="opacity:.8">${ok ? '✓' : '⚠'}</strong> ${esc(label)}
    </span>`;

  const clampMsg = (el, countEl, pxEl, max, pxLimit, font) => {
    const v = el.value;
    countEl.textContent = `(${v.length}/${max})`;
    countEl.style.color = v.length > max ? '#ef4444' : 'var(--muted)';
    countEl.style.fontWeight = v.length > max ? '700' : '400';
    const px = textPx(v, font);
    pxEl.textContent = `≈ ${px} px ${px > pxLimit ? '(over limit)' : ''}`;
    pxEl.style.color = px > pxLimit ? '#ef4444' : 'var(--muted)';
  };

  const isHttpUrl = (v) => {
    try { return /^https?:\/\//i.test(v.trim()) && new URL(v.trim()).protocol.startsWith('http'); } catch { return false; }
  };

  const svgIcon = (text, bg, fg, size) => {
    const t = (text || 'K').slice(0, 2).toUpperCase();
    return `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 ${size} ${size}'><rect width='${size}' height='${size}' rx='${size * 0.22}' fill='${esc(bg)}'/><text x='50%' y='52%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-weight='700' font-size='${size * 0.55}' fill='${esc(fg)}'>${esc(t)}</text></svg>`;
  };

  const drawRoundedRect = (ctx, x, y, w, h, r) => {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
    ctx.lineTo(x + w, y + h - r);
    ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    ctx.lineTo(x + r, y + h);
    ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
    ctx.lineTo(x, y + r);
    ctx.arc(x, y + r, r, Math.PI, Math.PI + Math.PI / 2);
    ctx.closePath();
  };

  const drawIconPng = (text, bg, fg, size) => {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const c2 = c.getContext('2d');
    c2.fillStyle = bg;
    drawRoundedRect(c2, 0, 0, size, size, size * 0.22);
    c2.fill();
    c2.fillStyle = fg;
    c2.textAlign = 'center';
    c2.textBaseline = 'middle';
    c2.font = `bold ${size * 0.55}px sans-serif`;
    c2.fillText((text || 'K').slice(0, 2).toUpperCase(), size / 2, size / 2);
    return c.toDataURL('image/png');
  };

  const faviconDataUri = (svg) => `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;

  const renderFavicon = () => {
    const text = favTextEl.value || 'K';
    const bg = favBgEl.value;
    const fg = favFgEl.value;
    const s16 = svgIcon(text, bg, fg, 16);
    const s32 = svgIcon(text, bg, fg, 32);
    const s180 = svgIcon(text, bg, fg, 180);
    favPreviewEl.innerHTML = `
      <img src="${faviconDataUri(s16)}" alt="16×16 favicon" width="16" height="16" style="border:1px solid var(--border-outer);border-radius:4px;background:#0b1120;" />
      <img src="${faviconDataUri(s32)}" alt="32×32 favicon" width="32" height="32" style="border:1px solid var(--border-outer);border-radius:6px;background:#0b1120;" />
      <img src="${faviconDataUri(s180)}" alt="180×180 apple touch icon" width="60" height="60" style="border:1px solid var(--border-outer);border-radius:12px;background:#0b1120;" />
    `;
    favHtmlEl.textContent = `<link rel="icon" type="image/svg+xml" href="${faviconDataUri(s16)}">\n<link rel="icon" type="image/png" sizes="32x32" href="${faviconDataUri(s32)}">\n<link rel="apple-touch-icon" sizes="180x180" href="${faviconDataUri(s180)}">`;
  };

  const downloadPng = (dataUrl, name) => {
    const a = document.createElement('a');
    a.href = dataUrl; a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };

  [favTextEl, favBgEl, favFgEl].forEach((el) => el.addEventListener('input', renderFavicon));
  container.querySelector('#mt-dl-favicon16').onclick = () => downloadPng(drawIconPng(favTextEl.value, favBgEl.value, favFgEl.value, 16), 'favicon-16.png');
  container.querySelector('#mt-dl-favicon32').onclick = () => downloadPng(drawIconPng(favTextEl.value, favBgEl.value, favFgEl.value, 32), 'favicon-32.png');
  container.querySelector('#mt-dl-apple').onclick = () => downloadPng(drawIconPng(favTextEl.value, favBgEl.value, favFgEl.value, 180), 'apple-touch-icon-180.png');
  favCopyBtn.onclick = () => copyText(favHtmlEl.textContent || '', favCopyBtn);
  renderFavicon();

  const renderPreview = (title, desc, canonical, sitename, ogtitle, ogdesc, ogimage, twitter) => {
    const dispTitle = title || 'Page Title';
    const dispDesc = desc || 'Page description.';
    const dispOgTitle = ogtitle || dispTitle;
    const dispOgDesc = ogdesc || dispDesc;
    const dispSite = sitename || 'Site';
    const host = isHttpUrl(canonical) ? new URL(canonical).hostname : 'example.com';
    previewWrap.innerHTML = `
      <div style="border:1px solid #dadce0;border-radius:8px;padding:14px 16px;max-width:460px;width:100%;min-width:0;background:#fff;">
        <a href="${esc(canonical)}" style="color:#1a0dab;text-decoration:none;font-size:14px;${isHttpUrl(canonical) ? '' : 'opacity:.6'}" target="_blank" rel="noopener">${isHttpUrl(canonical) ? esc(host) : esc(host)}</a>
        <div style="color:#006621;font-size:12px;margin:2px 0 6px;">${esc(dispSite)}</div>
        <div style="font-size:18px;font-weight:500;color:#222;margin:0 0 6px;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${esc(dispOgTitle)}</div>
        <p style="color:#545454;font-size:13px;line-height:1.5;margin:0 0 8px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${esc(dispOgDesc)}</p>
      </div>
      <div style="border:1px solid var(--border-outer);border-radius:10px;padding:12px;max-width:460px;width:100%;min-width:0;display:flex;gap:10px;align-items:flex-start;background:var(--bg);">
        <div style="width:64px;height:64px;border-radius:8px;background:var(--surface);flex-shrink:0;border:1px solid var(--border-outer);">
          ${ogimage ? `<img src="${esc(ogimage)}" alt="OG image" style="width:100%;height:100%;object-fit:cover;border-radius:6px;" onerror="this.style.display='none';this.parentElement.style.background='var(--surface)';this.parentElement.innerHTML='<div style=width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--muted);'>Image</div>'" />` : '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:10px;color:var(--muted);">Image</div>'}
        </div>
        <div style="min-width:0;">
          <div style="font-size:15px;font-weight:600;color:var(--text);margin:0 0 4px;line-height:1.3;">${esc(dispOgTitle)}</div>
          <div style="font-size:13px;color:var(--muted);line-height:1.4;">${esc(dispOgDesc)}</div>
          <div style="font-size:11px;color:var(--muted);margin-top:6px;">${esc(dispSite)} • ${twitter}</div>
        </div>
      </div>
    `;
  };

  const renderAnalysis = (title, desc, canonical, sitename, ogtitle, ogdesc, ogimage) => {
    const tLen = title.length;
    const dLen = desc.length;
    const tPx = textPx(title || 'Page Title', '600 20px system-ui,-apple-system,sans-serif');
    const dPx = textPx(desc || 'Page description.', '400 15px system-ui,-apple-system,sans-serif');
    statsEl.innerHTML = `
      <div style="border:1px solid var(--border-outer);border-radius:10px;padding:10px;min-width:0;background:var(--bg);">
        <div style="font-size:0.78rem;color:var(--muted);margin-bottom:6px;">Title</div>
        <div style="font-size:1rem;color:var(--text);font-weight:600;">${tLen} / ${TITLE_MAX}</div>
        <div style="font-size:0.76rem;color:var(--muted);">${tPx} px ≈ ${TITLE_PX_LIMIT} px limit</div>
      </div>
      <div style="border:1px solid var(--border-outer);border-radius:10px;padding:10px;min-width:0;background:var(--bg);">
        <div style="font-size:0.78rem;color:var(--muted);margin-bottom:6px;">Description</div>
        <div style="font-size:1rem;color:var(--text);font-weight:600;">${dLen} / ${DESC_MAX}</div>
        <div style="font-size:0.76rem;color:var(--muted);">${dPx} px ≈ ${DESC_PX_LIMIT} px limit</div>
      </div>
      <div style="border:1px solid var(--border-outer);border-radius:10px;padding:10px;min-width:0;background:var(--bg);">
        <div style="font-size:0.78rem;color:var(--muted);margin-bottom:6px;">Canonical</div>
        <div style="font-size:1rem;color:var(--text);font-weight:600;">${isHttpUrl(canonical) ? 'Valid' : 'Missing'}</div>
        <div style="font-size:0.76rem;color:var(--muted);">${esc(canonical || '(none)').slice(0, 40)}${canonical.length > 40 ? '…' : ''}</div>
      </div>
      <div style="border:1px solid var(--border-outer);border-radius:10px;padding:10px;min-width:0;background:var(--bg);">
        <div style="font-size:0.78rem;color:var(--muted);margin-bottom:6px;">Social tags</div>
        <div style="font-size:1rem;color:var(--text);font-weight:600;">${(ogtitle ? 1 : 0) + (ogdesc ? 1 : 0) + (ogimage ? 1 : 0)} / 3</div>
        <div style="font-size:0.76rem;color:var(--muted);">OG title • desc • image</div>
      </div>
    `;
    const checks = [];
    checks.push(tLen > 0 && tLen <= TITLE_MAX && tPx <= TITLE_PX_LIMIT ? 'Title fits Google’s display limits' : 'Title too long or empty — keep it under 60 chars / ~580 px');
    checks.push(dLen > 0 && dLen <= DESC_MAX && dPx <= DESC_PX_LIMIT ? 'Meta description fits the snippet limit' : 'Description too long or empty — keep it under 160 chars / ~920 px');
    checks.push(isHttpUrl(canonical) ? 'Canonical URL is set' : 'Add a canonical URL to avoid duplicate content');
    checks.push(sitename ? 'Site name is set' : 'Add a site name for Open Graph');
    checks.push(ogtitle && ogdesc && ogimage ? 'Open Graph image, title and description are complete' : 'Add OG image, title and description for better social sharing');
    checksEl.innerHTML = checks.map((c) => `<li style="margin:0;display:flex;align-items:flex-start;gap:6px;"><span style="font-size:0.82rem;">${c.startsWith('Title too') || c.startsWith('Description too') || c.startsWith('Add a') || c.startsWith('Add OG') ? '⚠' : '✓'}</span>${esc(c)}</li>`).join('');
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

    renderPreview(titleEl.value.trim(), descEl.value.trim(), canonicalEl.value.trim(), sitenameEl.value.trim(), ogtitleEl.value.trim(), ogdescEl.value.trim(), ogimageEl.value.trim(), twitterEl.value);
    renderAnalysis(titleEl.value.trim(), descEl.value.trim(), canonicalEl.value.trim(), sitenameEl.value.trim(), ogtitleEl.value.trim(), ogdescEl.value.trim(), ogimageEl.value.trim());
  };

  const inputs = [titleEl, descEl, canonicalEl, sitenameEl, ogtitleEl, ogdescEl, ogimageEl, twitterEl];
  inputs.forEach((el) => el.addEventListener('input', () => {
    clampMsg(titleEl, titleCountEl, titlePxEl, TITLE_MAX, TITLE_PX_LIMIT, '600 20px system-ui,-apple-system,sans-serif');
    clampMsg(descEl, descCountEl, descPxEl, DESC_MAX, DESC_PX_LIMIT, '400 15px system-ui,-apple-system,sans-serif');
    generate();
  }));
  clampMsg(titleEl, titleCountEl, titlePxEl, TITLE_MAX, TITLE_PX_LIMIT, '600 20px system-ui,-apple-system,sans-serif');
  clampMsg(descEl, descCountEl, descPxEl, DESC_MAX, DESC_PX_LIMIT, '400 15px system-ui,-apple-system,sans-serif');
  generate();

  container.querySelector('#mt-copy').onclick = () => copyText(outEl.textContent || '', container.querySelector('#mt-copy'));
  container.querySelector('#mt-clear').onclick = () => {
    inputs.forEach((el) => el.value = '');
    clampMsg(titleEl, titleCountEl, titlePxEl, TITLE_MAX, TITLE_PX_LIMIT, '600 20px system-ui,-apple-system,sans-serif');
    clampMsg(descEl, descCountEl, descPxEl, DESC_MAX, DESC_PX_LIMIT, '400 15px system-ui,-apple-system,sans-serif');
    generate();
  };

  container.querySelector('#mt-sample').onclick = () => {
    titleEl.value = 'Tools Maya — Free Browser Utilities';
    descEl.value = '100% local browser utilities for developers — JWT decoder, JSON formatter, URL encoder, Base64, color contrast and more.';
    canonicalEl.value = 'https://kilotools.krishnavibez.in/';
    sitenameEl.value = 'Tools Maya';
    ogtitleEl.value = 'Tools Maya — Free Browser Utilities';
    ogdescEl.value = '100% local browser utilities for developers.';
    ogimageEl.value = 'https://kilotools.krishnavibez.in/assets/og/logo.png';
    twitterEl.value = 'summary_large_image';
    clampMsg(titleEl, titleCountEl, titlePxEl, TITLE_MAX, TITLE_PX_LIMIT, '600 20px system-ui,-apple-system,sans-serif');
    clampMsg(descEl, descCountEl, descPxEl, DESC_MAX, DESC_PX_LIMIT, '400 15px system-ui,-apple-system,sans-serif');
    generate();
  };

  /* ---- Bulk meta tag validator (100% client-side, DOMParser) ---- */
  validateBtn.onclick = () => {
    const source = validateHtmlEl.value.trim();
    validateResultEl.innerHTML = '';
    if (!source) {
      validateResultEl.innerHTML = '<p style="color:var(--muted);font-size:0.85rem;">Paste HTML source above and click Audit tags.</p>';
      return;
    }
    let doc;
    try {
      doc = new DOMParser().parseFromString(source, 'text/html');
    } catch {
      validateResultEl.innerHTML = '<p style="color:#ef4444;font-size:0.85rem;">Could not parse the HTML.</p>';
      return;
    }
    const title = doc.querySelector('title');
    const desc = doc.querySelector('meta[name="description"]');
    const canonical = doc.querySelector('link[rel="canonical"]');
    const ogTags = [...doc.querySelectorAll('meta[property^="og:"]')];
    const twitterTags = [...doc.querySelectorAll('meta[name^="twitter:"]')];
    const robots = doc.querySelector('meta[name="robots"]');
    const issues = [];
    if (!title) issues.push('No &lt;title&gt; tag found.');
    else if (title.textContent.trim().length > 60) issues.push('Title is longer than 60 characters.');
    if (!desc) issues.push('No meta description found.');
    else if (desc.getAttribute('content').length > 160) issues.push('Description is longer than 160 characters.');
    if (!canonical || !canonical.getAttribute('href')) issues.push('No canonical link found.');
    if (ogTags.length === 0) issues.push('No Open Graph tags found.');
    const rows = [];
    if (title) rows.push(['&lt;title&gt;', esc(title.textContent.trim())]);
    if (desc) rows.push(['&lt;meta name="description"&gt;', esc(desc.getAttribute('content'))]);
    if (canonical) rows.push(['&lt;link rel="canonical"&gt;', esc(canonical.getAttribute('href'))]);
    ogTags.forEach((m) => rows.push([`&lt;meta property="${esc(m.getAttribute('property'))}"&gt;`, esc(m.getAttribute('content'))]));
    twitterTags.forEach((m) => rows.push([`&lt;meta name="${esc(m.getAttribute('name'))}"&gt;`, esc(m.getAttribute('content'))]));
    if (robots) rows.push(['&lt;meta name="robots"&gt;', esc(robots.getAttribute('content'))]);
    let out = `<div style="font-size:0.78rem;color:var(--muted);margin-bottom:6px;">Found ${rows.length} tag(s) ${issues.length ? `— ${issues.length} issue(s)` : ''}</div>`;
    if (rows.length) {
      out += `<table style="width:100%;border-collapse:collapse;font-size:0.84rem;"><thead><tr><th style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Tag</th><th style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Value</th></tr></thead><tbody>${rows.map((r) => `<tr><td style="padding:6px 8px;border-bottom:1px solid var(--border-outer);font-size:0.78rem;color:var(--muted);width:34%;">${r[0]}</td><td style="padding:6px 8px;border-bottom:1px solid var(--border-outer);max-width:52%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${r[1]}</td></tr>`).join('')}</tbody></table>`;
    }
    if (issues.length) {
      out += `<div style="margin-top:8px;"><strong style="color:#b3261e;">Issues:</strong><ul style="margin:4px 0 0;padding-left:16px;color:var(--muted);font-size:0.84rem;">${issues.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>`;
    }
    validateResultEl.innerHTML = out;
  };
}
