/*
 * Robots.txt Generator — 100% client-side.
 * Generates a robots.txt file with user-agent rules, allow/disallow paths,
 * crawl-delay and multiple sitemaps. Live preview with copy & download.
 * Nothing leaves your browser. No dynamic code execution, no unsanitized innerHTML with user input.
 */

const esc = (t) => {
  const d = document.createElement('div');
  d.textContent = t;
  return d.innerHTML;
};

const lines = (el) => (el.value || '').split('\n').map((l) => l.trim()).filter(Boolean);

export function mount(container) {
  container.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:14px;width:100%;min-width:0;">

      <!-- Header -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;min-width:0;">
          <div style="min-width:0;">
            <h2 style="margin:0 0 4px;font-size:1.15rem;display:flex;align-items:center;gap:8px;">
              <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 18.6a4 4 0 0 0 0-5.286v-4.243a2 2 0 0 0-1.414-1.414L13.343 4.343a2 2 0 0 0-2.828 0L7.172 8.586a4 4 0 0 0 0 5.657v4.243a4 4 0 0 0 0 5.286M6 18h.01M16 18h.01M6 6h.01M12 18h.01M12 12h.01M12 6h.01M9 15h.01M9 9h.01M15 15h.01M15 9h.01"/></svg>
              Robots.txt Generator
            </h2>
            <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;">
              Create a <code style="background:rgba(125,125,125,0.12);padding:0 4px;border-radius:3px;">robots.txt</code> file with user-agent rules, allow/disallow paths,
              crawl-delay and sitemaps — 100% local, nothing leaves your browser.
            </p>
          </div>
          <button id="rt-theme" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;cursor:pointer;">🌙</button>
        </div>
      </section>

      <!-- Quick presets -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:14px 16px;min-width:0;">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.82rem;">Quick presets — one click:</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;min-width:0;">
          <button id="rt-googlebot" class="btn-ghost" style="padding:7px 12px;font-size:0.82rem;">Googlebot default</button>
          <button id="rt-ai-block" class="btn-ghost" style="padding:7px 12px;font-size:0.82rem;">Block AI scrapers</button>
          <button id="rt-block-all" class="btn-ghost" style="padding:7px 12px;font-size:0.82rem;">Block all crawlers</button>
          <button id="rt-allow-all" class="btn-ghost" style="padding:7px 12px;font-size:0.82rem;">Allow all crawlers</button>
          <button id="rt-clear" class="btn-ghost" style="padding:7px 12px;font-size:0.82rem;">Clear</button>
        </div>
      </section>

      <!-- Rules -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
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
      </section>

      <!-- Sitemaps (multi) -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;">Sitemap URLs (multiple supported)</label>
            <div id="rt-sitemaps" style="display:flex;flex-direction:column;gap:6px;min-width:0;"></div>
            <button id="rt-add-sitemap" style="padding:7px 12px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;cursor:pointer;">+ Add sitemap</button>
          </div>
        </div>
      </section>

      <!-- Lint -->
      <div id="rt-lint" style="font-size:0.8rem;padding:6px 10px;border-radius:8px;background:var(--bg);border:1px solid var(--border-outer);color:var(--muted);min-width:0;">✅ Syntax looks good.</div>

      <!-- Output -->
      <section id="rt-output-card" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border-outer);padding:10px 16px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:6px;">Generated robots.txt</h3>
          <div style="display:flex;gap:6px;min-width:0;">
            <button id="rt-copy" style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Copy file</button>
            <button id="rt-download" style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Download</button>
          </div>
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
  const sitemapsEl = container.querySelector('#rt-sitemaps');
  const lintEl = container.querySelector('#rt-lint');
  const outEl = container.querySelector('#rt-output');

  let sitemapInputs = [];

  const generate = () => {
    const agent = esc(agentEl.value.trim() || '*');
    const delay = delayEl.value.trim();
    const disallow = lines(disallowEl);
    const allow = lines(allowEl);
    const sitemaps = sitemapInputs.map((i) => i.value.trim()).filter(Boolean);

    let out = '';
    out += `User-agent: ${agent}\n`;
    if (delay) out += `Crawl-delay: ${delay}\n`;
    disallow.forEach((p) => { out += `Disallow: ${esc(p)}\n`; });
    allow.forEach((p) => { out += `Allow: ${esc(p)}\n`; });
    sitemaps.forEach((s) => { out += `Sitemap: ${esc(s)}\n`; });

    outEl.textContent = out;
    runLint();
  };

  const runLint = () => {
    const problems = [];
    const check = (label, arr) => {
      arr.forEach((p, i) => {
        const n = i + 1;
        if (!p.startsWith('/')) problems.push(`${label} line ${n}: path must start with "/"`);
        else if (/\s/.test(p)) problems.push(`${label} line ${n}: spaces not allowed`);
        else if (p.includes('$') && !p.endsWith('$')) problems.push(`${label} line ${n}: "$" must be at end`);
      });
    };
    check('Disallow', lines(disallowEl));
    check('Allow', lines(allowEl));
    if (problems.length) {
      lintEl.textContent = `⚠️ ${problems.length} issue(s): ${problems.join('; ')}`;
      lintEl.style.color = '#ef4444';
    } else {
      lintEl.textContent = '✅ Syntax looks good.';
      lintEl.style.color = '#16a34a';
    }
  };

  const addSitemap = (value = '') => {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:6px;align-items:center;min-width:0;';
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'https://example.com/sitemap.xml';
    input.value = value;
    input.style.cssText = 'flex:1;min-width:0;padding:7px 9px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '×';
    remove.style.cssText = 'padding:2px 10px;border:none;border-radius:6px;background:rgba(239,68,68,0.15);color:#ef4444;font-size:1.1rem;cursor:pointer;line-height:1;';
    remove.onclick = () => { row.remove(); sitemapInputs = sitemapInputs.filter((i) => i !== input); generate(); };
    row.append(input, remove);
    sitemapsEl.appendChild(row);
    sitemapInputs.push(input);
    input.addEventListener('input', generate);
  };
  addSitemap();

  const inputs = [agentEl, delayEl, disallowEl, allowEl];
  inputs.forEach((el) => el.addEventListener('input', generate));

  container.querySelector('#rt-copy').onclick = () => {
    navigator.clipboard.writeText(outEl.textContent || '').then(() => {
      const old = container.querySelector('#rt-copy').textContent;
      container.querySelector('#rt-copy').textContent = 'Copied!';
      setTimeout(() => { container.querySelector('#rt-copy').textContent = old; }, 900);
    });
  };

  container.querySelector('#rt-download').onclick = () => {
    const blob = new Blob([outEl.textContent || ''], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'robots.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
  };

  container.querySelector('#rt-clear').onclick = () => {
    agentEl.value = '*';
    delayEl.value = '';
    disallowEl.value = '';
    allowEl.value = '';
    while (sitemapsEl.firstChild) sitemapsEl.removeChild(sitemapsEl.firstChild);
    sitemapInputs = [];
    addSitemap();
    generate();
  };

  const presets = {
    '#rt-googlebot': { agent: '*', delay: '', disallow: '', allow: '', sitemaps: [], note: 'Let Googlebot crawl everything' },
    '#rt-ai-block': { agent: 'GPTBot\nClaudeBot\nClaude-Web\nPerplexityBot\nanthropic-ai', delay: '', disallow: '/', allow: '', sitemaps: [], note: 'Block common AI crawlers and LLM scrapers' },
    '#rt-block-all': { agent: '*', delay: '', disallow: '/', allow: '', sitemaps: [], note: 'Block all crawlers from the entire site' },
    '#rt-allow-all': { agent: '*', delay: '', disallow: '', allow: '/', sitemaps: [], note: 'Allow all crawlers everywhere' },
  };
  Object.entries(presets).forEach(([sel, p]) => {
    container.querySelector(sel).onclick = () => {
      agentEl.value = p.agent;
      delayEl.value = p.delay;
      disallowEl.value = p.disallow;
      allowEl.value = p.allow;
      while (sitemapsEl.firstChild) sitemapsEl.removeChild(sitemapsEl.firstChild);
      sitemapInputs = [];
      p.sitemaps.forEach(addSitemap);
      if (!sitemapInputs.length) addSitemap();
      generate();
    };
  });

  // Theme toggle (tool-level, persists per browser)
  const themeBtn = container.querySelector('#rt-theme');
  const applyTheme = (dark) => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    themeBtn.textContent = dark ? '☀️' : '🌙';
    localStorage.setItem('kilotools:rt-theme', dark ? 'dark' : 'light');
  };
  const saved = localStorage.getItem('kilotools:rt-theme');
  if (saved) applyTheme(saved === 'dark');
  else if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) applyTheme(true);
  themeBtn.onclick = () => {
    const dark = document.documentElement.getAttribute('data-theme') !== 'dark';
    applyTheme(dark);
  };

  generate();
}
