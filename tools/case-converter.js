/*
 * Case Converter — 100% client-side.
 * Converts text between camelCase, PascalCase, snake_case, kebab-case, UPPER,
 * lower, Title Case and CONSTANT_CASE with live stats and copy. Nothing leaves
 * your browser. No dynamic code execution, no unsanitized innerHTML with user input.
 */

function toWords(text) {
  return (text || '')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function cap(word) { return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(); }

const CASES = {
  'camelCase': (words) => words.map((w, i) => (i === 0 ? w.toLowerCase() : cap(w))).join(''),
  'PascalCase': (words) => words.map(cap).join(''),
  'snake_case': (words) => words.map((w) => w.toLowerCase()).join('_'),
  'kebab-case': (words) => words.map((w) => w.toLowerCase()).join('-'),
  'UPPER CASE': (words) => words.map((w) => w.toUpperCase()).join(' '),
  'lower case': (words) => words.map((w) => w.toLowerCase()).join(' '),
  'Title Case': (words) => words.map(cap).join(' '),
  'CONSTANT_CASE': (words) => words.map((w) => w.toUpperCase()).join('_'),
};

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
          <strong>Case Converter</strong> — convert text between camelCase, PascalCase, snake_case, kebab-case,
          UPPER CASE, lower case, Title Case and CONSTANT_CASE with live character/word stats and one-click copy.
          100% local — your text never leaves your browser.
        </p>
      </section>

      <!-- Input -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9 5 4 2L20 4z"/></svg>
          Input text
        </h3>
        <textarea id="case-input" rows="6" placeholder="Type or paste text here&#x2026;" style="width:100%;min-width:0;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;min-width:0;">
          ${Object.keys(CASES).map((name) => `<button class="case-btn" data-case="${name}" style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">${name}</button>`).join('')}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;min-width:0;">
          <button id="case-copy" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Copy result</button>
          <button id="case-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try a sample</button>
          <button id="case-clear" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Clear</button>
        </div>
        <p id="case-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
      </section>

      <!-- Stats -->
      <div id="case-stats" style="display:flex;gap:12px;flex-wrap:wrap;min-width:0;">
        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:10px;padding:8px 12px;min-width:0;">
          <div style="font-size:0.78rem;color:var(--muted);">Characters</div>
          <div style="font-size:1rem;font-weight:700;min-width:0;" id="stat-chars">0</div>
        </div>
        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:10px;padding:8px 12px;min-width:0;">
          <div style="font-size:0.78rem;color:var(--muted);">Words</div>
          <div style="font-size:1rem;font-weight:700;min-width:0;" id="stat-words">0</div>
        </div>
      </div>

      <!-- Output -->
      <section id="case-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border-outer);padding:10px 16px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:6px;">Converted output</h3>
          <span id="case-active-case" style="font-size:0.78rem;color:var(--muted);background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:2px 8px;">—</span>
        </div>
        <div id="case-output" style="padding:14px 16px;border-radius:0 0 14px 14px;background:#f8fafc;color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.88rem;line-height:1.5;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;"></div>
      </section>

      <!-- Privacy note -->
      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> This tool is 100% client-side. Your text is converted in memory only — nothing is sent
          to any server, nothing is stored, and refreshing the page clears it.
        </p>
      </section>

    </div>
  `;

  const input = container.querySelector('#case-input');
  const output = container.querySelector('#case-output');
  const outputCard = container.querySelector('#case-output-card');
  const activeCaseEl = container.querySelector('#case-active-case');
  const statChars = container.querySelector('#stat-chars');
  const statWords = container.querySelector('#stat-words');
  const err = container.querySelector('#case-error');

  let activeCase = 'camelCase';

  const compute = () => {
    const text = input.value || '';
    const words = toWords(text);
    statChars.textContent = String(text.length);
    statWords.textContent = String(words.length);
    const converted = CASES[activeCase](words);
    output.textContent = converted;
    outputCard.style.display = converted ? '' : 'none';
    activeCaseEl.textContent = activeCase;
    err.style.display = 'none';
  };

  const setCase = (name) => {
    activeCase = name;
    container.querySelectorAll('.case-btn').forEach((b) => {
      b.style.background = b.dataset.case === name ? 'var(--primary,#6366f1)' : 'var(--bg)';
      b.style.color = b.dataset.case === name ? '#ffffff' : 'var(--text)';
    });
    compute();
  };

  container.querySelectorAll('.case-btn').forEach((b) => {
    b.addEventListener('click', () => setCase(b.dataset.case));
  });
  setCase('camelCase');

  container.querySelector('#case-copy').onclick = () => copyText(output.textContent || '', container.querySelector('#case-copy'));
  container.querySelector('#case-clear').onclick = () => { input.value = ''; compute(); };

  const sample = 'convert_this_text-toCamel Case example';
  container.querySelector('#case-sample').onclick = () => {
    input.value = sample;
    compute();
  };

  input.addEventListener('input', compute);
}
