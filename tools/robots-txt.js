/*
 * Robots.txt Generator — 100% client-side.
 * Generates a robots.txt file with user-agent rules, allow/disallow paths,
 * sitemap and crawl-delay. Live preview with copy. Nothing leaves your browser.
 * No dynamic code execution, no unsanitized innerHTML with user input.
 */

function copyText(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const old = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 900);
  });
}

const esc = (t) => {
  const d = document.createElement('div');
  d.textContent = t;
  return d.innerHTML;
};

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;">
          <strong>Robots.txt Generator</strong> — create a robots.txt file with user-agent rules, allow/disallow paths,
          sitemap and crawl-delay. Live preview with copy. 100% local — nothing leaves your browser.
        </p>
      </section>

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 18.6a4 4 0 0 0 0-5.286v-4.243a2 2 0 0 0-1.414-1.414L13.343 4.343a2 2 0 0 0-2.828 0L7.172 8.586a4 4 0 0 0 0 5.657v4.243a4 4 0 0 0 0 5.286M6 18h.01M16 18h.01M6 6h.01M12 18h.01M12 12h.01M12 6h.01M9 15h.01M9 9h.01M15 15h.01M15 9h.01"/></svg>
          Rules
        </h3>
        <div style="display:flex;gap:12px;flex-wrap:wrap;min-width:0;">
          <div style="min-width:0;flex:1;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">User-agent</label>
            <input id="rt-agent" type="text" value="*" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </div>
          <div style="min-width:0;flex:1;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Crawl delay (seconds)</label>
            <input id="rt-delay" type="number" min="0" step="1" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </div>
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px;min-width:0;">
          <div style="min-width:0;flex:1;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Disallow (one path per line)</label>
            <textarea id="rt-disallow" rows="4" placeholder="/admin&#x000A;/private&#x000A;/tmp/" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
          </div>
          <div style="min-width:0;flex:1;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Allow (one path per line)</label>
            <textarea id="rt-allow" rows="4" placeholder="/public&#x000A;/assets/" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
          </div>
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px;min-width:0;">
          <div style="min-width:0;flex:1;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Sitemap URL</label>
            <input id="rt-sitemap" type="text" placeholder="https://example.com/sitemap.xml" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </div>
        </div>
        <p id="rt-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
      </section>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;min-width:0;">
        <button id="rt-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try a sample</button>
        <button id="rt-clear" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Clear</button>
      </div>

      <!-- Output -->
      <section id="rt-output-card" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border-outer);padding:10px 16px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:6px;">Generated robots.txt</h3>
          <button id="rt-copy" style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Copy file</button>
        </div>
        <pre id="rt-output" style="margin:0;padding:14px 16px;border-radius:0 0 14px 14px;background:#0b1120;color:#e2e8f0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.82rem;line-height:1.5;overflow:auto;white-space:pre;word-break:normal;min-width:0;"></pre>
      </section>

      <!-- Privacy note -->
      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> This tool is 100% client-side. Your rules are processed in memory only — nothing is sent
          to any server, nothing is stored, and refreshing the page clears it.
        </p>
      </section>

    </div>
  `;

  const agentEl = container.querySelector('#rt-agent');
  const delayEl = container.querySelector('#rt-delay');
  const disallowEl = container.querySelector('#rt-disallow');
  const allowEl = container.querySelector('#rt-allow');
  const sitemapEl = container.querySelector('#rt-sitemap');
  const errEl = container.querySelector('#rt-error');
  const outEl = container.querySelector('#rt-output');

  const lines = (el) => (el.value || '').split('\n').map((l) => l.trim()).filter(Boolean);

  const generate = () => {
    const agent = esc(agentEl.value.trim() || '*');
    const delay = delayEl.value.trim();
    const disallow = lines(disallowEl);
    const allow = lines(allowEl);
    const sitemap = esc(sitemapEl.value.trim());

    let out = '';
    out += `User-agent: ${agent}\n`;
    if (delay) out += `Crawl-delay: ${delay}\n`;
    disallow.forEach((p) => { out += `Disallow: ${esc(p)}\n`; });
    allow.forEach((p) => { out += `Allow: ${esc(p)}\n`; });
    if (sitemap) out += `Sitemap: ${sitemap}\n`;

    outEl.textContent = out;
    errEl.style.display = 'none';
  };

  const inputs = [agentEl, delayEl, disallowEl, allowEl, sitemapEl];
  inputs.forEach((el) => el.addEventListener('input', generate));
  generate();

  container.querySelector('#rt-copy').onclick = () => copyText(outEl.textContent || '', container.querySelector('#rt-copy'));
  container.querySelector('#rt-clear').onclick = () => {
    agentEl.value = '*';
    delayEl.value = '';
    disallowEl.value = '';
    allowEl.value = '';
    sitemapEl.value = '';
    generate();
  };

  container.querySelector('#rt-sample').onclick = () => {
    agentEl.value = '*';
    delayEl.value = '10';
    disallowEl.value = '/admin\n/private\n/tmp/\n/search?q=*';
    allowEl.value = '/public\n/assets';
    sitemapEl.value = 'https://example.com/sitemap.xml';
    generate();
  };
}
