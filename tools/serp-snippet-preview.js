/*
 * Google SERP Snippet & Meta Previewer — 100% offline client-side.
 */
export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Page Meta Inputs</h3>
        <label style="display:block;font-size:0.85rem;color:var(--muted);margin-bottom:4px;">SEO Title (<span id="serp-title-len">0</span>/60 chars)</label>
        <input id="serp-title" type="text" value="Free Privacy-First Browser Tools | Tools Maya" style="width:100%;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;margin-bottom:10px;"/>
        <label style="display:block;font-size:0.85rem;color:var(--muted);margin-bottom:4px;">URL / Slug</label>
        <input id="serp-url" type="text" value="https://kilotools.krishnavibez.in/tools/serp-snippet-preview" style="width:100%;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;margin-bottom:10px;"/>
        <label style="display:block;font-size:0.85rem;color:var(--muted);margin-bottom:4px;">Meta Description (<span id="serp-desc-len">0</span>/160 chars)</label>
        <textarea id="serp-desc" rows="3" style="width:100%;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;">Preview how your title, URL, and meta description appear in Google Search results on desktop and mobile. 100% free and offline.</textarea>
      </section>
      <section style="background:#ffffff;border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;color:#202124;">
        <div style="font-size:0.78rem;color:#5f6368;margin-bottom:8px;">Google Desktop SERP Preview</div>
        <div id="serp-prev-url" style="font-size:0.82rem;color:#202124;margin-bottom:3px;word-break:break-all;"></div>
        <div id="serp-prev-title" style="font-size:1.18rem;color:#1a0dab;font-weight:500;line-height:1.3;margin-bottom:4px;"></div>
        <div id="serp-prev-desc" style="font-size:0.88rem;color:#4d5156;line-height:1.45;"></div>
      </section>
    </div>
  `;

  const titleEl = container.querySelector('#serp-title');
  const urlEl = container.querySelector('#serp-url');
  const descEl = container.querySelector('#serp-desc');
  const tLen = container.querySelector('#serp-title-len');
  const dLen = container.querySelector('#serp-desc-len');
  const pUrl = container.querySelector('#serp-prev-url');
  const pTitle = container.querySelector('#serp-prev-title');
  const pDesc = container.querySelector('#serp-prev-desc');

  function update() {
    const t = titleEl.value;
    const d = descEl.value;
    tLen.textContent = String(t.length);
    tLen.style.color = t.length > 60 ? '#ef4444' : 'var(--muted)';
    dLen.textContent = String(d.length);
    dLen.style.color = d.length > 160 ? '#ef4444' : 'var(--muted)';
    pUrl.textContent = urlEl.value || 'https://example.com';
    pTitle.textContent = t.length > 60 ? `${t.slice(0, 57)}...` : (t || 'Page Title');
    pDesc.textContent = d.length > 160 ? `${d.slice(0, 157)}...` : (d || 'Meta description preview...');
  }

  titleEl.addEventListener('input', update);
  urlEl.addEventListener('input', update);
  descEl.addEventListener('input', update);
  update();
}
