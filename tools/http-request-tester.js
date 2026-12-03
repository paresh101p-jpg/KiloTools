/*
 * HTTP Request Tester — 100% client-side API testing.
 * Perform GET, POST, PUT, DELETE requests locally, inspect response headers,
 * body, time and copy as cURL. No server, no tracking.
 */
const esc = (t) => { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; };

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;"><strong>HTTP Request Tester</strong> — test APIs directly from your browser. Perform HTTP requests, inspect headers/bodies, and generate cURL commands locally. 100% private.</p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;">
        <div style="display:flex;gap:8px;margin-bottom:10px;">
          <select id="req-method" style="padding:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);">
            <option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option>
          </select>
          <input id="req-url" type="text" placeholder="https://api.example.com/..." style="flex:1;padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:monospace;" />
          <button id="req-send" class="btn-primary" style="padding:8px 16px;">Send</button>
        </div>
        <textarea id="req-body" rows="5" placeholder="Request Body (JSON for POST/PUT)" style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:monospace;resize:vertical;display:none;"></textarea>
      </section>

      <section id="res-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1rem;">Response</h3>
          <button id="res-copy" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">Copy as cURL</button>
        </div>
        <div id="res-meta" style="font-size:0.85rem;color:var(--muted);margin-bottom:10px;"></div>
        <pre id="res-body" style="padding:10px;background:#0b1120;color:#e2e8f0;border-radius:8px;overflow:auto;white-space:pre-wrap;font-size:0.85rem;"></pre>
      </section>
    </div>`;

  const method = container.querySelector('#req-method');
  const url = container.querySelector('#req-url');
  const body = container.querySelector('#req-body');
  const send = container.querySelector('#req-send');
  const resCard = container.querySelector('#res-card');
  const resMeta = container.querySelector('#res-meta');
  const resBody = container.querySelector('#res-body');

  method.onchange = () => body.style.display = (['POST', 'PUT'].includes(method.value) ? 'block' : 'none');

  send.onclick = async () => {
    const start = Date.now();
    try {
      const opts = { method: method.value };
      if (body.style.display === 'block') {
        opts.headers = { 'Content-Type': 'application/json' };
        opts.body = body.value;
      }
      const res = await fetch(url.value, opts);
      const text = await res.text();
      resMeta.textContent = `Status: ${res.status} ${res.statusText} | Time: ${Date.now() - start}ms`;
      resBody.textContent = text;
      resCard.style.display = 'block';
    } catch (e) {
      resMeta.textContent = 'Error';
      resBody.textContent = e.message;
      resCard.style.display = 'block';
    }
  };

  container.querySelector('#res-copy').onclick = () => {
    const cmd = `curl -X ${method.value} "${url.value}" ${body.style.display==='block' ? "-d '" + body.value + "'" : ''}`;
    navigator.clipboard.writeText(cmd).then(() => alert('Copied cURL command'));
  };
}
