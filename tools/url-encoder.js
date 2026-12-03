/*
 * URL Encoder & Decoder — 100% client-side.
 * Encodes and decodes URL strings (percent-encoding) live as you type,
 * bidirectional, with one-click copy. Nothing leaves your browser.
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
          <strong>URL Encoder &amp; Decoder</strong> — encode and decode URL strings (percent-encoding) live as you type,
          in both directions, with one-click copy. 100% local — your text never leaves your browser.
        </p>
      </section>

      <!-- Input -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z"/></svg>
          Input text
        </h3>
        <textarea id="url-input" rows="6" placeholder="Paste a URL or text here&#x2026;" style="width:100%;min-width:0;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;min-width:0;">
          <button id="url-encode" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Encode</button>
          <button id="url-decode" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Decode</button>
          <button id="url-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try a sample</button>
          <button id="url-clear" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Clear</button>
        </div>
        <p id="url-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
      </section>

      <!-- Stats -->
      <div id="url-stats" style="display:flex;gap:12px;flex-wrap:wrap;min-width:0;">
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
      <section id="url-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border-outer);padding:10px 16px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:6px;">Converted output</h3>
          <span id="url-active-mode" style="font-size:0.78rem;color:var(--muted);background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:2px 8px;">—</span>
        </div>
        <div id="url-output" style="padding:14px 16px;border-radius:0 0 14px 14px;background:#f8fafc;color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.88rem;line-height:1.5;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;"></div>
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

  const input = container.querySelector('#url-input');
  const output = container.querySelector('#url-output');
  const outputCard = container.querySelector('#url-output-card');
  const activeModeEl = container.querySelector('#url-active-mode');
  const statChars = container.querySelector('#stat-chars');
  const statMode = container.querySelector('#stat-mode');
  const err = container.querySelector('#url-error');

  let mode = 'encode';

  const compute = () => {
    const text = input.value || '';
    statChars.textContent = String(text.length);
    statMode.textContent = mode === 'encode' ? 'Encode' : 'Decode';
    activeModeEl.textContent = mode === 'encode' ? 'Encode' : 'Decode';
    let converted;
    try {
      converted = mode === 'encode' ? encodeURI(text) : decodeURI(text);
    } catch (e) {
      converted = '';
      err.textContent = 'Invalid encoded string — could not decode.';
      err.style.display = '';
    }
    if (converted === undefined) converted = '';
    output.textContent = converted;
    outputCard.style.display = converted ? '' : 'none';
    if (mode === 'decode') err.style.display = 'none';
  };

  const setMode = (m) => {
    mode = m;
    container.querySelector('#url-encode').style.background = m === 'encode' ? 'var(--primary,#6366f1)' : 'var(--bg)';
    container.querySelector('#url-encode').style.color = m === 'encode' ? '#ffffff' : 'var(--text)';
    container.querySelector('#url-decode').style.background = m === 'decode' ? 'var(--primary,#6366f1)' : 'var(--bg)';
    container.querySelector('#url-decode').style.color = m === 'decode' ? '#ffffff' : 'var(--text)';
    compute();
  };

  container.querySelector('#url-encode').onclick = () => setMode('encode');
  container.querySelector('#url-decode').onclick = () => setMode('decode');

  // Copy button lives on the output card header; add it after mount
  const copyBtn = document.createElement('button');
  copyBtn.textContent = 'Copy result';
  copyBtn.className = 'btn-primary';
  copyBtn.style.padding = '8px 14px';
  copyBtn.style.fontSize = '0.88rem';
  copyBtn.onclick = () => copyText(output.textContent || '', copyBtn);
  outputCard.querySelector('h3').appendChild(copyBtn);

  container.querySelector('#url-clear').onclick = () => { input.value = ''; compute(); };

  const sample = 'https://example.com/search?q=hello world&page=1#section';
  container.querySelector('#url-sample').onclick = () => {
    input.value = sample;
    setMode('encode');
  };

  input.addEventListener('input', compute);
  setMode('encode');
}
