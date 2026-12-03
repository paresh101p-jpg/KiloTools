/*
 * UUID Generator — 100% client-side.
 * Generates cryptographically random UUID v4 identifiers, one at a time or in
 * bulk, with per-UUID copy. Nothing leaves your browser.
 * No dynamic code execution, no unsanitized innerHTML with user input.
 */

function uuidv4() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40; // version 4
  b[8] = (b[8] & 0x3f) | 0x80; // variant 10xx
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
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
          <strong>UUID Generator</strong> — generate cryptographically random UUID v4 identifiers, one at a time or in bulk,
          with per-UUID copy. 100% local — nothing leaves your browser.
        </p>
      </section>

      <!-- Controls -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          Generate
        </h3>
        <div style="display:flex;gap:10px;flex-wrap:wrap;min-width:0;">
          <label style="font-size:0.82rem;color:var(--muted);display:flex;align-items:center;gap:6px;min-width:0;">
            Quantity
            <input id="uuid-qty" type="number" min="1" max="100" value="1" style="width:60px;padding:6px 8px;margin-left:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </label>
          <button id="uuid-gen" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Generate</button>
          <button id="uuid-copyall" style="padding:8px 14px;font-size:0.88rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Copy all</button>
          <button id="uuid-clear" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Clear</button>
        </div>
        <p id="uuid-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
      </section>

      <!-- Output -->
      <section id="uuid-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2" ry="2"/><path d="M16 11v1a4 4 0 0 1-8 0v-1a4 4 0 0 0 8 0z"/></svg>
          UUIDs
        </h3>
        <div id="uuid-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;min-width:0;"></div>
      </section>

      <!-- Privacy note -->
      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> This tool is 100% client-side. UUIDs are generated with the Web Crypto API in your
          browser — nothing is sent to any server and nothing is stored.
        </p>
      </section>

    </div>
  `;

  const qtyEl = container.querySelector('#uuid-qty');
  const listEl = container.querySelector('#uuid-list');
  const cardEl = container.querySelector('#uuid-output-card');
  const errEl = container.querySelector('#uuid-error');

  const render = (uuids) => {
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
      code.textContent = u;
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
      btn.onclick = () => copyText(u, btn);
      wrap.appendChild(code);
      wrap.appendChild(btn);
      listEl.appendChild(wrap);
    });
    cardEl.style.display = uuids.length ? '' : 'none';
  };

  const generate = () => {
    const n = Number(qtyEl.value);
    if (!Number.isInteger(n) || n < 1 || n > 100) {
      errEl.textContent = 'Enter a quantity between 1 and 100.';
      errEl.style.display = '';
      cardEl.style.display = 'none';
      return;
    }
    errEl.style.display = 'none';
    render(Array.from({ length: n }, uuidv4));
  };

  container.querySelector('#uuid-gen').onclick = generate;
  container.querySelector('#uuid-clear').onclick = () => { listEl.innerHTML = ''; cardEl.style.display = 'none'; };
  container.querySelector('#uuid-copyall').onclick = () => {
    const uuids = Array.from(listEl.querySelectorAll('div')).map((w) => w.firstChild.textContent).filter(Boolean);
    if (!uuids.length) return;
    copyText(uuids.join('\n'), container.querySelector('#uuid-copyall'));
  };

  qtyEl.addEventListener('input', () => {
    errEl.style.display = 'none';
  });
  generate();
}
