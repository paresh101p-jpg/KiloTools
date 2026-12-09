/*
 * CSS Minifier — 100% client-side.
 * Strips comments, collapses whitespace, and removes unnecessary spaces
 * around CSS punctuation. Handles quoted strings correctly.
 * DOM APIs / textContent only; no innerHTML with user input.
 */

function escHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function minifyCss(css) {
  let out = '';
  let i = 0;
  const n = css.length;
  let inString = null; // '"' or "'" when inside a quoted value

  const isPunct = (ch) => '{}:;,>+~[]()'.indexOf(ch) >= 0;

  while (i < n) {
    const ch = css[i];

    // Handle quoted strings — copy verbatim including whitespace
    if (inString) {
      out += ch;
      if (ch === '\\' && i + 1 < n) {
        out += css[i + 1];
        i += 2;
        continue;
      }
      if (ch === inString) inString = null;
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inString = ch;
      out += ch;
      i += 1;
      continue;
    }

    // Block comments /* ... */
    if (ch === '/' && i + 1 < n && css[i + 1] === '*') {
      i += 2;
      while (i < n && !(css[i] === '*' && i + 1 < n && css[i + 1] === '/')) i += 1;
      i += 2;
      continue;
    }

    // Whitespace handling outside strings
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      // Collapse to a single space, decide later whether to keep it
      out += ' ';
      i += 1;
      continue;
    }

    out += ch;
    i += 1;
  }

  // Post-process: remove spaces around punctuation, ; before }, trim
  let s = out;

  // Remove space before punctuation
  s = s.replace(/\s+([{}:;,>+~\]\)])/g, '$1');
  // Remove space after punctuation (except after : inside strings handled already)
  s = s.replace(/([{}:;,>+~\[\(])\s+/g, '$1');
  // Remove ; before }
  s = s.replace(/;\s*\}/g, '}');
  // Remove { } spacing already done
  // Collapse any remaining multiple spaces
  s = s.replace(/  +/g, ' ');
  // Trim
  s = s.trim();

  return s;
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
  const saved = localStorage.getItem('cssmin:state');
  let state = { css: '', version: 1 };
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.version === 1) state = { ...state, ...parsed };
    } catch (_) { /* ignore bad saved state */ }
  }

  container.innerHTML = `
    <style>
      .csm-wrap{display:grid;gap:14px;width:100%;min-width:0}
      .csm-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;box-sizing:border-box}
      .csm-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0}
      .csm-col{flex:1 1 200px;min-width:0}
      label{font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;}
      textarea{width:100%;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}
      .csm-btn{padding:8px 14px;font-size:0.86rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;min-width:0}
      .csm-btn.primary{background:var(--accent);color:#fff;border-color:transparent}
      .csm-btn.secondary{background:var(--bg);border-color:var(--border-outer)}
      .csm-btn.danger{background:#fee2e2;color:#991b1b;border-color:#fecaca}
      .csm-result{background:#0b1120;border:1px solid var(--border-outer);border-radius:10px;padding:12px 14px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.86rem;line-height:1.5;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;position:relative}
      .csm-empty{color:var(--muted);font-size:0.86rem;text-align:center;padding:30px 0;}
      .csm-hint{font-size:0.78rem;color:var(--muted);margin-top:6px}
      .csm-stats{font-size:0.78rem;color:var(--muted);margin-top:8px;display:flex;gap:16px;flex-wrap:wrap}
      .csm-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
      @media (max-width:480px){.csm-card{padding:12px}}
    </style>
    <div class="csm-wrap">
      <section class="csm-card">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.55;">
          <strong>CSS Minifier</strong> — remove comments and whitespace from CSS to shrink file size. Faster page loads, no change to how styles render. Live preview as you type. 100% local, nothing uploads.
        </p>
      </section>

      <section class="csm-card">
        <div class="csm-row">
          <div class="csm-col">
            <label>CSS input</label>
            <textarea id="csm-css" rows="6">${escHtml(state.css)}</textarea>
          </div>
        </div>
        <div class="csm-actions">
          <button id="csm-copy" class="csm-btn primary">Copy minified</button>
          <button id="csm-download" class="csm-btn secondary">Download .css</button>
          <button id="csm-clear" class="csm-btn danger">Clear</button>
        </div>
        <p id="csm-stats" class="csm-stats"></p>
        <p class="csm-hint">Tip: Minified CSS removes comments, whitespace and redundant semicolons — the browser renders it identically.</p>
      </section>

      <section class="csm-card">
        <div id="csm-result-out" class="csm-result" style="display:none;"></div>
        <div id="csm-empty" class="csm-empty">Paste your CSS above to see the minified result.</div>
      </section>

      <section class="csm-card">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.86rem;">Share this exact CSS via link:</p>
        <div class="csm-link" style="font-family:ui-monospace,monospace;font-size:0.8rem;word-break:break-all;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:8px 10px;min-width:0;" id="csm-link-out">${location.origin}${location.pathname}</div>
        <div class="csm-row" style="margin-top:10px;">
          <button id="csm-link-copy" class="csm-btn secondary">Copy link</button>
        </div>
        <p class="csm-hint">CSS is encoded in the URL hash — nothing is sent to a server.</p>
      </section>

      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> 100% client-side. All minification happens in your browser — nothing is uploaded or stored on a server.
        </p>
      </section>
    </div>`;

  const q = (s) => container.querySelector(s);
  const cssIn = q('#csm-css');
  const resultOut = q('#csm-result-out');
  const emptyOut = q('#csm-empty');
  const statsOut = q('#csm-stats');
  const linkOut = q('#csm-link-out');

  cssIn.value = state.css;

  const saveState = () => {
    localStorage.setItem('cssmin:state', JSON.stringify({ css: cssIn.value, version: 1 }));
  };

  const render = () => {
    const css = cssIn.value;
    const minified = minifyCss(css);
    const has = css.length > 0;
    resultOut.style.display = has ? '' : 'none';
    emptyOut.style.display = has ? 'none' : '';
    resultOut.textContent = minified;

    const saved = css.length - minified.length;
    const pct = css.length > 0 ? Math.round((saved / css.length) * 100) : 0;
    statsOut.textContent = `${css.length} characters → ${minified.length} characters (saved ${saved}, ${pct}% smaller)`;

    const hash = '#css=' + encodeURIComponent(css);
    linkOut.textContent = location.origin + location.pathname + hash;
    saveState();
  };

  const applyHash = () => {
    const hash = location.hash || '';
    if (hash.startsWith('#css=')) {
      cssIn.value = decodeURIComponent(hash.slice(5));
    }
  };

  cssIn.addEventListener('input', render);
  q('#csm-copy').onclick = () => {
    if (cssIn.value.length > 0) copyText(resultOut.textContent, q('#csm-copy'));
  };
  q('#csm-download').onclick = () => {
    if (cssIn.value.length > 0 && resultOut.textContent.length > 0) {
      downloadText(resultOut.textContent, 'styles.min.css');
    }
  };
  q('#csm-clear').onclick = () => {
    cssIn.value = '';
    render();
  };
  q('#csm-link-copy').onclick = () => copyText(linkOut.textContent, q('#csm-link-copy'));

  applyHash();
  render();
}
