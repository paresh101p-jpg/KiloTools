/*
 * Base64 Encoder/Decoder — 100% client-side.
 * Encodes text to Base64 and decodes Base64 back to text, with full UTF-8
 * support via TextEncoder/TextDecoder. Live preview as you type, copy /
 * download / shareable link. Nothing uploads.
 * DOM APIs / textContent only; no innerHTML with user input.
 */

const MODES = [
  { key: 'encode', label: 'Encode to Base64' },
  { key: 'decode', label: 'Decode from Base64' }
];

function escHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function b64Encode(text) {
  const bytes = typeof TextEncoder !== 'undefined'
    ? new TextEncoder().encode(text)
    : Uint8Array.from(unescape(encodeURIComponent(text)), (c) => c.charCodeAt(0));
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function b64Decode(text) {
  let clean = String(text).replace(/[^A-Za-z0-9+/=]/g, '');
  if (clean.length % 4 !== 0) return null;
  let binary;
  try {
    binary = atob(clean);
  } catch (_) {
    return null;
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  try {
    return new TextDecoder().decode(bytes);
  } catch (_) {
    return binary; // fallback: raw decoded string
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
  const saved = localStorage.getItem('b64:state');
  let state = { text: '', mode: 'encode', version: 1 };
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.version === 1) state = { ...state, ...parsed };
    } catch (_) { /* ignore bad saved state */ }
  }

  const modeOpts = MODES.map(m => `<option value=\"${escHtml(m.key)}\">${escHtml(m.label)}</option>`).join('');

  container.innerHTML = `\n    <style>\n      .b64-wrap{display:grid;gap:14px;width:100%;min-width:0}\n      .b64-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;box-sizing:border-box}\n      .b64-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0}\n      .b64-col{flex:1 1 200px;min-width:0}\n      label{font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;}\n      select,input,textarea{width:100%;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;}\n      select{cursor:pointer;}\n      textarea{resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}\n      .b64-btn{padding:8px 14px;font-size:0.86rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;min-width:0}\n      .b64-btn.primary{background:var(--accent);color:#fff;border-color:transparent}\n      .b64-btn.secondary{background:var(--bg);border-color:var(--border-outer)}\n      .b64-btn.danger{background:#fee2e2;color:#991b1b;border-color:#fecaca}\n      .b64-result{background:#0b1120;border:1px solid var(--border-outer);border-radius:10px;padding:12px 14px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.86rem;line-height:1.5;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;position:relative}\n      .b64-empty{color:var(--muted);font-size:0.86rem;text-align:center;padding:30px 0;}\n      .b64-hint{font-size:0.78rem;color:var(--muted);margin-top:6px}\n      .b64-stats{font-size:0.78rem;color:var(--muted);margin-top:8px;display:flex;gap:16px;flex-wrap:wrap}\n      .b64-link{font-family:ui-monospace,monospace;font-size:0.8rem;word-break:break-all;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:8px 10px;min-width:0}\n      .b64-invalid{color:#dc2626;font-size:0.8rem;margin-top:6px;}\n      @media (max-width:480px){.b64-card{padding:12px}}\n    </style>\n    <div class=\"b64-wrap\">\n      <section class=\"b64-card\">\n        <p style=\"margin:0;color:var(--muted);font-size:0.88rem;line-height:1.55;\">\n          <strong>Base64 Encoder/Decoder</strong> — encode text to Base64 or decode Base64 back to text.\n          Full UTF-8 support, live preview as you type. 100% local, nothing uploads.\n        </p>\n      </section>\n\n      <section class=\"b64-card\">\n        <div class=\"b64-row\">\n          <div class=\"b64-col\">\n            <label>Mode</label>\n            <select id=\"b64-mode\">${modeOpts}</select>\n          </div>\n        </div>\n        <div class=\"b64-row\" style=\"margin-top:10px;\">\n          <div class=\"b64-col\">\n            <label>Input text</label>\n            <textarea id=\"b64-text\" rows=\"5\" placeholder=\"Paste text or Base64 here...\">${escHtml(state.text)}</textarea>\n            <p id=\"b64-invalid\" class=\"b64-invalid\" style=\"display:none;\">Invalid Base64 input.</p>\n          </div>\n        </div>\n        <div class=\"b64-row\" style=\"margin-top:10px;\">\n          <button id=\"b64-copy\" class=\"b64-btn primary\">Copy result</button>\n          <button id=\"b64-download\" class=\"b64-btn secondary\">Download .txt</button>\n          <button id=\"b64-clear\" class=\"b64-btn danger\">Clear</button>\n        </div>\n        <p id=\"b64-stats\" class=\"b64-stats\"></p>\n        <p class=\"b64-hint\">Tip: Base64 is commonly used for embedding images in HTML/CSS, email attachments and encoding binary data in text formats.</p>\n      </section>\n\n      <section class=\"b64-card\">\n        <div id=\"b64-result-out\" class=\"b64-result\" style=\"display:none;\"></div>\n        <div id=\"b64-empty\" class=\"b64-empty\">Type or paste something above to see the result.</div>\n      </section>\n\n      <section class=\"b64-card\">\n        <p style=\"margin:0 0 8px;color:var(--muted);font-size:0.86rem;\">Share this exact input and mode via link:</p>\n        <div class=\"b64-link\" id=\"b64-link-out\">${location.origin}${location.pathname}</div>\n        <div class=\"b64-row\" style=\"margin-top:10px;\">\n          <button id=\"b64-link-copy\" class=\"b64-btn secondary\">Copy link</button>\n        </div>\n        <p class=\"b64-hint\">Input and mode are encoded in the URL hash — nothing is sent to a server.</p>\n      </section>\n\n      <section style=\"background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;\">\n        <p style=\"margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;\">\n          <strong>Privacy:</strong> 100% client-side. All encoding/decoding happens in your browser — nothing is uploaded or stored on a server.\n        </p>\n      </section>\n    </div>`;

  const q = (s) => container.querySelector(s);
  const modeSel = q('#b64-mode');
  const textIn = q('#b64-text');
  const invalidOut = q('#b64-invalid');
  const resultOut = q('#b64-result-out');
  const emptyOut = q('#b64-empty');
  const statsOut = q('#b64-stats');
  const linkOut = q('#b64-link-out');

  modeSel.value = state.mode;
  textIn.value = state.text;

  const saveState = () => {
    localStorage.setItem('b64:state', JSON.stringify({ text: textIn.value, mode: modeSel.value, version: 1 }));
  };

  const render = () => {
    const text = textIn.value;
    const mode = modeSel.value;
    let result = null;
    let invalid = false;
    if (mode === 'encode') {
      result = b64Encode(text);
    } else {
      result = b64Decode(text);
      if (result === null) invalid = true;
    }
    const hasText = text.length > 0;
    resultOut.style.display = hasText ? '' : 'none';
    emptyOut.style.display = hasText ? 'none' : '';
    invalidOut.style.display = invalid ? '' : 'none';
    resultOut.textContent = result === null ? '' : result;

    statsOut.textContent = `${text.length} characters input \\u00b7 ${result === null ? 0 : result.length} characters output`;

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
    q('#b64-copy').onclick = () => {
      if (textIn.value.length > 0) copyText(resultOut.textContent, q('#b64-copy'));
    };
    q('#b64-download').onclick = () => {
      if (textIn.value.length > 0 && resultOut.textContent.length > 0) {
        downloadText(resultOut.textContent, modeSel.value === 'encode' ? 'encoded-base64.txt' : 'decoded-text.txt');
      }
    };
    q('#b64-clear').onclick = () => {
      textIn.value = '';
      render();
    };
    q('#b64-link-copy').onclick = () => copyText(linkOut.textContent, q('#b64-link-copy'));
  };

  applyHash();
  wired();
  render();
}
