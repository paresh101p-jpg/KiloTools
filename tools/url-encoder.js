/*
 * URL Encoder & Decoder — 100% client-side.
 * Percent-encodes and decodes text or full URLs (encodeURI vs
 * encodeURIComponent), with batch multi-line processing, custom characters to
 * keep or force, uppercase/lowercase hex escapes, a hex/ASCII byte view and a
 * local history of recent conversions. Nothing leaves your browser.
 */

const HISTORY_KEY = 'kilotools:url-encoder:history';
const MAX_HISTORY = 25;

function copyText(text, btn) {
  const done = () => {
    const old = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 900);
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallback());
      return;
    }
  } catch (_) { /* fall through */ }
  fallback();

  function fallback() {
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
}

function downloadText(text, name, mime) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: mime || 'text/plain' }));
    const a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
  } catch (_) { /* download blocked */ }
}

function utf8Bytes(text) {
  if (typeof TextEncoder === 'function') return Array.from(new TextEncoder().encode(String(text)));
  // Fallback for very old engines.
  const out = [];
  for (const ch of String(text)) {
    const cp = ch.codePointAt(0);
    if (cp < 0x80) out.push(cp);
    else if (cp < 0x800) out.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
    else if (cp < 0x10000) out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    else out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
  }
  return out;
}

function percentOf(ch, upper) {
  const hex = utf8Bytes(ch).map((b) => b.toString(16).padStart(2, '0')).join('');
  const escape = ('%' + hex.match(/../g).join('%'));
  return upper ? escape.toUpperCase() : escape.toLowerCase();
}

function splitChars(raw) {
  return [...String(raw || '')].filter((ch) => !/[A-Za-z0-9%]/.test(ch));
}

function applyHexCase(text, upper) {
  return String(text).replace(/%[0-9a-fA-F]{2}/g, (m) => (upper ? m.toUpperCase() : m.toLowerCase()));
}

function encodeWith(text, scope, opts) {
  let out = scope === 'full' ? encodeURI(String(text)) : encodeURIComponent(String(text));
  for (const ch of opts.force) {
    out = out.split(ch).join(percentOf(ch, opts.upperHex));
  }
  for (const ch of opts.keep) {
    const pct = percentOf(ch, true).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(pct, 'gi'), ch);
  }
  return applyHexCase(out, opts.upperHex);
}

function decodeWith(text, scope, opts) {
  let src = String(text);
  if (opts.plusSpace) src = src.replace(/\+/g, ' ');
  return scope === 'full' ? decodeURI(src) : decodeURIComponent(src);
}

function hexDump(text) {
  const bytes = utf8Bytes(text);
  const lines = [];
  for (let i = 0; i < bytes.length; i += 16) {
    const chunk = bytes.slice(i, i + 16);
    const hex = chunk.map((b) => b.toString(16).padStart(2, '0')).join(' ').padEnd(47, ' ');
    const ascii = chunk.map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : '.')).join('');
    lines.push(`${i.toString(16).padStart(4, '0')}  ${hex}  |${ascii}|`);
  }
  return lines.join('\n');
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((e) => e && typeof e.input === 'string' && typeof e.output === 'string').slice(0, MAX_HISTORY) : [];
  } catch (_) { return []; }
}

function saveHistory(entries) {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(entries.slice(0, MAX_HISTORY))); } catch (_) { /* storage blocked */ }
}

export function mount(container) {
  container.innerHTML = `
    <style>
      .ue-wrap{display:grid;gap:14px;width:100%;min-width:0}
      .ue-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;box-sizing:border-box}
      .ue-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0}
      .ue-tab{padding:8px 14px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.84rem;cursor:pointer;min-width:0}
      .ue-tab.active{background:var(--accent);color:#fff;border-color:transparent}
      .ue-panel{display:none;margin-top:12px;min-width:0}
      .ue-panel.active{display:block}
      .ue-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0}
      .ue-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
      .ue-pre{margin:0;padding:14px 16px;border-radius:10px;background:#0b1120;color:#e2e8f0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.82rem;line-height:1.55;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;max-height:45vh}
      .ue-out-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:14px 0 8px;min-width:0}
      .ue-stat{background:var(--surface);border:1px solid var(--border-outer);border-radius:10px;padding:8px 12px;min-width:0;flex:1 1 100px}
      .ue-stat b{display:block;font-size:1rem}
      .ue-chip{padding:5px 9px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.75rem;cursor:pointer;font-family:ui-monospace,monospace;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .ue-table{width:100%;border-collapse:collapse;font-size:0.78rem;display:block;overflow:auto;max-height:50vh;min-width:0}
      .ue-table th,.ue-table td{border-bottom:1px solid var(--border-outer);padding:6px 8px;text-align:left;vertical-align:top;word-break:break-word}
      .ue-table th{position:sticky;top:0;background:var(--surface);color:var(--muted);font-size:0.72rem;white-space:nowrap}
      .ue-hist-item{display:flex;gap:8px;align-items:flex-start;flex-wrap:wrap;border:1px solid var(--border-outer);border-radius:10px;padding:8px 10px;min-width:0;background:var(--bg)}
      .ue-hist-text{flex:1 1 160px;min-width:0;font-family:ui-monospace,monospace;font-size:0.78rem;word-break:break-all}
      .ue-badge{font-size:0.68rem;text-transform:uppercase;letter-spacing:0.04em;color:var(--muted);border:1px solid var(--border-outer);border-radius:999px;padding:1px 7px}
      @media (max-width:480px){.ue-card{padding:12px}.ue-tab{padding:7px 11px;font-size:0.8rem}.ue-pre{font-size:0.78rem}}
    </style>
    <div class="ue-wrap">

      <section class="ue-card">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.55;">
          <strong>URL Encoder &amp; Decoder</strong> — percent-encode text or whole URLs (component vs full URL mode),
          force or protect custom characters, switch hex case, batch-convert many lines, inspect UTF-8 bytes in hex/ASCII,
          and reuse recent conversions. 100% local — nothing leaves your browser.
        </p>
      </section>

      <section class="ue-card">
        <div class="ue-tabs" role="tablist" aria-label="URL tool views">
          <button class="ue-tab active" data-tab="convert" role="tab" aria-selected="true">Convert</button>
          <button class="ue-tab" data-tab="batch" role="tab" aria-selected="false">Batch</button>
          <button class="ue-tab" data-tab="bytes" role="tab" aria-selected="false">Bytes</button>
          <button class="ue-tab" data-tab="history" role="tab" aria-selected="false">History</button>
        </div>

        <!-- Convert -->
        <div class="ue-panel active" data-panel="convert">
          <div class="ue-row" style="margin-top:12px;">
            <button id="ue-mode-encode" class="btn-primary" style="padding:8px 14px;font-size:0.86rem;">Encode</button>
            <button id="ue-mode-decode" class="btn-ghost" style="padding:8px 14px;font-size:0.86rem;">Decode</button>
            <select id="ue-scope" aria-label="Encoding scope" style="padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;max-width:100%;">
              <option value="component">Component (encodeURIComponent)</option>
              <option value="full">Full URL (encodeURI)</option>
            </select>
            <select id="ue-hexcase" aria-label="Hex escape case" style="padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;max-width:100%;">
              <option value="upper">UPPERCASE hex (%2F)</option>
              <option value="lower">lowercase hex (%2f)</option>
            </select>
            <label style="font-size:0.82rem;color:var(--muted);display:inline-flex;align-items:center;gap:6px;">
              <input id="ue-plus" type="checkbox"> Treat + as space (decode)
            </label>
          </div>

          <textarea id="ue-input" rows="6" placeholder="Paste a URL or text here…" style="width:100%;min-width:0;padding:10px;margin-top:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:10px;min-width:0;">
            <div style="min-width:0;">
              <label for="ue-keep" style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:4px;">Keep literal (never encode): <span class="ue-mono">/ : ? &amp; =</span></label>
              <input id="ue-keep" type="text" placeholder="/ : ? &amp; = #" style="width:100%;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;box-sizing:border-box;font-family:ui-monospace,monospace;">
            </div>
            <div style="min-width:0;">
              <label for="ue-force" style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:4px;">Force encode (even if usually safe)</label>
              <input id="ue-force" type="text" placeholder="/ : ? &amp; = #" style="width:100%;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;box-sizing:border-box;font-family:ui-monospace,monospace;">
            </div>
          </div>

          <div class="ue-row" style="margin-top:10px;">
            <button id="ue-run" class="btn-primary" style="padding:8px 14px;font-size:0.86rem;">Convert</button>
            <button id="ue-swap" class="btn-ghost" style="padding:8px 14px;font-size:0.86rem;">Swap</button>
            <button id="ue-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.86rem;">Try a sample</button>
            <button id="ue-clear" class="btn-ghost" style="padding:8px 14px;font-size:0.86rem;">Clear</button>
          </div>
          <p id="ue-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;word-break:break-word;"></p>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;min-width:0;">
            <div class="ue-stat"><span style="font-size:0.74rem;color:var(--muted);">Characters</span><b id="ue-chars">0</b></div>
            <div class="ue-stat"><span style="font-size:0.74rem;color:var(--muted);">UTF-8 bytes</span><b id="ue-bytes">0</b></div>
            <div class="ue-stat"><span style="font-size:0.74rem;color:var(--muted);">% escapes</span><b id="ue-escapes">0</b></div>
            <div class="ue-stat"><span style="font-size:0.74rem;color:var(--muted);">Scope</span><b id="ue-scope-stat" style="font-size:0.85rem;">Component</b></div>
          </div>

          <div class="ue-out-head">
            <h3 style="margin:0;font-size:1rem;">Result</h3>
            <div class="ue-row">
              <button id="ue-copy" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">Copy</button>
              <button id="ue-download" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">Download</button>
            </div>
          </div>
          <pre id="ue-output" class="ue-pre" style="display:none;"></pre>
          <p id="ue-empty" style="margin:0;color:var(--muted);font-size:0.84rem;">Converted text appears here.</p>

          <div style="margin-top:12px;min-width:0;">
            <div style="font-size:0.76rem;color:var(--muted);margin-bottom:6px;">Quick examples</div>
            <div class="ue-row">
              <button class="ue-chip" data-sample="https://example.com/search?q=hello world&page=1#section">URL with query</button>
              <button class="ue-chip" data-sample="a+b=c&name=Rahul Sharma">Form data (+ as space)</button>
              <button class="ue-chip" data-sample="café — naïve résumé">Unicode text</button>
              <button class="ue-chip" data-sample="%E2%9C%93%20done%2F100%25">Encoded string</button>
            </div>
          </div>
        </div>

        <!-- Batch -->
        <div class="ue-panel" data-panel="batch">
          <p style="margin:12px 0 8px;color:var(--muted);font-size:0.84rem;line-height:1.5;">
            One URL or string per line (up to 500). Uses the same scope, hex case and custom character settings as the Convert tab.
          </p>
          <textarea id="ue-batch-input" rows="6" placeholder="https://example.com/a b&#10;https://example.com/q?x=1&amp;y=2" style="width:100%;min-width:0;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:ui-monospace,monospace;font-size:0.84rem;box-sizing:border-box;resize:vertical;"></textarea>
          <div class="ue-row" style="margin-top:8px;">
            <button id="ue-batch-run" class="btn-primary" style="padding:8px 14px;font-size:0.86rem;">Convert all</button>
            <button id="ue-batch-copy" class="btn-ghost" style="padding:8px 12px;font-size:0.84rem;">Copy CSV</button>
            <button id="ue-batch-download" class="btn-ghost" style="padding:8px 12px;font-size:0.84rem;">Download CSV</button>
            <span id="ue-batch-info" style="font-size:0.78rem;color:var(--muted);"></span>
          </div>
          <div style="margin-top:10px;min-width:0;">
            <table class="ue-table" id="ue-batch-table">
              <thead><tr><th>#</th><th>Input</th><th>Output</th></tr></thead>
              <tbody></tbody>
            </table>
          </div>
        </div>

        <!-- Bytes -->
        <div class="ue-panel" data-panel="bytes">
          <p style="margin:12px 0 8px;color:var(--muted);font-size:0.84rem;line-height:1.5;">
            UTF-8 byte view of the current result, with hex offsets and printable ASCII. Useful for debugging escaped strings.
          </p>
          <div class="ue-row" style="margin-bottom:8px;">
            <button id="ue-bytes-refresh" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">Refresh</button>
            <button id="ue-bytes-copy" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">Copy dump</button>
            <span id="ue-bytes-info" style="font-size:0.78rem;color:var(--muted);"></span>
          </div>
          <pre id="ue-bytes-out" class="ue-pre">Convert something first, then refresh the byte view.</pre>
        </div>

        <!-- History -->
        <div class="ue-panel" data-panel="history">
          <div class="ue-row" style="margin:12px 0 10px;">
            <button id="ue-hist-save" class="btn-primary" style="padding:8px 14px;font-size:0.86rem;">Save current</button>
            <button id="ue-hist-clear" class="btn-ghost" style="padding:8px 12px;font-size:0.84rem;">Clear history</button>
            <span id="ue-hist-info" style="font-size:0.78rem;color:var(--muted);"></span>
          </div>
          <div id="ue-hist-list" style="display:grid;gap:8px;min-width:0;"></div>
        </div>
      </section>

      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> 100% client-side. Conversions run in memory; history is saved only in this browser's
          localStorage and can be cleared any time. No text is ever sent to a server.
        </p>
      </section>

    </div>`;

  const q = (s) => container.querySelector(s);
  const input = q('#ue-input');
  const outputEl = q('#ue-output');
  const emptyEl = q('#ue-empty');
  const err = q('#ue-error');
  const scopeSel = q('#ue-scope');
  const hexSel = q('#ue-hexcase');
  const plusBox = q('#ue-plus');
  const keepInput = q('#ue-keep');
  const forceInput = q('#ue-force');

  let mode = 'encode';
  let lastOutput = '';
  let history = loadHistory();
  let saveTimer = null;

  const opts = () => ({
    upperHex: hexSel.value === 'upper',
    plusSpace: plusBox.checked,
    keep: splitChars(keepInput.value),
    force: splitChars(forceInput.value)
  });

  const showError = (msg) => { err.textContent = msg; err.style.display = ''; };
  const clearError = () => { err.style.display = 'none'; };

  const convertOne = (text, whichMode) => {
    const o = opts();
    if (whichMode === 'encode') return encodeWith(text, scopeSel.value, o);
    return decodeWith(text, scopeSel.value, o);
  };

  const stats = (text, out) => {
    q('#ue-chars').textContent = String(text.length);
    q('#ue-bytes').textContent = String(utf8Bytes(out).length);
    q('#ue-escapes').textContent = String((String(out).match(/%[0-9a-fA-F]{2}/g) || []).length);
    q('#ue-scope-stat').textContent = scopeSel.value === 'full' ? 'Full URL' : 'Component';
  };

  const setModeButtons = () => {
    const on = q('#ue-mode-encode'), off = q('#ue-mode-decode');
    const encodeOn = mode === 'encode';
    on.classList.toggle('btn-primary', encodeOn); on.classList.toggle('btn-ghost', !encodeOn);
    off.classList.toggle('btn-primary', !encodeOn); off.classList.toggle('btn-ghost', encodeOn);
  };

  const compute = (save) => {
    clearError();
    const text = input.value || '';
    if (!text.trim()) {
      lastOutput = '';
      outputEl.textContent = ''; outputEl.style.display = 'none';
      emptyEl.style.display = '';
      emptyEl.textContent = 'Converted text appears here.';
      stats('', '');
      return '';
    }
    try {
      const out = convertOne(text, mode);
      lastOutput = out;
      outputEl.textContent = out;
      outputEl.style.display = '';
      emptyEl.style.display = 'none';
      stats(text, out);
      if (save) pushHistory(text, out);
      return out;
    } catch (e) {
      lastOutput = '';
      outputEl.textContent = ''; outputEl.style.display = 'none';
      emptyEl.style.display = '';
      emptyEl.textContent = 'Conversion failed.';
      showError(mode === 'decode' ? 'Invalid encoded string — check for stray % signs.' : 'Could not encode this text.');
      stats(text, '');
      return '';
    }
  };

  /* ---------------- tabs ---------------- */
  const tabs = [...container.querySelectorAll('.ue-tab')];
  const panels = [...container.querySelectorAll('.ue-panel')];
  const activate = (name) => {
    tabs.forEach((t) => { const on = t.dataset.tab === name; t.classList.toggle('active', on); t.setAttribute('aria-selected', String(on)); });
    panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === name));
    if (name === 'bytes') renderBytes();
    if (name === 'history') renderHistory();
  };
  tabs.forEach((t) => { t.onclick = () => activate(t.dataset.tab); });

  /* ---------------- history ---------------- */
  const renderHistory = () => {
    const list = q('#ue-hist-list');
    list.innerHTML = '';
    q('#ue-hist-info').textContent = history.length ? `${history.length} saved` : 'Nothing saved yet.';
    if (!history.length) return;
    history.forEach((entry, index) => {
      const row = document.createElement('div');
      row.className = 'ue-hist-item';
      const badge = document.createElement('span');
      badge.className = 'ue-badge';
      badge.textContent = `${entry.mode} · ${entry.scope === 'full' ? 'full' : 'component'}`;
      const text = document.createElement('div');
      text.className = 'ue-hist-text';
      text.textContent = entry.input.length > 120 ? entry.input.slice(0, 120) + '…' : entry.input;
      const load = document.createElement('button');
      load.className = 'btn-ghost';
      load.style.cssText = 'padding:3px 8px;font-size:0.74rem;';
      load.textContent = 'Load';
      load.onclick = () => {
        input.value = entry.input;
        mode = entry.mode === 'decode' ? 'decode' : 'encode';
        scopeSel.value = entry.scope === 'full' ? 'full' : 'component';
        setModeButtons();
        compute(false);
        activate('convert');
      };
      const copy = document.createElement('button');
      copy.className = 'btn-ghost';
      copy.style.cssText = 'padding:3px 8px;font-size:0.74rem;';
      copy.textContent = 'Copy';
      copy.onclick = () => copyText(entry.output, copy);
      const del = document.createElement('button');
      del.className = 'btn-ghost';
      del.style.cssText = 'padding:3px 8px;font-size:0.74rem;';
      del.textContent = 'Remove';
      del.onclick = () => {
        history.splice(index, 1);
        saveHistory(history);
        renderHistory();
      };
      row.append(badge, text, load, copy, del);
      list.appendChild(row);
    });
  };

  const pushHistory = (source, result) => {
    const entry = { mode, scope: scopeSel.value, input: source, output: result, at: Date.now() };
    history = history.filter((e) => !(e.input === source && e.mode === mode && e.scope === entry.scope));
    history.unshift(entry);
    if (history.length > MAX_HISTORY) history = history.slice(0, MAX_HISTORY);
    saveHistory(history);
  };

  q('#ue-hist-save').onclick = () => {
    const out = compute(false);
    if (!out) return;
    pushHistory(input.value || '', out);
    renderHistory();
  };
  q('#ue-hist-clear').onclick = () => {
    history = [];
    saveHistory(history);
    renderHistory();
  };

  /* ---------------- bytes ---------------- */
  const renderBytes = () => {
    if (!lastOutput) {
      q('#ue-bytes-out').textContent = 'Convert something first, then refresh the byte view.';
      q('#ue-bytes-info').textContent = '';
      return;
    }
    q('#ue-bytes-out').textContent = hexDump(lastOutput);
    q('#ue-bytes-info').textContent = `${utf8Bytes(lastOutput).length} bytes · ${lastOutput.length} characters`;
  };
  q('#ue-bytes-refresh').onclick = renderBytes;
  q('#ue-bytes-copy').onclick = () => {
    if (!lastOutput) return;
    copyText(q('#ue-bytes-out').textContent, q('#ue-bytes-copy'));
  };

  /* ---------------- batch ---------------- */
  const batchInput = q('#ue-batch-input');
  const batchBody = q('#ue-batch-table').querySelector('tbody');
  const batchInfo = q('#ue-batch-info');
  let batchRows = [];

  const runBatch = () => {
    const lines = (batchInput.value || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 500);
    batchBody.innerHTML = '';
    batchRows = [];
    let failed = 0;
    lines.forEach((line, index) => {
      let out = '', failedRow = false;
      try { out = convertOne(line, mode); }
      catch (_) { out = 'Invalid input'; failedRow = true; failed++; }
      const tr = document.createElement('tr');
      const idx = document.createElement('td'); idx.textContent = String(index + 1);
      const src = document.createElement('td'); src.textContent = line;
      const res = document.createElement('td'); res.textContent = out;
      if (failedRow) res.style.color = '#ef4444';
      tr.append(idx, src, res);
      batchBody.appendChild(tr);
      if (!failedRow) batchRows.push([String(index + 1), line, out]);
    });
    batchInfo.textContent = lines.length
      ? `${lines.length} line${lines.length === 1 ? '' : 's'} · ${lines.length - failed} converted${failed ? ` · ${failed} failed` : ''}`
      : 'Paste one URL or string per line first.';
  };
  q('#ue-batch-run').onclick = runBatch;

  const batchCSV = () => {
    const header = ['#', 'input', 'output'];
    const all = [header, ...batchRows];
    return all.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
  };
  q('#ue-batch-copy').onclick = () => { if (batchRows.length) copyText(batchCSV(), q('#ue-batch-copy')); };
  q('#ue-batch-download').onclick = () => { if (batchRows.length) downloadText(batchCSV(), 'url-conversions.csv', 'text/csv'); };

  /* ---------------- convert controls ---------------- */
  q('#ue-mode-encode').onclick = () => { mode = 'encode'; setModeButtons(); compute(false); };
  q('#ue-mode-decode').onclick = () => { mode = 'decode'; setModeButtons(); compute(false); };
  q('#ue-run').onclick = () => { compute(true); };
  q('#ue-swap').onclick = () => {
    if (!lastOutput) return;
    input.value = lastOutput;
    mode = mode === 'encode' ? 'decode' : 'encode';
    setModeButtons();
    compute(false);
  };
  q('#ue-clear').onclick = () => { input.value = ''; compute(false); };

  q('#ue-copy').onclick = () => {
    if (!lastOutput) return;
    copyText(lastOutput, q('#ue-copy'));
    pushHistory(input.value || '', lastOutput);
  };
  q('#ue-download').onclick = () => { if (lastOutput) downloadText(lastOutput, 'url-converted.txt', 'text/plain'); };

  const sample = 'https://example.com/search?q=hello world&page=1#section';
  q('#ue-sample').onclick = () => { input.value = sample; mode = 'encode'; setModeButtons(); compute(true); };
  container.querySelectorAll('.ue-chip').forEach((chip) => {
    chip.onclick = () => {
      input.value = chip.dataset.sample || '';
      mode = /%[0-9A-Fa-f]{2}/.test(input.value) && !/^[a-z]+:\/\//i.test(input.value) ? 'decode' : 'encode';
      setModeButtons();
      compute(true);
      activate('convert');
    };
  });

  [scopeSel, hexSel, plusBox, keepInput, forceInput].forEach((el) => {
    el.addEventListener('change', () => compute(false));
    el.addEventListener('input', () => {
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(() => compute(false), 300);
    });
  });

  let typeTimer = null;
  input.addEventListener('input', () => {
    if (typeTimer) clearTimeout(typeTimer);
    typeTimer = setTimeout(() => compute(false), 220);
  });

  setModeButtons();
  renderHistory();
  compute(false);
}
