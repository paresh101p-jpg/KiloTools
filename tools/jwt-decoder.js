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
  if (a === 'HS256') return { label: 'Symmetric (HS256)', kind: 'warn', note: 'Verified with a secret key only the issuer knows. Cannot be verified here.' };
  if (['RS256', 'RS384', 'RS512', 'ES256', 'ES384', 'ES512', 'PS256', 'PS384', 'PS512'].includes(a)) return { label: 'Asymmetric (' + a + ')', kind: 'info', note: 'Verified with a public key. Paste the token on the issuer\u2019s site to verify the signature.' };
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
      s.className = 'json-str';
      cont.appendChild(s);
      return;
    }
    if (Array.isArray(val)) {
      const b = document.createElement('span');
      b.textContent = '[';
      b.className = 'json-punc'; cont.appendChild(b);
      val.forEach((item, i) => {
        if (i) { const c = document.createElement('span'); c.textContent = ','; c.className = 'json-punc'; cont.appendChild(c); }
        const sp = document.createElement('span'); sp.style.cssText='display:inline-block;min-width:0;'; block(item, sp); cont.appendChild(sp);
      });
      const e = document.createElement('span'); e.textContent = ']'; e.className = 'json-punc'; cont.appendChild(e);
      return;
    }
    if (typeof val === 'object') {
      const b = document.createElement('span'); b.textContent = '{'; b.className = 'json-punc'; cont.appendChild(b);
      const keys = Object.keys(val);
      keys.forEach((key, i) => {
        if (i) { const c = document.createElement('span'); c.textContent = ','; c.className = 'json-punc'; cont.appendChild(c); }
        const sp = document.createElement('span'); sp.style.cssText='display:inline-block;min-width:0;'; row(key, ''); block(val[key], sp); cont.appendChild(sp);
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
  };

  const sample = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE3MzU2ODk2MDAsInJvbGUiOiJhZG1pbiIsInBlcm1pc3Npb25zIjpbInJlYWQiLCJ3cml0ZSJdfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';
  container.querySelector('#jwt-sample').onclick = () => { input.value = sample; decode(); };

  input.addEventListener('input', () => {
    if (input.value.trim()) err.style.display = 'none';
  });
}
