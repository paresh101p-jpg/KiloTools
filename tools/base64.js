/*
 * Base64 Encode & Decode — 100% client-side.
 * Encodes and decodes Base64 strings live as you type, bidirectional,
 * with one-click copy. Nothing leaves your browser.
 * No dynamic code execution, no unsanitized innerHTML with user input.
 */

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
          <strong>Base64 Encode &amp; Decode</strong> — convert text to and from Base64 live as you type,
          in both directions, with one-click copy. 100% local — your text never leaves your browser.
        </p>
      </section>

      <!-- Input -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          Input text
        </h3>
        <textarea id="b64-input" rows="6" placeholder="Paste text or Base64 here&#x2026;" style="width:100%;min-width:0;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;min-width:0;">
          <button id="b64-encode" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Encode</button>
          <button id="b64-decode" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Decode</button>
          <button id="b64-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try a sample</button>
          <button id="b64-clear" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Clear</button>
        </div>
        <p id="b64-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
      </section>

      <!-- Stats -->
      <div id="b64-stats" style="display:flex;gap:12px;flex-wrap:wrap;min-width:0;">
        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:10px;padding:8px 12px;min-width:0;">
          <div style="font-size:0.78rem;color:var(--muted);">Characters</div>
          <div style="font-size:1rem;font-weight:700;min-width:0;" id="stat-chars">0</div>
        </div>
        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:10px;padding:8px 12px;min-width:0;">
          <div style="font-size:0.78rem;color:var(--muted);">Mode</div>
          <div style="font-size:1rem;font-weight:700;min-width:0;" id="stat-mode">—</div>
        </div>
      </div>

      <!-- Output -->
      <section id="b64-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border-outer);padding:10px 16px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:6px;">Converted output</h3>
          <span id="b64-active-mode" style="font-size:0.78rem;color:var(--muted);background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:2px 8px;">—</span>
        </div>
        <div id="b64-output" style="padding:14px 16px;border-radius:0 0 14px 14px;background:#f8fafc;color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.88rem;line-height:1.5;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;"></div>
      </section>

      <!-- Privacy note -->
      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> This tool is 100% client-side. Your text is encoded/decoded in memory only — nothing is sent
          to any server, nothing is stored, and refreshing the page clears it.
        </p>
      </section>

    </div>
  `;

  const input = container.querySelector('#b64-input');
  const output = container.querySelector('#b64-output');
  const outputCard = container.querySelector('#b64-output-card');
  const activeModeEl = container.querySelector('#b64-active-mode');
  const statChars = container.querySelector('#stat-chars');
  const statMode = container.querySelector('#stat-mode');
  const err = container.querySelector('#b64-error');

  let mode = 'encode';

  const compute = () => {
    const text = input.value || '';
    statChars.textContent = String(text.length);
    statMode.textContent = mode === 'encode' ? 'Encode' : 'Decode';
    activeModeEl.textContent = mode === 'encode' ? 'Encode' : 'Decode';
    let converted = '';
    try {
      if (mode === 'encode') {
        converted = btoa(unescape(encodeURIComponent(text)));
      } else {
        converted = decodeURIComponent(escape(atob(text)));
      }
    } catch (e) {
      converted = '';
      err.textContent = 'Invalid Base64 — could not decode.';
      err.style.display = '';
    }
    output.textContent = converted;
    outputCard.style.display = converted ? '' : 'none';
    if (mode === 'decode') err.style.display = 'none';
  };

  const setMode = (m) => {
    mode = m;
    container.querySelector('#b64-encode').style.background = m === 'encode' ? 'var(--primary,#6366f1)' : 'var(--bg)';
    container.querySelector('#b64-encode').style.color = m === 'encode' ? '#ffffff' : 'var(--text)';
    container.querySelector('#b64-decode').style.background = m === 'decode' ? 'var(--primary,#6366f1)' : 'var(--bg)';
    container.querySelector('#b64-decode').style.color = m === 'decode' ? '#ffffff' : 'var(--text)';
    compute();
  };

  container.querySelector('#b64-encode').onclick = () => setMode('encode');
  container.querySelector('#b64-decode').onclick = () => setMode('decode');

  const copyBtn = document.createElement('button');
  copyBtn.textContent = 'Copy result';
  copyBtn.className = 'btn-primary';
  copyBtn.style.padding = '8px 14px';
  copyBtn.style.fontSize = '0.88rem';
  copyBtn.onclick = () => copyText(output.textContent || '', copyBtn);
  outputCard.querySelector('h3').appendChild(copyBtn);

  container.querySelector('#b64-clear').onclick = () => { input.value = ''; compute(); };

  const sample = 'Hello KiloTools — 100% local & private';
  container.querySelector('#b64-sample').onclick = () => {
    input.value = sample;
    setMode('encode');
  };

  input.addEventListener('input', compute);
  setMode('encode');
}
