/*
 * JSON Formatter & Validator — 100% client-side.
 * Formats, minifies and validates JSON with syntax coloring, sort keys,
 * search, file upload/download, and size stats. JSON never leaves browser.
 */
const esc = (t) => { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; };

function renderJsonText(text, root) {
  let i = 0, n = text.length;
  const out = document.createDocumentFragment();
  const push = (html, cls) => { const s = document.createElement('span'); if (cls) s.className = cls; s.innerHTML = html; out.appendChild(s); };
  while (i < n) {
    const ch = text[i];
    if ('{}[],:'.includes(ch)) { push(esc(ch), 'json-punc'); i++; continue; }
    if (ch === '"') {
      const start = i; i++;
      while (i < n && text[i] !== '"') { if (text[i] === '\\') i += 2; else i++; }
      i++; push(esc(text.slice(start, i)), 'json-str'); continue;
    }
    if (ch === 't' && text.startsWith('true', i)) { push('true', 'json-bool'); i += 4; continue; }
    if (ch === 'f' && text.startsWith('false', i)) { push('false', 'json-bool'); i += 5; continue; }
    if (ch === 'n' && text.startsWith('null', i)) { push('null', 'json-null'); i += 4; continue; }
    if (ch === '-' || (ch >= '0' && ch <= '9')) {
      const start = i; i++; while (i < n && /[-0-9.eE+]/.test(text[i])) i++;
      push(esc(text.slice(start, i)), 'json-num'); continue;
    }
    push(esc(ch)); i++;
  }
  root.appendChild(out);
}

function sortKeysDeep(v) {
  if (Array.isArray(v)) return v.map(sortKeysDeep);
  if (v && typeof v === 'object') {
    const o = {}; for (const k of Object.keys(v).sort()) o[k] = sortKeysDeep(v[k]); return o;
  }
  return v;
}

function stats(raw, parsed) {
  const bytes = new Blob([raw]).size;
  const lines = raw ? raw.split(/\r?\n/).length : 0;
  let keys = 0, depth = 0;
  const walk = (v, d) => { depth = Math.max(depth, d); if (Array.isArray(v)) v.forEach(x => walk(x, d + 1)); else if (v && typeof v === 'object') { const ks = Object.keys(v); keys += ks.length; ks.forEach(k => walk(v[k], d + 1)); } };
  if (parsed !== undefined) walk(parsed, 0);
  return { bytes, lines, keys, depth };
}

function copyText(text, btn) {
  navigator.clipboard.writeText(text).then(() => { const old = btn.textContent; btn.textContent = 'Copied!'; setTimeout(() => { btn.textContent = old; }, 900); });
}

function downloadText(text, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;"><strong>JSON Formatter &amp; Validator</strong> — format, minify, validate, sort keys, search, upload and download JSON. 100% local in your browser; your JSON never leaves your device.</p>
      </section>
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1.05rem;">Input JSON</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <label class="btn-ghost" style="padding:7px 12px;font-size:0.82rem;cursor:pointer;margin:0;">Upload<input id="json-file" type="file" accept=".json,application/json,text/plain" style="display:none;"></label>
            <button id="json-sample" class="btn-ghost" style="padding:7px 12px;font-size:0.82rem;">Sample</button>
          </div>
        </div>
        <textarea id="json-input" rows="9" placeholder="Paste JSON here..." style="width:100%;min-width:0;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.85rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center;">
          <button id="json-format" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Format</button>
          <button id="json-minify" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Minify</button>
          <label style="font-size:0.82rem;color:var(--muted);display:inline-flex;align-items:center;gap:6px;"><input id="json-sort" type="checkbox"> Sort keys</label>
          <select id="json-indent" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.82rem;">
            <option value="2">2 spaces</option><option value="4">4 spaces</option><option value="tab">Tab</option>
          </select>
          <button id="json-clear" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Clear</button>
        </div>
        <p id="json-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;word-break:break-word;"></p>
      </section>
      <div id="json-stats" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px;min-width:0;">
        ${[['Chars','json-char-count','0'],['Bytes','json-bytes','0'],['Lines','json-lines','0'],['Keys','json-keys','0'],['Depth','json-depth','0'],['Valid','json-valid','—']].map(([l,id,v])=>`<div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:10px;padding:8px 12px;min-width:0;"><div style="font-size:0.75rem;color:var(--muted);">${l}</div><div id="${id}" style="font-size:1rem;font-weight:700;min-width:0;${id==='json-valid'?'color:var(--muted);':''}">${v}</div></div>`).join('')}
      </div>
      <section id="json-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border-bottom:1px solid var(--border-outer);padding:10px 16px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;">Output</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input id="json-search" type="text" placeholder="Search in output..." style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);min-width:0;width:160px;max-width:100%;">
            <button id="json-copy" style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Copy</button>
            <button id="json-download" style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Download</button>
          </div>
        </div>
        <div id="json-search-info" style="display:none;padding:6px 16px;font-size:0.78rem;color:var(--muted);border-bottom:1px solid var(--border-outer);"></div>
        <pre id="json-output" style="margin:0;padding:14px 16px;border-radius:0 0 14px 14px;background:#0b1120;color:#e2e8f0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.82rem;line-height:1.5;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;max-height:60vh;"></pre>
      </section>
      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;"><strong>Privacy:</strong> 100% client-side. JSON is parsed in memory only; nothing is sent to any server. Refreshing clears it.</p>
      </section>
    </div>`;

  const q = (s) => container.querySelector(s);
  const input = q('#json-input'), err = q('#json-error'), outCard = q('#json-output-card'), out = q('#json-output');
  const searchInput = q('#json-search'), searchInfo = q('#json-search-info');
  const set = (id, v) => { const e = q('#'+id); if (e) e.textContent = String(v); };
  let timer = null, lastText = '';

  const setValid = (state) => {
    const el = q('#json-valid');
    if (state === true) { el.textContent = 'Valid'; el.style.color = '#10b981'; }
    else if (state === false) { el.textContent = 'Invalid'; el.style.color = '#ef4444'; }
    else { el.textContent = '—'; el.style.color = 'var(--muted)'; }
  };

  const updateStats = (raw, parsed) => {
    const s = stats(raw, parsed);
    set('json-char-count', raw.length); set('json-bytes', s.bytes); set('json-lines', raw ? s.lines : 0);
    set('json-keys', parsed !== undefined ? s.keys : 0); set('json-depth', parsed !== undefined ? s.depth : 0);
  };

  const reset = () => {
    outCard.style.display = 'none'; out.innerHTML = ''; lastText = '';
    err.style.display = 'none'; searchInfo.style.display = 'none'; searchInput.value = '';
    setValid(null); updateStats(input.value, undefined);
  };

  const applySearch = () => {
    const needle = (searchInput.value || '').toLowerCase();
    if (!lastText) { searchInfo.style.display = 'none'; return; }
    if (!needle) { out.innerHTML = ''; renderJsonText(lastText, out); searchInfo.style.display = 'none'; return; }
    const lines = lastText.split('\n');
    const matched = lines.filter(l => l.toLowerCase().includes(needle));
    searchInfo.style.display = '';
    searchInfo.textContent = `${matched.length} of ${lines.length} lines match "${searchInput.value}"`;
    out.innerHTML = '';
    renderJsonText(matched.join('\n') || '(no matches)', out);
  };

  const showOutput = (text, parsed) => {
    lastText = text;
    out.innerHTML = ''; renderJsonText(text, out);
    outCard.style.display = ''; err.style.display = 'none';
    setValid(true); updateStats(text, parsed);
    applySearch();
  };

  const parseRaw = () => {
    const raw = input.value || '';
    if (!raw.trim()) { reset(); return null; }
    try { return JSON.parse(raw); }
    catch (e) {
      err.textContent = 'Invalid JSON: ' + (e.message || 'syntax error');
      err.style.display = ''; outCard.style.display = 'none'; setValid(false); updateStats(raw, undefined);
      return undefined;
    }
  };

  const process = (action) => {
    const parsed = parseRaw();
    if (parsed === null || parsed === undefined) return;
    const val = q('#json-sort').checked ? sortKeysDeep(parsed) : parsed;
    if (action === 'minify') { showOutput(JSON.stringify(val), val); return; }
    const ind = q('#json-indent').value;
    showOutput(JSON.stringify(val, null, ind === 'tab' ? '\t' : Number(ind)), val);
  };

  q('#json-format').onclick = () => process('format');
  q('#json-minify').onclick = () => process('minify');
  q('#json-sort').onchange = () => { if (input.value.trim()) process('format'); };
  q('#json-indent').onchange = () => { if (input.value.trim() && outCard.style.display !== 'none') process('format'); };
  q('#json-clear').onclick = () => { input.value = ''; reset(); };
  q('#json-copy').onclick = () => copyText(lastText || out.textContent || '', q('#json-copy'));
  q('#json-download').onclick = () => { if (lastText) downloadText(lastText, 'formatted.json'); };
  searchInput.addEventListener('input', applySearch);
  q('#json-file').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { input.value = String(r.result || ''); process('format'); };
    r.readAsText(f); e.target.value = '';
  });

  const sample = { name: "KiloTools", version: 1, live: true, categories: ["Developer & Security", "US Finance & Tax"], tools: [{ slug: "json-formatter", features: ["format", "minify", "sort keys", "search", "download"] }], meta: { updatedAt: "2026-12-03", private: true } };
  q('#json-sample').onclick = () => { input.value = JSON.stringify(sample, null, 2); process('format'); };

  input.addEventListener('input', () => {
    updateStats(input.value, undefined);
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { if (input.value.trim()) process('format'); else reset(); }, 450);
  });
}
