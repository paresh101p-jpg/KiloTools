/*
 * Case Converter — 100% client-side.
 * Converts text between camelCase, PascalCase, snake_case, kebab-case, path/case,
 * dot.case, UPPER, lower, Title, Sentence, CONSTANT, toggle, alternating and
 * reversed text, with live stats, a copy button on every case and copy-all.
 * Nothing leaves your browser. No dynamic code execution, no unsanitized HTML.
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

function sentenceCase(text) {
  const lower = String(text || '').toLowerCase();
  let out = '';
  let start = true;
  for (const ch of lower) {
    if (start && /[a-z]/.test(ch)) { out += ch.toUpperCase(); start = false; }
    else out += ch;
    if (/[.!?]/.test(ch) || ch === '\n') start = true;
  }
  return out;
}

function toggleCase(text) {
  return String(text || '').replace(/[a-zA-Z]/g, (c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase()));
}

function alternatingCase(text) {
  let i = 0;
  return String(text || '').replace(/[a-zA-Z]/g, (c) => {
    const out = i % 2 === 0 ? c.toLowerCase() : c.toUpperCase();
    i++;
    return out;
  });
}

function reverseText(text) {
  return [...String(text || '')].reverse().join('');
}

const WORD_CASES = {
  'camelCase': (words) => words.map((w, i) => (i === 0 ? w.toLowerCase() : cap(w))).join(''),
  'PascalCase': (words) => words.map(cap).join(''),
  'snake_case': (words) => words.map((w) => w.toLowerCase()).join('_'),
  'kebab-case': (words) => words.map((w) => w.toLowerCase()).join('-'),
  'CONSTANT_CASE': (words) => words.map((w) => w.toUpperCase()).join('_'),
  'path/case': (words) => words.map((w) => w.toLowerCase()).join('/'),
  'dot.case': (words) => words.map((w) => w.toLowerCase()).join('.'),
  'UPPER CASE': (words) => words.map((w) => w.toUpperCase()).join(' '),
  'lower case': (words) => words.map((w) => w.toLowerCase()).join(' '),
  'Title Case': (words) => words.map(cap).join(' ')
};

const RAW_CASES = {
  'Sentence case': sentenceCase,
  'tOGGLE cASE': toggleCase,
  'aLtErNaTiNg cAsE': alternatingCase,
  'Reverse text': reverseText
};

const CASE_NAMES = [...Object.keys(WORD_CASES), ...Object.keys(RAW_CASES)];

function convertCase(text, name) {
  if (RAW_CASES[name]) return RAW_CASES[name](text);
  const fn = WORD_CASES[name];
  return fn ? fn(toWords(text)) : text;
}

function copyText(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const old = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 900);
  }).catch(() => {});
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;">
          <strong>Case Converter</strong> — convert text to camelCase, PascalCase, snake_case, kebab-case, path/case,
          dot.case, UPPER CASE, lower case, Title Case, Sentence case, CONSTANT_CASE, tOGGLE cASE, aLtErNaTiNg cAsE or
          reversed text. Live character, word and sentence stats with one-click copy. 100% local — your text never leaves your browser.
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
          ${CASE_NAMES.map((name) => `<button class="case-btn" data-case="${name}" style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;min-width:0;">${name}</button>`).join('')}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;min-width:0;">
          <button id="case-copy" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Copy result</button>
          <button id="case-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try a sample</button>
          <button id="case-all-toggle" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;" aria-expanded="false">Show all cases</button>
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
        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:10px;padding:8px 12px;min-width:0;">
          <div style="font-size:0.78rem;color:var(--muted);">Sentences</div>
          <div style="font-size:1rem;font-weight:700;min-width:0;" id="stat-sentences">0</div>
        </div>
      </div>

      <!-- Output -->
      <section id="case-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border-bottom:1px solid var(--border-outer);padding:10px 16px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:6px;">Converted output</h3>
          <span id="case-active-case" style="font-size:0.78rem;color:var(--muted);background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:2px 8px;">—</span>
        </div>
        <div id="case-output" style="padding:14px 16px;border-radius:0 0 14px 14px;background:#0b1120;color:#e2e8f0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.88rem;line-height:1.5;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;"></div>
      </section>

      <!-- All cases -->
      <section id="case-all-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1rem;">All case conversions</h3>
          <button id="case-copy-all" class="btn-ghost" style="padding:6px 10px;font-size:0.8rem;">Copy all</button>
        </div>
        <div id="case-all-list" style="display:grid;gap:8px;max-height:55vh;overflow:auto;min-width:0;"></div>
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
  const statSentences = container.querySelector('#stat-sentences');
  const err = container.querySelector('#case-error');
  const allCard = container.querySelector('#case-all-card');
  const allList = container.querySelector('#case-all-list');
  const allToggle = container.querySelector('#case-all-toggle');

  let activeCase = 'camelCase';
  let showAll = false;
  let allText = '';

  const sentenceCount = (text) => (String(text || '').match(/[^.!?\n]+[.!?]?/g) || []).filter((s) => s.trim()).length;

  const compute = () => {
    const text = input.value || '';
    const words = toWords(text);
    statChars.textContent = String(text.length);
    statWords.textContent = String(words.length);
    statSentences.textContent = String(sentenceCount(text));
    const converted = convertCase(text, activeCase);
    output.textContent = converted;
    outputCard.style.display = converted ? '' : 'none';
    activeCaseEl.textContent = activeCase;
    err.style.display = 'none';
    allText = text;

    if (showAll && text) {
      allCard.style.display = '';
      allList.innerHTML = '';
      for (const name of CASE_NAMES) {
        const value = convertCase(text, name);
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;gap:8px;align-items:flex-start;min-width:0;flex-wrap:wrap;';
        const label = document.createElement('span');
        label.style.cssText = 'font-size:0.76rem;color:var(--muted);flex:0 0 118px;min-width:0;';
        label.textContent = name;
        const code = document.createElement('span');
        code.style.cssText = 'font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.82rem;flex:1 1 160px;min-width:0;word-break:break-word;white-space:pre-wrap;';
        code.textContent = value;
        const btn = document.createElement('button');
        btn.className = 'btn-ghost';
        btn.style.cssText = 'padding:3px 8px;font-size:0.74rem;';
        btn.textContent = 'Copy';
        btn.onclick = () => copyText(value, btn);
        row.append(label, code, btn);
        allList.appendChild(row);
      }
    } else {
      allCard.style.display = 'none';
    }
  };

  const setCase = (name) => {
    activeCase = name;
    container.querySelectorAll('.case-btn').forEach((b) => {
      b.style.background = b.dataset.case === name ? 'var(--accent, #6366f1)' : 'var(--bg)';
      b.style.color = b.dataset.case === name ? '#ffffff' : 'var(--text)';
      b.style.borderColor = b.dataset.case === name ? 'transparent' : 'var(--border-outer)';
    });
    compute();
  };

  container.querySelectorAll('.case-btn').forEach((b) => {
    b.addEventListener('click', () => setCase(b.dataset.case));
  });
  setCase('camelCase');

  container.querySelector('#case-copy').onclick = () => copyText(output.textContent || '', container.querySelector('#case-copy'));
  container.querySelector('#case-clear').onclick = () => { input.value = ''; compute(); };

  allToggle.onclick = () => {
    showAll = !showAll;
    allToggle.textContent = showAll ? 'Hide all cases' : 'Show all cases';
    allToggle.setAttribute('aria-expanded', String(showAll));
    compute();
  };

  container.querySelector('#case-copy-all').onclick = () => {
    if (!allText) return;
    const lines = CASE_NAMES.map((name) => `${name}: ${convertCase(allText, name)}`);
    copyText(lines.join('\n'), container.querySelector('#case-copy-all'));
  };

  const sample = 'convert_this_text-toCamel Case example. second sentence HERE!';
  container.querySelector('#case-sample').onclick = () => {
    input.value = sample;
    compute();
  };

  input.addEventListener('input', compute);
}
