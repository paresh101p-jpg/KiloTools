/*
 * Base64 Encode & Decode — 100% client-side.
 * Encodes and decodes text or files to/from Base64 (standard or URL-safe,
 * RFC 4648), with character-set selection (UTF-8, UTF-16, ISO-8859-1),
 * multiple output formats (plain, data URI, hexadecimal, byte array),
 * controllable line wrapping, file encode/decode and copy/download — all in
 * your browser. Nothing ever leaves your device.
 */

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

function downloadBytes(bytes, name, mime) {
  try {
    const url = URL.createObjectURL(new Blob([bytes], { type: mime || 'application/octet-stream' }));
    const a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
  } catch (_) { /* download blocked */ }
}

/* ---------------- byte helpers ---------------- */
function utf8Bytes(text) {
  if (typeof TextEncoder === 'function') return Array.from(new TextEncoder().encode(String(text)));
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
function utf8FromBytes(bytes) {
  if (typeof TextDecoder === 'function') return new TextDecoder().decode(new Uint8Array(bytes));
  let out = '';
  for (let i = 0; i < bytes.length;) {
    const b = bytes[i++];
    if (b < 0x80) { out += String.fromCharCode(b); continue; }
    if ((b & 0xe0) === 0xc0) { out += String.fromCodePoint(((b & 0x1f) << 6) | (bytes[i++] & 0x3f)); continue; }
    if ((b & 0xf0) === 0xe0) { out += String.fromCodePoint(((b & 0x0f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f)); continue; }
    out += String.fromCodePoint(((b & 0x07) << 18) | ((bytes[i++] & 0x3f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f));
  }
  return out;
}
function isoBytes(text) {
  return [...String(text)].map((ch) => Math.min(255, ch.codePointAt(0)));
}
function isoFromBytes(bytes) { return String.fromCharCode.apply(null, bytes); }
function utf16Bytes(text) {
  const out = [];
  for (const ch of String(text)) {
    const cp = ch.codePointAt(0);
    out.push(cp & 0xff, (cp >> 8) & 0xff);
  }
  return out;
}
function utf16FromBytes(bytes) {
  const out = [];
  for (let i = 0; i + 1 < bytes.length; i += 2) out.push(String.fromCharCode(bytes[i] | (bytes[i + 1] << 8)));
  return out.join('');
}

const BYTES_FOR = {
  'utf-8': utf8Bytes,
  'utf-16': utf16Bytes,
  'iso-8859-1': isoBytes
};
const FROM_BYTES_FOR = {
  'utf-8': utf8FromBytes,
  'utf-16': utf16FromBytes,
  'iso-8859-1': isoFromBytes
};
const CHARSET_LABEL = {
  'utf-8': 'UTF-8',
  'utf-16': 'UTF-16',
  'iso-8859-1': 'ISO-8859-1'
};
const DATA_URI_CHARSET = { 'utf-8': 'UTF-8', 'utf-16': 'UTF-16', 'iso-8859-1': 'ISO-8859-1' };

/* ---------------- base64 core ---------------- */
const B64_STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const B64_URL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function atobToBytes(str) {
  const bin = atob(str);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return Array.from(bytes);
}

function base64EncodeBytes(bytes, urlSafe, wrap) {
  const alpha = urlSafe ? B64_URL : B64_STD;
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i], b1 = bytes[i + 1], b2 = bytes[i + 2];
    out += alpha[b0 >> 2];
    out += alpha[((b0 & 3) << 4) | (b1 >> 4)];
    if (i + 1 >= bytes.length) { out += '='; }
    else {
      out += alpha[((b1 & 0xf) << 2) | (b2 >> 6)];
      if (i + 2 >= bytes.length) { out += '='; }
      else { out += alpha[b2 & 0x3f]; }
    }
  }
  if (urlSafe) out = out.replace(/=/g, '');
  if (wrap && wrap > 0) {
    let wrapped = '';
    for (let i = 0; i < out.length; i += wrap) wrapped += (i ? '\n' : '') + out.slice(i, i + wrap);
    out = wrapped;
  }
  return out;
}

function base64DecodeToBytes(str, urlSafe) {
  let s = String(str).replace(/\s/g, '');
  if (urlSafe) s = s.replace(/-/g, '+').replace(/_/g, '/');
  s = s.replace(/[^A-Za-z0-9+\/=]/g, '');
  while (s.length % 4) s += '=';
  try { return atobToBytes(s); } catch (e) { throw new Error('Invalid Base64 string.'); }
}

function encodeText(text, charset, urlSafe, wrap, outFormat) {
  const bytes = BYTES_FOR[charset](text);
  const b64 = base64EncodeBytes(bytes, urlSafe, wrap);
  if (outFormat === 'plain') return b64;
  if (outFormat === 'datauri') return `data:text/plain;charset=${DATA_URI_CHARSET[charset]};base64,${b64.replace(/\n/g, '')}`;
  if (outFormat === 'hex') return bytes.map((b) => b.toString(16).padStart(2, '0')).join(' ');
  if (outFormat === 'bytes') return bytes.join(', ');
  return b64;
}

function decodeText(str, charset, urlSafe, outFormat) {
  const bytes = base64DecodeToBytes(str, urlSafe);
  if (outFormat === 'plain') return FROM_BYTES_FOR[charset](bytes);
  if (outFormat === 'hex') return bytes.map((b) => b.toString(16).padStart(2, '0')).join(' ');
  if (outFormat === 'bytes') return bytes.join(', ');
  return FROM_BYTES_FOR[charset](bytes);
}

/* ---------------- UI ---------------- */
export function mount(container) {
  container.innerHTML = `
    <style>
      .b6-wrap{display:grid;gap:14px;width:100%;min-width:0}
      .b6-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;box-sizing:border-box}
      .b6-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0}
      .b6-tab{padding:8px 14px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.84rem;cursor:pointer;min-width:0}
      .b6-tab.active{background:var(--accent);color:#fff;border-color:transparent}
      .b6-panel{display:none;margin-top:12px;min-width:0}
      .b6-panel.active{display:block}
      .b6-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0}
      .b6-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
      .b6-pre{margin:0;padding:14px 16px;border-radius:10px;background:#0b1120;color:#e2e8f0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.82rem;line-height:1.55;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;max-height:45vh}
      .b6-stat{background:var(--surface);border:1px solid var(--border-outer);border-radius:10px;padding:8px 12px;min-width:0;flex:1 1 100px}
      .b6-stat b{display:block;font-size:1rem}
      .b6-out-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:14px 0 8px;min-width:0}
      .b6-table{width:100%;border-collapse:collapse;font-size:0.78rem;display:block;overflow:auto;max-height:45vh;min-width:0}
      .b6-table th,.b6-table td{border-bottom:1px solid var(--border-outer);padding:6px 8px;text-align:left;vertical-align:top;word-break:break-word}
      .b6-table th{position:sticky;top:0;background:var(--surface);color:var(--muted);font-size:0.72rem;white-space:nowrap}
      .b6-chip{padding:5px 9px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.75rem;cursor:pointer;font-family:ui-monospace,monospace;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .b6-drop{border:2px dashed var(--border-outer);border-radius:10px;padding:16px;text-align:center;background:var(--bg);color:var(--muted);min-width:0}
      @media (max-width:480px){.b6-card{padding:12px}.b6-tab{padding:7px 11px;font-size:0.8rem}}
    </style>
    <div class="b6-wrap">

      <section class="b6-card">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.55;">
          <strong>Base64 Encode &amp; Decode</strong> — convert text to and from Base64 (standard or URL-safe,
          RFC 4648), pick UTF-8 / UTF-16 / ISO-8859-1, choose output formats, control line wrapping, and
          encode or decode whole files — all 100% local in your browser.
        </p>
      </section>

      <section class="b6-card">
        <div class="b6-tabs" role="tablist" aria-label="Base64 views">
          <button class="b6-tab active" data-tab="encode" role="tab" aria-selected="true">Encode</button>
          <button class="b6-tab" data-tab="decode" role="tab" aria-selected="false">Decode</button>
          <button class="b6-tab" data-tab="files" role="tab" aria-selected="false">Files</button>
        </div>

        <!-- Encode -->
        <div class="b6-panel active" data-panel="encode">
          <textarea id="b64-input" rows="6" placeholder="Paste text to Base64-encode…" style="width:100%;min-width:0;padding:10px;margin-top:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
          <div class="b6-row" style="margin-top:10px;">
            <select id="b64-charset" aria-label="Character set" style="padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;max-width:100%;">
              <option value="utf-8">UTF-8</option>
              <option value="utf-16">UTF-16</option>
              <option value="iso-8859-1">ISO-8859-1</option>
            </select>
            <select id="b64-format" aria-label="Output format" style="padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;max-width:100%;">
              <option value="plain">Plain Base64</option>
              <option value="datauri">Data URI</option>
              <option value="hex">Hexadecimal</option>
              <option value="bytes">Byte array</option>
            </select>
            <select id="b64-wrap" aria-label="Line wrapping" style="padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;max-width:100%;">
              <option value="0">No line breaks</option>
              <option value="76">Every 76 chars (MIME)</option>
              <option value="64">Every 64 chars</option>
              <option value="128">Every 128 chars</option>
            </select>
            <label style="font-size:0.82rem;color:var(--muted);display:inline-flex;align-items:center;gap:6px;">
              <input id="b64-urlsafe" type="checkbox"> URL-safe Base64 (RFC 4648)
            </label>
          </div>
          <div class="b6-row" style="margin-top:10px;">
            <button id="b64-encode" class="btn-primary" style="padding:8px 14px;font-size:0.86rem;">Encode</button>
            <button id="b64-swap" class="btn-ghost" style="padding:8px 14px;font-size:0.86rem;">Swap</button>
            <button id="b64-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.86rem;">Try a sample</button>
            <button id="b64-clear" class="btn-ghost" style="padding:8px 14px;font-size:0.86rem;">Clear</button>
          </div>
          <p id="b64-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;word-break:break-word;"></p>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;min-width:0;">
            <div class="b6-stat"><span style="font-size:0.74rem;color:var(--muted);">Input chars</span><b id="b64-in-chars">0</b></div>
            <div class="b6-stat"><span style="font-size:0.74rem;color:var(--muted);">Input bytes</span><b id="b64-in-bytes">0</b></div>
            <div class="b6-stat"><span style="font-size:0.74rem;color:var(--muted);">Output chars</span><b id="b64-out-chars">0</b></div>
            <div class="b6-stat"><span style="font-size:0.74rem;color:var(--muted);">Charset</span><b id="b64-charset-stat" style="font-size:0.85rem;">UTF-8</b></div>
          </div>

          <div class="b6-out-head">
            <h3 style="margin:0;font-size:1rem;">Result</h3>
            <div class="b6-row">
              <button id="b64-copy" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">Copy</button>
              <button id="b64-download" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">Download</button>
            </div>
          </div>
          <pre id="b64-output" class="b6-pre" style="display:none;"></pre>
          <p id="b64-empty" style="margin:0;color:var(--muted);font-size:0.84rem;">Encoded text appears here.</p>

          <div style="margin-top:12px;min-width:0;">
            <div style="font-size:0.76rem;color:var(--muted);margin-bottom:6px;">Quick examples</div>
            <div class="b6-row">
              <button class="b6-chip" data-sample="Hello Tools Maya — 100% local &amp; private">Hello Tools Maya</button>
              <button class="b6-chip" data-sample="{"name":"Tools Maya","live":true}">JSON object</button>
              <button class="b6-chip" data-sample="data:image/png;base64,already-encoded">Data URI payload</button>
            </div>
          </div>
        </div>

        <!-- Decode -->
        <div class="b6-panel" data-panel="decode">
          <textarea id="b64-decode-input" rows="6" placeholder="Paste Base64 to decode…" style="width:100%;min-width:0;padding:10px;margin-top:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
          <div class="b6-row" style="margin-top:10px;">
            <select id="b64-decode-charset" aria-label="Character set" style="padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;max-width:100%;">
              <option value="utf-8">UTF-8</option>
              <option value="utf-16">UTF-16</option>
              <option value="iso-8859-1">ISO-8859-1</option>
            </select>
            <select id="b64-decode-format" aria-label="Output format" style="padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;max-width:100%;">
              <option value="plain">Plain text</option>
              <option value="hex">Hexadecimal</option>
              <option value="bytes">Byte array</option>
            </select>
            <label style="font-size:0.82rem;color:var(--muted);display:inline-flex;align-items:center;gap:6px;">
              <input id="b64-decode-urlsafe" type="checkbox"> URL-safe Base64 (RFC 4648)
            </label>
          </div>
          <div class="b6-row" style="margin-top:10px;">
            <button id="b64-decode" class="btn-primary" style="padding:8px 14px;font-size:0.86rem;">Decode</button>
            <button id="b64-decode-swap" class="btn-ghost" style="padding:8px 14px;font-size:0.86rem;">Swap</button>
            <button id="b64-decode-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.86rem;">Try a sample</button>
            <button id="b64-decode-clear" class="btn-ghost" style="padding:8px 14px;font-size:0.86rem;">Clear</button>
          </div>
          <p id="b64-decode-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;word-break:break-word;"></p>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;min-width:0;">
            <div class="b6-stat"><span style="font-size:0.74rem;color:var(--muted);">Input chars</span><b id="b64-dec-in-chars">0</b></div>
            <div class="b6-stat"><span style="font-size:0.74rem;color:var(--muted);">Decoded bytes</span><b id="b64-dec-bytes">0</b></div>
            <div class="b6-stat"><span style="font-size:0.74rem;color:var(--muted);">Output chars</span><b id="b64-dec-out-chars">0</b></div>
          </div>

          <div class="b6-out-head">
            <h3 style="margin:0;font-size:1rem;">Result</h3>
            <div class="b6-row">
              <button id="b64-decode-copy" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">Copy</button>
              <button id="b64-decode-download" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">Download</button>
            </div>
          </div>
          <pre id="b64-decode-output" class="b6-pre" style="display:none;"></pre>
          <p id="b64-decode-empty" style="margin:0;color:var(--muted);font-size:0.84rem;">Decoded text appears here.</p>

          <div style="margin-top:12px;min-width:0;">
            <div style="font-size:0.76rem;color:var(--muted);margin-bottom:6px;">Quick examples</div>
            <div class="b6-row">
              <button class="b6-chip" data-decode="SGVsbG8gS2lsbFRvb2xzIC0gMTAwJSBsb2NhbCAmIHByaXZhdGU=">Hello Tools Maya…</button>
              <button class="b6-chip" data-decode="eyJuYW1lIjoiS2lsbFRvb2xzIiwibGl2ZSI6dHJ1ZX0=">JSON object</button>
              <button class="b6-chip" data-decode="SGVsbG8tV29ybGQ-_urlsafe">URL-safe sample</button>
            </div>
          </div>
        </div>

        <!-- Files -->
        <div class="b6-panel" data-panel="files">
          <div style="margin:12px 0 8px;min-width:0;">
            <div class="b6-drop" id="b64-drop-zone">
              <p style="margin:0 0 8px;font-size:0.86rem;"><strong>Encode any file</strong> (image, PDF, document — stays in your browser)</p>
              <label id="b64-file-label" style="cursor:pointer;font-size:0.9rem;">Choose file…<input id="b64-file" type="file" style="display:none;"></label>
            </div>
            <div id="b64-file-info" style="margin-top:10px;font-size:0.84rem;color:var(--muted);min-width:0;"></div>
            <div class="b6-row" style="margin-top:10px;">
              <button id="b64-encode-file" class="btn-primary" style="padding:8px 14px;font-size:0.86rem;">Encode file → Base64</button>
            </div>
            <div style="margin-top:10px;min-width:0;">
              <pre id="b64-file-out" class="b6-pre" style="display:none;"></pre>
              <div class="b6-row" style="margin-top:8px;">
                <button id="b64-file-copy" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">Copy</button>
                <button id="b64-file-download" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">Download .b64.txt</button>
              </div>
            </div>
          </div>

          <div style="border-top:1px solid var(--border-outer);margin-top:14px;padding-top:14px;min-width:0;">
            <p style="margin:0 0 8px;font-size:0.86rem;"><strong>Decode Base64 → download as file</strong></p>
            <textarea id="b64-decode-file-input" rows="4" placeholder="Paste Base64 here…" style="width:100%;min-width:0;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
            <div class="b6-row" style="margin-top:10px;">
              <input id="b64-out-name" type="text" placeholder="document.pdf" style="flex:1 1 200px;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;box-sizing:border-box;">
              <select id="b64-out-mime" style="padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;max-width:100%;">
                <option value="application/octet-stream">Auto (application/octet-stream)</option>
                <option value="image/png">image/png</option>
                <option value="image/jpeg">image/jpeg</option>
                <option value="image/webp">image/webp</option>
                <option value="application/pdf">application/pdf</option>
                <option value="text/plain">text/plain</option>
              </select>
            </div>
            <div class="b6-row" style="margin-top:10px;">
              <button id="b64-decode-file" class="btn-primary" style="padding:8px 14px;font-size:0.86rem;">Decode → Download file</button>
            </div>
          </div>
        </div>
      </section>

      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> 100% client-side. Files are read with FileReader in memory only — nothing is uploaded,
          nothing is stored, and refreshing clears everything.
        </p>
      </section>

    </div>`;

  const q = (s) => container.querySelector(s);

  /* encode panel */
  const encInput = q('#b64-input');
  const encOutput = q('#b64-output');
  const encEmpty = q('#b64-empty');
  const encErr = q('#b64-error');
  const encCharset = q('#b64-charset');
  const encFormat = q('#b64-format');
  const encWrap = q('#b64-wrap');
  const encUrlSafe = q('#b64-urlsafe');

  /* decode panel */
  const decInput = q('#b64-decode-input');
  const decOutput = q('#b64-decode-output');
  const decEmpty = q('#b64-decode-empty');
  const decErr = q('#b64-decode-error');
  const decCharset = q('#b64-decode-charset');
  const decFormat = q('#b64-decode-format');
  const decUrlSafe = q('#b64-decode-urlsafe');

  let lastEncoded = '';
  let lastDecoded = '';
  let lastFileName = '';
  let lastFileBytes = null;

  const showError = (el, msg) => { el.textContent = msg; el.style.display = ''; };
  const clearError = (el) => { el.style.display = 'none'; };

  /* ---------- shared compute ---------- */
  const computeEncode = (save) => {
    clearError(encErr);
    const text = encInput.value || '';
    q('#b64-in-chars').textContent = String(text.length);
    q('#b64-in-bytes').textContent = String(utf8Bytes(text).length);
    q('#b64-charset-stat').textContent = CHARSET_LABEL[encCharset.value];
    if (!text.trim()) {
      lastEncoded = '';
      encOutput.textContent = ''; encOutput.style.display = 'none';
      encEmpty.style.display = ''; encEmpty.textContent = 'Encoded text appears here.';
      q('#b64-out-chars').textContent = '0';
      return '';
    }
    try {
      const out = encodeText(text, encCharset.value, encUrlSafe.checked, Number(encWrap.value), encFormat.value);
      lastEncoded = out;
      encOutput.textContent = out;
      encOutput.style.display = '';
      encEmpty.style.display = 'none';
      q('#b64-out-chars').textContent = String(out.length);
      return out;
    } catch (e) {
      lastEncoded = '';
      encOutput.textContent = ''; encOutput.style.display = 'none';
      encEmpty.style.display = '';
      encEmpty.textContent = 'Encoding failed.';
      showError(encErr, String(e.message || 'Could not encode.'));
      q('#b64-out-chars').textContent = '0';
      return '';
    }
  };

  const computeDecode = (save) => {
    clearError(decErr);
    const text = decInput.value || '';
    q('#b64-dec-in-chars').textContent = String(text.length);
    if (!text.trim()) {
      lastDecoded = '';
      decOutput.textContent = ''; decOutput.style.display = 'none';
      decEmpty.style.display = ''; decEmpty.textContent = 'Decoded text appears here.';
      q('#b64-dec-bytes').textContent = '0';
      q('#b64-dec-out-chars').textContent = '0';
      return '';
    }
    try {
      const out = decodeText(text, decCharset.value, decUrlSafe.checked, decFormat.value);
      lastDecoded = out;
      decOutput.textContent = out;
      decOutput.style.display = '';
      decEmpty.style.display = 'none';
      q('#b64-dec-bytes').textContent = String(utf8Bytes(out).length);
      q('#b64-dec-out-chars').textContent = String(out.length);
      return out;
    } catch (e) {
      lastDecoded = '';
      decOutput.textContent = ''; decOutput.style.display = 'none';
      decEmpty.style.display = '';
      decEmpty.textContent = 'Decoding failed.';
      showError(decErr, String(e.message || 'Invalid Base64.'));
      q('#b64-dec-bytes').textContent = '0';
      q('#b64-dec-out-chars').textContent = '0';
      return '';
    }
  };

  /* ---------- tabs ---------- */
  const tabs = [...container.querySelectorAll('.b6-tab')];
  const panels = [...container.querySelectorAll('.b6-panel')];
  const activate = (name) => {
    tabs.forEach((t) => { const on = t.dataset.tab === name; t.classList.toggle('active', on); t.setAttribute('aria-selected', String(on)); });
    panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === name));
    if (name === 'encode') computeEncode(false);
    if (name === 'decode') computeDecode(false);
  };
  tabs.forEach((t) => { t.onclick = () => activate(t.dataset.tab); });

  /* ---------- encode wiring ---------- */
  q('#b64-encode').onclick = () => computeEncode(true);
  q('#b64-swap').onclick = () => {
    if (!lastEncoded) return;
    decInput.value = lastEncoded;
    decUrlSafe.checked = encUrlSafe.checked;
    decCharset.value = encCharset.value;
    computeDecode(true);
    activate('decode');
  };
  q('#b64-clear').onclick = () => { encInput.value = ''; computeEncode(false); };
  q('#b64-copy').onclick = () => { if (lastEncoded) copyText(lastEncoded, q('#b64-copy')); };
  q('#b64-download').onclick = () => { if (lastEncoded) downloadText(lastEncoded, 'encoded.b64.txt', 'text/plain'); };

  const sample = 'Hello Tools Maya — 100% local & private';
  q('#b64-sample').onclick = () => { encInput.value = sample; encUrlSafe.checked = false; computeEncode(true); };
  container.querySelectorAll('.b6-chip[data-sample]').forEach((chip) => {
    chip.onclick = () => { encInput.value = chip.dataset.sample || ''; encUrlSafe.checked = false; computeEncode(true); activate('encode'); };
  });

  /* ---------- decode wiring ---------- */
  q('#b64-decode').onclick = () => computeDecode(true);
  q('#b64-decode-swap').onclick = () => {
    if (!lastDecoded) return;
    encInput.value = lastDecoded;
    encUrlSafe.checked = decUrlSafe.checked;
    encCharset.value = decCharset.value;
    computeEncode(true);
    activate('encode');
  };
  q('#b64-decode-clear').onclick = () => { decInput.value = ''; computeDecode(false); };
  q('#b64-decode-copy').onclick = () => { if (lastDecoded) copyText(lastDecoded, q('#b64-decode-copy')); };
  q('#b64-decode-download').onclick = () => { if (lastDecoded) downloadText(lastDecoded, 'decoded.txt', 'text/plain'); };

  q('#b64-decode-sample').onclick = () => {
    decInput.value = 'SGVsbG8gS2lsbFRvb2xzIC0gMTAwJSBsb2NhbCAmIHByaXZhdGU=';
    decUrlSafe.checked = false;
    computeDecode(true);
    activate('decode');
  };
  container.querySelectorAll('.b6-chip[data-decode]').forEach((chip) => {
    chip.onclick = () => { decInput.value = chip.dataset.decode || ''; decUrlSafe.checked = false; computeDecode(true); activate('decode'); };
  });

  [encCharset, encFormat, encWrap, encUrlSafe, decCharset, decFormat, decUrlSafe].forEach((el) => {
    el.addEventListener('change', () => { if (el.closest('.b6-panel.active')) { if (el.closest('[data-panel="encode"]')) computeEncode(false); else computeDecode(false); } });
  });

  let encTimer = null, decTimer = null;
  encInput.addEventListener('input', () => { if (encTimer) clearTimeout(encTimer); encTimer = setTimeout(() => computeEncode(false), 220); });
  decInput.addEventListener('input', () => { if (decTimer) clearTimeout(decTimer); decTimer = setTimeout(() => computeDecode(false), 220); });

  /* ---------- files wiring ---------- */
  const fileInput = q('#b64-file');
  const fileInfo = q('#b64-file-info');
  const dropZone = q('#b64-drop-zone');
  const fileOut = q('#b64-file-out');

  const showFile = (file) => {
    lastFileName = file.name || 'file';
    fileInfo.innerHTML = `<span class="b6-chip">${escHtml(file.name)}</span> <span class="b6-chip">${file.size} bytes</span> <span class="b6-chip">${file.type || 'application/octet-stream'}</span>`;
  };
  fileInput.addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    showFile(f);
    lastFileBytes = null;
    fileOut.textContent = ''; fileOut.style.display = 'none';
  });

  const readFileAsBytes = (file) => new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(Array.from(new Uint8Array(r.result || new ArrayBuffer(0))));
    r.onerror = () => reject(new Error('Could not read file.'));
    r.readAsArrayBuffer(file);
  });

  q('#b64-encode-file').onclick = async () => {
    const f = fileInput.files && fileInput.files[0];
    if (!f) { showError(encErr, 'Choose a file first.'); return; }
    clearError(encErr);
    try {
      const bytes = await readFileAsBytes(f);
      const b64 = base64EncodeBytes(bytes, false, 0);
      lastFileBytes = bytes;
      fileOut.textContent = b64;
      fileOut.style.display = '';
      q('#b64-file-copy').onclick = () => copyText(b64, q('#b64-file-copy'));
      q('#b64-file-download').onclick = () => downloadText(b64, `${lastFileName}.b64.txt`, 'text/plain');
    } catch (e) {
      showError(encErr, String(e.message || 'Could not encode file.'));
    }
  };

  q('#b64-decode-file').onclick = () => {
    const text = decInput.value || ''; // reuse decode input text? no — use dedicated
    const src = q('#b64-decode-file-input').value || '';
    if (!src.trim()) { showError(decErr, 'Paste Base64 first.'); return; }
    clearError(decErr);
    try {
      const bytes = base64DecodeToBytes(src, false);
      const name = q('#b64-out-name').value || 'decoded-file';
      const mime = q('#b64-out-mime').value || 'application/octet-stream';
      downloadBytes(bytes, name, mime);
    } catch (e) {
      showError(decErr, String(e.message || 'Invalid Base64.'));
    }
  };

  activate('encode');
  computeEncode(false);
}

function escHtml(text) {
  const d = document.createElement('div'); d.textContent = text; return d.innerHTML;
}
