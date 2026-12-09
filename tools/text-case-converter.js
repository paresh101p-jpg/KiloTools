/*
 * Text Case Converter — 100% client-side.
 * Converts text between UPPER CASE, lower case, Title Case, Sentence case,
 * camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE and dot.case.
 * Live preview as you type, copy / download / shareable link. Nothing uploads.
 * DOM APIs / textContent only; no innerHTML with user input.
 */

const CASES = [
  { key: 'upper', label: 'UPPER CASE' },
  { key: 'lower', label: 'lower case' },
  { key: 'title', label: 'Title Case' },
  { key: 'sentence', label: 'Sentence case' },
  { key: 'camel', label: 'camelCase' },
  { key: 'pascal', label: 'PascalCase' },
  { key: 'snake', label: 'snake_case' },
  { key: 'kebab', label: 'kebab-case' },
  { key: 'constant', label: 'CONSTANT_CASE' },
  { key: 'dot', label: 'dot.case' }
];

function escHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function splitWords(text) {
  return String(text).split(/[^a-zA-Z0-9]+/).filter(Boolean);
}

function capWord(w) {
  return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
}

function convert(text, key) {
  const ws = splitWords(text);
  switch (key) {
    case 'upper': return String(text).toUpperCase();
    case 'lower': return String(text).toLowerCase();
    case 'title': return ws.map(capWord).join(' ');
    case 'sentence': {
      const s = ws.join(' ').toLowerCase();
      return s.charAt(0).toUpperCase() + s.slice(1);
    }
    case 'camel':
      if (ws.length === 0) return '';
      return ws[0].toLowerCase() + ws.slice(1).map(capWord).join('');
    case 'pascal': return ws.map(capWord).join('');
    case 'snake': return ws.join('_').toLowerCase();
    case 'kebab': return ws.join('-').toLowerCase();
    case 'constant': return ws.join('_').toUpperCase();
    case 'dot': return ws.join('.').toLowerCase();
    default: return String(text);
  }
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
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 900);
  } catch (_) { /* clipboard blocked */ }
}

function downloadText(text, name) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
  } catch (_) { /* download blocked */ }
}

export function mount(container) {
  const saved = localStorage.getItem('tcc:state');
  let state = { text: '', case: 'title', version: 1 };
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.version === 1) state = { ...state, ...parsed };
    } catch (_) { /* ignore bad saved state */ }
  }

  const caseOpts = CASES.map(c => `<option value=\"${escHtml(c.key)}\">${escHtml(c.label)}</option>`).join('');

  container.innerHTML = `\n    <style>\n      .tcc-wrap{display:grid;gap:14px;width:100%;min-width:0}\n      .tcc-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;box-sizing:border-box}\n      .tcc-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0}\n      .tcc-col{flex:1 1 180px;min-width:0}\n      label{font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;}\n      select,input,textarea{width:100%;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;}\n      select{cursor:pointer;}\n      textarea{resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}\n      .tcc-btn{padding:8px 14px;font-size:0.86rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;min-width:0}\n      .tcc-btn.primary{background:var(--accent);color:#fff;border-color:transparent}\n      .tcc-btn.secondary{background:var(--bg);border-color:var(--border-outer)}\n      .tcc-btn.danger{background:#fee2e2;color:#991b1b;border-color:#fecaca}\n      .tcc-result{background:#0b1120;border:1px solid var(--border-outer);border-radius:10px;padding:12px 14px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.86rem;line-height:1.5;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;position:relative}\n      .tcc-empty{color:var(--muted);font-size:0.86rem;text-align:center;padding:30px 0;}\n      .tcc-hint{font-size:0.78rem;color:var(--muted);margin-top:6px}\n      .tcc-stats{font-size:0.78rem;color:var(--muted);margin-top:8px;display:flex;gap:16px;flex-wrap:wrap}\n      .tcc-link{font-family:ui-monospace,monospace;font-size:0.8rem;word-break:break-all;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:8px 10px;min-width:0}\n      @media (max-width:480px){.tcc-card{padding:12px}}\n    </style>\n    <div class=\"tcc-wrap\">\n      <section class=\"tcc-card\">\n        <p style=\"margin:0;color:var(--muted);font-size:0.88rem;line-height:1.55;\">\n          <strong>Text Case Converter</strong> — convert text between UPPER CASE, lower case, Title Case,\n          Sentence case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE and dot.case.\n          Live preview as you type. 100% local, nothing uploads.\n        </p>\n      </section>\n\n      <section class=\"tcc-card\">\n        <div class=\"tcc-row\">\n          <div class=\"tcc-col\">\n            <label>Case format</label>\n            <select id=\"tcc-case\">${caseOpts}</select>\n          </div>\n        </div>\n        <div class=\"tcc-row\" style=\"margin-top:10px;\">\n          <div class=\"tcc-col\">\n            <label>Input text</label>\n            <textarea id=\"tcc-text\" rows=\"5\" placeholder=\"Paste or type text here...\">${escHtml(state.text)}</textarea>\n          </div>\n        </div>\n        <div class=\"tcc-row\" style=\"margin-top:10px;\">\n          <button id=\"tcc-copy\" class=\"tcc-btn primary\">Copy result</button>\n          <button id=\"tcc-download\" class=\"tcc-btn secondary\">Download .txt</button>\n          <button id=\"tcc-clear\" class=\"tcc-btn danger\">Clear</button>\n        </div>\n        <p id=\"tcc-stats\" class=\"tcc-stats\"></p>\n        <p class=\"tcc-hint\">Tip: paste code variable names, titles or filenames and pick the case you need — conversion happens live as you type.</p>\n      </section>\n\n      <section class=\"tcc-card\">\n        <div id=\"tcc-result-out\" class=\"tcc-result\" style=\"display:none;\"></div>\n        <div id=\"tcc-empty\" class=\"tcc-empty\">Type something above to see the converted result.</div>\n      </section>\n\n      <section class=\"tcc-card\">\n        <p style=\"margin:0 0 8px;color:var(--muted);font-size:0.86rem;\">Share this exact text and case via link:</p>\n        <div class=\"tcc-link\" id=\"tcc-link-out\">${location.origin}${location.pathname}</div>\n        <div class=\"tcc-row\" style=\"margin-top:10px;\">\n          <button id=\"tcc-link-copy\" class=\"tcc-btn secondary\">Copy link</button>\n        </div>\n        <p class=\"tcc-hint\">Text and case are encoded in the URL hash — nothing is sent to a server.</p>\n      </section>\n\n      <section style=\"background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;\">\n        <p style=\"margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;\">\n          <strong>Privacy:</strong> 100% client-side. All conversion happens in your browser — nothing is uploaded or stored on a server.\n        </p>\n      </section>\n    </div>`;

  const q = (s) => container.querySelector(s);
  const caseSel = q('#tcc-case');
  const textIn = q('#tcc-text');
  const resultOut = q('#tcc-result-out');
  const emptyOut = q('#tcc-empty');
  const statsOut = q('#tcc-stats');
  const linkOut = q('#tcc-link-out');

  caseSel.value = state.case;
  textIn.value = state.text;

  const saveState = () => {
    localStorage.setItem('tcc:state', JSON.stringify({ text: textIn.value, case: caseSel.value, version: 1 }));
  };

  const render = () => {
    const text = textIn.value;
    const converted = convert(text, caseSel.value);
    const hasText = text.length > 0;
    resultOut.style.display = hasText ? '' : 'none';
    emptyOut.style.display = hasText ? 'none' : '';
    resultOut.textContent = converted;

    const chars = text.length;
    const charsNoSpaces = text.replace(/\\s/g, '').length;
    const words = text.trim() === '' ? 0 : text.trim().split(/\\s+/).length;
    const lines = text.split('\\n').length;
    statsOut.textContent = `${chars} characters (${charsNoSpaces} without spaces) \\u00b7 ${words} words \\u00b7 ${lines} lines`;

    const hash = '#text=' + encodeURIComponent(text) + '&case=' + encodeURIComponent(caseSel.value);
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
    if (params.case) caseSel.value = params.case;
    if (params.text !== undefined) textIn.value = params.text;
  };

  const wired = () => {
    [caseSel, textIn].forEach((el) => {
      const ev = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(ev, render);
    });
    q('#tcc-copy').onclick = () => {
      const converted = convert(textIn.value, caseSel.value);
      if (textIn.value.length > 0) copyText(converted, q('#tcc-copy'));
    };
    q('#tcc-download').onclick = () => {
      if (textIn.value.length > 0) downloadText(convert(textIn.value, caseSel.value), 'converted-text.txt');
    };
    q('#tcc-clear').onclick = () => {
      textIn.value = '';
      render();
    };
    q('#tcc-link-copy').onclick = () => copyText(linkOut.textContent, q('#tcc-link-copy'));
  };

  applyHash();
  wired();
  render();
}
