/*
 * Percentage Calculator — 100% client-side.
 * Four everyday percentage modes with step-by-step working:
 *   - X% of Y
 *   - X is what percent of Y
 *   - Percentage increase / decrease
 *   - Reverse percentage (value is X% of what?)
 * No uploads, no sign-up, everything runs locally on the device.
 */

const inputStyle = 'width:100%;padding:13px;border:1px solid var(--border-outer);border-radius:11px;background:var(--bg);color:var(--text);font-size:1.05rem;box-sizing:border-box;font-family:inherit;';
const card = 'background:var(--surface);border:1px solid var(--border-outer);border-radius:16px;padding:16px;min-width:0;';
const chipBtn = 'display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.8rem;font-weight:700;cursor:pointer;';

const MODES = [
  { id: 'of', label: '% of a number', short: 'X% of Y' },
  { id: 'is', label: 'What percent?', short: 'X is what % of Y' },
  { id: 'change', label: 'Increase / decrease', short: '% change' },
  { id: 'reverse', label: 'Reverse percentage', short: 'X% of what?' }
];

const HISTORY_KEY = 'kilotools_percent_history_v1';

function fmt(n) {
  if (!isFinite(n)) return '—';
  const rounded = Math.round(n * 10000) / 10000;
  return rounded.toLocaleString('en-US', { maximumFractionDigits: 4 });
}

function parseNum(value) {
  const cleaned = String(value).replace(/,/g, '').replace(/%/g, '').trim();
  if (cleaned === '' || cleaned === '-' || cleaned === '.') return NaN;
  return Number(cleaned);
}


export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">

      <section style="${card}">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">📊 Percentage Calculator</h3>
        <div id="pc-modes" role="tablist" aria-label="Percentage mode" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;">
          ${MODES.map((m, i) => `<button type="button" role="tab" data-mode="${m.id}" class="pc-mode" style="${chipBtn}${i === 0 ? 'background:linear-gradient(135deg,var(--cat-color,#6366f1),var(--cat-color-2,#ec4899));color:#fff;border-color:transparent;' : ''}">${m.label}</button>`).join('')}
        </div>

        <div id="pc-fields" style="display:grid;gap:12px;"></div>

        <div style="margin-top:16px;background:var(--bg);border:1px solid var(--border-outer);border-radius:14px;padding:16px;text-align:center;">
          <div id="pc-result-label" style="font-size:0.78rem;color:var(--muted);font-weight:800;letter-spacing:1px;text-transform:uppercase;">Result</div>
          <div id="pc-result" style="font-size:clamp(1.8rem,7vw,2.6rem);font-weight:900;line-height:1.2;color:var(--cat-color,#6366f1);word-break:break-word;margin-top:4px;">—</div>
          <div id="pc-sub" style="font-size:0.85rem;color:var(--muted);margin-top:2px;"></div>
          <button type="button" id="pc-copy" style="${chipBtn} margin-top:10px;">📋 Copy Result</button>
        </div>

        <div style="margin-top:12px;border:1px dashed var(--border-outer);border-radius:12px;padding:12px 14px;background:color-mix(in srgb, var(--cat-color,#6366f1) 5%, transparent);">
          <div style="font-size:0.78rem;font-weight:800;color:var(--muted);letter-spacing:0.6px;text-transform:uppercase;margin-bottom:6px;">Step-by-step</div>
          <div id="pc-steps" style="display:grid;gap:6px;font-size:0.88rem;line-height:1.5;"></div>
        </div>

        <p id="pc-note" style="margin:10px 0 0;font-size:0.78rem;color:var(--muted);"></p>
      </section>

      <section style="${card}">
        <h3 style="margin:0 0 6px;font-size:1.05rem;">⚡ Quick Examples</h3>
        <p style="margin:0 0 10px;font-size:0.8rem;color:var(--muted);">Tap an example to load it.</p>
        <div id="pc-examples" style="display:flex;flex-wrap:wrap;gap:8px;"></div>
      </section>

      <section style="${card}">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1.05rem;">🕘 Recent Calculations</h3>
          <button type="button" id="pc-clear-history" style="${chipBtn}">Clear</button>
        </div>
        <div id="pc-history" style="display:flex;flex-wrap:wrap;gap:8px;max-height:150px;overflow-y:auto;padding:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;"></div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let mode = 'of';
  let history = [];
  let currentSummary = '';
  let lastHistoryText = '';

  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    if (Array.isArray(saved)) history = saved.slice(0, 30);
  } catch {
    /* ignore */
  }

  /* ---------- field sets ---------- */

  function fieldHtml(id, label, placeholder, value, suffix) {
    return `
      <label style="display:block;min-width:0;">
        <span style="font-size:0.82rem;font-weight:700;color:var(--muted);">${label}</span>
        <div style="display:flex;align-items:center;gap:8px;margin-top:6px;">
          <input type="text" inputmode="decimal" id="${id}" placeholder="${placeholder}" value="${value}" autocomplete="off" style="${inputStyle}" />
          ${suffix ? `<span style="font-size:0.95rem;font-weight:800;color:var(--muted);min-width:18px;">${suffix}</span>` : ''}
        </div>
      </label>`;
  }

  function renderFields() {
    const box = $('pc-fields');
    if (mode === 'of') {
      box.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;align-items:end;">
          ${fieldHtml('pc-a', 'Percentage', '15', '15', '%')}
          ${fieldHtml('pc-b', 'Of number', '200', '200', '')}
        </div>`;
    } else if (mode === 'is') {
      box.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;align-items:end;">
          ${fieldHtml('pc-a', 'Number (part)', '30', '30', '')}
          ${fieldHtml('pc-b', 'Of total', '200', '200', '')}
        </div>`;
    } else if (mode === 'change') {
      box.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;align-items:end;">
          ${fieldHtml('pc-a', 'Original value', '200', '200', '')}
          ${fieldHtml('pc-b', 'New value', '250', '250', '')}
        </div>`;
    } else {
      box.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;align-items:end;">
          ${fieldHtml('pc-a', 'Known value', '30', '30', '')}
          ${fieldHtml('pc-b', 'Is what percent', '15', '15', '%')}
        </div>`;
    }
    ['pc-a', 'pc-b'].forEach((id) => {
      const el = $(id);
      if (el) {
        el.addEventListener('input', calculate);
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); calculate(); if (currentSummary) pushHistory(currentSummary); }
        });
      }
    });
    calculate();
  }

  /* ---------- calculation ---------- */

  function setResult(label, value, sub) {
    $('pc-result-label').textContent = label;
    $('pc-result').textContent = value;
    $('pc-sub').textContent = sub || '';
  }

  function steps(lines) {
    const box = $('pc-steps');
    box.innerHTML = '';
    lines.forEach((line) => {
      const row = document.createElement('div');
      row.textContent = line;
      row.style.cssText = 'padding:2px 0;';
      box.appendChild(row);
    });
  }

  function calculate() {
    currentSummary = '';
    const a = parseNum($('pc-a')?.value ?? '');
    const b = parseNum($('pc-b')?.value ?? '');
    const note = $('pc-note');

    if (mode === 'of') {
      if (!isFinite(a) || !isFinite(b)) {
        setResult('Result', '—', '');
        steps(['Enter a percentage and a number to see the answer.']);
        note.textContent = 'Example: 15% of 200 = 30.';
        return;
      }
      const res = (a / 100) * b;
      setResult(`${fmt(a)}% of ${fmt(b)}`, fmt(res), '');
      steps([
        `Formula: result = (percentage ÷ 100) × number`,
        `Step 1: ${fmt(a)} ÷ 100 = ${fmt(a / 100)}`,
        `Step 2: ${fmt(a / 100)} × ${fmt(b)} = ${fmt(res)}`
      ]);
      note.textContent = `${fmt(a)}% of ${fmt(b)} is ${fmt(res)}.`;
      currentSummary = `${fmt(a)}% of ${fmt(b)} = ${fmt(res)}`;
    } else if (mode === 'is') {
      if (!isFinite(a) || !isFinite(b) || b === 0) {
        setResult('Result', '—', '');
        steps([b === 0 ? 'The total cannot be zero.' : 'Enter the part and the total.']);
        note.textContent = 'Example: 30 is 15% of 200.';
        return;
      }
      const res = (a / b) * 100;
      setResult(`${fmt(a)} is what % of ${fmt(b)}`, `${fmt(res)}%`, '');
      steps([
        `Formula: percent = (part ÷ total) × 100`,
        `Step 1: ${fmt(a)} ÷ ${fmt(b)} = ${fmt(a / b)}`,
        `Step 2: ${fmt(a / b)} × 100 = ${fmt(res)}`
      ]);
      note.textContent = `${fmt(a)} is ${fmt(res)}% of ${fmt(b)}.`;
      currentSummary = `${fmt(a)} is ${fmt(res)}% of ${fmt(b)}`;
    } else if (mode === 'change') {
      if (!isFinite(a) || !isFinite(b) || a === 0) {
        setResult('Result', '—', '');
        steps([a === 0 ? 'Original value cannot be zero.' : 'Enter the original and new values.']);
        note.textContent = 'Example: 200 → 250 is a 25% increase.';
        return;
      }
      const diff = b - a;
      const pct = (diff / Math.abs(a)) * 100;
      const up = pct >= 0;
      setResult(up ? 'Percentage increase' : 'Percentage decrease', `${fmt(Math.abs(pct))}%`, `${up ? '+' : '−'}${fmt(Math.abs(diff))} difference`);
      steps([
        `Formula: change % = ((new − original) ÷ |original|) × 100`,
        `Step 1: ${fmt(b)} − ${fmt(a)} = ${fmt(diff)}`,
        `Step 2: ${fmt(diff)} ÷ ${fmt(Math.abs(a))} = ${fmt(diff / Math.abs(a))}`,
        `Step 3: ${fmt(diff / Math.abs(a))} × 100 = ${fmt(pct)}%`
      ]);
      note.textContent = `From ${fmt(a)} to ${fmt(b)} is a ${fmt(Math.abs(pct))}% ${up ? 'increase' : 'decrease'}.`;
      currentSummary = `${fmt(a)} → ${fmt(b)} = ${up ? '+' : '−'}${fmt(Math.abs(pct))}%`;
    } else {
      if (!isFinite(a) || !isFinite(b) || b === 0) {
        setResult('Result', '—', '');
        steps([b === 0 ? 'The percentage cannot be zero.' : 'Enter the known value and the percentage.']);
        note.textContent = 'Example: 30 is 15% of 200.';
        return;
      }
      const res = a / (b / 100);
      setResult(`${fmt(a)} is ${fmt(b)}% of…`, fmt(res), 'original number');
      steps([
        `Formula: original = value ÷ (percentage ÷ 100)`,
        `Step 1: ${fmt(b)} ÷ 100 = ${fmt(b / 100)}`,
        `Step 2: ${fmt(a)} ÷ ${fmt(b / 100)} = ${fmt(res)}`
      ]);
      note.textContent = `${fmt(a)} is ${fmt(b)}% of ${fmt(res)}.`;
      currentSummary = `${fmt(a)} = ${fmt(b)}% of ${fmt(res)}`;
    }
  }

  /* ---------- history ---------- */

  function pushHistory(text) {
    if (!text || text === lastHistoryText) return;
    lastHistoryText = text;
    history = [text, ...history.filter((h) => h !== text)].slice(0, 30);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      /* ignore */
    }
    renderHistory();
  }

  function renderHistory() {
    const box = $('pc-history');
    box.innerHTML = '';
    if (!history.length) {
      box.textContent = 'No calculations yet.';
      box.style.color = 'var(--muted)';
      return;
    }
    box.style.color = 'var(--text)';
    history.forEach((text) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.textContent = text;
      chip.title = 'Click to copy';
      chip.style.cssText = 'display:inline-flex;align-items:center;padding:7px 11px;border-radius:999px;background:var(--surface-variant);border:1px solid var(--border-outer);font-size:0.8rem;font-weight:700;color:var(--text);cursor:pointer;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
      chip.addEventListener('click', () => {
        navigator.clipboard?.writeText(text).catch(() => {});
      });
      box.appendChild(chip);
    });
  }

  /* ---------- modes ---------- */

  function setMode(next) {
    mode = next;
    container.querySelectorAll('.pc-mode').forEach((btn) => {
      const active = btn.getAttribute('data-mode') === next;
      btn.style.background = active
        ? 'linear-gradient(135deg,var(--cat-color,#6366f1),var(--cat-color-2,#ec4899))'
        : 'var(--bg)';
      btn.style.color = active ? '#fff' : 'var(--text)';
      btn.style.borderColor = active ? 'transparent' : 'var(--border-outer)';
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    lastHistoryText = '';
    renderFields();
  }

  container.querySelectorAll('.pc-mode').forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.getAttribute('data-mode')));
  });

  /* ---------- examples ---------- */

  const EXAMPLES = [
    { mode: 'of', a: '15', b: '200', text: '15% of 200' },
    { mode: 'of', a: '20', b: '85', text: '20% off $85' },
    { mode: 'is', a: '30', b: '200', text: '30 of 200' },
    { mode: 'is', a: '45', b: '60', text: 'Score 45/60' },
    { mode: 'change', a: '200', b: '250', text: '200 → 250' },
    { mode: 'change', a: '80', b: '60', text: '80 → 60' },
    { mode: 'reverse', a: '30', b: '15', text: '30 is 15% of' }
  ];

  const exBox = $('pc-examples');
  EXAMPLES.forEach((ex) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = ex.text;
    btn.style.cssText = chipBtn;
    btn.addEventListener('click', () => {
      setMode(ex.mode);
      const inA = $('pc-a');
      const inB = $('pc-b');
      if (inA) inA.value = ex.a;
      if (inB) inB.value = ex.b;
      calculate();
      if (currentSummary) pushHistory(currentSummary);
    });
    exBox.appendChild(btn);
  });

  /* ---------- actions ---------- */

  $('pc-copy').addEventListener('click', () => {
    const value = $('pc-result').textContent;
    if (!value || value === '—') return;
    if (currentSummary) pushHistory(currentSummary);
    navigator.clipboard?.writeText(`${$('pc-result-label').textContent}: ${value}`).then(() => {
      const btn = $('pc-copy');
      btn.textContent = '✅ Copied!';
      setTimeout(() => { btn.textContent = '📋 Copy Result'; }, 1400);
    }).catch(() => {});
  });

  $('pc-clear-history').addEventListener('click', () => {
    history = [];
    lastHistoryText = '';
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      /* ignore */
    }
    renderHistory();
  });

  /* ---------- init ---------- */

  setMode('of');
  renderHistory();
}
