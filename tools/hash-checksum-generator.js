/*
 * Hash & Checksum Generator — 100% client-side.
 * Generates MD5, SHA-1, SHA-256, SHA-384 and SHA-512 digests for text and
 * files entirely in the browser (Web Crypto API + a local MD5 implementation).
 * Nothing is uploaded, nothing leaves your device.
 * No dynamic code execution, no unsanitized innerHTML with user input.
 */

/* TextEncoder created lazily so the module loads cleanly even in test
 * environments where the global isn't defined until first use. */
let _textEnc;
const textEncoder = () => _textEnc || (_textEnc = new TextEncoder());

/* ---------- MD5 (RFC 1321, pure JS — Web Crypto has no MD5) ---------- */
const md5Rotl = (x, c) => (x << c) | (x >>> (32 - c));
const md5Cmn = (q, a, b, x, s, t) => {
  return md5Rotl((a + q + x + t) | 0, s) + b;
};
const md5Ff = (a, b, c, d, x, s, t) => md5Cmn((b & c) | (~b & d), a, b, x, s, t);
const md5Gg = (a, b, c, d, x, s, t) => md5Cmn((b & d) | (c & ~d), a, b, x, s, t);
const md5Hh = (a, b, c, d, x, s, t) => md5Cmn(b ^ c ^ d, a, b, x, s, t);
const md5Ii = (a, b, c, d, x, s, t) => md5Cmn(c ^ (b | ~d), a, b, x, s, t);

const md5Core = (x, len) => {
  x[len >> 5] |= 0x80 << (len % 32);
  x[(((len + 64) >>> 9) << 4) + 14] = len;
  let a = 1732584193, b = -271733879, c = -1732584194, d = 271733878;
  for (let i = 0; i < x.length; i += 16) {
    const olda = a, oldb = b, oldc = c, oldd = d;
    a = md5Ff(a, b, c, d, x[i + 0], 7, -680876936);
    d = md5Ff(d, a, b, c, x[i + 1], 12, -389564586);
    c = md5Ff(c, d, a, b, x[i + 2], 17, 606105819);
    b = md5Ff(b, c, d, a, x[i + 3], 22, -1044525330);
    a = md5Ff(a, b, c, d, x[i + 4], 7, -176418897);
    d = md5Ff(d, a, b, c, x[i + 5], 12, 1200080426);
    c = md5Ff(c, d, a, b, x[i + 6], 17, -1473231341);
    b = md5Ff(b, c, d, a, x[i + 7], 22, -45705983);
    a = md5Ff(a, b, c, d, x[i + 8], 7, 1770035416);
    d = md5Ff(d, a, b, c, x[i + 9], 12, -1958414417);
    c = md5Ff(c, d, a, b, x[i + 10], 17, -42063);
    b = md5Ff(b, c, d, a, x[i + 11], 22, -1990404162);
    a = md5Ff(a, b, c, d, x[i + 12], 7, 1804603682);
    d = md5Ff(d, a, b, c, x[i + 13], 12, -40341101);
    c = md5Ff(c, d, a, b, x[i + 14], 17, -1502002290);
    b = md5Ff(b, c, d, a, x[i + 15], 22, 1236535329);
    a = md5Gg(a, b, c, d, x[i + 1], 5, -165796510);
    d = md5Gg(d, a, b, c, x[i + 6], 9, -1069501632);
    c = md5Gg(c, d, a, b, x[i + 11], 14, 643717713);
    b = md5Gg(b, c, d, a, x[i + 0], 20, -373897302);
    a = md5Gg(a, b, c, d, x[i + 5], 5, -701558691);
    d = md5Gg(d, a, b, c, x[i + 10], 9, 38016083);
    c = md5Gg(c, d, a, b, x[i + 15], 14, -660478335);
    b = md5Gg(b, c, d, a, x[i + 4], 20, -405537848);
    a = md5Gg(a, b, c, d, x[i + 9], 5, 568446438);
    d = md5Gg(d, a, b, c, x[i + 14], 9, -1019803690);
    c = md5Gg(c, d, a, b, x[i + 3], 14, -187363961);
    b = md5Gg(b, c, d, a, x[i + 8], 20, 116353150);
    a = md5Gg(a, b, c, d, x[i + 13], 5, -1444681467);
    d = md5Gg(d, a, b, c, x[i + 2], 9, -51403784);
    c = md5Gg(c, d, a, b, x[i + 7], 14, 1735328473);
    b = md5Gg(b, c, d, a, x[i + 12], 20, -1926607734);
    a = md5Hh(a, b, c, d, x[i + 5], 4, -378558);
    d = md5Hh(d, a, b, c, x[i + 8], 11, -2022574463);
    c = md5Hh(c, d, a, b, x[i + 11], 16, 1839030562);
    b = md5Hh(b, c, d, a, x[i + 14], 23, -35309556);
    a = md5Hh(a, b, c, d, x[i + 1], 4, -1530992060);
    d = md5Hh(d, a, b, c, x[i + 4], 11, 1272893353);
    c = md5Hh(c, d, a, b, x[i + 7], 16, -155497632);
    b = md5Hh(b, c, d, a, x[i + 10], 23, -1094730640);
    a = md5Hh(a, b, c, d, x[i + 13], 4, 681279174);
    d = md5Hh(d, a, b, c, x[i + 0], 11, -358537222);
    c = md5Hh(c, d, a, b, x[i + 3], 16, -722521979);
    b = md5Hh(b, c, d, a, x[i + 6], 23, 76029189);
    a = md5Hh(a, b, c, d, x[i + 9], 4, -640364487);
    d = md5Hh(d, a, b, c, x[i + 12], 11, -421815835);
    c = md5Hh(c, d, a, b, x[i + 15], 16, 530742520);
    b = md5Hh(b, c, d, a, x[i + 2], 23, -995338651);
    a = md5Ii(a, b, c, d, x[i + 0], 6, -198630844);
    d = md5Ii(d, a, b, c, x[i + 7], 10, 1126891415);
    c = md5Ii(c, d, a, b, x[i + 14], 15, -1416354905);
    b = md5Ii(b, c, d, a, x[i + 5], 21, -57434055);
    a = md5Ii(a, b, c, d, x[i + 12], 6, 1700485571);
    d = md5Ii(d, a, b, c, x[i + 3], 10, -1894986606);
    c = md5Ii(c, d, a, b, x[i + 10], 15, -1051523);
    b = md5Ii(b, c, d, a, x[i + 1], 21, -2054922799);
    a = md5Ii(a, b, c, d, x[i + 8], 6, 1873313359);
    d = md5Ii(d, a, b, c, x[i + 15], 10, -30611744);
    c = md5Ii(c, d, a, b, x[i + 6], 15, -1560198380);
    b = md5Ii(b, c, d, a, x[i + 13], 21, 1309151649);
    a = md5Ii(a, b, c, d, x[i + 4], 6, -145523070);
    d = md5Ii(d, a, b, c, x[i + 11], 10, -1120210379);
    c = md5Ii(c, d, a, b, x[i + 2], 15, 718787259);
    b = md5Ii(b, c, d, a, x[i + 9], 21, -343485551);
    a = (a + olda) | 0;
    b = (b + oldb) | 0;
    c = (c + oldc) | 0;
    d = (d + oldd) | 0;
  }
  return [a, b, c, d];
};

const md5StrToBytes = (str) => {
  const bytes = textEncoder().encode(str);
  const n = bytes.length;
  const words = [];
  for (let i = 0; i < n; i += 1) words[i >> 2] |= bytes[i] << ((3 - (i % 4)) * 8);
  return { words, len: n * 8 };
};

const md5Hex = (str) => {
  const { words, len } = md5StrToBytes(str);
  const res = md5Core(words, len);
  const hex = [];
  for (let i = 0; i < 4; i += 1) {
    const v = res[i];
    for (let j = 0; j < 4; j += 1) hex.push(((v >>> (j * 8)) & 0xff).toString(16).padStart(2, '0'));
  }
  return hex.join('');
};

/* ---------- SHA via Web Crypto ---------- */
const ALGOS = [
  { id: 'md5', label: 'MD5', crypto: false },
  { id: 'sha1', label: 'SHA-1', crypto: true },
  { id: 'sha256', label: 'SHA-256', crypto: true },
  { id: 'sha384', label: 'SHA-384', crypto: true },
  { id: 'sha512', label: 'SHA-512', crypto: true }
];

const shaHex = async (alg, bytes) => {
  const buf = await crypto.subtle.digest(alg.toUpperCase(), bytes);
  const arr = Array.from(new Uint8Array(buf));
  return arr.map((b) => b.toString(16).padStart(2, '0')).join('');
};

const hashText = async (text, selected) => {
  const bytes = textEncoder().encode(text);
  const results = {};
  for (const algo of selected) {
    if (algo.id === 'md5') results[algo.id] = md5Hex(text);
    else results[algo.id] = await shaHex(algo.id, bytes);
  }
  return results;
};

const hashFile = async (file, selected) => {
  const ab = await file.arrayBuffer();
  const results = {};
  for (const algo of selected) {
    if (algo.id === 'md5') {
      // MD5 over file bytes via a view of the ArrayBuffer.
      const bytes = new Uint8Array(ab);
      const words = [];
      const len = bytes.length * 8;
      for (let i = 0; i < bytes.length; i += 1) words[i >> 2] |= bytes[i] << ((3 - (i % 4)) * 8);
      results[algo.id] = md5HexFromWords(words, len);
    } else {
      results[algo.id] = await shaHex(algo.id, ab);
    }
  }
  return results;
};

const md5HexFromWords = (words, len) => {
  const res = md5Core(words, len);
  const hex = [];
  for (let i = 0; i < 4; i += 1) {
    const v = res[i];
    for (let j = 0; j < 4; j += 1) hex.push(((v >>> (j * 8)) & 0xff).toString(16).padStart(2, '0'));
  }
  return hex.join('');
};

const formatBytes = (n) => {
  if (!n) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(n) / Math.log(k));
  return Number((n / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const escapeHtml = (s) => {
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
};

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;">
          <strong>Hash &amp; Checksum Generator</strong> — generate MD5, SHA-1, SHA-256, SHA-384 and SHA-512
          digests for text and files. 100% local — nothing is uploaded, nothing leaves your browser.
        </p>
      </section>

      <!-- Mode tabs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;">
        <div style="display:flex;border-bottom:1px solid var(--border-outer);border-radius:14px 14px 0 0;overflow:hidden;min-width:0;">
          <button id="hc-tab-text" class="cat-tab active" type="button" style="flex:1;border-radius:0;border:none;">Text Hash</button>
          <button id="hc-tab-file" class="cat-tab" type="button" style="flex:1;border-radius:0;border:none;">File Hash</button>
        </div>

        <div id="hc-text-panel" style="padding:18px;min-width:0;display:flex;flex-direction:column;gap:14px;">
          <label style="font-size:0.85rem;color:var(--muted);font-weight:600;">Enter text</label>
          <textarea id="hc-text-input" rows="5" style="width:100%;min-width:0;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;box-sizing:border-box;" placeholder="Type or paste text to hash..."></textarea>
          <div style="display:flex;gap:8px;flex-wrap:wrap;min-width:0;">
            <label style="display:flex;gap:6px;align-items:center;font-size:0.82rem;color:var(--muted);cursor:pointer;">
              <input id="hc-live" type="checkbox" checked /> Live update as you type
            </label>
            <button id="hc-hash-text" class="btn-primary" type="button">Generate Hashes</button>
          </div>
        </div>

        <div id="hc-file-panel" style="padding:18px;min-width:0;display:none;flex-direction:column;gap:14px;">
          <label style="font-size:0.85rem;color:var(--muted);font-weight:600;">Select file</label>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;min-width:0;">
            <label id="hc-file-label" style="flex:1 1 220px;min-width:0;border:1px dashed var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);padding:14px;text-align:center;cursor:pointer;font-size:0.88rem;">Choose a file</label>
            <input id="hc-file-input" type="file" style="display:none;" />
            <button id="hc-hash-file" class="btn-primary" type="button" style="flex:0 0 auto;">Generate Hashes</button>
          </div>
          <p id="hc-file-info" style="margin:0;font-size:0.8rem;color:var(--muted);min-height:1.1em;"></p>
        </div>
      </section>

      <!-- Algorithms -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          Algorithms
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;min-width:0;">
          ${ALGOS.map(
            (a) =>
              `<label style="display:flex;gap:8px;align-items:center;cursor:pointer;font-size:0.85rem;"><input type="checkbox" value="${a.id}" checked /> ${escapeHtml(a.label)}</label>`
          ).join('')}
        </div>
      </section>

      <!-- Output -->
      <section id="hc-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2" ry="2"/><path d="M16 11v1a4 4 0 0 1-8 0v-1a4 4 0 0 0 8 0z"/></svg>
          Results
        </h3>
        <div id="hc-results" style="display:grid;gap:8px;min-width:0;"></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;min-width:0;">
          <button id="hc-copy-all" type="button" style="flex:0 0 auto;padding:6px 12px;font-size:0.85rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Copy all results</button>
          <button id="hc-download" type="button" style="flex:0 0 auto;padding:6px 12px;font-size:0.85rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Download .txt</button>
        </div>
      </section>

      <!-- Verify / compare -->
      <section id="hc-verify-card" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6M12 14v-6"/></svg>
          Verify Checksum
        </h3>
        <p style="margin:0 0 10px;font-size:0.82rem;color:var(--muted);">Paste an expected hash to compare against the generated result.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0;">
          <input id="hc-expected" type="text" placeholder="Paste expected hash..." style="flex:1 1 260px;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          <button id="hc-verify" type="button" style="flex:0 0 auto;padding:8px 14px;font-size:0.88rem;">Verify</button>
        </div>
        <p id="hc-verify-result" style="margin:8px 0 0;font-size:0.85rem;min-height:1.1em;"></p>
      </section>

      <p id="hc-status" role="status" style="font-size:0.8rem;min-height:1.1em;margin:0;color:var(--muted);"></p>

      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <span class="badge-local">Web Crypto API</span>
        <span class="badge-local">MD5 (pure JS)</span>
        <span class="badge-local">Offline</span>
        <span class="badge-local">No ads or limits</span>
      </div>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#hc-status');
  const textInput = q('#hc-text-input');
  const liveCb = q('#hc-live');
  const hashTextBtn = q('#hc-hash-text');
  const fileLabel = q('#hc-file-label');
  const fileInput = q('#hc-file-input');
  const hashFileBtn = q('#hc-hash-file');
  const fileInfo = q('#hc-file-info');
  const outputCard = q('#hc-output-card');
  const resultsEl = q('#hc-results');
  const copyAllBtn = q('#hc-copy-all');
  const downloadBtn = q('#hc-download');
  const verifyInput = q('#hc-expected');
  const verifyBtn = q('#hc-verify');
  const verifyResult = q('#hc-verify-result');
  const tabText = q('#hc-tab-text');
  const tabFile = q('#hc-tab-file');
  const panelText = q('#hc-text-panel');
  const panelFile = q('#hc-file-panel');

  let lastResults = {};

  const selectedAlgos = () =>
    ALGOS.filter((a) => container.querySelector(`input[value="${a.id}"]`).checked);

  const setStatus = (msg, color) => {
    status.textContent = msg;
    status.style.color = color || 'var(--muted)';
  };

  const renderResults = (results) => {
    lastResults = results;
    resultsEl.innerHTML = '';
    for (const algo of selectedAlgos()) {
      const value = results[algo.id] || '';
      const row = document.createElement('div');
      row.style.cssText =
        'display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:10px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);min-width:0;';
      const left = document.createElement('div');
      left.style.cssText = 'display:flex;align-items:center;gap:10px;min-width:0;';
      const badge = document.createElement('span');
      badge.style.cssText =
        'font-size:0.72rem;font-weight:700;padding:2px 8px;border-radius:999px;background:color-mix(in srgb, var(--cat-color,var(--accent)) 12%, var(--surface));color:var(--cat-color,var(--accent));white-space:nowrap;';
      badge.textContent = algo.label.toUpperCase();
      const name = document.createElement('span');
      name.style.cssText = 'color:var(--muted);font-size:0.82rem;min-width:0;';
      name.textContent = algo.label;
      left.appendChild(badge);
      left.appendChild(name);
      const right = document.createElement('div');
      right.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-width:0;';
      const code = document.createElement('code');
      code.style.cssText =
        'font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.85rem;color:var(--text);word-break:break-all;min-width:0;overflow-wrap:anywhere;';
      code.textContent = value;
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.textContent = 'Copy';
      copyBtn.style.cssText =
        'padding:4px 10px;font-size:0.78rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--surface);color:var(--text);cursor:pointer;flex:0 0 auto;';
      copyBtn.onclick = () => copyText(value, copyBtn);
      right.appendChild(code);
      right.appendChild(copyBtn);
      row.appendChild(left);
      row.appendChild(right);
      resultsEl.appendChild(row);
    }
    outputCard.style.display = '';
  };

  const copyText = async (text, btn) => {
    if (!text) return;
    try {
      if (navigator.clipboard && window.isSecureContext !== false) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      setStatus('Copied to clipboard.', 'var(--badge-text, #065f46)');
      if (btn) {
        const old = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(() => { btn.textContent = old; }, 1000);
      }
    } catch (err) {
      setStatus('Copy blocked — select the text and press Ctrl+C.', '#ef4444');
    }
  };

  const doHashText = async () => {
    const text = textInput.value;
    if (!text.trim()) {
      setStatus('Enter some text first.', '#ef4444');
      return;
    }
    setStatus('Hashing…', 'var(--muted)');
    try {
      const results = await hashText(text, selectedAlgos());
      renderResults(results);
      setStatus('Done.', 'var(--badge-text, #065f46)');
    } catch (err) {
      setStatus('Hashing failed: ' + err.message, '#ef4444');
    }
  };

  const doHashFile = async (file) => {
    fileInfo.textContent = `${escapeHtml(file.name)} · ${formatBytes(file.size)}`;
    setStatus('Hashing file…', 'var(--muted)');
    try {
      const results = await hashFile(file, selectedAlgos());
      renderResults(results);
      setStatus('Done.', 'var(--badge-text, #065f46)');
    } catch (err) {
      setStatus('File hashing failed: ' + err.message, '#ef4444');
    }
  };

  hashTextBtn.onclick = doHashText;
  if (liveCb.checked) {
    textInput.addEventListener('input', () => {
      clearTimeout(window.__hcLiveTimer);
      window.__hcLiveTimer = setTimeout(doHashText, 300);
    });
  }

  fileLabel.onclick = () => fileInput.click();
  fileInput.onchange = (e) => {
    if (e.target.files && e.target.files[0]) doHashFile(e.target.files[0]);
  };
  hashFileBtn.onclick = () => fileInput.click();

  copyAllBtn.onclick = () => {
    const lines = [];
    for (const algo of selectedAlgos()) {
      if (lastResults[algo.id]) lines.push(`${algo.label.toUpperCase()}: ${lastResults[algo.id]}`);
    }
    if (lines.length) copyText(lines.join('\n'));
  };

  downloadBtn.onclick = () => {
    const lines = [];
    for (const algo of selectedAlgos()) {
      if (lastResults[algo.id]) lines.push(`${algo.label.toUpperCase()}: ${lastResults[algo.id]}`);
    }
    if (!lines.length) return;
    const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kilotools-hash-results.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  verifyBtn.onclick = () => {
    const expected = verifyInput.value.trim().toLowerCase();
    const generated = lastResults[selectedAlgos()[0]?.id || 'sha256'];
    if (!expected || !generated) {
      verifyResult.textContent = 'Generate a hash first, then paste the expected one.';
      verifyResult.style.color = '#ef4444';
      return;
    }
    const match = expected === generated.toLowerCase();
    verifyResult.textContent = match
      ? '✅ Match — the checksums are identical.'
      : '❌ Mismatch — the checksums do not match.';
    verifyResult.style.color = match ? 'var(--badge-text, #065f46)' : '#ef4444';
  };

  tabText.onclick = () => {
    tabText.classList.add('active'); tabFile.classList.remove('active');
    panelText.style.display = ''; panelFile.style.display = 'none';
  };
  tabFile.onclick = () => {
    tabFile.classList.add('active'); tabText.classList.remove('active');
    panelFile.style.display = ''; panelText.style.display = 'none';
  };

  // Initial hash
  doHashText();
}
