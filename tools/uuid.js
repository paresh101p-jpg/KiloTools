/*
 * UUID Generator — 100% client-side.
 * Generates UUID v1, v3, v4, v5 and v7 identifiers with custom formatting,
 * bulk export and a built-in validator/decoder. Nothing leaves your browser.
 * No dynamic code execution, no unsanitized innerHTML with user input.
 */

const esc = (t) => {
  const d = document.createElement('div');
  d.textContent = t;
  return d.innerHTML;
};

const hex = (b) => b.toString(16).padStart(2, '0');
const bytesToHex = (b) => Array.from(b, hex).join('');

// ---------- UUID v1 (time-based) ----------
const uuidv1 = () => {
  const ms = Date.now();
  const timeLow = (ms & 0xffffffff);
  const timeMid = ((ms / 0x100000000) & 0xffff);
  const timeHiAndVersion = (((ms / 0x1000000000000) & 0xfff) | 0x1000);
  const clockSeqHi = 0x80 | (Math.floor(Math.random() * 64));
  const clockSeqLow = Math.floor(Math.random() * 256);
  const node = Array.from({ length: 6 }, () => Math.floor(Math.random() * 256));
  const buf = [];
  buf.push(hex((timeLow >>> 24) & 0xff), hex((timeLow >>> 16) & 0xff), hex((timeLow >>> 8) & 0xff), hex(timeLow & 0xff));
  buf.push('-');
  buf.push(hex((timeMid >>> 8) & 0xff), hex(timeMid & 0xff));
  buf.push('-');
  buf.push(hex((timeHiAndVersion >>> 8) & 0xff), hex(timeHiAndVersion & 0xff));
  buf.push('-');
  buf.push(hex(clockSeqHi), hex(clockSeqLow));
  buf.push('-');
  node.forEach((b) => buf.push(hex(b)));
  return buf.join('');
};

// ---------- UUID v4 (random) ----------
const uuidv4 = () => {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  return bytesToHex(b).replace(/^(........)(....)(....)(............)/, '$1-$2-$3-$4-$5');
};

// ---------- UUID v3 (MD5 namespace) ----------
const uuidv3 = (namespace, name) => {
  const nsBytes = hexStringToBytes(namespace.replace(/-/g, ''));
  const nameBytes = new TextEncoder().encode(name);
  const combined = new Uint8Array(nsBytes.length + nameBytes.length);
  combined.set(nsBytes, 0);
  combined.set(nameBytes, nsBytes.length);
  const hash = syncMD5(combined);
  hash[6] = (hash[6] & 0x0f) | 0x30;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  return bytesToHex(hash).replace(/^(........)(....)(....)(............)/, '$1-$2-$3-$4-$5');
};

// ---------- UUID v5 (SHA-1 namespace) ----------
const uuidv5 = (namespace, name) => {
  const nsBytes = hexStringToBytes(namespace.replace(/-/g, ''));
  const nameBytes = new TextEncoder().encode(name);
  const combined = new Uint8Array(nsBytes.length + nameBytes.length);
  combined.set(nsBytes, 0);
  combined.set(nameBytes, nsBytes.length);
  const hash = syncSHA1(combined).slice(0, 16);
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  return bytesToHex(hash).replace(/^(........)(....)(....)(............)/, '$1-$2-$3-$4-$5');
};

// ---------- UUID v7 (time-sortable) ----------
const uuidv7 = () => {
  const ms = Date.now();
  const buf = new Uint8Array(16);
  const ts = Math.floor(ms / 1000);
  buf[0] = (ts >>> 24) & 0xff;
  buf[1] = (ts >>> 16) & 0xff;
  buf[2] = (ts >>> 8) & 0xff;
  buf[3] = ts & 0xff;
  const rand = new Uint8Array(12);
  crypto.getRandomValues(rand);
  buf.set(rand, 4);
  buf[6] = (buf[6] & 0x0f) | 0x70;
  buf[8] = (buf[8] & 0x3f) | 0x80;
  return bytesToHex(buf).replace(/^(........)(....)(....)(............)/, '$1-$2-$3-$4-$5');
};

// ---------- Sync MD5 (tiny implementation, no external libs) ----------
const syncMD5 = (data) => {
  const toBytes = (str) => {
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      bytes.push(c & 0xff);
    }
    return bytes;
  };
  const str = new TextDecoder().decode(data);
  const msg = toBytes(str);
  const l = msg.length;
  const append = [];
  append.push(0x80);
  while ((l + 1 + append.length) % 64 !== 56) append.push(0);
  const bitLen = l * 8;
  for (let i = 0; i < 8; i++) append.push((bitLen >>> (i * 8)) & 0xff);
  const full = new Uint8Array(msg.length + append.length);
  full.set(msg, 0);
  full.set(append, msg.length);

  let a = 0x67452301, b = 0xefcdab89, c = 0x98badcfe, d = 0x10325476;
  const rotate = (x, n) => ((x << n) | (x >>> (32 - n))) >>> 0;
  const fn = (x, y, z) => (x & y) | (~x & z);
  const fn2 = (x, y, z) => (x & z) | (y & ~z);
  const fn3 = (x, y, z) => x ^ y ^ z;
  const fn4 = (x, y, z) => y ^ (x | ~z);

  for (let i = 0; i < full.length; i += 64) {
    const M = new Uint32Array(16);
    for (let j = 0; j < 16; j++) M[j] = full[i + j * 4] | (full[i + j * 4 + 1] << 8) | (full[i + j * 4 + 2] << 16) | (full[i + j * 4 + 3] << 24);
    let A = a, B = b, C = c, D = d;
    const FF = (k, s, ti, f) => {
      const t = (A + f(B, C, D) + M[k] + ti) >>> 0;
      A = D; D = C; C = B; B = (B + rotate(t, s)) >>> 0;
    };
    FF(0, 7, 0xd76aa478, fn); FF(1, 12, 0xe8c7b756, fn); FF(2, 17, 0x242070db, fn); FF(3, 22, 0xc1bdceee, fn);
    FF(4, 7, 0xf57c0faf, fn); FF(5, 12, 0x4787c62a, fn); FF(6, 17, 0xa8304613, fn); FF(7, 22, 0xfd469501, fn);
    FF(8, 7, 0x698098d8, fn); FF(9, 12, 0x8b44f7af, fn); FF(10, 17, 0xffff5bb1, fn); FF(11, 22, 0x895cd7be, fn);
    FF(12, 7, 0x6b901122, fn); FF(13, 12, 0xfd987193, fn); FF(14, 17, 0xa679438e, fn); FF(15, 22, 0x49b40821, fn);
    FF(1, 5, 0xf61e2562, fn2); FF(6, 9, 0xc040b340, fn2); FF(11, 14, 0x265e5a51, fn2); FF(0, 20, 0xe9b6c7aa, fn2);
    FF(5, 5, 0xd62f105d, fn2); FF(10, 9, 0x02441453, fn2); FF(15, 14, 0xd8a1e681, fn2); FF(4, 20, 0xe7d3fbc8, fn2);
    FF(9, 5, 0x21e1cde6, fn2); FF(14, 9, 0xc33707d6, fn2); FF(3, 14, 0xf4d50d87, fn2); FF(8, 20, 0x455a14ed, fn2);
    FF(13, 5, 0xa9e3e905, fn2); FF(2, 9, 0xfcefa3f8, fn2); FF(7, 14, 0x676f02d9, fn2); FF(12, 20, 0x8d2a4c8a, fn2);
    FF(5, 4, 0xfffa3942, fn3); FF(8, 11, 0x8771f681, fn3); FF(11, 16, 0x6d9d6122, fn3); FF(14, 23, 0xfde5380c, fn3);
    FF(1, 4, 0xa4beea44, fn3); FF(4, 11, 0x4bdecfa9, fn3); FF(7, 16, 0xf6bb4b60, fn3); FF(10, 23, 0xbebfbc70, fn3);
    FF(13, 4, 0x289b7ec6, fn3); FF(0, 11, 0xeaa127fa, fn3); FF(3, 16, 0xd4ef3085, fn3); FF(6, 23, 0x04881d05, fn3);
    FF(9, 4, 0xd9d4d039, fn3); FF(12, 11, 0xe6db99e5, fn3); FF(15, 16, 0x1fa27cf8, fn3); FF(2, 23, 0xc4ac5665, fn3);
    FF(5, 6, 0xf4292244, fn4); FF(8, 10, 0x432aff97, fn4); FF(11, 15, 0xab9423a7, fn4); FF(14, 21, 0xfc93a039, fn4);
    FF(1, 6, 0x655b59c3, fn4); FF(4, 10, 0x8f0ccc92, fn4); FF(7, 15, 0xffeff47d, fn4); FF(10, 21, 0x85845dd1, fn4);
    FF(13, 6, 0x6fa87e4f, fn4); FF(0, 10, 0xfe2ce6e0, fn4); FF(3, 15, 0xa3014314, fn4); FF(6, 21, 0x4e0811a1, fn4);
    FF(9, 6, 0xf7537e82, fn4); FF(12, 10, 0xbd3af235, fn4); FF(15, 15, 0x2ad7d2bb, fn4); FF(2, 21, 0xeb86d391, fn4);
    a = (a + A) >>> 0; b = (b + B) >>> 0; c = (c + C) >>> 0; d = (d + D) >>> 0;
  }
  const out = new Uint8Array(16);
  const write = (v, off) => { out[off] = v & 0xff; out[off + 1] = (v >>> 8) & 0xff; out[off + 2] = (v >>> 16) & 0xff; out[off + 3] = (v >>> 24) & 0xff; };
  write(a, 0); write(b, 4); write(c, 8); write(d, 12);
  return out;
};

// ---------- Sync SHA-1 (tiny implementation) ----------
const syncSHA1 = (data) => {
  const msg = new Uint8Array(data.length);
  msg.set(data);
  const l = msg.length;
  const append = [0x80];
  while ((l + 1 + append.length) % 64 !== 56) append.push(0);
  const bitLen = l * 8;
  for (let i = 0; i < 8; i++) append.push((bitLen >>> ((7 - i) * 8)) & 0xff);
  const full = new Uint8Array(msg.length + append.length);
  full.set(msg, 0);
  full.set(append, msg.length);

  let h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
  const rotate = (x, n) => ((x << n) | (x >>> (32 - n))) >>> 0;

  for (let i = 0; i < full.length; i += 64) {
    const W = new Uint32Array(80);
    for (let j = 0; j < 16; j++) W[j] = full[i + j * 4] << 24 | full[i + j * 4 + 1] << 16 | full[i + j * 4 + 2] << 8 | full[i + j * 4 + 3];
    for (let j = 16; j < 80; j++) W[j] = rotate(W[j - 3] ^ W[j - 8] ^ W[j - 14] ^ W[j - 16], 1);
    let A = h0, B = h1, C = h2, D = h3, E = h4;
    const f = (t, b, c, d) => (t < 20) ? ((b & c) | (~b & d)) : (t < 40) ? (b ^ c ^ d) : (t < 60) ? ((b & c) | (b & d) | (c & d)) : (b ^ c ^ d);
    const k = (t) => (t < 20) ? 0x5a827999 : (t < 40) ? 0x6ed9eba1 : (t < 60) ? 0x8f1bbcdc : 0xca62c1d6;
    for (let t = 0; t < 80; t++) {
      const temp = (rotate(A, 5) + f(t, B, C, D) + E + W[t] + k(t)) >>> 0;
      E = D; D = C; C = rotate(B, 30); B = A; A = temp;
    }
    h0 = (h0 + A) >>> 0; h1 = (h1 + B) >>> 0; h2 = (h2 + C) >>> 0; h3 = (h3 + D) >>> 0; h4 = (h4 + E) >>> 0;
  }
  const out = new Uint8Array(20);
  const write = (v, off) => { out[off] = (v >>> 24) & 0xff; out[off + 1] = (v >>> 16) & 0xff; out[off + 2] = (v >>> 8) & 0xff; out[off + 3] = v & 0xff; };
  write(h0, 0); write(h1, 4); write(h2, 8); write(h3, 12); write(h4, 16);
  return out;
};

const hexStringToBytes = (str) => {
  const bytes = new Uint8Array(str.length / 2);
  for (let i = 0; i < str.length; i += 2) bytes[i / 2] = parseInt(str.substr(i, 2), 16);
  return bytes;
};

// ---------- Clipboard copy helper (defensive for test envs) ----------
const copyText = (text, btn) => {
  if (!navigator.clipboard?.writeText) return Promise.resolve();
  return navigator.clipboard.writeText(text).then(() => {
    if (!btn) return;
    const old = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 900);
  });
};

// ---------- UUID Validator & Decoder ----------
const validateUUID = (uuid) => {
  const re = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/;
  if (!re.test(uuid)) return { valid: false };
  const version = parseInt(uuid.charAt(14), 16);
  const variantByte = uuid.charAt(19);
  const variant = (variantByte === '8' || variantByte === '9' || variantByte === 'a' || variantByte === 'b') ? '10xx (RFC 4122)' : 'unknown';
  const info = { valid: true, version, variant, uuid: uuid.toLowerCase() };
  if (version === 1) {
    const tsHex = uuid.substr(0, 8) + uuid.substr(9, 4) + uuid.substr(14, 3);
    const ts = parseInt(tsHex, 16);
    info.timestamp = new Date(ts / 10000 - 0x01b21dd213814000 * 100).toISOString();
  }
  if (version === 7) {
    const tsHex = uuid.substr(0, 8) + uuid.substr(9, 4);
    const ts = parseInt(tsHex, 16);
    info.timestamp = new Date(ts * 1000).toISOString();
  }
  return info;
};

export function mount(container) {
  container.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:14px;width:100%;min-width:0;">

      <!-- Header -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;min-width:0;">
          <div style="min-width:0;">
            <h2 style="margin:0 0 4px;font-size:1.15rem;display:flex;align-items:center;gap:8px;">
              <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
              UUID Generator
            </h2>
            <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;">
              Generate <code style="background:rgba(125,125,125,0.12);padding:0 4px;border-radius:3px;">UUID v1/v3/v4/v5/v7</code> identifiers with custom formatting, bulk export,
              and a built-in validator — 100% local, nothing leaves your browser.
            </p>
          </div>
          <button id="uuid-theme" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;cursor:pointer;">🌙</button>
        </div>
      </section>

      <!-- Generation options -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;gap:12px;flex-wrap:wrap;min-width:0;">
          <div style="min-width:0;flex:1;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;">Version</label>
            <select id="uuid-ver" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;">
              <option value="v4">UUID v4 (Random)</option>
              <option value="v1">UUID v1 (Time-based)</option>
              <option value="v7">UUID v7 (Time-sortable)</option>
              <option value="v3">UUID v3 (MD5 namespace)</option>
              <option value="v5">UUID v5 (SHA-1 namespace)</option>
            </select>
          </div>
          <div id="uuid-ns-box" style="min-width:0;flex:1;display:none;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;">Namespace (v3/v5)</label>
            <select id="uuid-ns" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;">
              <option value="6ba7b810-9dad-11d1-80b4-00c04fd430c8">DNS namespace</option>
              <option value="6ba7b811-9dad-11d1-80b4-00c04fd430c8">URL namespace</option>
              <option value="6ba7b812-9dad-11d1-80b4-00c04fd430c8">OID namespace</option>
              <option value="6ba7b814-9dad-11d1-80b4-00c04fd430c8">X500 namespace</option>
              <option value="custom">Custom namespace</option>
            </select>
            <input id="uuid-ns-custom" type="text" placeholder="e.g. 6ba7b810-9dad-11d1-80b4-00c04fd430c8" style="width:100%;min-width:0;padding:8px 10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing;border-box;" disabled />
          </div>
          <div style="min-width:0;flex:1;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;">Name (v3/v5)</label>
            <input id="uuid-name" type="text" placeholder="e.g. example.com" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </div>
          <div style="min-width:0;flex:1;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;">Quantity</label>
            <input id="uuid-qty" type="number" min="1" max="1000" value="1" style="width:100%;min-width:0;padding:8px 10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </div>
        </div>

        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;min-width:0;">
          <label style="font-size:0.82rem;color:var(--muted);display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input id="uuid-upper" type="checkbox" /> Uppercase
          </label>
          <label style="font-size:0.82rem;color:var(--muted);display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input id="uuid-nohyphen" type="checkbox" /> Remove hyphens
          </label>
          <label style="font-size:0.82rem;color:var(--muted);display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input id="uuid-wrap" type="checkbox" /> Wrap in quotes
          </label>
          <label style="font-size:0.82rem;color:var(--muted);display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input id="uuid-brackets" type="checkbox" /> Wrap in brackets
          </label>
        </div>
      </section>

      <!-- Generate & export -->
      <div style="display:flex;gap:10px;flex-wrap:wrap;min-width:0;">
        <button id="uuid-gen" class="btn-primary" style="padding:9px 16px;font-size:0.9rem;">Generate</button>
        <button id="uuid-copyall" style="padding:9px 16px;font-size:0.9rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Copy all</button>
        <button id="uuid-export-txt" style="padding:9px 16px;font-size:0.88rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Export .txt</button>
        <button id="uuid-export-csv" style="padding:9px 16px;font-size:0.88rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Export .csv</button>
        <button id="uuid-export-json" style="padding:9px 16px;font-size:0.88rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Export .json</button>
        <button id="uuid-clear" class="btn-ghost" style="padding:9px 16px;font-size:0.9rem;">Clear</button>
      </div>

      <!-- Output -->
      <section id="uuid-output-card" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;display:none;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border-outer);padding:10px 16px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:8px;">Generated UUIDs <span id="uuid-count" style="font-size:0.8rem;color:var(--muted);"></span></h3>
          <div style="display:flex;gap:6px;min-width:0;"></div>
        </div>
        <div id="uuid-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px;padding:14px 16px;min-width:0;"></div>
      </section>

      <!-- Validator -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.124"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          UUID Validator &amp; Decoder
        </h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;min-width:0;">
          <input id="uuid-validate-input" type="text" placeholder="Paste a UUID to validate" style="flex:1;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          <button id="uuid-validate-btn" style="padding:8px 14px;font-size:0.88rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Check</button>
        </div>
        <div id="uuid-validate-result" style="margin-top:10px;padding:10px;border-radius:8px;background:var(--bg);border:1px solid var(--border-outer);font-size:0.85rem;color:var(--muted);min-width:0;display:none;">
          <div style="font-weight:bold;color:var(--text);" id="uuid-val-status"></div>
          <div id="uuid-val-details" style="margin-top:4px;"></div>
        </div>
      </section>

      <!-- Privacy note -->
      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> This tool is 100% client-side. UUIDs are generated with the Web Crypto API and local
          hash functions — nothing is sent to any server and nothing is stored.
        </p>
      </section>

    </div>
  `;

  // ---------- Elements ----------
  const verEl = container.querySelector('#uuid-ver');
  const nsBox = container.querySelector('#uuid-ns-box');
  const nsSel = container.querySelector('#uuid-ns');
  const nsCustom = container.querySelector('#uuid-ns-custom');
  const nameEl = container.querySelector('#uuid-name');
  const qtyEl = container.querySelector('#uuid-qty');
  const upperEl = container.querySelector('#uuid-upper');
  const noHyphenEl = container.querySelector('#uuid-nohyphen');
  const wrapEl = container.querySelector('#uuid-wrap');
  const bracketEl = container.querySelector('#uuid-brackets');
  const listEl = container.querySelector('#uuid-list');
  const cardEl = container.querySelector('#uuid-output-card');
  const countEl = container.querySelector('#uuid-count');

  // ---------- Namespace toggle ----------
  const showNS = () => {
    const isV35 = verEl.value === 'v3' || verEl.value === 'v5';
    nsBox.style.display = isV35 ? '' : 'none';
    nameEl.disabled = !isV35;
    nsCustom.disabled = nsSel.value !== 'custom';
  };
  verEl.addEventListener('change', showNS);
  nsSel.addEventListener('change', () => { nsCustom.disabled = nsSel.value !== 'custom'; });
  showNS();

  // ---------- Formatting ----------
  const formatUUID = (u) => {
    let s = u;
    if (upperEl.checked) s = s.toUpperCase();
    if (noHyphenEl.checked) s = s.replace(/-/g, '');
    if (wrapEl.checked) s = `"${s}"`;
    if (bracketEl.checked) s = `[${s}]`;
    return s;
  };

  // ---------- Generate ----------
  const generate = () => {
    const n = Number(qtyEl.value);
    if (!Number.isInteger(n) || n < 1 || n > 1000) {
      container.querySelector('#uuid-error')?.classList?.add?.('show');
      return;
    }
    const ver = verEl.value;
    const ns = nsSel.value === 'custom' ? nsCustom.value.trim() : nsSel.value;
    const name = nameEl.value.trim();

    const uuids = [];
    for (let i = 0; i < n; i++) {
      let u;
      if (ver === 'v1') u = uuidv1();
      else if (ver === 'v7') u = uuidv7();
      else if (ver === 'v3') u = uuidv3(ns, name || 'default');
      else if (ver === 'v5') u = uuidv5(ns, name || 'default');
      else u = uuidv4();
      uuids.push(u);
    }

    listEl.innerHTML = '';
    uuids.forEach((u) => {
      const wrap = document.createElement('div');
      wrap.style.background = 'var(--bg)';
      wrap.style.border = '1px solid var(--border-outer)';
      wrap.style.borderRadius = '8px';
      wrap.style.padding = '10px';
      wrap.style.minWidth = '0';
      wrap.style.display = 'flex';
      wrap.style.flexDirection = 'column';
      wrap.style.gap = '6px';
      const code = document.createElement('div');
      code.textContent = formatUUID(u);
      code.style.fontFamily = 'ui-monospace,SFMono-Regular,Menlo,monospace';
      code.style.fontSize = '0.85rem';
      code.style.wordBreak = 'break-all';
      code.style.color = 'var(--text)';
      const btn = document.createElement('button');
      btn.textContent = 'Copy';
      btn.style.padding = '4px 8px';
      btn.style.fontSize = '0.78rem';
      btn.style.border = '1px solid var(--border-outer)';
      btn.style.borderRadius = '6px';
      btn.style.background = 'var(--surface)';
      btn.style.color = 'var(--text)';
      btn.style.cursor = 'pointer';
      btn.style.alignSelf = 'flex-start';
      btn.onclick = () => copyText(formatUUID(u), btn);
      wrap.appendChild(code);
      wrap.appendChild(btn);
      listEl.appendChild(wrap);
    });
    cardEl.style.display = '';
    countEl.textContent = `(${uuids.length} UUIDs)`;
  };

  container.querySelector('#uuid-gen').onclick = generate;

  const copyAll = () => {
    const uuids = Array.from(listEl.querySelectorAll('div:first-child')).map((d) => d.textContent).filter(Boolean);
    if (!uuids.length) return;
    copyText(uuids.join('\n'), container.querySelector('#uuid-copyall'));
  };
  container.querySelector('#uuid-copyall').onclick = copyAll;

  const exportData = (fmt) => {
    const uuids = Array.from(listEl.querySelectorAll('div:first-child')).map((d) => d.textContent).filter(Boolean);
    if (!uuids.length) return;
    let content, mime, name;
    if (fmt === 'txt') { content = uuids.join('\n'); mime = 'text/plain'; name = 'uuids.txt'; }
    else if (fmt === 'csv') { content = 'uuid\n' + uuids.join('\n'); mime = 'text/csv'; name = 'uuids.csv'; }
    else { content = JSON.stringify({ count: uuids.length, uuids }, null, 2); mime = 'application/json'; name = 'uuids.json'; }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
  };
  container.querySelector('#uuid-export-txt').onclick = () => exportData('txt');
  container.querySelector('#uuid-export-csv').onclick = () => exportData('csv');
  container.querySelector('#uuid-export-json').onclick = () => exportData('json');

  container.querySelector('#uuid-clear').onclick = () => {
    listEl.innerHTML = '';
    cardEl.style.display = 'none';
    countEl.textContent = '';
  };

  qtyEl.addEventListener('input', () => {
    const n = Number(qtyEl.value);
    if (n < 1 || n > 1000) qtyEl.value = Math.min(Math.max(n, 1), 1000);
  });

  // ---------- Validator ----------
  const valInput = container.querySelector('#uuid-validate-input');
  const valBtn = container.querySelector('#uuid-validate-btn');
  const valResult = container.querySelector('#uuid-validate-result');
  const valStatus = container.querySelector('#uuid-val-status');
  const valDetails = container.querySelector('#uuid-val-details');

  const runValidate = () => {
    const v = valInput.value.trim();
    if (!v) { valResult.style.display = 'none'; return; }
    const info = validateUUID(v);
    if (!info.valid) {
      valStatus.textContent = '❌ Invalid UUID format';
      valStatus.style.color = '#ef4444';
      valDetails.textContent = '';
    } else {
      valStatus.textContent = `✅ Valid UUID v${info.version}`;
      valStatus.style.color = '#16a34a';
      let details = `Variant: ${info.variant}`;
      if (info.timestamp) details += ` · Timestamp: ${info.timestamp}`;
      valDetails.textContent = details;
    }
    valResult.style.display = '';
  };
  valBtn.onclick = runValidate;
  valInput.addEventListener('input', runValidate);

  // ---------- Theme toggle ----------
  const themeBtn = container.querySelector('#uuid-theme');
  const applyTheme = (dark) => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    themeBtn.textContent = dark ? '☀️' : '🌙';
    localStorage.setItem('kilotools:uuid-theme', dark ? 'dark' : 'light');
  };
  const saved = localStorage.getItem('kilotools:uuid-theme');
  if (saved) applyTheme(saved === 'dark');
  else if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) applyTheme(true);
  themeBtn.onclick = () => {
    const dark = document.documentElement.getAttribute('data-theme') !== 'dark';
    applyTheme(dark);
  };

  generate();
}
