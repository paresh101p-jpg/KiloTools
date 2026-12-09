/*
 * HTTP Request Tester — 100% client-side API testing.
 * GET/POST/PUT/DELETE/PATCH/HEAD/OPTIONS with headers, auth (Bearer, Basic, API Key, OAuth 2.0),
 * GraphQL mode, environments/variables, response visualizer, history & collections.
 * No server, no tracking. CORS applies to cross-origin requests (browser security).
 */
const esc = (t) => { const d = document.createElement('div'); d.textContent = String(t ?? ''); return d.innerHTML; };
const STORAGE_KEY = 'kilo_http_tester_v2';

function uid() { return 'id_' + Math.random().toString(36).slice(2, 10); }
function nowIso() { return new Date().toISOString(); }

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
}
function saveState(st) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch { /* ignore */ }
}

function defaultState() {
  return {
    activeEnv: 'default',
    environments: {
      default: { name: 'Default', vars: { baseUrl: 'https://jsonplaceholder.typicode.com' } },
      staging: { name: 'Staging', vars: { baseUrl: 'https://staging.example.com', token: '' } },
      production: { name: 'Production', vars: { baseUrl: 'https://api.example.com', token: '' } }
    },
    collections: [
      { id: uid(), name: 'My Requests', items: [] }
    ],
    history: []
  };
}

function resolveVars(str, vars) {
  if (typeof str !== 'string') return str;
  return str.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (_, k) => (vars && vars[k] != null ? String(vars[k]) : `{{${k}}}`));
}

function parseHeaders(text) {
  const headers = {};
  (text || '').split(/\n/).forEach(line => {
    const i = line.indexOf(':');
    if (i > 0) {
      const k = line.slice(0, i).trim();
      const v = line.slice(i + 1).trim();
      if (k) headers[k] = v;
    }
  });
  return headers;
}

function headersToText(obj) {
  return Object.entries(obj || {}).map(([k,v]) => `${k}: ${v}`).join('\n');
}

function prettyMaybe(text, contentType) {
  const ct = (contentType || '').toLowerCase();
  const trimmed = (text || '').trim();
  if (ct.includes('json') || (/^[\[{]/.test(trimmed) && /[\]}]$/.test(trimmed))) {
    try { return { kind: 'json', pretty: JSON.stringify(JSON.parse(trimmed), null, 2), parsed: JSON.parse(trimmed) }; } catch { /* fallthrough */ }
  }
  if (ct.includes('xml') || /^<\?xml|^<[a-zA-Z]/.test(trimmed)) {
    return { kind: 'xml', pretty: formatXml(trimmed), parsed: null };
  }
  if (ct.includes('html')) return { kind: 'html', pretty: trimmed, parsed: null };
  return { kind: 'text', pretty: text, parsed: null };
}

function formatXml(xml) {
  try {
    const reg = /(>)(<)(\/*)/g;
    let formatted = '';
    let pad = 0;
    xml.replace(reg, '$1\n$2$3').split('\n').forEach(node => {
      let indent = 0;
      if (node.match(/.+<\/\w[^>]*>$/)) indent = 0;
      else if (node.match(/^<\/\w/)) { if (pad) pad -= 1; }
      else if (node.match(/^<\w([^>]*[^\/])?>.*$/)) indent = 1;
      formatted += '  '.repeat(pad) + node + '\n';
      pad += indent;
    });
    return formatted.trim() || xml;
  } catch { return xml; }
}

function flattenJson(obj, prefix = '', out = []) {
  if (obj === null || typeof obj !== 'object') { out.push({ key: prefix || '(value)', value: obj }); return out; }
  if (Array.isArray(obj)) {
    if (obj.length === 0) out.push({ key: prefix, value: '[]' });
    obj.forEach((v, i) => flattenJson(v, prefix ? `${prefix}[${i}]` : `[${i}]`, out));
    return out;
  }
  const keys = Object.keys(obj);
  if (keys.length === 0) out.push({ key: prefix, value: '{}' });
  keys.forEach(k => flattenJson(obj[k], prefix ? `${prefix}.${k}` : k, out));
  return out;
}

function toHexPreview(text, limit = 512) {
  const bytes = new TextEncoder().encode(text || '');
  const slice = bytes.slice(0, limit);
  let out = '';
  for (let i = 0; i < slice.length; i += 16) {
    const chunk = slice.slice(i, i + 16);
    const hex = Array.from(chunk).map(b => b.toString(16).padStart(2, '0')).join(' ');
    const ascii = Array.from(chunk).map(b => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.')).join('');
    out += `${i.toString(16).padStart(4,'0')}  ${hex.padEnd(48,' ')}  ${ascii}\n`;
  }
  if (bytes.length > limit) out += `... (${bytes.length - limit} more bytes)\n`;
  return out || '(empty)';
}

function buildCurl(method, url, headers, body) {
  const parts = ['curl', '-X', method, `'${String(url).replace(/'/g, "'\\''")}'`];
  Object.entries(headers || {}).forEach(([k,v]) => {
    parts.push('-H', `'${String(k).replace(/'/g, "'\\''")}: ${String(v).replace(/'/g, "'\\''")}'`);
  });
  if (body) parts.push('--data-raw', `'${String(body).replace(/'/g, "'\\''")}'`);
  return parts.join(' ');
}

function statusColor(code) {
  if (code >= 200 && code < 300) return '#16a34a';
  if (code >= 300 && code < 400) return '#ca8a04';
  if (code >= 400) return '#dc2626';
  return 'var(--muted)';
}

export function mount(container) {
  const st = Object.assign(defaultState(), loadState() || {});
  // ensure shape
  if (!st.environments || !st.environments[st.activeEnv]) { st.environments = defaultState().environments; st.activeEnv = 'default'; }
  if (!Array.isArray(st.collections) || st.collections.length === 0) st.collections = defaultState().collections;
  if (!Array.isArray(st.history)) st.history = [];


  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;box-sizing:border-box;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start;">
          <div style="min-width:0;flex:1;">
            <p style="margin:0;color:var(--muted);font-size:0.88rem;"><strong>HTTP Request Tester</strong> — test APIs from your browser with environments, auth, GraphQL, history and collections. 100% private (localStorage only). <span style="opacity:.8;">Note: cross-origin requests depend on the target's CORS policy.</span></p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <label style="font-size:0.8rem;color:var(--muted);">Env
              <select id="env-select" style="margin-left:6px;padding:7px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);max-width:180px;"></select>
            </label>
            <button id="env-manage" class="btn-ghost" style="padding:7px 10px;font-size:0.8rem;">Manage Vars</button>
          </div>
        </div>
        <div id="env-panel" style="display:none;margin-top:12px;border-top:1px solid var(--border);padding-top:12px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px;">
            <strong style="font-size:0.85rem;">Environment variables</strong>
            <span style="font-size:0.78rem;color:var(--muted);">Use <code>{{varName}}</code> in URL, headers or body.</span>
          </div>
          <div id="env-vars" style="display:grid;gap:8px;"></div>
          <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">
            <button id="env-add" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">+ Add variable</button>
            <button id="env-save" class="btn-primary" style="padding:6px 12px;font-size:0.8rem;">Save env</button>
            <span id="env-msg" style="font-size:0.78rem;color:var(--muted);align-self:center;"></span>
          </div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
          <select id="req-method" style="padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);min-width:110px;">
            <option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option><option>HEAD</option><option>OPTIONS</option>
          </select>
          <input id="req-url" type="text" placeholder="https://api.example.com/users/{{userId}}" style="flex:1;min-width:180px;padding:10px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:monospace;" />
          <button id="req-send" class="btn-primary" style="padding:10px 18px;font-weight:700;">Send</button>
        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
          <button class="rtab active" data-tab="params" style="padding:7px 12px;border:1px solid var(--border);border-radius:8px;background:var(--accent);color:#fff;font-size:0.8rem;cursor:pointer;">Params</button>
          <button class="rtab" data-tab="auth" style="padding:7px 12px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.8rem;cursor:pointer;">Auth</button>
          <button class="rtab" data-tab="headers" style="padding:7px 12px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.8rem;cursor:pointer;">Headers</button>
          <button class="rtab" data-tab="body" style="padding:7px 12px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.8rem;cursor:pointer;">Body</button>
          <button class="rtab" data-tab="graphql" style="padding:7px 12px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.8rem;cursor:pointer;">GraphQL</button>
        </div>

        <div id="tab-params" class="rtab-panel">
          <div style="font-size:0.8rem;color:var(--muted);margin-bottom:8px;">Query params (one per line: <code>key=value</code>). Values support <code>{{vars}}</code>.</div>
          <textarea id="req-params" rows="4" placeholder="page=1\nlimit=10\nq={{search}}" style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:monospace;resize:vertical;box-sizing:border-box;"></textarea>
        </div>

        <div id="tab-auth" class="rtab-panel" style="display:none;">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
            <label style="font-size:0.85rem;font-weight:600;">Auth type
              <select id="auth-type" style="width:100%;margin-top:6px;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);">
                <option value="none">None</option>
                <option value="bearer">Bearer Token</option>
                <option value="basic">Basic Auth</option>
                <option value="apikey">API Key</option>
                <option value="oauth2">OAuth 2.0 (static token)</option>
              </select>
            </label>
            <label id="auth-token-wrap" style="font-size:0.85rem;font-weight:600;">Token / Password
              <input id="auth-token" type="text" placeholder="token or password" style="width:100%;margin-top:6px;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:monospace;box-sizing:border-box;" />
            </label>
            <label id="auth-user-wrap" style="font-size:0.85rem;font-weight:600;display:none;">Username
              <input id="auth-user" type="text" placeholder="username" style="width:100%;margin-top:6px;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);box-sizing:border-box;" />
            </label>
            <label id="auth-keyname-wrap" style="font-size:0.85rem;font-weight:600;display:none;">Key name
              <input id="auth-keyname" type="text" placeholder="X-API-Key" value="X-API-Key" style="width:100%;margin-top:6px;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);box-sizing:border-box;" />
            </label>
            <label id="auth-keyin-wrap" style="font-size:0.85rem;font-weight:600;display:none;">Add to
              <select id="auth-keyin" style="width:100%;margin-top:6px;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);">
                <option value="header">Header</option>
                <option value="query">Query param</option>
              </select>
            </label>
          </div>
          <p id="auth-hint" style="margin:10px 0 0;font-size:0.78rem;color:var(--muted);"></p>
        </div>

        <div id="tab-headers" class="rtab-panel" style="display:none;">
          <div style="font-size:0.8rem;color:var(--muted);margin-bottom:8px;">Request headers (one per line: <code>Name: value</code>).</div>
          <textarea id="req-headers" rows="5" placeholder="Accept: application/json\nX-Client: Tools Maya" style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:monospace;resize:vertical;box-sizing:border-box;"></textarea>
        </div>

        <div id="tab-body" class="rtab-panel" style="display:none;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px;">
            <label style="font-size:0.8rem;color:var(--muted);">Content type
              <select id="body-type" style="margin-left:6px;padding:7px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);">
                <option value="application/json">JSON</option>
                <option value="text/plain">Plain text</option>
                <option value="application/x-www-form-urlencoded">Form URL-encoded</option>
                <option value="custom">Custom (set header)</option>
              </select>
            </label>
            <button id="body-pretty" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">Prettify JSON</button>
          </div>
          <textarea id="req-body" rows="10" placeholder='{"name": "Ada"}' style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:monospace;resize:vertical;box-sizing:border-box;"></textarea>
        </div>

        <div id="tab-graphql" class="rtab-panel" style="display:none;">
          <div style="font-size:0.8rem;color:var(--muted);margin-bottom:8px;">GraphQL mode sends a POST with <code>{query, variables}</code>. Set the endpoint URL above.</div>
          <label style="display:block;font-size:0.82rem;font-weight:600;margin-bottom:6px;">Query</label>
          <textarea id="gql-query" rows="8" placeholder="query ($limit: Int) { posts(limit: $limit) { id title } }" style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:monospace;resize:vertical;box-sizing:border-box;"></textarea>
          <label style="display:block;font-size:0.82rem;font-weight:600;margin:10px 0 6px;">Variables (JSON)</label>
          <textarea id="gql-vars" rows="4" placeholder='{ "limit": 5 }' style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:monospace;resize:vertical;box-sizing:border-box;"></textarea>
          <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
            <button id="gql-apply" class="btn-primary" style="padding:8px 12px;font-size:0.82rem;">Apply to request body</button>
            <span style="font-size:0.78rem;color:var(--muted);align-self:center;">Switches method to POST and sets JSON body.</span>
          </div>
        </div>

        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;align-items:center;">
          <button id="req-save" class="btn-ghost" style="padding:8px 12px;font-size:0.82rem;">Save to collection</button>
          <select id="save-collection" style="padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);max-width:220px;"></select>
          <input id="save-name" type="text" placeholder="Request name" style="flex:1;min-width:140px;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);" />
          <span id="save-msg" style="font-size:0.78rem;color:var(--muted);"></span>
        </div>
      </section>

      <section id="res-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <h3 style="margin:0;font-size:1rem;">Response</h3>
            <span id="res-status-badge" style="font-size:0.8rem;font-weight:700;padding:4px 10px;border-radius:999px;background:rgba(0,0,0,0.06);"></span>
            <span id="res-meta" style="font-size:0.82rem;color:var(--muted);"></span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="res-copy-body" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">Copy body</button>
            <button id="res-copy-curl" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">Copy as cURL</button>
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
          <button class="rs-tab active" data-rstab="pretty" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;background:var(--accent);color:#fff;font-size:0.78rem;cursor:pointer;">Pretty</button>
          <button class="rs-tab" data-rstab="raw" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.78rem;cursor:pointer;">Raw</button>
          <button class="rs-tab" data-rstab="table" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.78rem;cursor:pointer;">Table</button>
          <button class="rs-tab" data-rstab="headers" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.78rem;cursor:pointer;">Headers</button>
          <button class="rs-tab" data-rstab="hex" style="padding:6px 10px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.78rem;cursor:pointer;">Hex</button>
        </div>
        <pre id="res-pretty" style="margin:0;padding:12px;background:#0b1120;color:#e2e8f0;border-radius:8px;overflow:auto;white-space:pre-wrap;font-size:0.83rem;max-height:420px;"></pre>
        <pre id="res-raw" style="display:none;margin:0;padding:12px;background:#0b1120;color:#e2e8f0;border-radius:8px;overflow:auto;white-space:pre-wrap;font-size:0.83rem;max-height:420px;"></pre>
        <div id="res-table" style="display:none;overflow:auto;max-height:420px;border:1px solid var(--border);border-radius:8px;"></div>
        <pre id="res-headers" style="display:none;margin:0;padding:12px;background:#0b1120;color:#e2e8f0;border-radius:8px;overflow:auto;white-space:pre-wrap;font-size:0.83rem;max-height:420px;"></pre>
        <pre id="res-hex" style="display:none;margin:0;padding:12px;background:#0b1120;color:#e2e8f0;border-radius:8px;overflow:auto;white-space:pre;font-size:0.78rem;max-height:420px;"></pre>
      </section>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;min-width:0;">
        <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
            <h3 style="margin:0;font-size:1rem;">History</h3>
            <button id="history-clear" class="btn-ghost" style="padding:5px 10px;font-size:0.78rem;">Clear</button>
          </div>
          <div id="history-list" style="display:flex;flex-direction:column;gap:8px;max-height:320px;overflow:auto;"></div>
        </section>
        <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
            <h3 style="margin:0;font-size:1rem;">Collections</h3>
            <button id="col-add" class="btn-ghost" style="padding:5px 10px;font-size:0.78rem;">+ Collection</button>
          </div>
          <div id="collections-list" style="display:flex;flex-direction:column;gap:10px;max-height:320px;overflow:auto;"></div>
        </section>
      </div>
    </div>`;


  const $ = (id) => container.querySelector('#' + id);
  const methodEl = $('req-method');
  const urlEl = $('req-url');
  const paramsEl = $('req-params');
  const headersEl = $('req-headers');
  const bodyEl = $('req-body');
  const bodyTypeEl = $('body-type');
  const sendBtn = $('req-send');
  const resCard = $('res-card');
  const resMeta = $('res-meta');
  const resStatusBadge = $('res-status-badge');
  const saveMsg = $('save-msg');
  const envMsg = $('env-msg');

  let lastResponse = { text: '', headers: {}, status: 0, statusText: '', time: 0, url: '', contentType: '' };
  let lastRequest = null;

  function persist() { saveState(st); }

  function getActiveVars() { return (st.environments[st.activeEnv] && st.environments[st.activeEnv].vars) || {}; }

  function renderEnvSelect() {
    const sel = $('env-select');
    sel.innerHTML = Object.entries(st.environments).map(([k,v]) => `<option value="${esc(k)}"${k===st.activeEnv?' selected':''}>${esc(v.name || k)}</option>`).join('');
  }

  function renderEnvVars() {
    const vars = getActiveVars();
    const wrap = $('env-vars');
    const entries = Object.entries(vars);
    if (entries.length === 0) {
      wrap.innerHTML = `<div style="font-size:0.8rem;color:var(--muted);">No variables. Add one.</div>`;
      return;
    }
    wrap.innerHTML = entries.map(([k,v], idx) => `
      <div style="display:grid;grid-template-columns:minmax(100px,0.8fr) minmax(120px,1.4fr) auto;gap:8px;align-items:center;">
        <input data-envk="${esc(k)}" value="${esc(k)}" style="padding:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:monospace;min-width:0;" />
        <input data-envv="${esc(k)}" value="${esc(String(v))}" style="padding:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:monospace;min-width:0;" />
        <button data-envdel="${esc(k)}" class="btn-ghost" style="padding:6px 8px;font-size:0.78rem;">Remove</button>
      </div>`).join('');
    wrap.querySelectorAll('[data-envdel]').forEach(btn => btn.onclick = () => {
      const k = btn.getAttribute('data-envdel');
      const vars = getActiveVars(); delete vars[k]; persist(); renderEnvVars();
    });
  }

  function collectEnvVarsFromUI() {
    const wrap = $('env-vars');
    const rows = Array.from(wrap.querySelectorAll('[data-envk]'));
    const out = {};
    rows.forEach(kInput => {
      const oldK = kInput.getAttribute('data-envk');
      const safe = (window.CSS && CSS.escape) ? CSS.escape(oldK) : oldK.replace(/[^a-zA-Z0-9_\-]/g, '\\$&');
      const vInput = wrap.querySelector(`[data-envv="${safe}"]`);
      const newK = kInput.value.trim();
      if (newK) out[newK] = vInput ? vInput.value : '';
    });
    return out;
  }

  function renderCollections() {
    const sel = $('save-collection');
    sel.innerHTML = st.collections.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
    const list = $('collections-list');
    if (st.collections.length === 0) { list.innerHTML = '<div style="font-size:0.8rem;color:var(--muted);">No collections.</div>'; return; }
    list.innerHTML = st.collections.map(c => `
      <div style="border:1px solid var(--border);border-radius:10px;padding:10px;background:var(--bg);">
        <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap;">
          <strong style="font-size:0.85rem;">${esc(c.name)}</strong>
          <div style="display:flex;gap:6px;">
            <button data-colren="${esc(c.id)}" class="btn-ghost" style="padding:4px 8px;font-size:0.72rem;">Rename</button>
            <button data-coldel="${esc(c.id)}" class="btn-ghost" style="padding:4px 8px;font-size:0.72rem;">Delete</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">
          ${(c.items||[]).length===0 ? '<div style="font-size:0.76rem;color:var(--muted);">No saved requests.</div>' : (c.items||[]).map(it => `
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;border:1px solid var(--border-outer);border-radius:8px;padding:6px 8px;background:var(--surface);">
              <button data-loaditem="${esc(c.id)}::${esc(it.id)}" style="all:unset;cursor:pointer;flex:1;min-width:0;">
                <span style="font-size:0.72rem;font-weight:700;color:var(--accent);">${esc(it.method)}</span>
                <span style="font-size:0.78rem;margin-left:6px;word-break:break-all;">${esc(it.name || it.url)}</span>
              </button>
              <button data-delitem="${esc(c.id)}::${esc(it.id)}" class="btn-ghost" style="padding:3px 6px;font-size:0.72rem;">✕</button>
            </div>`).join('')}
        </div>
      </div>`).join('');

    list.querySelectorAll('[data-coldel]').forEach(btn => btn.onclick = () => {
      const id = btn.getAttribute('data-coldel');
      st.collections = st.collections.filter(x => x.id !== id);
      if (st.collections.length === 0) st.collections = defaultState().collections;
      persist(); renderCollections();
    });
    list.querySelectorAll('[data-colren]').forEach(btn => btn.onclick = () => {
      const id = btn.getAttribute('data-colren');
      const c = st.collections.find(x => x.id === id); if (!c) return;
      let name = c.name;
      try { if (typeof globalThis.prompt === 'function') name = globalThis.prompt('Collection name:', c.name); } catch (_) { /* prompt unavailable */ }
      if (name && String(name).trim()) { c.name = String(name).trim(); persist(); renderCollections(); }
    });
    list.querySelectorAll('[data-loaditem]').forEach(btn => btn.onclick = () => {
      const [cid, iid] = btn.getAttribute('data-loaditem').split('::');
      const c = st.collections.find(x => x.id === cid); if (!c) return;
      const it = (c.items||[]).find(x => x.id === iid); if (!it) return;
      loadRequest(it);
    });
    list.querySelectorAll('[data-delitem]').forEach(btn => btn.onclick = () => {
      const [cid, iid] = btn.getAttribute('data-delitem').split('::');
      const c = st.collections.find(x => x.id === cid); if (!c) return;
      c.items = (c.items||[]).filter(x => x.id !== iid);
      persist(); renderCollections();
    });
  }

  function renderHistory() {
    const list = $('history-list');
    if (!st.history.length) { list.innerHTML = '<div style="font-size:0.8rem;color:var(--muted);">No requests yet.</div>'; return; }
    list.innerHTML = st.history.slice(0, 30).map(h => `
      <button data-hist="${esc(h.id)}" style="all:unset;cursor:pointer;border:1px solid var(--border-outer);border-radius:8px;padding:8px 10px;background:var(--bg);">
        <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
          <span style="font-size:0.72rem;font-weight:700;color:var(--accent);">${esc(h.method)}</span>
          <span style="font-size:0.72rem;color:${statusColor(h.status)};font-weight:700;">${h.status || 'ERR'}</span>
        </div>
        <div style="font-size:0.76rem;word-break:break-all;margin-top:4px;">${esc(h.url)}</div>
        <div style="font-size:0.7rem;color:var(--muted);margin-top:2px;">${esc(new Date(h.at).toLocaleString())} · ${h.time}ms</div>
      </button>`).join('');
    list.querySelectorAll('[data-hist]').forEach(btn => btn.onclick = () => {
      const h = st.history.find(x => x.id === btn.getAttribute('data-hist'));
      if (h) loadRequest(h.request);
    });
  }

  function loadRequest(r) {
    if (!r) return;
    methodEl.value = r.method || 'GET';
    urlEl.value = r.url || '';
    paramsEl.value = r.paramsText || '';
    headersEl.value = r.headersText || '';
    bodyEl.value = r.body || '';
    bodyTypeEl.value = r.bodyType || 'application/json';
    $('auth-type').value = r.authType || 'none';
    $('auth-token').value = r.authToken || '';
    $('auth-user').value = r.authUser || '';
    $('auth-keyname').value = r.authKeyName || 'X-API-Key';
    $('auth-keyin').value = r.authKeyIn || 'header';
    $('gql-query').value = r.gqlQuery || '';
    $('gql-vars').value = r.gqlVars || '';
    syncAuthUI();
    saveMsg.textContent = 'Loaded.';
    setTimeout(()=> saveMsg.textContent='', 1500);
  }

  function currentRequestSnapshot() {
    return {
      method: methodEl.value,
      url: urlEl.value,
      paramsText: paramsEl.value,
      headersText: headersEl.value,
      body: bodyEl.value,
      bodyType: bodyTypeEl.value,
      authType: $('auth-type').value,
      authToken: $('auth-token').value,
      authUser: $('auth-user').value,
      authKeyName: $('auth-keyname').value,
      authKeyIn: $('auth-keyin').value,
      gqlQuery: $('gql-query').value,
      gqlVars: $('gql-vars').value,
    };
  }

  function syncAuthUI() {
    const t = $('auth-type').value;
    $('auth-token-wrap').style.display = t === 'none' ? 'none' : 'block';
    $('auth-user-wrap').style.display = t === 'basic' ? 'block' : 'none';
    $('auth-keyname-wrap').style.display = t === 'apikey' ? 'block' : 'none';
    $('auth-keyin-wrap').style.display = t === 'apikey' ? 'block' : 'none';
    const hint = $('auth-hint');
    const hints = {
      none: 'No auth header will be added.',
      bearer: 'Adds <code>Authorization: Bearer &lt;token&gt;</code>.',
      basic: 'Adds <code>Authorization: Basic &lt;base64(user:password)&gt;</code>.',
      apikey: 'Adds your API key as a header or query parameter.',
      oauth2: 'Paste an OAuth 2.0 access token you already obtained. Token exchange flows require a server and are out of scope for a 100% client-side tool.'
    };
    hint.innerHTML = hints[t] || '';
  }

  function applyAuth(headers, urlObj, vars) {
    const t = $('auth-type').value;
    const token = resolveVars($('auth-token').value.trim(), vars);
    const user = resolveVars($('auth-user').value, vars);
    if (t === 'bearer' && token) headers['Authorization'] = `Bearer ${token}`;
    else if (t === 'basic') headers['Authorization'] = 'Basic ' + btoa(`${user}:${token}`);
    else if (t === 'apikey') {
      const name = resolveVars($('auth-keyname').value.trim() || 'X-API-Key', vars);
      const where = $('auth-keyin').value;
      if (where === 'query') urlObj.searchParams.set(name, token);
      else headers[name] = token;
    } else if (t === 'oauth2' && token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  function buildUrlWithParams(rawUrl, vars) {
    const resolved = resolveVars(rawUrl.trim(), vars);
    let urlObj;
    try { urlObj = new URL(resolved); } catch { return { error: 'Invalid URL. Include https:// and try again.' }; }
    const lines = (paramsEl.value || '').split(/\n/);
    lines.forEach(line => {
      const i = line.indexOf('=');
      if (i > 0) {
        const k = line.slice(0,i).trim();
        const v = resolveVars(line.slice(i+1).trim(), vars);
        if (k) urlObj.searchParams.append(k, v);
      }
    });
    return { urlObj };
  }

  function collectHeaders(vars) {
    const h = parseHeaders(resolveVars(headersEl.value, vars));
    return h;
  }

  function setActiveResTab(name) {
    container.querySelectorAll('.rs-tab').forEach(b => {
      const on = b.getAttribute('data-rstab') === name;
      b.style.background = on ? 'var(--accent)' : 'var(--bg)';
      b.style.color = on ? '#fff' : 'var(--text)';
      b.classList.toggle('active', on);
    });
    ['pretty','raw','table','headers','hex'].forEach(n => {
      const el = $( 'res-' + n );
      if (el) el.style.display = (n === name ? 'block' : 'none');
    });
  }

  function renderResponse() {
    resCard.style.display = 'block';
    const r = lastResponse;
    resStatusBadge.textContent = r.status ? `${r.status} ${r.statusText}` : 'Error';
    resStatusBadge.style.color = statusColor(r.status);
    resMeta.textContent = `${r.time}ms · ${r.size} B · ${r.contentType || 'unknown content-type'}`;
    $('res-raw').textContent = r.text || '';
    const pretty = prettyMaybe(r.text || '', r.contentType || '');
    $('res-pretty').textContent = pretty.pretty || '';
    // headers
    $('res-headers').textContent = Object.entries(r.headers || {}).map(([k,v]) => `${k}: ${v}`).join('\n') || '(no headers exposed)';
    // hex
    $('res-hex').textContent = toHexPreview(r.text || '');
    // table
    const tableWrap = $('res-table');
    let rows = null;
    if (pretty.kind === 'json' && pretty.parsed != null) {
      if (Array.isArray(pretty.parsed)) {
        const arr = pretty.parsed;
        if (arr.length > 0 && typeof arr[0] === 'object' && arr[0] !== null && !Array.isArray(arr[0])) {
          const cols = Array.from(arr.reduce((s, o) => { Object.keys(o||{}).forEach(k=>s.add(k)); return s; }, new Set())).slice(0, 12);
          rows = { cols, data: arr.slice(0, 100).map(o => cols.map(c => o ? o[c] : '')) };
        } else {
          rows = { cols: ['index','value'], data: arr.slice(0, 200).map((v,i) => [i, typeof v === 'object' ? JSON.stringify(v) : v]) };
        }
      } else if (typeof pretty.parsed === 'object') {
        const flat = flattenJson(pretty.parsed).slice(0, 300);
        rows = { cols: ['key','value'], data: flat.map(x => [x.key, typeof x.value === 'object' ? JSON.stringify(x.value) : x.value]) };
      }
    }
    if (rows) {
      tableWrap.innerHTML = `<table style="width:100%;border-collapse:collapse;font-size:0.8rem;"><thead><tr>${rows.cols.map(c=>`<th style="text-align:left;padding:8px;border-bottom:1px solid var(--border);position:sticky;top:0;background:var(--surface);">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.data.map(rw=>`<tr>${rw.map(v=>`<td style="padding:7px 8px;border-bottom:1px solid var(--border);vertical-align:top;word-break:break-word;">${esc(v===undefined?'':String(v))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    } else {
      tableWrap.innerHTML = `<div style="padding:12px;font-size:0.82rem;color:var(--muted);">Table view is available for JSON objects/arrays. Use Pretty or Raw for this response.</div>`;
    }
    setActiveResTab(pretty.kind === 'json' ? 'pretty' : 'pretty');
  }

  async function sendRequest() {
    const vars = getActiveVars();
    const built = buildUrlWithParams(urlEl.value, vars);
    if (built.error) { resStatusBadge.textContent='Invalid URL'; resMeta.textContent=built.error; resCard.style.display='block'; sendBtn.disabled=false; sendBtn.textContent='Send'; return; }
    const urlObj = built.urlObj;
    const headers = collectHeaders(vars);
    applyAuth(headers, urlObj, vars);

    const method = methodEl.value;
    const opts = { method, headers };
    const hasBody = !['GET','HEAD'].includes(method);
    const gqlMode = container.querySelector('.rtab.active')?.getAttribute('data-tab') === 'graphql';
    if (hasBody) {
      if (gqlMode) {
        headers['Content-Type'] = headers['Content-Type'] || 'application/json';
        let variables = {};
        try { variables = $('gql-vars').value.trim() ? JSON.parse(resolveVars($('gql-vars').value, vars)) : {}; }
        catch { resStatusBadge.textContent='Bad variables'; resMeta.textContent='GraphQL variables must be valid JSON.'; resCard.style.display='block'; sendBtn.disabled=false; sendBtn.textContent='Send'; return; }
        opts.body = JSON.stringify({ query: resolveVars($('gql-query').value, vars), variables });
      } else {
        const bodyType = bodyTypeEl.value;
        if (bodyType !== 'custom' && !headers['Content-Type'] && !headers['content-type']) headers['Content-Type'] = bodyType;
        const bodyVal = resolveVars(bodyEl.value, vars);
        if (bodyVal && bodyType === 'application/json') {
          try { JSON.parse(bodyVal); } catch { /* allow non-strict; user may be testing */ }
        }
        if (bodyVal) opts.body = bodyVal;
      }
    }
    if (method === 'HEAD') delete opts.body;

    const start = performance.now();
    sendBtn.disabled = true; sendBtn.textContent = 'Sending...';
    let text = ''; let status = 0; let statusText = ''; let respHeaders = {}; let contentType = '';
    try {
      const res = await fetch(urlObj.toString(), opts);
      status = res.status; statusText = res.statusText;
      contentType = res.headers.get('content-type') || '';
      res.headers.forEach((v,k) => { respHeaders[k] = v; });
      text = method === 'HEAD' ? '' : await res.text();
    } catch (e) {
      text = `Request failed: ${e.message}\n\nCommon causes:\n- CORS blocked by the target server (browser security)\n- Network/DNS error\n- Invalid URL or mixed content\n\nTip: APIs that allow CORS (e.g. jsonplaceholder.typicode.com) work directly from the browser.`;
      status = 0; statusText = 'Network/CORS error'; respHeaders = {}; contentType = 'text/plain';
    }
    const time = Math.round(performance.now() - start);
    lastResponse = { text, headers: respHeaders, status, statusText, time, url: urlObj.toString(), contentType, size: new TextEncoder().encode(text || '').length };
    lastRequest = { method, url: urlObj.toString(), headers: { ...headers }, body: opts.body || '' };
    renderResponse();

    // history
    st.history.unshift({ id: uid(), at: nowIso(), method, url: urlObj.toString(), status, time, request: currentRequestSnapshot() });
    st.history = st.history.slice(0, 30);
    persist(); renderHistory();
    sendBtn.disabled = false; sendBtn.textContent = 'Send';
  }

  // tabs
  container.querySelectorAll('.rtab').forEach(btn => {
    btn.onclick = () => {
      container.querySelectorAll('.rtab').forEach(b => { b.style.background = 'var(--bg)'; b.style.color = 'var(--text)'; b.classList.remove('active'); });
      btn.style.background = 'var(--accent)'; btn.style.color = '#fff'; btn.classList.add('active');
      const tab = btn.getAttribute('data-tab');
      container.querySelectorAll('.rtab-panel').forEach(p => p.style.display = 'none');
      const panel = container.querySelector('#tab-' + tab);
      if (panel) panel.style.display = 'block';
    };
  });

  // response tabs
  container.querySelectorAll('.rs-tab').forEach(btn => btn.onclick = () => setActiveResTab(btn.getAttribute('data-rstab')));

  // env
  renderEnvSelect();
  $('env-select').onchange = (e) => { st.activeEnv = e.target.value; persist(); renderEnvVars(); };
  $('env-manage').onclick = () => { const p = $('env-panel'); p.style.display = p.style.display === 'none' ? 'block' : 'none'; renderEnvVars(); };
  $('env-add').onclick = () => { const vars = getActiveVars(); let k = 'var' + (Object.keys(vars).length + 1); while (vars[k] != null) k += '_1'; vars[k] = ''; persist(); renderEnvVars(); };
  $('env-save').onclick = () => { st.environments[st.activeEnv].vars = collectEnvVarsFromUI(); persist(); renderEnvVars(); envMsg.textContent = 'Saved.'; setTimeout(()=>envMsg.textContent='',1500); };

  // auth
  $('auth-type').onchange = syncAuthUI; syncAuthUI();

  // body pretty
  $('body-pretty').onclick = () => {
    try { bodyEl.value = JSON.stringify(JSON.parse(bodyEl.value), null, 2); } catch { saveMsg.textContent='Body is not valid JSON.'; setTimeout(()=>saveMsg.textContent='',1500); }
  };

  // GraphQL apply
  $('gql-apply').onclick = () => {
    methodEl.value = 'POST';
    bodyTypeEl.value = 'application/json';
    let variables = {};
    try { variables = $('gql-vars').value.trim() ? JSON.parse($('gql-vars').value) : {}; }
    catch { saveMsg.textContent='Variables must be valid JSON.'; setTimeout(()=>saveMsg.textContent='',1500); return; }
    bodyEl.value = JSON.stringify({ query: $('gql-query').value, variables }, null, 2);
    container.querySelectorAll('.rtab').forEach(b => { b.style.background='var(--bg)'; b.style.color='var(--text)'; b.classList.remove('active'); });
    const bodyTab = container.querySelector('.rtab[data-tab="body"]');
    bodyTab.style.background='var(--accent)'; bodyTab.style.color='#fff'; bodyTab.classList.add('active');
    container.querySelectorAll('.rtab-panel').forEach(p => p.style.display='none');
    $('tab-body').style.display='block';
  };

  // send
  sendBtn.onclick = sendRequest;
  urlEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendRequest(); } });

  // copy
  $('res-copy-body').onclick = async () => { try { await navigator.clipboard.writeText(lastResponse.text || ''); $('res-copy-body').textContent = 'Copied!'; setTimeout(()=>$('res-copy-body').textContent='Copy body',1200); } catch { saveMsg.textContent='Copy failed'; setTimeout(()=>saveMsg.textContent='',1500); } };
  $('res-copy-curl').onclick = async () => {
    const vars = getActiveVars();
    const built = buildUrlWithParams(urlEl.value, vars);
    const url = built.urlObj ? built.urlObj.toString() : urlEl.value;
    const headers = collectHeaders(vars);
    if (built.urlObj) applyAuth(headers, built.urlObj, vars);
    const method = methodEl.value;
    let body = '';
    if (!['GET','HEAD'].includes(method)) body = resolveVars(bodyEl.value || '', vars);
    const cmd = buildCurl(method, url, headers, body);
    try { await navigator.clipboard.writeText(cmd); $('res-copy-curl').textContent = 'Copied!'; setTimeout(()=>$('res-copy-curl').textContent='Copy as cURL',1200); } catch { saveMsg.textContent='Copy failed'; setTimeout(()=>saveMsg.textContent='',1500); }
  };

  // save to collection
  renderCollections();
  $('req-save').onclick = () => {
    const cid = $('save-collection').value;
    const c = st.collections.find(x => x.id === cid); if (!c) return;
    const name = ($('save-name').value || '').trim() || `${methodEl.value} ${urlEl.value}`.slice(0, 60);
    c.items = c.items || [];
    c.items.unshift({ id: uid(), name, ...currentRequestSnapshot(), savedAt: nowIso() });
    persist(); renderCollections();
    saveMsg.textContent = 'Saved.'; setTimeout(()=>saveMsg.textContent='',1500);
  };
  $('col-add').onclick = () => {
    let name = 'New Collection';
    try { if (typeof globalThis.prompt === 'function') name = globalThis.prompt('New collection name:', 'New Collection'); } catch (_) { return; }
    if (!name) return;
    st.collections.push({ id: uid(), name: String(name).trim(), items: [] });
    persist(); renderCollections();
  };

  // history
  renderHistory();
  $('history-clear').onclick = () => { st.history = []; persist(); renderHistory(); };

  // defaults
  urlEl.value = '{{baseUrl}}/todos/1';
  methodEl.value = 'GET';
  renderEnvVars();
}
