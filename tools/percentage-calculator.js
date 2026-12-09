/*
 * Percentage Calculator — 100% client-side.
 * Modes: % of a number, what %, increase/decrease, reverse, fraction → %,
 * percentage difference, tip & split, mark-up & margin.
 * No uploads, no sign-up, everything runs locally on the device.
 */

const inputStyle = 'width:100%;padding:13px;border:1px solid var(--border-outer);border-radius:11px;background:var(--bg);color:var(--text);font-size:1.05rem;box-sizing:border-box;font-family:inherit;';
const card = 'background:var(--surface);border:1px solid var(--border-outer);border-radius:16px;padding:16px;min-width:0;';
const chipBtn = 'display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.8rem;font-weight:700;cursor:pointer;';

const MODES = [
  { id: 'of', label: '% of a number', short: 'X% of Y' },
  { id: 'is', label: 'What percent?', short: 'X is what % of Y' },
  { id: 'change', label: 'Increase / decrease', short: '% change' },
  { id: 'reverse', label: 'Reverse percentage', short: 'X% of what?' },
  { id: 'fraction', label: 'Fraction → %', short: 'fraction to percent' },
  { id: 'diff', label: 'Percentage difference', short: '% difference' },
  { id: 'tip', label: 'Tip & split', short: 'tip calculator' },
  { id: 'markup', label: 'Mark-up & margin', short: 'profit margin' }
];

const HISTORY_KEY = 'toolsmaya_percent_history_v1';
const CURRENCY_KEY = 'kt-pct-currency';
const CURRENCY_SYMBOLS = { USD: '$', INR: '₹', EUR: '€', GBP: '£', CAD: '$', AUD: '$' };
const CURRENCY_LOCALES = { USD: 'en-US', INR: 'en-IN', EUR: 'de-DE', GBP: 'en-GB', CAD: 'en-CA', AUD: 'en-AU' };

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

function parseFraction(text) {
  const m = String(text).trim().match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/);
  if (!m) return { num: NaN, den: NaN };
  return { num: Number(m[1]), den: Number(m[2]) };
}

function fmtMoney(n, currency) {
  if (!isFinite(n)) return '—';
  const locale = CURRENCY_LOCALES[currency] || 'en-US';
  const symbol = CURRENCY_SYMBOLS[currency] || '$';
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  } catch {
    return symbol + n.toFixed(2);
  }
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
          <div style="display:flex;gap:8px;">
            <button type="button" id="pc-export-history" style="${chipBtn}">⬇ Download CSV</button>
            <button type="button" id="pc-clear-history" style="${chipBtn}">Clear</button>
          </div>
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
  let currency = 'USD';

  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    if (Array.isArray(saved)) history = saved.slice(0, 30);
  } catch {
    /* ignore */
  }
  try {
    const savedCur = localStorage.getItem(CURRENCY_KEY);
    if (savedCur && CURRENCY_SYMBOLS[savedCur]) currency = savedCur;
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
    box.innerHTML = '';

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
    } else if (mode === 'reverse') {
      box.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;align-items:end;">
          ${fieldHtml('pc-a', 'Known value', '30', '30', '')}
          ${fieldHtml('pc-b', 'Is what percent', '15', '15', '%')}
        </div>`;
    } else if (mode === 'fraction') {
      box.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;align-items:end;">
          ${fieldHtml('pc-a', 'Numerator (top)', '3', '3', '')}
          ${fieldHtml('pc-b', 'Denominator (bottom)', '4', '4', '')}
        </div>`;
    } else if (mode === 'diff') {
      box.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;align-items:end;">
          ${fieldHtml('pc-a', 'Value A', '150', '150', '')}
          ${fieldHtml('pc-b', 'Value B', '200', '200', '')}
        </div>`;
    } else if (mode === 'tip') {
      box.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:end;">
          <label style="display:flex;flex-direction:column;min-width:0;">
            <span style="font-size:0.82rem;font-weight:700;color:var(--muted);">Bill amount</span>
            <div style="display:flex;align-items:center;gap:8px;margin-top:6px;">
              <input type="text" inputmode="decimal" id="pc-tip-bill" placeholder="100" value="100" autocomplete="off" style="${inputStyle}" />
              <select id="pc-tip-currency" style="padding:13px;border:1px solid var(--border-outer);border-radius:11px;background:var(--bg);color:var(--text);font-size:1.05rem;box-sizing:border-box;font-family:inherit;min-width:0;">
                <option value="USD">USD $</option>
                <option value="INR">INR ₹</option>
                <option value="EUR">EUR €</option>
                <option value="GBP">GBP £</option>
                <option value="CAD">CAD $</option>
                <option value="AUD">AUD $</option>
              </select>
            </div>
          </label>
          <label style="display:flex;flex-direction:column;min-width:0;">
            <span style="font-size:0.82rem;font-weight:700;color:var(--muted);">Tip %</span>
            <div style="display:flex;align-items:center;gap:8px;margin-top:6px;">
              <input type="text" inputmode="decimal" id="pc-tip-pct" placeholder="15" value="15" autocomplete="off" style="${inputStyle}" />
              <span style="font-size:0.95rem;font-weight:800;color:var(--muted);min-width:18px;">%</span>
            </div>
          </label>
        </div>
        <div style="margin-top:8px;">
          <span style="font-size:0.78rem;font-weight:700;color:var(--muted);display:block;margin-bottom:6px;">Quick tip</span>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${[10, 15, 18, 20].map((p) => `<button type="button" data-tip-pct="${p}" style="${chipBtn}">${p}%</button>`).join('')}
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;align-items:end;margin-top:12px;">
          ${fieldHtml('pc-tip-people', 'People', '1', '1', '')}
        </div>`;
    } else if (mode === 'markup') {
      box.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;align-items:end;">
          ${fieldHtml('pc-a', 'Cost', '100', '100', '')}
          ${fieldHtml('pc-b', 'Revenue (or leave blank)', '150', '150', '')}
        </div>
        <div style="margin-top:10px;">
          <span style="font-size:0.78rem;font-weight:700;color:var(--muted);display:block;margin-bottom:6px;">Or set margin directly</span>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <input type="text" inputmode="decimal" id="pc-markup-margin" placeholder="margin %" value="" autocomplete="off" style="${inputStyle}" />
            <span style="font-size:0.95rem;font-weight:800;color:var(--muted);min-width:18px;">%</span>
          </div>
        </div>`;
    }

    const ids = mode === 'tip' ? ['pc-tip-bill', 'pc-tip-pct', 'pc-tip-people', 'pc-markup-margin']
      : mode === 'markup' ? ['pc-a', 'pc-b', 'pc-markup-margin']
      : ['pc-a', 'pc-b'];
    ids.forEach((id) => {
      const el = $(id);
      if (el) {
        el.addEventListener('input', calculate);
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); calculate(); if (currentSummary) pushHistory(currentSummary); }
        });
      }
    });
    if (mode === 'tip') {
      $('pc-tip-currency')?.addEventListener('change', () => {
        try { localStorage.setItem(CURRENCY_KEY, $('pc-tip-currency').value); } catch { /* ignore */ }
        calculate();
      });
      container.querySelectorAll('[data-tip-pct]').forEach((btn) => {
        btn.addEventListener('click', () => {
          $('pc-tip-pct').value = btn.getAttribute('data-tip-pct');
          calculate();
        });
      });
    }
    // sync currency select to persisted value
    const curSel = $('pc-tip-currency');
    if (curSel) curSel.value = currency;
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
    } else if (mode === 'reverse') {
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
    } else if (mode === 'fraction') {
      const fa = parseFraction($('pc-a')?.value ?? '');
      const fb = parseFraction($('pc-b')?.value ?? '');
      const num = isFinite(fa.num) ? fa.num : a;
      const den = isFinite(fb.den) ? fb.den : b;
      if (!isFinite(num) || !isFinite(den) || den === 0) {
        setResult('Result', '—', '');
        steps([den === 0 ? 'Denominator cannot be zero.' : 'Enter a fraction like 3/4.']);
        note.textContent = 'Example: 3/4 = 75%.';
        return;
      }
      const dec = num / den;
      const pct = dec * 100;
      setResult(`${fmt(num)}/${fmt(den)}`, `${fmt(pct)}%`, `decimal = ${fmt(dec)}`);
      steps([
        `Formula: percentage = (numerator ÷ denominator) × 100`,
        `Step 1: ${fmt(num)} ÷ ${fmt(den)} = ${fmt(dec)}`,
        `Step 2: ${fmt(dec)} × 100 = ${fmt(pct)}%`
      ]);
      note.textContent = `${fmt(num)}/${fmt(den)} = ${fmt(pct)}% (decimal ${fmt(dec)}).`;
      currentSummary = `${fmt(num)}/${fmt(den)} = ${fmt(pct)}%`;
    } else if (mode === 'diff') {
      if (!isFinite(a) || !isFinite(b)) {
        setResult('Result', '—', '');
        steps(['Enter two values to see the percentage difference.']);
        note.textContent = 'Example: 150 vs 200 → 28.57% difference.';
        return;
      }
      const mean = (a + b) / 2;
      if (mean === 0) {
        setResult('Result', '—', '');
        steps(['The average of the two values cannot be zero.']);
        note.textContent = 'Enter two non-zero values.';
        return;
      }
      const diffPct = (Math.abs(a - b) / mean) * 100;
      setResult('Percentage difference', `${fmt(diffPct)}%`, `absolute difference = ${fmt(Math.abs(a - b))}`);
      steps([
        `Formula: % difference = |a − b| ÷ ((a + b) ÷ 2) × 100`,
        `Step 1: |${fmt(a)} − ${fmt(b)}| = ${fmt(Math.abs(a - b))}`,
        `Step 2: (${fmt(a)} + ${fmt(b)}) ÷ 2 = ${fmt(mean)}`,
        `Step 3: ${fmt(Math.abs(a - b))} ÷ ${fmt(mean)} × 100 = ${fmt(diffPct)}%`
      ]);
      note.textContent = `The percentage difference between ${fmt(a)} and ${fmt(b)} is ${fmt(diffPct)}%.`;
      currentSummary = `${fmt(a)} vs ${fmt(b)} = ${fmt(diffPct)}% difference`;
    } else if (mode === 'tip') {
      const bill = parseNum($('pc-tip-bill')?.value ?? '');
      const tipPct = parseNum($('pc-tip-pct')?.value ?? '');
      const people = parseNum($('pc-tip-people')?.value ?? '');
      if (!isFinite(bill) || !isFinite(tipPct) || !isFinite(people) || people <= 0) {
        setResult('Result', '—', '');
        steps(['Enter bill, tip %, and people (people must be at least 1).']);
        note.textContent = 'Example: $100 bill, 15% tip, 2 people → $7.50 tip each.';
        return;
      }
      const tipAmt = bill * (tipPct / 100);
      const total = bill + tipAmt;
      const perPerson = total / people;
      const tipPerPerson = tipAmt / people;
      setResult('Tip amount', fmtMoney(tipAmt, currency), `${fmtMoney(total, currency)} total · ${fmtMoney(perPerson, currency)} each`);
      steps([
        `Formula: tip = bill × (tip % ÷ 100); total = bill + tip`,
        `Step 1: ${fmtMoney(bill, currency)} × (${fmt(tipPct)} ÷ 100) = ${fmtMoney(tipAmt, currency)}`,
        `Step 2: ${fmtMoney(bill, currency)} + ${fmtMoney(tipAmt, currency)} = ${fmtMoney(total, currency)}`,
        `Step 3: ${fmtMoney(total, currency)} ÷ ${fmt(people)} people = ${fmtMoney(perPerson, currency)} each`
      ]);
      note.textContent = `${fmt(tipPct)}% tip on ${fmtMoney(bill, currency)} = ${fmtMoney(tipAmt, currency)}; total ${fmtMoney(total, currency)}; ${fmtMoney(perPerson, currency)} per person.`;
      currentSummary = `Tip ${fmt(tipPct)}% of ${fmtMoney(bill, currency)} = ${fmtMoney(tipAmt, currency)}, total ${fmtMoney(total, currency)}, ${fmtMoney(perPerson, currency)} each`;
    } else if (mode === 'markup') {
      const cost = parseNum($('pc-a')?.value ?? '');
      const revenue = parseNum($('pc-b')?.value ?? '');
      const marginInput = parseNum($('pc-markup-margin')?.value ?? '');
      if (!isFinite(cost) || cost <= 0) {
        setResult('Result', '—', '');
        steps(['Enter a cost greater than zero.']);
        note.textContent = 'Example: cost $100, revenue $150 → 33.33% margin, 50% mark-up.';
        return;
      }
      let grossProfit, marginPct, markupPct;
      if (isFinite(revenue) && revenue > 0) {
        grossProfit = revenue - cost;
        marginPct = (grossProfit / revenue) * 100;
        markupPct = (grossProfit / cost) * 100;
      } else if (isFinite(marginInput)) {
        marginPct = marginInput;
        if (marginPct >= 100) {
          setResult('Result', '—', '');
          steps(['Margin must be less than 100%.']);
          note.textContent = 'Margin cannot be 100% or more (revenue would be infinite).';
          return;
        }
        revenue = cost / (1 - marginPct / 100);
        grossProfit = revenue - cost;
        markupPct = (grossProfit / cost) * 100;
      } else {
        setResult('Result', '—', '');
        steps(['Enter revenue or a margin %.']);
        note.textContent = 'Example: cost $100, revenue $150 → 33.33% margin, 50% mark-up.';
        return;
      }
      setResult('Gross profit', fmtMoney(grossProfit, currency), `margin ${fmt(marginPct)}% · mark-up ${fmt(markupPct)}%`);
      steps([
        `Formula: gross profit = revenue − cost; margin % = gross profit ÷ revenue × 100; mark-up % = gross profit ÷ cost × 100`,
        `Step 1: ${fmtMoney(revenue, currency)} − ${fmtMoney(cost, currency)} = ${fmtMoney(grossProfit, currency)}`,
        `Step 2: margin = ${fmtMoney(grossProfit, currency)} ÷ ${fmtMoney(revenue, currency)} × 100 = ${fmt(marginPct)}%`,
        `Step 3: mark-up = ${fmtMoney(grossProfit, currency)} ÷ ${fmtMoney(cost, currency)} × 100 = ${fmt(markupPct)}%`
      ]);
      note.textContent = `Cost ${fmtMoney(cost, currency)}, revenue ${fmtMoney(revenue, currency)} → gross profit ${fmtMoney(grossProfit, currency)}, margin ${fmt(marginPct)}%, mark-up ${fmt(markupPct)}%. Margin ≠ mark-up.`;
      currentSummary = `Mark-up/margin: cost ${fmtMoney(cost, currency)}, revenue ${fmtMoney(revenue, currency)}, profit ${fmtMoney(grossProfit, currency)}, margin ${fmt(marginPct)}%, mark-up ${fmt(markupPct)}%`;
    }
  }

  /* ---------- history ---------- */

  function pushHistory(text) {
    if (!text || text === lastHistoryText) return;
    lastHistoryText = text;
    history = [text, ...history.filter((h) => h !== text)].slice(0, 20);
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
    { mode: 'reverse', a: '30', b: '15', text: '30 is 15% of' },
    { mode: 'fraction', a: '3', b: '4', text: '3/4 → 75%' },
    { mode: 'diff', a: '150', b: '200', text: '150 vs 200' },
    { mode: 'tip', a: '100', b: '15', text: '$100, 15% tip' },
    { mode: 'markup', a: '100', b: '150', text: 'cost $100, revenue $150' }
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
      if (mode === 'tip') {
        const bill = $('pc-tip-bill');
        const pct = $('pc-tip-pct');
        if (bill) bill.value = ex.a;
        if (pct) pct.value = ex.b;
      }
      if (mode === 'markup') {
        const rev = $('pc-b');
        if (rev) rev.value = ex.b;
      }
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

  $('pc-export-history').addEventListener('click', () => {
    if (typeof URL.createObjectURL !== 'function') return;
    if (!history.length) return;
    const rows = history.map((t) => `"${t.replace(/"/g, '""')}"`);
    const csv = 'Calculation\n' + rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'toolsmaya-percentage-history.csv';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => { URL.revokeObjectURL(url); }, 1000);
  });

  /* ---------- init ---------- */

  setMode('of');
  renderHistory();
}



