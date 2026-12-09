/*
 * HTML Encoder/Decoder — 100% client-side.
 * Encodes plain text into HTML entities (&amp; &lt; &gt; &#39; &#34;) and
 * decodes HTML entities back to plain text. Live preview as you type.
 * DOM APIs / textContent only; no innerHTML with user input.
 */

function escHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

const ENTITY_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
};

function encodeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ENTITY_MAP[ch]);
}

function decodeHtml(text) {
  const ta = document.createElement('textarea');
  ta.innerHTML = String(text);
  return ta.value;
}

function copyText(text, btn) {
  const old = btn.textContent;
  try {
    navigator.clipboard.writeText(text).then(() => {
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 900);
    }).catch(() => {});
  } catch (_) { /* fall through */ }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    document.body.removeChild(area);
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 900);
  } catch (_) { /* clipboard blocked */ }
}

function downloadText(text, name) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
  } catch (_) { /* download blocked */ }
}

export function mount(container) {
  const saved = localStorage.getItem('htmldec:state');
  let state = { text: '', mode: 'encode', version: 1 };
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.version === 1) state = { ...state, ...parsed };
    } catch (_) { /* ignore bad saved state */ }
  }

  const modeOpts = [
    { key: 'encode', label: 'Encode to HTML entities' },
    { key: 'decode', label: 'Decode HTML entities' }
  ].map((m) => `<option value="${escHtml(m.key)}">${escHtml(m.label)}</option>`).join('');

  container.innerHTML = `
    <style>
      .htm-wrap{display:grid;gap:14px;width:100%;min-width:0}
      .htm-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;box-sizing:border-box}
      .htm-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0}
      .htm-col{flex:1 1 200px;min-width:0}
      label{font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;}
      select,input,textarea{width:100%;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;}
      select{cursor:pointer;}
      textarea{resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}
      .htm-btn{padding:8px 14px;font-size:0.86rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;min-width:0}
      .htm-btn.primary{background:var(--accent);color:#fff;border-color:transparent}
      .htm-btn.secondary{background:var(--bg);border-color:var(--border-outer)}
      .htm-btn.danger{background:#fee2e2;color:#991b1b;border-color:#fecaca}
      .htm-result{background:#0b1120;border:1px solid var(--border-outer);border-radius:10px;padding:12px 14px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.86rem;line-height:1.5;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;position:relative}
      .htm-empty{color:var(--muted);font-size:0.86rem;text-align:center;padding:30px 0;}
      .htm-hint{font-size:0.78rem;color:var(--muted);margin-top:6px}
      .htm-stats{font-size:0.78rem;color:var(--muted);margin-top:8px;display:flex;gap:16px;flex-wrap:wrap}
      .htm-link{font-family:ui-monospace,monospace;font-size:0.8rem;word-break:break-all;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:8px 10px;min-width:0}
      .htm-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
      .htm-act{font-size:0.78rem;color:var(--accent);cursor:pointer;border-bottom:1px dashed var(--accent);user-select:none}
      @media (max-width:480px){.htm-card{padding:12px}}
    </style>
    <div class="htm-wrap">
      <section class="htm-card">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.55;">
          <strong>HTML Encoder/Decoder</strong> — encode plain text into HTML entities (&amp; &lt; &gt; &quot; &#39;) and decode HTML entities back to plain text. Live preview as you type. 100% local, nothing uploads.
        </p>
      </section>

      <section class="htm-card">
        <div class="htm-row">
          <div class="htm-col">
            <label>Mode</label>
            <select id="htm-mode">${modeOpts}</select>
          </div>
        </div>
        <div class="htm-row" style="margin-top:10px;">
          <div class="htm-col">
            <label>Input text</label>
            <textarea id="htm-text" rows="5">${escHtml(state.text)}</textarea>
          </div>
        </div>
        <div class="htm-actions">
          <button id="htm-copy" class="htm-btn primary">Copy result</button>
          <button id="htm-download" class="htm-btn secondary">Download .txt</button>
          <button id="htm-clear" class="htm-btn danger">Clear</button>
        </div>
        <p id="htm-stats" class="htm-stats"></p>
        <p class="htm-hint">Tip: Encoding turns <, >, &, " and ' into safe HTML entities so they render as text instead of being parsed as HTML tags.</p>
      </section>

      <section class="htm-card">
        <div id="htm-result-out" class="htm-result" style="display:none;"></div>
        <div id="htm-empty" class="htm-empty">Type or paste something above to see the result.</div>
      </section>

      <section class="htm-card">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.86rem;">Share this exact input and mode via link:</p>
        <div class="htm-link" id="htm-link-out">${location.origin}${location.pathname}</div>
        <div class="htm-row" style="margin-top:10px;">
          <button id="htm-link-copy" class="htm-btn secondary">Copy link</button>
        </div>
        <p class="htm-hint">Input and mode are encoded in the URL hash — nothing is sent to a server.</p>
      </section>

      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> 100% client-side. All encoding/decoding happens in your browser — nothing is uploaded or stored on a server.
        </p>
      </section>
    </div>`;

  const q = (s) => container.querySelector(s);
  const modeSel = q('#htm-mode');
  const textIn = q('#htm-text');
  const resultOut = q('#htm-result-out');
  const emptyOut = q('#htm-empty');
  const statsOut = q('#htm-stats');
  const linkOut = q('#htm-link-out');

  modeSel.value = state.mode;
  textIn.value = state.text;

  const saveState = () => {
    localStorage.setItem('htmldec:state', JSON.stringify({ text: textIn.value, mode: modeSel.value, version: 1 }));
  };

  const render = () => {
    const text = textIn.value;
    const mode = modeSel.value;
    let result = null;
    if (mode === 'encode') {
      result = encodeHtml(text);
    } else {
      result = decodeHtml(text);
    }
    const hasText = text.length > 0;
    resultOut.style.display = hasText ? '' : 'none';
    emptyOut.style.display = hasText ? 'none' : '';
    resultOut.textContent = result === null ? '' : result;

    statsOut.textContent = `${text.length} characters input · ${result === null ? 0 : result.length} characters output`;

    const hash = '#mode=' + encodeURIComponent(mode) + '&text=' + encodeURIComponent(text);
    linkOut.textContent = location.origin + location.pathname + hash;
    saveState();
  };

  const applyHash = () => {
    const hash = location.hash || '';
    const params = {};
    hash.slice(1).split('&').forEach((part) => {
      const eq = part.indexOf('=');
      if (eq > 0) params[part.slice(0, eq)] = decodeURIComponent(part.slice(eq + 1));
    });
    if (params.mode) modeSel.value = params.mode;
    if (params.text !== undefined) textIn.value = params.text;
  };

  const wired = () => {
    [modeSel, textIn].forEach((el) => {
      const ev = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(ev, render);
    });
    q('#htm-copy').onclick = () => {
      if (textIn.value.length > 0) copyText(resultOut.textContent, q('#htm-copy'));
    };
    q('#htm-download').onclick = () => {
      if (textIn.value.length > 0 && resultOut.textContent.length > 0) {
        downloadText(resultOut.textContent, modeSel.value === 'encode' ? 'encoded-html.txt' : 'decoded-text.txt');
      }
    };
    q('#htm-clear').onclick = () => {
      textIn.value = '';
      render();
    };
    q('#htm-link-copy').onclick = () => copyText(linkOut.textContent, q('#htm-link-copy'));
  };

  applyHash();
  wired();
  render();
}
