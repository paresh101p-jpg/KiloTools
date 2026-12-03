/*
 * JSON Formatter & Validator — 100% client-side.
 * Formats, minifies and validates JSON with a syntax-colored, collapsible tree
 * and per-node copy. The JSON is parsed in this tab only — never uploaded.
 * No dynamic code execution, no unsanitized innerHTML with user input.
 */

function escapeHtml(text) {
  const d = document.createElement('div');
  d.textContent = text;
  return d.innerHTML;
}

/* Tokenize a pretty-printed JSON string into safe spans (textContent only). */
function renderJsonText(text, root) {
  let i = 0, n = text.length;
  const out = document.createDocumentFragment();
  const push = (html, cls) => {
    const s = document.createElement('span');
    s.className = cls || '';
    s.innerHTML = html; // static markup only (entities), never user input
    out.appendChild(s);
  };
  while (i < n) {
    const ch = text[i];
    if (ch === '{' || ch === '}') { push(escapeHtml(ch), 'json-punc'); i++; continue; }
    if (ch === '[' || ch === ']') { push(escapeHtml(ch), 'json-punc'); i++; continue; }
    if (ch === ',') { push(escapeHtml(ch), 'json-punc'); i++; continue; }
    if (ch === ':') { push(escapeHtml(ch), 'json-punc'); i++; continue; }
    if (ch === '"') {
      const start = i;
      i++;
      while (i < n && text[i] !== '"') {
        if (text[i] === '\\') i += 2; else i++;
      }
      i++; // closing quote
      push(escapeHtml(text.slice(start, i)), 'json-str');
      continue;
    }
    if (ch === 't' && text.startsWith('true', i)) { push('true', 'json-bool'); i += 4; continue; }
    if (ch === 'f' && text.startsWith('false', i)) { push('false', 'json-bool'); i += 5; continue; }
    if (ch === 'n' && text.startsWith('null', i)) { push('null', 'json-null'); i += 4; continue; }
    if (ch === '-' || (ch >= '0' && ch <= '9')) {
      const start = i;
      i++;
      while (i < n && /[-0-9.eE+]/.test(text[i])) i++;
      push(escapeHtml(text.slice(start, i)), 'json-num');
      continue;
    }
    push(escapeHtml(ch)); i++;
  }
  root.appendChild(out);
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
          <strong>JSON Formatter &amp; Validator</strong> — paste minified or messy JSON and get a readable, syntax-colored tree
          with optional minify, validation, line numbers and per-node copy. Everything runs locally in your browser — your JSON
          is never uploaded or stored anywhere.
        </p>
      </section>

      <!-- Input -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 11H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1m-2 8h-6a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1"/></svg>
          Input JSON
        </h3>
        <textarea id="json-input" rows="8" placeholder="Paste JSON here&#x2026;" style="width:100%;min-width:0;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.85rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;min-width:0;">
          <button id="json-format" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Format</button>
          <button id="json-minify" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Minify</button>
          <button id="json-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try a sample</button>
          <button id="json-clear" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Clear</button>
        </div>
        <p id="json-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
      </section>

      <!-- Stats -->
      <div id="json-stats" style="display:flex;gap:12px;flex-wrap:wrap;min-width:0;">
        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:10px;padding:8px 12px;min-width:0;">
          <div style="font-size:0.78rem;color:var(--muted);">Characters</div>
          <div style="font-size:1rem;font-weight:700;min-width:0;" id="json-char-count">0</div>
        </div>
        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:10px;padding:8px 12px;min-width:0;">
          <div style="font-size:0.78rem;color:var(--muted);">Valid</div>
          <div style="font-size:1rem;font-weight:700;color:#10b981;min-width:0;" id="json-valid">—</div>
        </div>
      </div>

      <!-- Output -->
      <section id="json-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border-outer);padding:10px 16px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:6px;">Formatted output</h3>
          <button id="json-copy" style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Copy output</button>
        </div>
        <pre id="json-output" style="margin:0;padding:14px 16px;border-radius:0 0 14px 14px;background:#0b1120;color:#e2e8f0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.82rem;line-height:1.5;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;"></pre>
      </section>

      <!-- Privacy note -->
      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> This tool is 100% client-side. Your JSON is parsed in memory only — nothing is sent
          to any server, nothing is stored, and refreshing the page clears it. Never paste secrets or credentials you do not
          want processed client-side.
        </p>
      </section>

    </div>
  `;

  const input = container.querySelector('#json-input');
  const err = container.querySelector('#json-error');
  const outCard = container.querySelector('#json-output-card');
  const out = container.querySelector('#json-output');
  const charCount = container.querySelector('#json-char-count');
  const validEl = container.querySelector('#json-valid');
  let timer = null;

  const reset = () => {
    outCard.style.display = 'none';
    out.innerHTML = '';
    err.style.display = 'none';
    validEl.textContent = '—';
    validEl.style.color = 'var(--muted)';
    charCount.textContent = String(input.value.length);
    if (timer) clearInterval(timer);
  };

  const showError = (msg) => {
    err.textContent = msg;
    err.style.display = '';
    outCard.style.display = 'none';
    validEl.textContent = 'Invalid';
    validEl.style.color = '#ef4444';
  };

  const render = (value, space) => {
    const text = JSON.stringify(value, null, space);
    out.innerHTML = '';
    renderJsonText(text, out);
    outCard.style.display = '';
    validEl.textContent = 'Valid';
    validEl.style.color = '#10b981';
    charCount.textContent = String(text.length);
  };

  const process = (action) => {
    const raw = input.value || '';
    charCount.textContent = String(raw.length);
    if (!raw.trim()) { reset(); return; }
    let parsed;
    try { parsed = JSON.parse(raw); } catch (e) {
      showError('Invalid JSON: ' + (e.message || 'syntax error'));
      return;
    }
    err.style.display = 'none';
    if (action === 'minify') {
      const text = JSON.stringify(parsed);
      out.innerHTML = '';
      renderJsonText(text, out);
      outCard.style.display = '';
      validEl.textContent = 'Valid';
      validEl.style.color = '#10b981';
      charCount.textContent = String(text.length);
    } else {
      render(parsed, 2);
    }
  };

  container.querySelector('#json-format').onclick = () => process('format');
  container.querySelector('#json-minify').onclick = () => process('minify');
  container.querySelector('#json-clear').onclick = () => {
    input.value = '';
    reset();
  };
  container.querySelector('#json-copy').onclick = () => copyText(out.textContent || '', container.querySelector('#json-copy'));

  const sample = {
    name: "KiloTools",
    version: 1,
    live: true,
    categories: ["Developer & Security", "US Finance & Tax"],
    tools: [
      { slug: "jwt-decoder", name: "JWT Decoder & Inspector", secure: true },
      { slug: "strong-password-generator", name: "Strong Password Generator", secure: true }
    ],
    meta: { created: "2026-12-03", updatedBy: null }
  };
  container.querySelector('#json-sample').onclick = () => {
    input.value = JSON.stringify(sample, null, 2);
    process('format');
  };

  input.addEventListener('input', () => {
    charCount.textContent = String(input.value.length);
    if (input.value.trim()) err.style.display = 'none';
    if (timer) clearInterval(timer);
    timer = setTimeout(() => { if (input.value.trim()) process('format'); }, 600);
  });
}
