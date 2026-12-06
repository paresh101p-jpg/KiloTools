/*
 * JWT Decoder & Inspector — 100% client-side.
 * Decodes JWT header & payload claims (alg, typ, exp, iat, sub, role, …)
 * with an expiry countdown, per-claim copy and algorithm warnings.
 * The token is parsed in this tab only — it never leaves your browser.
 * No dynamic code execution, no unsanitized innerHTML with user input.
 */

function b64urlDecode(str) {
  if (!str) return '';
  let s = str.trim().replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  try {
    return decodeURIComponent(escape(atob(s)));
  } catch (err) {
    return null;
  }
}

function b64urlEncode(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlToBytes(b64url) {
  let s = b64url.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const binary = atob(s);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function strToBytes(str) {
  return new TextEncoder().encode(str);
}

function pemToDer(pem) {
  const b64 = pem.replace(/-----BEGIN [^-]+-----/, '').replace(/-----END [^-]+-----/, '').replace(/\s/g, '');
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function parseJwt(token) {
  const parts = token.trim().split('.');
  if (parts.length < 2 || parts.length > 3) {
    return { error: 'A JWT needs 2 or 3 dot-separated parts: header.payload.signature' };
  }
  const headerRaw = b64urlDecode(parts[0]);
  const payloadRaw = b64urlDecode(parts[1]);
  if (headerRaw === null || payloadRaw === null) {
    return { error: 'Invalid base64url encoding in header or payload.' };
  }
  let header, payload;
  try { header = JSON.parse(headerRaw); } catch { return { error: 'Header is not valid JSON.' }; }
  try { payload = JSON.parse(payloadRaw); } catch { return { error: 'Payload is not valid JSON.' }; }
  return { header, payload, signature: parts[2] || '', parts };
}

const nowSec = () => Math.floor(Date.now() / 1000);

function formatSecs(secs) {
  if (secs < 0) return 'Expired';
  const d = Math.floor(secs / 86400);
  const h = Math.floor((secs % 86400) / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  const parts = [];
  if (d) parts.push(`${d}d`);
  if (d || h) parts.push(`${h}h`);
  if (d || h || m) parts.push(`${m}m`);
  parts.push(`${s}s`);
  return parts.join(' ');
}

function algBadge(alg) {
  const a = (alg || '').toUpperCase();
  if (a === 'NONE') return { label: 'Unsigned (alg: none)', kind: 'danger', note: 'No signature — anyone can modify this token. Do not trust it.' };
  if (a === 'HS256') return { label: 'Symmetric (HS256)', kind: 'warn', note: 'Verified with a secret key only the issuer knows.' };
  if (a === 'HS384') return { label: 'Symmetric (HS384)', kind: 'warn', note: 'Verified with a secret key only the issuer knows.' };
  if (a === 'HS512') return { label: 'Symmetric (HS512)', kind: 'warn', note: 'Verified with a secret key only the issuer knows.' };
  if (['RS256', 'RS384', 'RS512', 'ES256', 'ES384', 'ES512', 'PS256', 'PS384', 'PS512'].includes(a)) return { label: 'Asymmetric (' + a + ')', kind: 'info', note: 'Verified with a public key. Paste the issuer\u2019s public key to verify.' };
  if (a) return { label: a, kind: 'info', note: 'Algorithm \u201c' + a + '\u201d — signature cannot be checked without the issuer\u2019s key.' };
  return { label: 'No algorithm', kind: 'warn', note: 'Missing alg field.' };
}

/* Builds JSON as safe DOM — only static markup, user values via textContent. */
function renderJson(value, root) {
  const append = (text, cls) => {
    const t = document.createElement('span');
    t.textContent = text;
    if (cls) t.className = cls;
    root.appendChild(t);
  };
  const row = (key, val) => {
    const r = document.createElement('div');
    r.className = 'json-row';
    r.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start;margin:2px 0;min-width:0;';
    const k = document.createElement('span');
    k.textContent = String(key);
    k.className = 'json-key';
    k.style.cssText = 'flex:0 0 auto;font-weight:700;color:#c084fc;min-width:0;';
    const gap = document.createElement('span');
    gap.textContent = ': ';
    gap.style.cssText = 'flex:0 0 auto;color:var(--muted);';
    const v = document.createElement('span');
    v.textContent = val;
    v.className = 'json-val';
    v.style.cssText = 'flex:1 1 auto;min-width:0;white-space:pre-wrap;word-break:break-word;';
    r.appendChild(k); r.appendChild(gap); r.appendChild(v);
    root.appendChild(r);
  };
  const block = (val, cont) => {
    if (val === null) { append('null', 'json-null'); return; }
    if (typeof val === 'boolean') { append(val ? 'true' : 'false', 'json-bool'); return; }
    if (typeof val === 'number') { append(String(val), 'json-num'); return; }
    if (typeof val === 'string') {
      const s = document.createElement('span');
      s.textContent = val;
      s.className = 'json-str'; cont.appendChild(s);
      return;
    }
    if (Array.isArray(val)) {
      const b = document.createElement('span');
      b.textContent = '['; b.className = 'json-punc'; cont.appendChild(b);
      val.forEach((item, i) => {
        if (i) { const c = document.createElement('span'); c.textContent = ','; c.className = 'json-punc'; cont.appendChild(c); }
        const sp = document.createElement('span'); sp.style.cssText = 'display:inline-block;min-width:0;'; block(item, sp); cont.appendChild(sp);
      });
      const e = document.createElement('span'); e.textContent = ']'; e.className = 'json-punc'; cont.appendChild(e);
      return;
    }
    if (typeof val === 'object') {
      const b = document.createElement('span'); b.textContent = '{'; b.className = 'json-punc'; cont.appendChild(b);
      const keys = Object.keys(val);
      keys.forEach((key, i) => {
        if (i) { const c = document.createElement('span'); c.textContent = ','; c.className = 'json-punc'; cont.appendChild(c); }
        const sp = document.createElement('span'); sp.style.cssText = 'display:inline-block;min-width:0;'; row(key, ''); block(val[key], sp); cont.appendChild(sp);
      });
      const e = document.createElement('span'); e.textContent = '}'; e.className = 'json-punc'; cont.appendChild(e);
      return;
    }
    append(String(val));
  };
  block(value, root);
}

function copyText(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const old = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 900);
  });
}

/* ---------- Signature verification ---------- */
async function verifySignature(alg, headerB64, payloadB64, sigB64, keyText, keyType) {
  const a = (alg || '').toUpperCase();
  const signingInput = strToBytes(headerB64 + '.' + payloadB64);
  const sig = b64urlToBytes(sigB64);

  if (keyType === 'secret') {
    let hashName;
    if (a === 'HS256') hashName = 'SHA-256';
    else if (a === 'HS384') hashName = 'SHA-384';
    else if (a === 'HS512') hashName = 'SHA-512';
    else throw new Error('HMAC secret verification supports HS256 / HS384 / HS512 only.');
    const key = await crypto.subtle.importKey('raw', strToBytes(keyText), { name: 'HMAC', hash: hashName }, false, ['verify']);
    return await crypto.subtle.verify('HMAC', key, sig, signingInput);
  }

  // Public key
  const der = pemToDer(keyText);
  if (['RS256', 'RS384', 'RS512'].includes(a)) {
    let hashName;
    if (a === 'RS256') hashName = 'SHA-256';
    else if (a === 'RS384') hashName = 'SHA-384';
    else hashName = 'SHA-512';
    const key = await crypto.subtle.importKey('spki', der, { name: 'RSASSA-PKCS1-v1_5', hash: hashName }, true, ['verify']);
    return await crypto.subtle.verify({ name: 'RSASSA-PKCS1-v1_5' }, key, sig, signingInput);
  }
  if (['PS256', 'PS384', 'PS512'].includes(a)) {
    let hashName;
    if (a === 'PS256') hashName = 'SHA-256';
    else if (a === 'PS384') hashName = 'SHA-384';
    else hashName = 'SHA-512';
    const key = await crypto.subtle.importKey('spki', der, { name: 'RSA-PSS', hash: hashName }, true, ['verify']);
    return await crypto.subtle.verify({ name: 'RSA-PSS', hash: hashName }, key, sig, signingInput);
  }
  if (['ES256', 'ES384', 'ES512'].includes(a)) {
    let namedCurve;
    if (a === 'ES256') namedCurve = 'P-256';
    else if (a === 'ES384') namedCurve = 'P-384';
    else namedCurve = 'P-521';
    const key = await crypto.subtle.importKey('spki', der, { name: 'ECDSA', namedCurve: namedCurve }, true, ['verify']);
    return await crypto.subtle.verify({ name: 'ECDSA' }, key, sig, signingInput);
  }
  throw new Error('Signature verification not supported for algorithm: ' + a);
}

/* ---------- JSON Schema validation (draft-07 subset) ---------- */
function validateSchema(instance, schema, path) {
  const errors = [];
  path = path || 'root';
  if (!schema || typeof schema !== 'object') return errors;

  const type = schema.type;
  if (type) {
    const types = Array.isArray(type) ? type : [type];
    let ok = false;
    for (const t of types) {
      if (t === 'string' && typeof instance === 'string') ok = true;
      else if (t === 'number' && typeof instance === 'number') ok = true;
      else if (t === 'integer' && Number.isInteger(instance)) ok = true;
      else if (t === 'boolean' && typeof instance === 'boolean') ok = true;
      else if (t === 'object' && instance !== null && !Array.isArray(instance) && typeof instance === 'object') ok = true;
      else if (t === 'array' && Array.isArray(instance)) ok = true;
      else if (t === 'null' && instance === null) ok = true;
    }
    if (!ok) errors.push(path + ': expected type ' + types.join(' or ') + ', got ' + (instance === null ? 'null' : typeof instance));
  }

  if (schema.const !== undefined && instance !== schema.const) errors.push(path + ': must equal ' + JSON.stringify(schema.const));
  if (schema.enum && !schema.enum.includes(instance)) errors.push(path + ': must be one of ' + JSON.stringify(schema.enum));

  if (typeof instance === 'number') {
    if (schema.minimum !== undefined && instance < schema.minimum) errors.push(path + ': must be >= ' + schema.minimum);
    if (schema.maximum !== undefined && instance > schema.maximum) errors.push(path + ': must be <= ' + schema.maximum);
  }
  if (typeof instance === 'string') {
    if (schema.minLength !== undefined && instance.length < schema.minLength) errors.push(path + ': min length ' + schema.minLength);
    if (schema.maxLength !== undefined && instance.length > schema.maxLength) errors.push(path + ': max length ' + schema.maxLength);
    if (schema.pattern !== undefined && !new RegExp(schema.pattern).test(instance)) errors.push(path + ': does not match pattern ' + schema.pattern);
  }
  if (Array.isArray(instance)) {
    if (schema.minItems !== undefined && instance.length < schema.minItems) errors.push(path + ': min items ' + schema.minItems);
    if (schema.maxItems !== undefined && instance.length > schema.maxItems) errors.push(path + ': max items ' + schema.maxItems);
    if (schema.items) {
      instance.forEach((item, i) => {
        errors.push(...validateSchema(item, schema.items, path + '[' + i + ']'));
      });
    }
  }
  if (instance !== null && typeof instance === 'object' && !Array.isArray(instance)) {
    if (schema.required) {
      for (const req of schema.required) {
        if (!(req in instance)) errors.push(path + ': missing required property "' + req + '"');
      }
    }
    if (schema.properties) {
      for (const key of Object.keys(instance)) {
        const sub = schema.properties[key];
        if (sub) errors.push(...validateSchema(instance[key], sub, path + '.' + key));
        else if (schema.additionalProperties === false) errors.push(path + '.' + key + ': additional properties not allowed');
      }
    }
  }
  return errors;
}

/* ---------- JWT generation ---------- */
async function generateJwt(headerObj, payloadObj, secret, alg) {
  const header = { ...headerObj, typ: 'JWT' };
  const headerB64 = b64urlEncode(strToBytes(JSON.stringify(header)));
  const payloadB64 = b64urlEncode(strToBytes(JSON.stringify(payloadObj)));
  const signingInput = headerB64 + '.' + payloadB64;

  const a = (alg || 'HS256').toUpperCase();
  if (a === 'NONE') return signingInput + '.';

  let hashName;
  if (a === 'HS256') hashName = 'SHA-256';
  else if (a === 'HS384') hashName = 'SHA-384';
  else if (a === 'HS512') hashName = 'SHA-512';
  else throw new Error('Generation supports HS256 / HS384 / HS512 only (secret key).');

  const key = await crypto.subtle.importKey('raw', strToBytes(secret), { name: 'HMAC', hash: hashName }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, strToBytes(signingInput));
  const sigB64 = b64urlEncode(new Uint8Array(sig));
  return signingInput + '.' + sigB64;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;">
          <strong>JWT Decoder &amp; Inspector</strong> — paste a JSON Web Token and inspect its header &amp; payload claims
          (iss, sub, exp, iat, role, permissions, …) with an expiry countdown and per-claim copy. Everything runs
          locally in your browser — the token is never uploaded or stored anywhere.
        </p>
      </section>

      <!-- Input -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1l3 8m0 0l-3 8M7 11h10M7 11l-4 7"/></svg>
          Decode a JWT
        </h3>
        <textarea id="jwt-input" rows="4" placeholder="Paste your JWT here&#x2026; (header.payload.signature)" style="width:100%;min-width:0;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.85rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;min-width:0;">
          <button id="jwt-decode" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Decode</button>
          <button id="jwt-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try a sample</button>
          <button id="jwt-clear" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Clear</button>
        </div>
        <p id="jwt-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
      </section>

      <!-- Algorithm banner -->
      <div id="jwt-alg" style="display:none;border-radius:10px;padding:10px 14px;margin:0;font-size:0.86rem;display:flex;align-items:flex-start;gap:10px;min-width:0;"></div>

      <!-- Header -->
      <section id="jwt-header-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1rem;display:flex;align-items:center;gap:8px;">Header</h3>
        <div id="jwt-header" style="min-width:0;"></div>
      </section>

      <!-- Payload -->
      <section id="jwt-payload-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1rem;display:flex;align-items:center;gap:8px;">Payload (claims)</h3>
        <div id="jwt-payload" style="min-width:0;"></div>
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;min-width:0;">
          <button id="jwt-copy-header" class="btn-ghost" style="padding:6px 12px;font-size:0.82rem;">Copy header JSON</button>
          <button id="jwt-copy-payload" class="btn-ghost" style="padding:6px 12px;font-size:0.82rem;">Copy payload JSON</button>
          <button id="jwt-copy-token" class="btn-ghost" style="padding:6px 12px;font-size:0.82rem;">Copy full token</button>
        </div>
      </section>

      <!-- Expiry -->
      <section id="jwt-exp-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">Expiry</h3>
        <div id="jwt-exp" style="font-size:1.5rem;font-weight:700;min-width:0;"></div>
        <p id="jwt-exp-note" style="margin:6px 0 0;color:var(--muted);font-size:0.85rem;"></p>
      </section>

      <!-- Signature Verification -->
      <section id="jwt-verify-section" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3 7m0 0l-3 7M3 11h12"/></svg>
          Verify Signature
        </h3>
        <p style="margin:0 0 10px;font-size:0.82rem;color:var(--muted);">Validate a JWT\u2019s signature locally using an HMAC secret or an RSA/ECDSA public key (SPKI PEM).</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <button id="jwt-verify-mode-secret" class="btn-primary" style="padding:6px 12px;font-size:0.82rem;">Secret key (HMAC)</button>
          <button id="jwt-verify-mode-pub" class="btn-ghost" style="padding:6px 12px;font-size:0.82rem;">Public key (RSA/EC)</button>
        </div>
        <textarea id="jwt-verify-key" rows="3" placeholder="Paste HMAC secret or PEM public key&#x2026;" style="width:100%;min-width:0;padding:10px;margin-bottom:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.85rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;min-width:0;">
          <select id="jwt-verify-alg" style="padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.85rem;min-width:0;">
            <option value="">Auto-detect from token</option>
            <option value="HS256">HS256</option><option value="HS384">HS384</option><option value="HS512">HS512</option>
            <option value="RS256">RS256</option><option value="RS384">RS384</option><option value="RS512">RS512</option>
            <option value="ES256">ES256</option><option value="ES384">ES384</option><option value="ES512">ES512</option>
            <option value="PS256">PS256</option><option value="PS384">PS384</option><option value="PS512">PS512</option>
          </select>
          <button id="jwt-verify-btn" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Verify</button>
        </div>
        <div id="jwt-verify-result" style="margin-top:10px;padding:10px;border-radius:8px;display:none;font-size:0.86rem;min-width:0;"></div>
      </section>

      <!-- JSON Schema Validation -->
      <section id="jwt-schema-section" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><path d="M9 9L12 12L15 9M15 15L12 18L9 15"/></svg>
          JSON Schema Validation
        </h3>
        <p style="margin:0 0 10px;font-size:0.82rem;color:var(--muted);">Validate the decoded payload against a JSON Schema (draft-07 subset).</p>
        <textarea id="jwt-schema" rows="4" placeholder="Paste a JSON Schema&#x2026; e.g. {\"type\":\"object\",\"required\":[\"sub\",\"exp\"],\"properties\":{\"sub\":{\"type\":\"string\"},\"exp\":{\"type\":\"integer\"}}}" style="width:100%;min-width:0;padding:10px;margin-bottom:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.85rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;min-width:0;">
          <button id="jwt-schema-validate" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Validate Payload</button>
        </div>
        <div id="jwt-schema-result" style="margin-top:10px;padding:10px;border-radius:8px;display:none;font-size:0.86rem;min-width:0;"></div>
      </section>

      <!-- Bulk JWT Decoder -->
      <section id="jwt-bulk-section" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="1" width="7" height="7" rx="2"/><rect x="16" y="1" width="7" height="7" rx="2"/><rect x="1" y="16" width="7" height="7" rx="2"/><rect x="16" y="16" width="7" height="7" rx="2"/></svg>
          Bulk JWT Decoder
        </h3>
        <p style="margin:0 0 10px;font-size:0.82rem;color:var(--muted);">Decode and inspect multiple JWTs at once — paste one token per line.</p>
        <textarea id="jwt-bulk-input" rows="6" placeholder="Paste one JWT per line&#x2026;" style="width:100%;min-width:0;padding:10px;margin-bottom:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.85rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;min-width:0;">
          <button id="jwt-bulk-decode" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Decode All</button>
        </div>
        <div id="jwt-bulk-results" style="margin-top:10px;min-width:0;"></div>
      </section>

      <!-- JWT Generator / Builder -->
      <section id="jwt-gen-section" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3 7m0 0l-3 7M3 11h12"/></svg>
          JWT Generator / Builder
        </h3>
        <p style="margin:0 0 10px;font-size:0.82rem;color:var(--muted);">Create and sign a custom JWT with editable header, payload and secret (HS256/HS384/HS512).</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;min-width:0;margin-bottom:10px;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Header JSON</label>
            <textarea id="jwt-gen-header" rows="3" placeholder='{"alg":"HS256","typ":"JWT"}' style="width:100%;min-width:0;padding:8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.82rem;box-sizing:border-box;resize:vertical;"></textarea>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Payload JSON</label>
            <textarea id="jwt-gen-payload" rows="3" placeholder='{"sub":"user123","role":"admin"}' style="width:100%;min-width:0;padding:8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.82rem;box-sizing:border-box;resize:vertical;"></textarea>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Signing Secret</label>
            <input id="jwt-gen-secret" type="text" placeholder="secret" style="width:100%;min-width:0;padding:8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.82rem;box-sizing:border-box;" />
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;min-width:0;">
          <button id="jwt-gen-btn" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Generate JWT</button>
          <button id="jwt-gen-copy" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Copy JWT</button>
        </div>
        <div id="jwt-gen-output" style="margin-top:10px;padding:10px;border-radius:8px;background:var(--bg);border:1px solid var(--border-outer);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.82rem;word-break:break-all;display:none;min-width:0;"></div>
      </section>

      <!-- Privacy note -->
      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> This tool is 100% client-side. Your JWT is parsed in memory only — nothing is sent
          to any server, nothing is stored, and refreshing the page clears it. For production tokens, never paste secrets
          into a site you do not trust; verify signatures with your own key management.
        </p>
      </section>

    </div>
  `;

  const input = container.querySelector('#jwt-input');
  const err = container.querySelector('#jwt-error');
  const alg = container.querySelector('#jwt-alg');
  const headerCard = container.querySelector('#jwt-header-card');
  const headerEl = container.querySelector('#jwt-header');
  const payloadCard = container.querySelector('#jwt-payload-card');
  const payloadEl = container.querySelector('#jwt-payload');
  const expCard = container.querySelector('#jwt-exp-card');
  const expEl = container.querySelector('#jwt-exp');
  const expNote = container.querySelector('#jwt-exp-note');
  let timer = null;
  let lastParsed = null;

  const hideAll = () => {
    headerCard.style.display = 'none';
    payloadCard.style.display = 'none';
    expCard.style.display = 'none';
    alg.style.display = 'none';
    err.style.display = 'none';
    if (timer) { clearInterval(timer); timer = null; }
  };

  const setAlg = ({ label, kind, note }) => {
    alg.style.display = '';
    alg.className = 'jwt-alg jwt-alg-' + kind;
    const span1 = document.createElement('span');
    span1.style.cssText = 'font-weight:700;min-width:0;';
    span1.textContent = label;
    const span2 = document.createElement('span');
    span2.style.cssText = 'flex:1 1 auto;min-width:0;opacity:0.9;';
    span2.textContent = note;
    alg.replaceChildren(span1, span2);
  };

  const renderClaims = (target, obj) => {
    target.replaceChildren();
    const keys = Object.keys(obj);
    if (!keys.length) {
      const p = document.createElement('p'); p.textContent = '(empty)'; p.style.cssText = 'color:var(--muted);font-size:0.85rem;'; target.appendChild(p);
      return;
    }
    keys.forEach((key) => {
      const val = obj[key];
      const row = document.createElement('div');
      row.className = 'claim-row';
      row.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:8px 10px;margin:4px 0;min-width:0;';
      const k = document.createElement('span');
      k.textContent = key;
      k.className = 'claim-key';
      k.style.cssText = 'flex:0 0 auto;font-weight:700;color:#818cf8;min-width:0;font-size:0.82rem;';
      const colon = document.createElement('span'); colon.textContent = ':';
      colon.style.cssText = 'flex:0 0 auto;color:var(--muted);min-width:0;';
      const v = document.createElement('span');
      v.textContent = (typeof val === 'object' ? JSON.stringify(val) : String(val));
      v.className = 'claim-val';
      v.style.cssText = 'flex:1 1 auto;min-width:0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.82rem;white-space:pre-wrap;word-break:break-word;color:var(--text);';
      const copy = document.createElement('button');
      copy.textContent = 'Copy';
      copy.type = 'button';
      copy.style.cssText = 'flex:0 0 auto;padding:2px 8px;font-size:0.75rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--surface);color:var(--text);cursor:pointer;min-width:0;';
      copy.onclick = () => copyText(typeof val === 'object' ? JSON.stringify(val) : String(val), copy);
      row.appendChild(k); row.appendChild(colon); row.appendChild(v); row.appendChild(copy);
      target.appendChild(row);
    });
  };

  const startExpTimer = (exp) => {
    const tick = () => {
      const left = exp - nowSec();
      expEl.textContent = left <= 0 ? 'Expired' : ('Expires in ' + formatSecs(left));
      expEl.className = left <= 0 ? 'expired' : 'valid';
      expNote.textContent = left <= 0
        ? 'This token has expired. The claims are still readable, but the token should not be accepted.'
        : 'Unix time: ' + exp + '  ·  ' + new Date(exp * 1000).toLocaleString();
    };
    tick();
    timer = setInterval(tick, 1000);
  };

  const decode = () => {
    hideAll();
    const token = input.value || '';
    if (!token) return;
    const parsed = parseJwt(token);
    if (parsed.error) {
      err.textContent = parsed.error;
      err.style.display = '';
      return;
    }
    const { header, payload } = parsed;
    lastParsed = parsed;

    // Algorithm banner
    setAlg(algBadge(header.alg));

    // Header
    headerCard.style.display = '';
    headerEl.replaceChildren();
    renderJson(header, headerEl);

    // Payload
    payloadCard.style.display = '';
    payloadEl.replaceChildren();
    renderClaims(payloadEl, payload);

    // Expiry
    if (typeof payload.exp === 'number') {
      expCard.style.display = '';
      startExpTimer(payload.exp);
    }
  };

  container.querySelector('#jwt-decode').onclick = decode;
  container.querySelector('#jwt-clear').onclick = () => {
    input.value = '';
    hideAll();
    lastParsed = null;
  };

  const sample = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE3MzU2ODk2MDAsInJvbGUiOiJhZG1pbiIsInBlcm1pc3Npb25zIjpbInJlYWQiLCJ3cml0ZSJdfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
  container.querySelector('#jwt-sample').onclick = () => { input.value = sample; decode(); };

  input.addEventListener('input', () => {
    if (input.value.trim()) err.style.display = 'none';
  });

  /* ---------- Signature Verification ---------- */
  let verifyKeyType = 'secret';
  const verifyModeSecret = container.querySelector('#jwt-verify-mode-secret');
  const verifyModePub = container.querySelector('#jwt-verify-mode-pub');
  const verifyKey = container.querySelector('#jwt-verify-key');
  const verifyAlg = container.querySelector('#jwt-verify-alg');
  const verifyBtn = container.querySelector('#jwt-verify-btn');
  const verifyResult = container.querySelector('#jwt-verify-result');

  const setVerifyMode = (type) => {
    verifyKeyType = type;
    verifyModeSecret.className = type === 'secret' ? 'btn-primary' : 'btn-ghost';
    verifyModePub.className = type === 'pub' ? 'btn-primary' : 'btn-ghost';
    verifyKey.placeholder = type === 'secret' ? 'Paste HMAC secret&#x2026;' : 'Paste PEM public key (-----BEGIN PUBLIC KEY-----)&#x2026;';
  };
  verifyModeSecret.onclick = () => setVerifyMode('secret');
  verifyModePub.onclick = () => setVerifyMode('pub');

  verifyBtn.onclick = async () => {
    verifyResult.style.display = 'none';
    if (!lastParsed) { showVerifyResult('Decode a token first.', 'danger'); return; }
    const keyText = verifyKey.value.trim();
    if (!keyText) { showVerifyResult('Enter a secret or public key.', 'danger'); return; }
    const alg = verifyAlg.value || lastParsed.header.alg;
    if (!alg) { showVerifyResult('No algorithm in token and none selected.', 'danger'); return; }
    if (!lastParsed.signature) { showVerifyResult('Token has no signature to verify.', 'warn'); return; }
    try {
      const valid = await verifySignature(alg, lastParsed.parts[0], lastParsed.parts[1], lastParsed.signature, keyText, verifyKeyType);
      showVerifyResult(valid ? 'Signature is VALID — the token was signed with this key.' : 'Signature is INVALID — the key or token may be wrong.', valid ? 'success' : 'danger');
    } catch (err2) {
      showVerifyResult('Verification error: ' + err2.message, 'danger');
    }
  };

  const showVerifyResult = (msg, kind) => {
    verifyResult.style.display = '';
    verifyResult.textContent = msg;
    verifyResult.className = '';
    if (kind === 'success') { verifyResult.style.background = '#ecfdf5'; verifyResult.style.color = '#065f46'; verifyResult.style.border = '1px solid #bbf7d0'; }
    else if (kind === 'danger') { verifyResult.style.background = '#fef2f2'; verifyResult.style.color = '#991b1b'; verifyResult.style.border = '1px solid #fecaca'; }
    else { verifyResult.style.background = '#fffbeb'; verifyResult.style.color = '#92400e'; verifyResult.style.border = '1px solid #fde68a'; }
  };

  /* ---------- JSON Schema Validation ---------- */
  const schemaInput = container.querySelector('#jwt-schema');
  const schemaBtn = container.querySelector('#jwt-schema-validate');
  const schemaResult = container.querySelector('#jwt-schema-result');

  schemaBtn.onclick = () => {
    schemaResult.style.display = 'none';
    if (!lastParsed) { showSchemaResult('Decode a token first.', 'danger'); return; }
    let schema;
    try { schema = JSON.parse(schemaInput.value || '{}'); } catch (e) { showSchemaResult('Invalid JSON Schema: ' + e.message, 'danger'); return; }
    const errors = validateSchema(lastParsed.payload, schema);
    if (errors.length === 0) showSchemaResult('Payload is VALID against the schema.', 'success');
    else showSchemaResult('Payload is INVALID: ' + errors.join('; '), 'danger');
  };

  const showSchemaResult = (msg, kind) => {
    schemaResult.style.display = '';
    schemaResult.textContent = msg;
    if (kind === 'success') { schemaResult.style.background = '#ecfdf5'; schemaResult.style.color = '#065f46'; schemaResult.style.border = '1px solid #bbf7d0'; }
    else { schemaResult.style.background = '#fef2f2'; schemaResult.style.color = '#991b1b'; schemaResult.style.border = '1px solid #fecaca'; }
  };

  /* ---------- Bulk JWT Decoder ---------- */
  const bulkInput = container.querySelector('#jwt-bulk-input');
  const bulkBtn = container.querySelector('#jwt-bulk-decode');
  const bulkResults = container.querySelector('#jwt-bulk-results');

  bulkBtn.onclick = () => {
    bulkResults.replaceChildren();
    const lines = (bulkInput.value || '').split('\n').map(l => l.trim()).filter(l => l);
    if (!lines.length) { bulkResults.textContent = 'Paste one or more JWTs.'; return; }
    const frag = document.createDocumentFragment();
    lines.forEach((token, i) => {
      const parsed = parseJwt(token);
      const card = document.createElement('div');
      card.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:8px 10px;margin:4px 0;min-width:0;';
      const head = document.createElement('div');
      head.style.cssText = 'display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:4px;min-width:0;';
      const num = document.createElement('span');
      num.textContent = '#' + (i + 1);
      num.style.cssText = 'font-size:0.75rem;color:var(--muted);font-weight:700;min-width:0;';
      const status = document.createElement('span');
      status.style.cssText = 'font-size:0.75rem;font-weight:700;min-width:0;';
      if (parsed.error) {
        status.textContent = 'Invalid';
        status.style.color = '#ef4444';
        const p = document.createElement('p'); p.textContent = parsed.error; p.style.cssText = 'font-size:0.8rem;color:var(--muted);margin:0;';
        head.appendChild(num); head.appendChild(status);
        card.appendChild(head); card.appendChild(p);
        frag.appendChild(card); return;
      }
      const { header, payload } = parsed;
      status.textContent = header.alg ? header.alg : 'no-alg';
      status.style.color = '#818cf8';
      const sub = document.createElement('span');
      sub.textContent = 'sub: ' + (payload.sub || '—') + '  ·  exp: ' + (typeof payload.exp === 'number' ? new Date(payload.exp * 1000).toLocaleString() : '—');
      sub.style.cssText = 'font-size:0.8rem;color:var(--text);min-width:0;';
      const copy = document.createElement('button');
      copy.textContent = 'Copy';
      copy.type = 'button';
      copy.style.cssText = 'flex:0 0 auto;padding:2px 8px;font-size:0.75rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--surface);color:var(--text);cursor:pointer;';
      copy.onclick = () => copyText(token, copy);
      head.appendChild(num); head.appendChild(status); head.appendChild(sub); head.appendChild(copy);
      card.appendChild(head);
      frag.appendChild(card);
    });
    bulkResults.appendChild(frag);
  };

  /* ---------- JWT Generator ---------- */
  const genHeader = container.querySelector('#jwt-gen-header');
  const genPayload = container.querySelector('#jwt-gen-payload');
  const genSecret = container.querySelector('#jwt-gen-secret');
  const genBtn = container.querySelector('#jwt-gen-btn');
  const genCopy = container.querySelector('#jwt-gen-copy');
  const genOutput = container.querySelector('#jwt-gen-output');

  genBtn.onclick = async () => {
    genOutput.style.display = 'none';
    let headerObj, payloadObj, secret, alg;
    try { headerObj = JSON.parse(genHeader.value || '{}'); } catch (e) { showGenResult('Invalid header JSON: ' + e.message, 'danger'); return; }
    try { payloadObj = JSON.parse(genPayload.value || '{}'); } catch (e) { showGenResult('Invalid payload JSON: ' + e.message, 'danger'); return; }
    secret = genSecret.value.trim();
    if (!secret) { showGenResult('Enter a signing secret.', 'danger'); return; }
    alg = headerObj.alg || 'HS256';
    if (!['HS256','HS384','HS512'].includes(alg.toUpperCase())) { showGenResult('Generation supports HS256/HS384/HS512 only.', 'danger'); return; }
    try {
      const jwt = await generateJwt(headerObj, payloadObj, secret, alg);
      genOutput.textContent = jwt;
      genOutput.style.display = '';
    } catch (e) {
      showGenResult('Generation error: ' + e.message, 'danger');
    }
  };

  genCopy.onclick = () => {
    if (genOutput.textContent) copyText(genOutput.textContent, genCopy);
  };

  const showGenResult = (msg, kind) => {
    genOutput.style.display = '';
    genOutput.textContent = msg;
    if (kind === 'success') { genOutput.style.background = '#ecfdf5'; genOutput.style.color = '#065f46'; genOutput.style.border = '1px solid #bbf7d0'; }
    else { genOutput.style.background = '#fef2f2'; genOutput.style.color = '#991b1b'; genOutput.style.border = '1px solid #fecaca'; }
  };
}
